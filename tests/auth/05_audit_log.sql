-- audit_log: append-only, hash chain, tamper detection, insert only through the server function. SHIM, not Supabase.
begin;
set local search_path = public, extensions;
select plan(23);

select tests.make_user_with_role('adm@test.invalid', 'super_admin', '00000000-0000-0000-0000-0000000000a1');
select tests.make_user_with_role('usr@test.invalid', 'user',        '00000000-0000-0000-0000-0000000000d1');
select tests.act_as_service();
select lives_ok($$select public.audit_append('proposal.approve', 'change_proposals', 'p1', '{"n":1}', null, 'test-agent', '203.0.113.9')$$, 'service_role can append');
select lives_ok($$select public.audit_append('job.enqueue')$$, 'service_role can append with defaults');
reset role;

-- reads
select tests.act_as_anon();
select throws_ok($$select * from public.audit_log$$, '42501', null, 'anon cannot read audit_log');
select throws_ok($$select public.audit_append('a.b')$$, '42501', null, 'anon cannot call audit_append');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000d1');
select is((select count(*)::int from public.audit_log), 0, 'plain user reads no audit_log rows');
select throws_ok($$select public.audit_append('a.b')$$, '42501', null, 'authenticated cannot call audit_append');
select throws_ok($$select private.audit_write(null,null,'a.b',null,null,null,'{}')$$, '42501', null, 'authenticated cannot call audit_write directly');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000a1', '{"aal":"aal2"}');
select cmp_ok((select count(*)::int from public.audit_log), '>=', 3, 'super_admin reads audit_log');
select throws_ok($$insert into public.audit_log (id, action, prev_hash, row_hash) values (99, 'a.b', '', '')$$, '42501', null, 'super_admin cannot insert audit rows');
select throws_ok($$update public.audit_log set action = 'x.y'$$, '42501', null, 'super_admin cannot update audit rows');
select throws_ok($$delete from public.audit_log$$, '42501', null, 'super_admin cannot delete audit rows');
select throws_ok($$truncate public.audit_log$$, '42501', null, 'super_admin cannot truncate audit_log');
reset role;

-- server key: only through the function
select tests.act_as_service();
select throws_ok($$insert into public.audit_log (id, action, prev_hash, row_hash) values (99, 'a.b', '', '')$$, '42501', null, 'service_role cannot insert directly');
select throws_ok($$update public.audit_log set action = 'x.y'$$, '42501', null, 'service_role cannot update');
select throws_ok($$delete from public.audit_log$$, '42501', null, 'service_role cannot delete');
select throws_ok($$truncate public.audit_log$$, '42501', null, 'service_role cannot truncate');
select throws_ok($$select public.audit_append('BAD ACTION')$$, '23514', null, 'malformed action rejected');
select throws_ok($$select public.audit_append('a.b', null, null, jsonb_build_object('x', repeat('y', 9000)))$$, '23514', null, 'details over 8 KB rejected (ADR-0010)');
select tests.act_as_service_with_claims('{"role":"authenticated"}');
select throws_ok($$select public.audit_append('a.b')$$, '42501', null, 'guard: a JWT claiming role authenticated is refused even on the service_role database role');
reset role;

-- the owner is blocked by the triggers too
select throws_ok($$update public.audit_log set action = 'x.y'$$, '42501', 'audit_log is append-only', 'owner UPDATE blocked by trigger');
select throws_ok($$delete from public.audit_log$$, '42501', 'audit_log is append-only', 'owner DELETE blocked by trigger');
select throws_ok($$truncate public.audit_log$$, '42501', 'audit_log is append-only', 'owner TRUNCATE blocked by trigger');
select throws_ok($$select private.audit_write(null,null,'a.b',null,null,null,'{}')$$, '42501', null, 'audit_write refuses a call outside a trigger, even for the owner');

select * from finish();
rollback;
