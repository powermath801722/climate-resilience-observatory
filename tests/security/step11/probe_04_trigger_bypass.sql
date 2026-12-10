-- Vera C5 (step 11): the C1 guard, audit immutability and the review guard are triggers; anyone who can switch triggers
-- off can bypass them. SHIM, not Supabase: on the live project, whether service_role (or postgres) may SET
-- session_replication_role is UNVERIFIED, so these assertions must be re-run on a real Supabase stack.
begin;
set local search_path = public, extensions;
select plan(4);
select tests.make_user_with_role('usr@test.invalid', 'user', '00000000-0000-0000-0000-0000000000d1');

select tests.act_as_service();
select throws_ok($$set session_replication_role = replica$$, '42501', null,
  'C5: service_role cannot set session_replication_role (would silence the C1 trigger)');
select throws_ok($$alter table public.user_roles disable trigger user_roles_guard$$, '42501', null,
  'C5: service_role cannot disable the C1 trigger');
-- Not testable in the shim: SET ROLE is checked against session_user, which is the superuser here (on Supabase it is
-- authenticator, UNVERIFIED). Whether service_role can reach the owner role must be checked on a real Supabase stack.
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000d1');
select throws_ok($$set session_replication_role = replica$$, '42501', null,
  'C5: authenticated cannot set session_replication_role');
reset role;

-- Defence-in-depth check: which step-11 guard triggers would still fire in replica mode (ENABLE ALWAYS)? Today none.
select is((select count(*)::int from pg_trigger t where not t.tgisinternal and t.tgenabled = 'A'
           and t.tgname in ('user_roles_guard','audit_log_no_change','audit_log_no_truncate','submissions_guard')), 0,
  'hardening H1 (current behaviour): no guard trigger is ENABLE ALWAYS, so a session in replica mode skips all of them');
select * from finish();
rollback;
