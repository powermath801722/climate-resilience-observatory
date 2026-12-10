-- Step 11, migration 1 of 5: roles, helpers, user_roles.
-- Decisions: ADR-0007 (roles in user_roles), ADR-0017 (deny by default, researcher/reviewer get only what step 11
-- grants), Vera R1-a (explicit role lists), R1-b (default role set server-side), R1-c (CHECK lists the roles that
-- exist), step-10 follow-up C1 (super_admin rows writable by the table owner only).
-- B1 (security review 2026-12-10): ONLY the table owner (migrations, the owner's SQL editor scripts in supabase/manual/)
-- writes user_roles, for every role. The secret key can read it (authorize.mjs) and nothing more.
-- Not applied to any live project. Applied only to a local throwaway cluster by tests/auth/run_local.sh.

-- Fail loudly, not silently: every table here uses FORCE ROW LEVEL SECURITY, so the migration role must bypass RLS or
-- the SECURITY DEFINER helpers would see zero rows (sign-ups and role checks would fail closed with no message).
do $$
begin
  if not exists (select 1 from pg_roles where rolname = current_user and (rolbypassrls or rolsuper)) then
    raise exception 'migration role "%" needs BYPASSRLS (or superuser): FORCE ROW LEVEL SECURITY would block the definer helpers', current_user;
  end if;
end $$;

create schema if not exists private;                       -- not an exposed schema: never add it to the API
revoke all on schema private from public, anon, authenticated, service_role;
grant usage on schema private to authenticated, service_role;   -- policies call helpers as the caller; invoker triggers call audit_write

-- ---------------------------------------------------------------------------------------------------------------
-- user_roles: one row per user (single role). Every role change is made only by migrations or the owner's SQL scripts
-- (supabase/manual/); the server key is read-only; never written by anon or authenticated (sign-up inserts 'user' only).
-- ---------------------------------------------------------------------------------------------------------------
create table public.user_roles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       text not null default 'user',
  granted_at timestamptz not null default now(),
  constraint user_roles_role_check check (role in ('user', 'researcher', 'reviewer', 'super_admin'))   -- R1-c
);
comment on table public.user_roles is 'Authoritative role per user. No role column on profiles; never read roles from JWT or user_metadata.';

alter table public.user_roles enable row level security;
alter table public.user_roles force row level security;
revoke all on table public.user_roles from public, anon, authenticated, service_role;
grant select on table public.user_roles to authenticated;                      -- rows limited by policy below
grant select on table public.user_roles to service_role;                       -- read only: promotion is owner SQL only

-- ---------------------------------------------------------------------------------------------------------------
-- Helpers (private schema; EXECUTE for authenticated only, because RLS policies evaluate them as the caller).
-- ---------------------------------------------------------------------------------------------------------------

-- The caller's user id, or null when there is no JWT, no sub, or the token's exp is in the past. PostgREST already
-- rejects expired tokens; this makes the database fail closed if one ever reaches it.
create function private.current_uid() returns uuid
language sql stable security invoker set search_path = ''
as $$
  select case
    when (select auth.jwt() ->> 'exp') is not null
         and ((select auth.jwt() ->> 'exp')::numeric) <= extract(epoch from now()) then null
    else (select auth.uid())
  end
$$;

-- True when the caller's role row (read live from user_roles, never from the JWT) is in the explicit list.
create function private.has_role(allowed text[]) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select private.current_uid()) and ur.role = any (allowed)
  )
$$;

create function private.is_super_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select (select private.has_role(array['super_admin'])) $$;

-- The authenticator assurance level claim of the caller's JWT (docs: auth.jwt()->>'aal' = 'aal2').
create function private.aal2() returns boolean
language sql stable security invoker set search_path = ''
as $$ select coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2' $$;

-- super_admin, and (while app_settings.require_mfa_super_admin is true, the default) signed in with MFA (aal2).
-- Used by super_admin WRITE policies. Missing settings row means MFA required. This is the part of Vera's C2 that
-- SQL can enforce; factor age and sign-in recency (C9) wait for the publication RPCs.
create function private.is_super_admin_mfa() returns boolean
language plpgsql stable security definer set search_path = ''
as $$
declare need_mfa boolean;
begin
  if not (select private.has_role(array['super_admin'])) then return false; end if;
  select s.require_mfa_super_admin into need_mfa from public.app_settings s limit 1;
  return coalesce(need_mfa, true) is false or (select private.aal2());
exception when undefined_table then
  return (select private.aal2());                           -- app_settings not created yet (during migration 1)
end $$;

do $$
declare f text;
begin
  foreach f in array array['private.current_uid()', 'private.has_role(text[])', 'private.is_super_admin()',
                           'private.aal2()', 'private.is_super_admin_mfa()'] loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- ---------------------------------------------------------------------------------------------------------------
-- Policies: read your own row, or everything if super_admin. No insert/update/delete policy exists for any API role.
-- ---------------------------------------------------------------------------------------------------------------
create policy user_roles_select on public.user_roles for select to authenticated
  using (user_id = (select private.current_uid()) or (select private.has_role(array['super_admin'])));

-- ---------------------------------------------------------------------------------------------------------------
-- C1 + B1: every insert, update or delete on user_roles must run as the table owner (migrations, the owner's SQL
-- editor), except the sign-up insert of the literal role 'user'. This holds even if a grant regresses (defence in
-- depth). SECURITY INVOKER on purpose: current_user must be the caller. Cascade deletes from auth.users run as the
-- table owner and pass.
-- ---------------------------------------------------------------------------------------------------------------
create function private.guard_user_roles() returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare owner_name name;
begin
  select pg_get_userbyid(c.relowner) into owner_name from pg_catalog.pg_class c where c.oid = 'public.user_roles'::regclass;
  if current_user <> owner_name and not (tg_op = 'INSERT' and new.role = 'user') then
    raise exception 'user_roles is written by migrations or owner SQL only' using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' and new.user_id <> old.user_id then
    raise exception 'user_id is immutable' using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
revoke all on function private.guard_user_roles() from public, anon, authenticated, service_role;

create trigger user_roles_guard before insert or update or delete on public.user_roles
  for each row execute function private.guard_user_roles();
