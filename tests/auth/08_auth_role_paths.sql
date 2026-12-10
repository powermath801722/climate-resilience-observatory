-- Sign-up and account deletion as the Auth service role (B3), K2 pins. SHIM, not Supabase.
-- auth.users is owned by supabase_auth_admin here, as on Supabase (UNVERIFIED for the live project), so the INVOKER
-- triggers run as that role. A helper runs one statement under another role and returns the SQLSTATE or null.
begin;
set local search_path = public, extensions;
select plan(19);
alter schema auth owner to supabase_auth_admin;
alter table auth.users owner to supabase_auth_admin;
create function tests.run_as(p_role text, p_sql text) returns text language plpgsql as $f$
begin
  perform set_config('role', p_role, true);
  execute p_sql;
  perform set_config('role', 'none', true);
  return null;
exception when others then
  perform set_config('role', 'none', true);
  return sqlstate || ': ' || sqlerrm;
end $f$;

-- sign-up as the Auth role
select is(tests.run_as('supabase_auth_admin', $$insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at)
  values ('00000000-0000-0000-0000-0000000000e1', 'e1@test.invalid', '{"role":"super_admin"}', now())$$), null, 'sign-up as supabase_auth_admin succeeds');
select is((select role from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000e1'), 'user', 'R1-b on the Auth-role path: metadata role ignored');
select matches(tests.run_as('supabase_auth_admin', $$insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000e1', 'reviewer')$$), '^42501', 'supabase_auth_admin has no direct write on user_roles');
select matches(tests.run_as('supabase_auth_admin', $$select private.audit_write(null,null,'a.b',null,null,null,'{}')$$), '^42501', 'supabase_auth_admin cannot call audit_write directly');

-- K2: provision_new_user never changes an existing row, even for a super_admin, even when called by the Auth role
update public.user_roles set role = 'super_admin' where user_id = '00000000-0000-0000-0000-0000000000e1';
select is(tests.run_as('supabase_auth_admin', $$select private.provision_new_user('00000000-0000-0000-0000-0000000000e1', '{}')$$), null, 'provision_new_user on an existing user is a no-op call');
select is((select role from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000e1'), 'super_admin', 'K2: provision_new_user left the super_admin row unchanged');
select matches(tests.run_as('service_role', $$select private.provision_new_user(gen_random_uuid(), '{}')$$), '^42501', 'K2: service_role cannot call provision_new_user');
select matches(tests.run_as('authenticated', $$select private.provision_new_user(gen_random_uuid(), '{}')$$), '^42501', 'K2: authenticated cannot call provision_new_user');

-- B3a: deleting accounts as the Auth role
select tests.make_user_with_role('res@test.invalid', 'researcher', '00000000-0000-0000-0000-0000000000c1');
select tests.make_user_with_role('rev@test.invalid', 'reviewer',   '00000000-0000-0000-0000-0000000000b1');
select tests.make_user('plain@test.invalid', '{}', '{}', '00000000-0000-0000-0000-0000000000d1');
select is(tests.run_as('supabase_auth_admin', $$delete from auth.users where id = '00000000-0000-0000-0000-0000000000d1'$$), null, 'B3a: Auth-side deletion of an ordinary user succeeds');
select is((select count(*)::int from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000d1'), 0, 'B3a: the role row went with it');
select is((select count(*)::int from public.profiles where user_id = '00000000-0000-0000-0000-0000000000d1'), 0, 'B3a: the profile went with it');
select is(tests.run_as('supabase_auth_admin', $$delete from auth.users where id = '00000000-0000-0000-0000-0000000000c1'$$), null, 'B3a: deleting a researcher succeeds');
select is((select count(*)::int from public.audit_log where action = 'role.revoke' and target_id = '00000000-0000-0000-0000-0000000000c1'), 1, 'deleting a researcher is audited as role.revoke');

-- B3b: a reviewer who has reviewed something can be deleted; the review stays attributed by id
insert into public.submissions (id, created_by, title, body) values ('10000000-0000-0000-0000-0000000000bb', '00000000-0000-0000-0000-0000000000e1', 't', 'b');
select tests.act_as('00000000-0000-0000-0000-0000000000b1');
select is(tests.affected($$update public.submissions set status = 'approved' where id = '10000000-0000-0000-0000-0000000000bb'$$), 1, 'fixture: the reviewer approves a submission');
reset role;
select is(tests.run_as('supabase_auth_admin', $$delete from auth.users where id = '00000000-0000-0000-0000-0000000000b1'$$), null, 'B3b: deleting a reviewer who reviewed something succeeds');
select is((select reviewed_by from public.submissions where id = '10000000-0000-0000-0000-0000000000bb'), '00000000-0000-0000-0000-0000000000b1'::uuid, 'B3b: reviewed_by still names the deleted reviewer (attribution outlives the account)');

-- R-a: deleting a super_admin account through the Auth role is audited, not blocked
select is(tests.run_as('supabase_auth_admin', $$delete from auth.users where id = '00000000-0000-0000-0000-0000000000e1'$$), null, 'deleting a super_admin account succeeds (removal, not escalation)');
select is((select count(*)::int from public.audit_log where action = 'role.revoke' and target_id = '00000000-0000-0000-0000-0000000000e1'), 1, 'R-a: that deletion is audited as role.revoke');
select is((select count(*)::int from public.submissions where id = '10000000-0000-0000-0000-0000000000bb'), 0, 'deleting an author removes their submissions (cascade)');

select * from finish();
rollback;
