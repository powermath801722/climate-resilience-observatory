-- Vera B3 (V3, V3b), the sign-up path as the Auth service role, and residual R-a (step 11).
-- FLIPPED 2026-12-10 re-check: assertions describe the FIXED behaviour. SHIM, not Supabase.
-- auth.users is owned by supabase_auth_admin, as on Supabase (UNVERIFIED for the live project); inserts and deletes
-- run as that role, so the INVOKER triggers and the AFTER triggers run as it too.
begin;
set local search_path = public, extensions;
select plan(14);
alter schema auth owner to supabase_auth_admin;   -- as on Supabase (UNVERIFIED for the live project)
alter table auth.users owner to supabase_auth_admin;
-- Run one statement as another role and return null on success or the SQLSTATE and message on error.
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

-- Sign-up as the Auth role: provisioning works and metadata cannot pick the role (unchanged from the first review).
select is(tests.run_as('supabase_auth_admin', $$insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at)
  values ('00000000-0000-0000-0000-0000000000e1', 'e1@test.invalid', '{"role":"super_admin"}', now())$$), null,
  'sign-up as supabase_auth_admin succeeds');
select matches(tests.run_as('supabase_auth_admin', $$insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000e1', 'reviewer')$$),
  '^42501', 'supabase_auth_admin has no direct write on user_roles');
select matches(tests.run_as('supabase_auth_admin', $$select private.audit_write(null,null,'a.b',null,null,null,'{}')$$),
  '^42501: audit_write may only be called from a trigger',
  'B3 fix keeps the gate: supabase_auth_admin now has EXECUTE on audit_write, but a direct call is refused');
select is((select role from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000e1'), 'user',
  'R1-b holds on the Auth-role path: metadata role ignored, literal user written');

-- K2 behaviour pin: provision_new_user never changes an existing super_admin row
update public.user_roles set role = 'super_admin' where user_id = '00000000-0000-0000-0000-0000000000e1';
select is(tests.run_as('supabase_auth_admin', $$select private.provision_new_user('00000000-0000-0000-0000-0000000000e1', '{}')$$), null,
  'provision_new_user on an existing user is a no-op');
select is((select role from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000e1'), 'super_admin',
  'K2: provision_new_user never changes an existing role row');

-- B3b: a reviewer who reviewed a submission can be deleted (FK on reviewed_by dropped), as owner and as the Auth role.
select tests.make_user_with_role('res@test.invalid', 'researcher', '00000000-0000-0000-0000-0000000000c1');
select tests.make_user_with_role('rev@test.invalid', 'reviewer',   '00000000-0000-0000-0000-0000000000b1');
select tests.make_user_with_role('rv2@test.invalid', 'reviewer',   '00000000-0000-0000-0000-0000000000b2');
insert into public.submissions (id, created_by, title, body) values
  ('10000000-0000-0000-0000-0000000000bb', '00000000-0000-0000-0000-0000000000c1', 't', 'b'),
  ('10000000-0000-0000-0000-0000000000bc', '00000000-0000-0000-0000-0000000000c1', 't', 'b');
select tests.act_as('00000000-0000-0000-0000-0000000000b1');
select is(tests.affected($$update public.submissions set status = 'approved' where id = '10000000-0000-0000-0000-0000000000bb'$$), 1,
  'fixture: reviewer 1 approves');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000b2');
select is(tests.affected($$update public.submissions set status = 'rejected' where id = '10000000-0000-0000-0000-0000000000bc'$$), 1,
  'fixture: reviewer 2 rejects');
reset role;
select lives_ok($$delete from auth.users where id = '00000000-0000-0000-0000-0000000000b2'$$,
  'B3b fixed: the owner can delete a reviewer who reviewed something');
select is(tests.run_as('supabase_auth_admin', $$delete from auth.users where id = '00000000-0000-0000-0000-0000000000b1'$$), null,
  'B3b fixed: the Auth role can delete a reviewer who reviewed something');
select is((select count(*)::int from public.submissions where reviewed_by in
           ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000b2')), 2,
  'B3b: both reviews keep their attribution after the accounts are gone');

-- V3b: a plain account deletion through the Auth role succeeds (audit_write grant)
select tests.make_user('plain@test.invalid', '{}', '{}', '00000000-0000-0000-0000-0000000000f9');
select is(tests.run_as('supabase_auth_admin', $$delete from auth.users where id = '00000000-0000-0000-0000-0000000000f9'$$), null,
  'V3b fixed: deleting a plain user account as the Auth role succeeds');

-- Residual R-a: deleting a super_admin account through Auth is possible (removal, not escalation) and audited.
select is(tests.run_as('supabase_auth_admin', $$delete from auth.users where id = '00000000-0000-0000-0000-0000000000e1'$$), null,
  'R-a: deleting a super_admin account through the Auth role succeeds');
select is((select count(*)::int from public.audit_log where action = 'role.revoke'
           and target_id = '00000000-0000-0000-0000-0000000000e1' and details ->> 'role_old' = 'super_admin'), 1,
  'R-a: and is audited as role.revoke of super_admin');

select * from finish();
rollback;
