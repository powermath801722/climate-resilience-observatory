-- user_roles and profiles: privilege escalation, self-promotion, RC1, C1, expired and absent JWT. SHIM, not Supabase.
begin;
set local search_path = public, extensions;
select plan(43);

select tests.make_user_with_role('adm@test.invalid', 'super_admin', '00000000-0000-0000-0000-0000000000a1');
select tests.make_user_with_role('rev@test.invalid', 'reviewer',    '00000000-0000-0000-0000-0000000000b1');
select tests.make_user_with_role('res@test.invalid', 'researcher',  '00000000-0000-0000-0000-0000000000c1');
select tests.make_user_with_role('usr@test.invalid', 'user',        '00000000-0000-0000-0000-0000000000d1');
select tests.make_user_with_role('usr2@test.invalid','user',        '00000000-0000-0000-0000-0000000000d2');

-- anon
select tests.act_as_anon();
select throws_ok($$select * from public.user_roles$$, '42501', null, 'anon cannot read user_roles');
select throws_ok($$insert into public.user_roles (user_id, role) values (gen_random_uuid(), 'user')$$, '42501', null, 'anon cannot insert user_roles');
select throws_ok($$select * from public.profiles$$, '42501', null, 'anon cannot read profiles');
reset role;

-- plain user: reads only own row, cannot escalate
select tests.act_as('00000000-0000-0000-0000-0000000000d1');
select is((select count(*)::int from public.user_roles), 1, 'user sees exactly one user_roles row (their own)');
select is((select role from public.user_roles), 'user', 'that row says user');
select throws_ok($$update public.user_roles set role = 'super_admin' where user_id = '00000000-0000-0000-0000-0000000000d1'$$, '42501', null, 'self-promotion by UPDATE is denied');
select throws_ok($$insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000d1', 'super_admin') on conflict (user_id) do update set role = 'super_admin'$$, '42501', null, 'self-promotion by upsert is denied');
select throws_ok($$delete from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000d1'$$, '42501', null, 'user cannot delete own role row');
select throws_ok($$update public.profiles set role = 'super_admin'$$, '42703', null, 'profiles has no role column to write');
select is(tests.affected($$update public.profiles set display_name = 'Dee' where user_id = '00000000-0000-0000-0000-0000000000d1'$$), 1, 'user can edit own display name');
select is(tests.affected($$update public.profiles set display_name = 'Hacked' where user_id = '00000000-0000-0000-0000-0000000000d2'$$), 0, 'user cannot edit another profile (0 rows)');
select throws_ok($$update public.profiles set user_id = '00000000-0000-0000-0000-0000000000d2' where user_id = '00000000-0000-0000-0000-0000000000d1'$$, '42501', null, 'user_id column is not updatable');
select is((select count(*)::int from public.profiles), 1, 'user sees only their own profile');
reset role;

-- reviewer and researcher cannot self-promote either
select tests.act_as('00000000-0000-0000-0000-0000000000b1');
select throws_ok($$update public.user_roles set role = 'super_admin'$$, '42501', null, 'reviewer cannot self-promote');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000c1');
select throws_ok($$update public.user_roles set role = 'reviewer'$$, '42501', null, 'researcher cannot grant themselves reviewer');
reset role;

-- forged claims in the JWT do not matter: roles come from user_roles
select tests.act_as('00000000-0000-0000-0000-0000000000d1',
  '{"user_role":"super_admin","app_metadata":{"role":"super_admin"},"user_metadata":{"role":"super_admin"},"aal":"aal2"}');
select is((select private.is_super_admin()), false, 'metadata-forged super_admin claims do not make is_super_admin() true');
select is((select count(*)::int from public.audit_log), 0, 'forged claims read no audit_log rows');
select is((select count(*)::int from public.user_roles), 1, 'forged claims still see only their own role row');
reset role;

-- RC1: an authenticated super_admin (even with aal2) cannot promote anyone through the API
select tests.act_as('00000000-0000-0000-0000-0000000000a1', '{"aal":"aal2"}');
select is((select private.is_super_admin()), true, 'super_admin is recognised from user_roles');
select is((select count(*)::int from public.user_roles), 5, 'super_admin reads all role rows');
select throws_ok($$update public.user_roles set role = 'super_admin' where user_id = '00000000-0000-0000-0000-0000000000d1'$$, '42501', null, 'RC1: super_admin UPDATE promoting another user is denied');
select throws_ok($$insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000d2', 'super_admin')$$, '42501', null, 'RC1: super_admin INSERT is denied');
select throws_ok($$delete from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000b1'$$, '42501', null, 'RC1: super_admin DELETE is denied');
select throws_ok($$select private.audit_write(null,null,'x.y',null,null,null,'{}')$$, '42501', null, 'RC1: audit_write cannot be called directly');
reset role;

-- B1/C1: the server key can READ roles and cannot write them at all (no grant), and the guard trigger holds even if a
-- write grant regressed (the grant is re-added below, inside this rolled-back transaction, to prove the second layer)
select tests.act_as_service();
select is((select count(*)::int from public.user_roles), 5, 'service_role can read user_roles (authorize.mjs needs it)');
select throws_ok($$update public.user_roles set role = 'super_admin' where user_id = '00000000-0000-0000-0000-0000000000d1'$$, '42501', null, 'B1: service_role cannot grant super_admin');
select throws_ok($$update public.user_roles set role = 'reviewer' where user_id = '00000000-0000-0000-0000-0000000000d2'$$, '42501', null, 'B1: service_role cannot promote to reviewer');
select throws_ok($$update public.user_roles set role = 'user' where user_id = '00000000-0000-0000-0000-0000000000b1'$$, '42501', null, 'B1: service_role cannot demote a reviewer');
select throws_ok($$insert into public.user_roles (user_id, role) values (gen_random_uuid(), 'researcher')$$, '42501', null, 'B1: service_role cannot insert a role row');
select throws_ok($$delete from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000c1'$$, '42501', null, 'B1: service_role cannot delete a researcher row');
select throws_ok($$delete from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000a1'$$, '42501', null, 'C1: service_role cannot delete a super_admin row');
select throws_ok($$truncate public.user_roles$$, '42501', null, 'service_role cannot TRUNCATE user_roles');
reset role;
grant insert, update, delete on public.user_roles to service_role;      -- simulate a regressed grant
select tests.act_as_service();
select throws_ok($$update public.user_roles set role = 'reviewer' where user_id = '00000000-0000-0000-0000-0000000000d2'$$, '42501', 'user_roles is written by migrations or owner SQL only', 'guard: a non-owner cannot change a non-super_admin role even if a grant regressed');
select throws_ok($$update public.user_roles set role = 'super_admin' where user_id = '00000000-0000-0000-0000-0000000000d1'$$, '42501', 'user_roles is written by migrations or owner SQL only', 'guard: a non-owner cannot grant super_admin even if a grant regressed');
select throws_ok($$delete from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000a1'$$, '42501', 'user_roles is written by migrations or owner SQL only', 'guard: a non-owner cannot delete a super_admin row even if a grant regressed');
select throws_ok($$insert into public.user_roles (user_id, role) values (gen_random_uuid(), 'reviewer')$$, '42501', null, 'guard: a non-owner cannot insert a non-user role even if a grant regressed');
reset role;
revoke insert, update, delete on public.user_roles from service_role;

-- R1-c: unknown role strings are rejected by the CHECK (owner SQL, since nobody else can write)
select throws_ok($$update public.user_roles set role = 'editor' where user_id = '00000000-0000-0000-0000-0000000000d2'$$, '23514', null, 'R1-c: unknown role string editor rejected by CHECK');
select throws_ok($$update public.user_roles set role = 'viewer' where user_id = '00000000-0000-0000-0000-0000000000d2'$$, '23514', null, 'R1-c: unknown role string viewer rejected by CHECK');

-- owner (migration / SQL editor) can write super_admin
select lives_ok($$update public.user_roles set role = 'super_admin' where user_id = '00000000-0000-0000-0000-0000000000d1'$$, 'owner SQL can promote');
select is((select count(*)::int from public.audit_log where action = 'role.change' and target_id = '00000000-0000-0000-0000-0000000000d1'), 1, 'the promotion wrote an audit_log row');

-- expired and absent JWT
select tests.act_as('00000000-0000-0000-0000-0000000000a1', '{"exp":1,"aal":"aal2"}');
select is((select count(*)::int from public.user_roles), 0, 'expired JWT reads no user_roles rows');
select is((select private.is_super_admin()), false, 'expired JWT is not super_admin');
reset role;
select tests.act_as_no_jwt();
select is((select count(*)::int from public.user_roles), 0, 'authenticated role with no JWT claims reads no rows');
reset role;

select * from finish();
rollback;
