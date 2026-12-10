-- Vera re-check (2026-12-10), new finding V10: private.audit_write's only gate is pg_trigger_depth() > 0. Any role
-- with EXECUTE on it (authenticated, service_role, and since the B3 fix supabase_auth_admin) that can run arbitrary SQL
-- can raise the trigger depth with its OWN trigger (a temp table, or a table it owns) and forge audit rows with any
-- actor and action. The forged rows chain correctly, so verify_audit_chain() reports the log as intact.
-- Not reachable through PostgREST today (no DDL, no dynamic-SQL RPC); reachable by anyone holding a direct database
-- login for one of those roles. Assertions describe CURRENT behaviour (pass = gap present). SHIM, not Supabase.
begin;
set local search_path = public, extensions;
select plan(4);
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

-- authenticated: temp table + pg_temp trigger function
select is(tests.run_as('authenticated', $$
  create temp table v10a (x int);
  create function pg_temp.v10a_f() returns trigger language plpgsql as $b$
  begin
    perform private.audit_write('00000000-0000-0000-0000-0000000000a1', null, 'role.grant', 'user_roles', 'forged', null, '{"forged":"authenticated"}');
    return new;
  end $b$;
  create trigger v10a_t after insert on v10a for each row execute function pg_temp.v10a_f();
  insert into v10a values (1)$$), null,
  'V10 (current behaviour): a direct-SQL authenticated session forges an audit row via its own temp-table trigger');

-- service_role: same pattern
select is(tests.run_as('service_role', $$
  create temp table v10b (x int);
  create function pg_temp.v10b_f() returns trigger language plpgsql as $b$
  begin
    perform private.audit_write(null, 'forged-agent', 'role.change', 'user_roles', 'forged', null, '{"forged":"service_role"}');
    return new;
  end $b$;
  create trigger v10b_t after insert on v10b for each row execute function pg_temp.v10b_f();
  insert into v10b values (1)$$), null,
  'V10 (current behaviour): a direct-SQL service_role session forges an audit row the same way');

select is((select count(*)::int from public.audit_log where target_id = 'forged'), 2, 'V10: both forged rows are in the log');
select is((select private.verify_audit_chain()), null::bigint, 'V10: the hash chain still verifies (forgery is not tampering)');
select * from finish();
rollback;
