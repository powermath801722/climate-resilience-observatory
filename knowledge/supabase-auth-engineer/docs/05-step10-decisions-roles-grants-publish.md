---
title: Step-10 decisions Sol must implement at step 11 (roles, grants, super_admin, MFA, kill switch, publish, tests)
agent: supabase-auth-engineer
sources:
  - {url: "https://supabase.com/docs/guides/database/postgres/row-level-security", retrieved: "2026-12-10", institution: "Supabase (read earlier on 2026-12-10, see docs/02; not re-read for this note)"}
summary: One checklist that maps each step-10 decision (ADR-0007, 0012, 0017, 0020; security R1-b, S4, C1, C2) to the control, the pgTAP proof and what is still unverified; all platform claims here are UNVERIFIED because supabase.com did not resolve on 2026-12-10.
related: [docs/02-rls-patterns.md, docs/04-pgtap-testing.md, methods/03-step10-test-matrix.md, docs/security/step10-followup-review-2026-12-10.md, docs/security/design-review-security-review-2026-12-10.md, docs/qa/test-strategy.md]
---

# Step-10 decisions for step 11

**Evidence status.** Project decisions below are quoted from repository files read on 2026-12-10. Every statement about
Supabase or PostgreSQL behaviour is **UNVERIFIED**: a WebFetch of supabase.com failed with `ENOTFOUND` in this session
(the host is on the docs allow-list but not in the session's network). docs/02 facts were read earlier the same day and
are marked there. Re-read the official page before relying on any UNVERIFIED line, and record the date.

## 1. Roles (ADR-0007, ADR-0017, BUILD-PLAN "Step 11 roles")
- Roles: `user` (default), `researcher`, `reviewer`, `super_admin`, in `public.user_roles`. This replaces the old
  `super_admin/editor/viewer` list in data-architecture §3 and in `examples/01` and `examples/02` (examples 01 and 02 now use the four roles; they remain illustrative and unrun).
- R1-c: the `CHECK` on `user_roles.role` lists exactly the roles that exist (the four above), nothing else.
- ADR-0017 item 2: `user`, `researcher`, `reviewer` gain **no** right on agent, approval, admin or publication routes or
  RPCs until a new ADR lists them. Only `super_admin` is allowed; every other or unknown role is 403.
- R1-a: every policy or RPC check beyond public read names an explicit allow-set. Never `role <> 'user'`; no write policy
  on `authenticated` without a role check.
- The role is read from the database on every request (docs/02, our choice). No custom access token hook for authorization.
- qa test-strategy §4.2 still says `researcher` and `reviewer` are "not created so not tested"; once step 11 creates
  them, tests must include them (ADR-0017 item 6 matrix). Flag to Quinn.

## 2. Default role is set server-side (security R1-b)
- A `SECURITY DEFINER` trigger on `auth.users` insert with `set search_path = ''` that inserts `(new.id, 'user')` as a
  literal, or a column default. It never reads `raw_user_meta_data` or `user_metadata` (client-supplied at sign-up;
  docs/02 point 9). `profiles` has no role column.
- pgTAP: sign up with `{"role":"super_admin"}` in the metadata; assert the resulting `user_roles` row is `user` and no
  `super_admin` row exists.
- UNVERIFIED: that a trigger on `auth.users` is the documented pattern and what privileges the creating role needs; the
  "Managing user data" page was not read.

## 3. EXECUTE grants and definer functions (S4, ADR-0017 item 6)
- Rule (holds whichever way the platform facts turn out): `REVOKE EXECUTE ON FUNCTION ... FROM PUBLIC, anon,
  authenticated` on every function, then grant only what is intended.
  - Worker and queue RPCs (`claim_job`, `dispatch_candidates`, checkpoint, finish, requeue): unexposed schema, or revoke
    from `PUBLIC, anon, authenticated` and grant to the server role only.
  - Browser-callable `super_admin` RPCs: `SECURITY DEFINER`, `SET search_path = ''`, role check and any recent-sign-in
    check **inside** the function; grant to `authenticated` only.
  - Only `tracts_containing` and `tracts_in_bbox` (ADR-0018) are granted to `anon`; read-only, `STABLE`.
- UNVERIFIED (Vera, from memory, ADR-0017 item 6): new functions are executable by `PUBLIC` by default; Supabase exposes
  functions in exposed schemas through its API. Re-read the PostgreSQL GRANT page and the Supabase database-functions
  page at step 11 and write the date here.
- `REVOKE ... FROM PUBLIC` alone is not enough if `anon`/`authenticated` hold direct grants (default privileges on
  Supabase are UNVERIFIED); name all three roles, then check `has_function_privilege` in pgTAP.
- Catalog test: every `security definer` function has a `search_path` entry in `pg_proc.proconfig` (test-strategy §4.2,
  catalog test 3).

## 4. `super_admin` rows only by migration or owner SQL (review C1)
- A trigger on `user_roles` rejects insert, update and delete of a `super_admin` row unless it runs as the migration
  owner role. The secret key (`service_role`) cannot grant it. pgTAP: a `service_role` insert fails; a non-admin insert
  into their own row fails (no grant, `42501`).
- Bootstrap: owner user id supplied at apply time, never committed (methods/02 step 4).
- Residual (review R-a, F1): a person holding the secret key, or the dashboard SQL editor (database owner, UNVERIFIED), is
  outside these controls. Do not write text that says otherwise.

## 5. MFA and `aal` (review C2, C9; STATUS decision 3)
- MFA (`aal2`) is **required** for the publication RPCs whatever the general sign-in decision. Also reject a caller whose
  verified factor is under 7 days old (UNVERIFIED column: `auth.mfa_factors.created_at`).
- Restrictive policy form from the RLS page (docs/02 point 12): `(select auth.jwt()->>'aal') = 'aal2'`.
  Read earlier 2026-12-10; the dedicated MFA page was **not** read.
- "Recent sign-in" is **not** `iat` (refresh re-issues tokens; UNVERIFIED). Use the `amr` timestamp (most recent `totp`
  entry within N minutes, owner sets N, suggested 15) plus a live `auth.sessions` row for `session_id`. Claim names
  `amr`, `aal`, `session_id` and the `auth.sessions` shape are UNVERIFIED: confirm on the local stack and record them in
  ADR-0017 item 6 before the migrations. If a claim is missing the RPC fails closed.

## 6. Kill switch before auth (ADR-0012)
- Function order: rate limit, `ENV_OK` (exact string `true`, else `503 {"error":"unavailable"}` with no Auth or database
  call), verify JWT (401), role from `user_roles` (403, flag not revealed), database flags (503 disabled), daily limit
  (429), validation (400), work. Resolves open question 3 in `open-questions.md`: **ENV_OK first**, then authentication.
- methods/01 now follows this order (updated 2026-12-10); the owner-only secure-development skill text is for the
  agent-builder to propose. `exempt` is only `admin-kill-switch` (still `super_admin`), with the
  S10 malformed-bearer pre-filter before any Auth call. `public` weather proxies follow ADR-0017 item 4.
- Database flags live in `app_settings`; only `super_admin` RPCs write them; S9 trigger and resume RPC are in ADR-0015.

## 7. Publish enforcement (ADR-0020, review C1-C10)
- Public states (`published`, `superseded`, `retracted`, `withdrawn`) are reachable only through `publish_records`,
  `retract_record`, `withdraw_record`. Checks inside: JWT `role` is `authenticated`, `auth.uid()` not null,
  `is_super_admin()`, recent sign-in and `aal2` (C2), rows are `ready`, caller is not the submitter, `verification <>
  'unverified'`; then `audit_log` through the insert-only function.
- Review conditions that change ADR-0020's draft: trigger also `BEFORE DELETE`, `TRUNCATE` revoked (C5); expected
  `content_sha256` per id, and a `ready` row returns to `in_review` on content change (C6); no dynamic SQL from a
  `table` argument, one function per table (C7); only the browser calls publication RPCs, functions never forward the
  user JWT to PostgREST (C8); replace or back the GUC marker with a `NOLOGIN` function owner such as
  `publication_owner` and test `current_user` (C4; PostgreSQL behaviour UNVERIFIED, from memory).
- pgTAP additions: information_schema scan asserting the trigger on every table with a `review_status` column (F8);
  `service_role` owns none of the tables and cannot set `session_replication_role` (C5).

## 8. What this note does not settle
Which claims exist, the Postgres version, default privileges, and whether the secret key can reach the Auth admin API.
See `open-questions.md`.
