-- ============================================================================================================
-- SHIM, NOT SUPABASE. A minimal stand-in so the step-11 migrations can run in a plain local PostgreSQL 16.
-- It reproduces only what the migrations and tests touch:
--   * roles anon, authenticated, service_role (service_role has BYPASSRLS, as documented for Supabase)
--   * schema auth with a cut-down auth.users, and auth.uid()/auth.jwt()/auth.role() reading request.jwt.claims
--     (and the older request.jwt.claim.sub setting)
--   * Supabase-style default privileges: new tables, sequences and functions in public are granted to
--     anon/authenticated/service_role, so that the migrations' explicit REVOKEs are actually exercised.
-- It does NOT reproduce: PostgREST, GoTrue, JWT signature/expiry checks, the real auth.users columns and triggers,
-- the supabase_* roles, Realtime, or any managed-platform behaviour. Results from this shim are not results from
-- the Supabase project.
-- The migration role in tests is the cluster superuser "postgres" (superuser bypasses RLS; real Supabase postgres
-- is assumed to hold BYPASSRLS, which migration 1 asserts).
-- ============================================================================================================
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role supabase_auth_admin nologin;
create role service_role nologin noinherit bypassrls;
grant anon, authenticated, service_role to postgres;

create schema auth;
grant usage on schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;

create table auth.users (
  id                  uuid primary key default gen_random_uuid(),
  email               text unique,
  raw_user_meta_data  jsonb not null default '{}'::jsonb,
  raw_app_meta_data   jsonb not null default '{}'::jsonb,
  email_confirmed_at  timestamptz,
  deleted_at          timestamptz,
  created_at          timestamptz not null default now()
);

create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
$$;
create function auth.uid() returns uuid language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''),
                  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid
$$;
create function auth.role() returns text language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''),
                  (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'))::text
$$;
grant execute on function auth.jwt(), auth.uid(), auth.role() to anon, authenticated, service_role;

alter default privileges for role postgres in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant execute on functions to anon, authenticated, service_role;

create schema extensions;
grant usage on schema extensions to anon, authenticated, service_role;   -- as on Supabase
create extension pgtap with schema extensions;
