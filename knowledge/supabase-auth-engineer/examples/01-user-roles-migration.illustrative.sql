-- SUPERSEDED (step 11) by the real, tested suite in tests/auth/ and supabase/migrations/. Kept for history; do not copy.
-- ILLUSTRATIVE ONLY. NOT APPLIED ANYWHERE. NOT RUN (no Postgres server in the knowledge-building session).
-- Purpose: show the shape of the step-11 user_roles migration that ADR-0007 and data-architecture.md §3/§5 describe.
-- Patterns follow https://supabase.com/docs/guides/database/postgres/row-level-security (retrieved 2026-12-10):
--   RLS + grants in one migration, policies "to authenticated", (select ...) wrappers, indexed policy columns,
--   security definer helper in an unexposed schema with set search_path = '' and schema-qualified names.
-- The real migration is written by the supabase-auth-engineer in supabase/migrations/ and reviewed by the security engineer.

begin;

-- 1. Unexposed schema for helpers (must NOT be listed under "Exposed schemas" in API settings).
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- 2. Role table. One row per (user, role); roles fixed by a check constraint.
create table public.user_roles (
  user_id    uuid not null references auth.users (id) on delete cascade,
  role       text not null check (role in ('user', 'researcher', 'reviewer', 'super_admin')),  -- exactly the roles that exist (R1-c)
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users (id),
  primary key (user_id, role)          -- leading column user_id is indexed by the PK
);
comment on table public.user_roles is 'App roles. Written only by migration or the secret-key admin RPC (ADR-0007).';

-- 3. RLS on, then remove default client grants, then grant back the minimum.
alter table public.user_roles enable row level security;
revoke all on table public.user_roles from anon, authenticated;
grant select on table public.user_roles to authenticated;   -- rows still filtered by the policy below
-- No insert/update/delete grant to any client role: a signed-in user can never grant themselves a role.

-- 4. Helper: is the caller a super_admin? Reads user_roles as the function owner (postgres, which has bypassrls).
create or replace function private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'super_admin'
  );
$$;
revoke execute on function private.is_super_admin() from public;
grant execute on function private.is_super_admin() to authenticated;

-- 5. Policy: only super_admins may read role rows (data-architecture.md §5). Nobody else sees anything.
create policy user_roles_select_super_admin
  on public.user_roles
  for select
  to authenticated
  using ( (select private.is_super_admin()) );

-- 6. Example of the same helper protecting an admin table (shape only; table created elsewhere).
-- create policy change_proposals_select_super_admin
--   on public.change_proposals for select to authenticated
--   using ( (select private.is_super_admin()) );

-- 7. Bootstrap of the first super_admin is NOT committed here: the owner's user id is supplied at apply time by the
--    manual migration workflow, and the grant is written to audit_log by the admin RPC (ADR-0007).

commit;
