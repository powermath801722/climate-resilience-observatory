-- Vera V1/B1 (step 11), FLIPPED 2026-12-10 re-check: assertions now describe the FIXED behaviour.
-- Owner's rule (BUILD-PLAN step 11): "only a SQL script run by the owner promotes anyone". The secret key
-- (service_role) may read user_roles and nothing more; the guard trigger rejects every non-owner write even if a
-- grant regresses. SHIM, not Supabase.
begin;
set local search_path = public, extensions;
select plan(11);
select tests.make_user_with_role('res@test.invalid', 'researcher', '00000000-0000-0000-0000-0000000000c1');
select tests.make_user_with_role('usr@test.invalid', 'user',       '00000000-0000-0000-0000-0000000000d1');
select tests.make_user_with_role('rev@test.invalid', 'reviewer',   '00000000-0000-0000-0000-0000000000b1');
insert into public.submissions (created_by, title, body)
  values ('00000000-0000-0000-0000-0000000000c1', 't', 'b');

-- Catalog FIRST (before this probe grants anything itself): no API role holds a write privilege on user_roles.
select is((select count(*)::int from unnest(array['anon','authenticated','service_role','supabase_auth_admin']) r(n),
                unnest(array['INSERT','UPDATE','DELETE','TRUNCATE']) p(priv)
           where has_table_privilege(r.n, 'public.user_roles', p.priv)), 0,
  'B1 catalog: no write privilege on user_roles for anon, authenticated, service_role or supabase_auth_admin');

-- Layer 1: grants
select tests.act_as_service();
select throws_ok($$update public.user_roles set role = 'reviewer' where user_id = '00000000-0000-0000-0000-0000000000d1'$$, '42501', null,
  'B1 fixed: service_role cannot promote a plain user to reviewer');
select throws_ok($$update public.user_roles set role = 'user' where user_id = '00000000-0000-0000-0000-0000000000b1'$$, '42501', null,
  'B1 fixed: service_role cannot demote a reviewer');
select throws_ok($$delete from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000c1'$$, '42501', null,
  'B1 fixed: service_role cannot delete a researcher role row');
select throws_ok($$insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000d1', 'reviewer')
                   on conflict (user_id) do update set role = 'reviewer'$$, '42501', null,
  'B1 fixed: service_role cannot upsert a role');
reset role;

-- Impact chain is broken: the user is still a user and cannot approve
select tests.act_as('00000000-0000-0000-0000-0000000000d1');
select is(tests.affected($$update public.submissions set status = 'approved'$$), 0,
  'B1 impact gone: the (unpromoted) user approves nothing');
reset role;
select is((select count(*)::int from public.audit_log where action like 'role.%'
           and target_id = '00000000-0000-0000-0000-0000000000d1'), 0,
  'no role change happened to the target, so none is audited (fixture grants for c1/b1 are excluded)');

-- Layer 2: the guard trigger holds even if the grant regresses (defence in depth, my independent copy of 02's check)
grant insert, update, delete on public.user_roles to service_role;
select tests.act_as_service();
select throws_ok($$update public.user_roles set role = 'reviewer' where user_id = '00000000-0000-0000-0000-0000000000d1'$$, '42501',
  'user_roles is written by migrations or owner SQL only', 'B1 guard: regressed grant, promotion still refused by the trigger');
select throws_ok($$delete from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000c1'$$, '42501',
  'user_roles is written by migrations or owner SQL only', 'B1 guard: regressed grant, delete still refused');
select throws_ok($$insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000d1', 'user')
                   on conflict (user_id) do update set role = 'super_admin'$$, '42501',
  'user_roles is written by migrations or owner SQL only', 'B1 guard: the sign-up exception (insert of user) cannot be turned into an upsert to super_admin');
reset role;
revoke insert, update, delete on public.user_roles from service_role;
select is((select role from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000d1'), 'user',
  'target role unchanged after every attempt');

select * from finish();
rollback;
