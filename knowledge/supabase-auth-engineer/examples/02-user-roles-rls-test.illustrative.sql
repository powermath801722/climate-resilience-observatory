-- SUPERSEDED (step 11) by the real, tested suite in tests/auth/ and supabase/migrations/. Kept for history; do not copy.
-- ILLUSTRATIVE pgTAP SKETCH. NOT RUN. Pairs with 01-user-roles-migration.illustrative.sql.
-- Real location would be supabase/tests/user_roles_rls_test.sql, run with `supabase test db` on the local stack.
-- Impersonation pattern from https://supabase.com/docs/guides/database/postgres/row-level-security (retrieved 2026-12-10).
-- Open point (docs/04-pgtap-testing.md): confirm that request.jwt.claim.sub drives auth.uid() on our CLI version.
-- UUIDs below are SYNTHETIC test identities.

begin;
select plan(7);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'admin@example.test'),
  ('22222222-2222-2222-2222-222222222222', 'user@example.test');
insert into public.user_roles (user_id, role) values
  ('11111111-1111-1111-1111-111111111111', 'super_admin'),
  ('22222222-2222-2222-2222-222222222222', 'user');

-- RLS is actually on.
select is(
  (select relrowsecurity from pg_class where oid = 'public.user_roles'::regclass),
  true,
  'RLS is enabled on user_roles'
);

-- anon: no grant at all, so the request fails before any policy (42501).
set local role anon;
select throws_ok($$ select * from public.user_roles $$, '42501', null, 'anon cannot read user_roles');

-- user: has the select grant, but the policy returns no rows.
set local role authenticated;
set local request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
select is((select count(*)::int from public.user_roles), 0, 'user sees no role rows');
select is((select private.is_super_admin()), false, 'helper says user is not super_admin');

-- user cannot grant themselves super_admin: no insert grant (42501).
select throws_ok(
  $$ insert into public.user_roles (user_id, role)
     values ('22222222-2222-2222-2222-222222222222', 'super_admin') $$,
  '42501', null, 'user cannot insert a role'
);

-- super_admin: sees both rows; still cannot write through the client role.
set local request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select is((select count(*)::int from public.user_roles), 2, 'super_admin reads all role rows');
select throws_ok(
  $$ delete from public.user_roles where user_id = '22222222-2222-2222-2222-222222222222' $$,
  '42501', null, 'even super_admin cannot delete roles through the authenticated role'
);

select * from finish();
rollback;
