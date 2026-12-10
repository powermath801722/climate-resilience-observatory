-- Test helpers (schema "tests"). Loaded once by run_local.sh as the superuser, after the migrations.
-- Not part of the product schema; never shipped to Supabase.
create schema tests;
grant usage on schema tests to anon, authenticated, service_role;

-- Create a user the way sign-up does (the trigger adds profile + 'user' role). Returns the id.
create function tests.make_user(p_email text, p_meta jsonb default '{}', p_app_meta jsonb default '{}',
                                p_id uuid default gen_random_uuid()) returns uuid
language sql as $$
  insert into auth.users (id, email, raw_user_meta_data, raw_app_meta_data, email_confirmed_at)
  values (p_id, p_email, p_meta, p_app_meta, now()) returning id
$$;

-- Create a user and set its role as the owner would (owner SQL is allowed to write any role).
create function tests.make_user_with_role(p_email text, p_role text, p_id uuid) returns uuid
language plpgsql as $$
declare uid uuid;
begin
  uid := tests.make_user(p_email, '{}', '{}', p_id);
  update public.user_roles set role = p_role where user_id = uid;
  return uid;
end $$;

-- Act as a signed-in user: set claims and switch role. Call as the superuser; undo with: reset role;
-- p_extra is merged into the claims (e.g. '{"aal":"aal2"}' or '{"exp": 1}').
create function tests.act_as(p_uid uuid, p_extra jsonb default '{}') returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    (jsonb_build_object('sub', p_uid, 'role', 'authenticated', 'aal', 'aal1',
                        'exp', extract(epoch from now())::bigint + 3600) || p_extra)::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

create function tests.act_as_anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('role', 'anon', true);
end $$;

create function tests.act_as_service() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
  perform set_config('role', 'service_role', true);
end $$;

-- No JWT at all, role authenticated (a request that reached the database without claims).
create function tests.act_as_no_jwt() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'authenticated', true);
end $$;

-- Rows affected by a statement, run with the caller's current role (RLS filters show up as 0).
create function tests.affected(p_sql text) returns int language plpgsql as $$
declare n int;
begin execute p_sql; get diagnostics n = row_count; return n; end $$;

-- Act as service_role but with an arbitrary JWT role claim (to test the audit_append guard).
create function tests.act_as_service_with_claims(p_claims jsonb) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', p_claims::text, true);
  perform set_config('role', 'service_role', true);
end $$;
