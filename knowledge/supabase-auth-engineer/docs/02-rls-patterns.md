---
title: Row Level Security patterns that Supabase documents, and the ones we use
agent: supabase-auth-engineer
sources:
  - {url: "https://supabase.com/docs/guides/database/postgres/row-level-security", retrieved: "2026-12-10", institution: "Supabase (page marked \"Updated Dec 7, 2026\")"}
  - {url: "https://supabase.com/docs/guides/database/postgres/custom-claims-and-role-based-access-control-rbac", retrieved: "2026-12-10", institution: "Supabase (redirects to /docs/guides/api/custom-claims-and-role-based-access-control-rbac; \"Updated Nov 26, 2026\")"}
summary: Enable RLS and set grants in the same migration; name the role with TO authenticated; wrap auth.uid() and helper calls in (select ...) so they are evaluated once per statement; index policy columns; put security definer helpers in an unexposed schema with set search_path = ''.
related: [docs/architecture/data-architecture.md §3 §5, docs/01-api-keys-and-server-verification.md, docs/04-pgtap-testing.md, examples/01-user-roles-migration.illustrative.sql, .claude/skills/postgis-database/SKILL.md]
---

# RLS patterns

## What the documentation says (read 2026-12-10)

1. **Every table in an exposed schema needs RLS.** "A table in an exposed schema without RLS is readable and writable by any
   role with a grant on it." On projects that still grant `anon` and `authenticated` by default, revoke those grants;
   "Adding policies doesn't remove them." Once RLS is on, nothing is reachable with a publishable key until a policy allows it.
2. **Grants and RLS in the same migration**, in the order: enable RLS, `revoke all ... from anon, authenticated`, grant back
   only what each role needs, then write and run the table's test file.
3. **Name the role.** A policy with no `to` clause applies to `public`, which includes `anon`. Use `to authenticated`.
4. **`(select auth.uid())`, not `auth.uid()`.** Wrapping "causes an `initPlan` to be run by the Postgres optimizer, which
   allows it to 'cache' the results per-statement, rather than calling the function on each row." Works for `auth.uid()`,
   `auth.jwt()` and security definer helpers; only valid when the result does not depend on row data.
5. **`auth.uid()` is null for any request without a `sub` claim** (every `anon` request). Never write
   `auth.uid() is null or ...`: that branch returns every row to unauthenticated callers.
6. **UPDATE needs both clauses.** `using` picks which existing rows may change; `with check` constrains the resulting row
   (stops a user from reassigning `user_id`).
7. **Index every policy filter column**, as the leading column of a btree index. A composite primary key indexes only its
   first column.
8. **Security definer helpers** read another table without that table's RLS: `security definer`, `set search_path = ''`,
   every name schema-qualified. "Without a pinned `search_path`, a caller can point an unqualified name at their own object
   and run it with the function owner's privileges." Never create one in an exposed schema: it becomes callable over the
   Data API with the creator's privileges. The docs' example uses schema `private`, `revoke execute ... from public`, then
   grants usage/execute to `authenticated`.
9. **Do not authorize from `raw_user_meta_data`** (user-editable via `updateUser`); `raw_app_meta_data` is not user-editable.
   JWT claims are only as fresh as the token: a role change is not seen by `auth.jwt()` until refresh.
10. **Views bypass RLS by default** (created as `postgres`); on Postgres 15+ use `with (security_invoker = true)`.
11. **Recursive policies** (table A's policy reads B, B's reads A) fail with `42P17`; break the cycle with a definer helper.
12. **MFA** can be enforced in a restrictive policy with `(select auth.jwt()->>'aal') = 'aal2'`.

### Role tables in Supabase's RBAC guide
The guide's `public.user_roles (id, user_id references auth.users on delete cascade, role app_role, unique (user_id, role))`
has RLS on and **no policy for `anon` or `authenticated`**, so nothing reads it directly; an `authorize()` function that is
`security definer set search_path = ''` does the lookup. The guide then copies the role into the JWT with a Custom Access
Token Hook.

## Our choice (and why we do not use the JWT-claim hook)
- ADR-0007 and the supabase-auth skill require the role to be read **from the database on every request**, because a role
  in a JWT stays valid until the token refreshes (point 9). So: no custom access token hook for authorization; the helper
  `private.is_super_admin()` reads `public.user_roles` live.
- data-architecture.md §5 says `user_roles` is selectable by `super_admin` only and writable only via migration or the
  secret-key admin path. That matches "no grant to `authenticated` except through the helper".
- Our roles (step-10 decisions, see docs/05): `user` (default), `researcher`, `reviewer`, `super_admin` (ADR-0007,
  ADR-0017). data-architecture.md §3 still lists `editor`/`viewer`; that is superseded. The RBAC guide's permission table
  (`role_permissions`) is not needed at our size; add it only if roles multiply.

## Limitations
- The RLS page is long; this note covers the parts that apply here. Performance numbers are on a separate page
  ("Row Level Security performance") that was not read this session.
- Policy semantics depend on Postgres version (e.g. `security_invoker` views need 15+). Our project's Postgres major version
  was not checked this session.

## How this applies to the Observatory
- Admin tables (`agent_*`, `change_proposals`, `audit_log`, `app_settings`, `user_roles`, `fetched_documents`):
  `revoke all from anon, authenticated`; grant `select` to `authenticated`; one `to authenticated using ((select private.is_super_admin()))`
  select policy; writes only through RPCs or the secret-key server path.
- Public research tables (`tract_metrics`, published `sources`/`claims`): select for `anon` and `authenticated`, no writes.
- Every policy has a pgTAP file (docs/04-pgtap-testing.md).
