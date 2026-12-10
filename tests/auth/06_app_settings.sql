-- app_settings: fail-closed defaults, S9 resume trigger on every write path, no browser writes. SHIM, not Supabase.
begin;
set local search_path = public, extensions;
select plan(28);

select tests.make_user_with_role('adm@test.invalid', 'super_admin', '00000000-0000-0000-0000-0000000000a1');
select tests.make_user_with_role('rev@test.invalid', 'reviewer',    '00000000-0000-0000-0000-0000000000b1');
select tests.make_user_with_role('usr@test.invalid', 'user',        '00000000-0000-0000-0000-0000000000d1');

select is((select count(*)::int from public.app_settings), 1, 'exactly one settings row');
select is((select agents_enabled or proposals_enabled from public.app_settings), false, 'both agent flags default to off (fail closed)');
select is((select require_mfa_super_admin from public.app_settings), true, 'MFA for super_admin is required by default');
select throws_ok($$insert into public.app_settings (id) values (false)$$, '23514', null, 'a second settings row (id=false) is impossible');
select throws_ok($$insert into public.app_settings (id) values (true)$$, '23505', null, 'a duplicate singleton is impossible');
select throws_ok($$delete from public.app_settings$$, '42501', null, 'owner cannot delete the settings row');
select throws_ok($$truncate public.app_settings$$, '42501', null, 'owner cannot truncate settings');

-- who can read / write through the API
select tests.act_as_anon();
select throws_ok($$select * from public.app_settings$$, '42501', null, 'anon cannot read app_settings');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000d1');
select is((select count(*)::int from public.app_settings), 0, 'plain user reads no settings');
select throws_ok($$update public.app_settings set agents_enabled = true$$, '42501', null, 'plain user cannot flip the kill switch');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000b1');
select is((select count(*)::int from public.app_settings), 0, 'reviewer reads no settings');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000a1', '{"aal":"aal2"}');
select is((select count(*)::int from public.app_settings), 1, 'super_admin reads settings');
select throws_ok($$update public.app_settings set agents_enabled = true$$, '42501', null, 'super_admin cannot write settings through the API at step 11 (RPC comes in 12B)');
select throws_ok($$update public.app_settings set require_mfa_super_admin = false$$, '42501', null, 'super_admin cannot switch off MFA through the API');
reset role;

-- S9: resume stamp on every write path
select tests.act_as_service();
select lives_ok($$update public.app_settings set agents_enabled = true$$, 'service_role can change the flag');
reset role;
select isnt((select agents_resumed_at from public.app_settings), null, 'S9: false -> true by a raw UPDATE sets agents_resumed_at');
select is((select count(*)::int from public.audit_log where action = 'kill_switch.resume'), 1, 'resume is audited');
create temp table t_stamp as select agents_resumed_at as ts from public.app_settings;
select tests.act_as_service();
update public.app_settings set agents_resumed_at = '2000-01-01';
reset role;
select is((select agents_resumed_at from public.app_settings), (select ts from t_stamp), 'agents_resumed_at cannot be written directly');
select tests.act_as_service();
update public.app_settings set agents_enabled = false;
reset role;
select is((select agents_resumed_at from public.app_settings), (select ts from t_stamp), 'stopping does not touch the resume stamp');
select is((select count(*)::int from public.audit_log where action = 'kill_switch.stop'), 1, 'stop is audited');
-- owner (SQL editor) path
update public.app_settings set agents_enabled = true;
select cmp_ok((select agents_resumed_at from public.app_settings), '>', (select ts from t_stamp), 'S9: an owner SQL UPDATE false -> true also re-stamps');
select is((select count(*)::int from public.audit_log where action = 'kill_switch.resume'), 2, 'second resume audited');
-- unchanged flag -> no stamp change, no audit
select is(tests.affected($$update public.app_settings set proposals_enabled = proposals_enabled$$), 1, 'no-op update runs');
select is((select count(*)::int from public.audit_log where action like 'kill_switch.%'), 3, 'a no-op update writes no audit row');

-- MFA requirement is an owner decision
select tests.act_as_service();
select throws_ok($$update public.app_settings set require_mfa_super_admin = false$$, '42501', null, 'service_role cannot weaken the MFA requirement');
select throws_ok($$delete from public.app_settings$$, '42501', null, 'service_role cannot delete settings');
reset role;
select lives_ok($$update public.app_settings set require_mfa_super_admin = false$$, 'owner can change the MFA requirement');
select is((select count(*)::int from public.audit_log where action = 'settings.mfa_change'), 1, 'the MFA change is audited');

select * from finish();
rollback;
