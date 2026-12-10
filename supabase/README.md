# supabase/ (step 11)

Nothing here has been applied to the live Supabase project. Tests ran only against a local PostgreSQL 16 with a Supabase
shim (`tests/auth/run_local.sh`). Migrations reach production only through the reviewed migration workflow (ADR-0010,
deployment-architecture section 2); the owner may instead paste them in order into the SQL editor.

## Migrations (apply in order)
| File | Creates |
|---|---|
| `20261210120100_roles_and_helpers.sql` | `private` schema; `user_roles` (one role per user: user, researcher, reviewer, super_admin); helpers `current_uid`, `has_role`, `is_super_admin`, `aal2`, `is_super_admin_mfa`; C1 trigger |
| `20261210120200_audit_log.sql` | `audit_log` (append-only, sha256 hash chain), `audit_append` (server key only), `verify_audit_chain`, audit trigger on `user_roles` |
| `20261210120300_profiles_and_signup.sql` | `profiles` (display data only), sign-up trigger (profile + literal `user` role) |
| `20261210120400_app_settings.sql` | `app_settings` singleton, fail-closed flags, S9 trigger |
| `20261210120500_submissions.sql` | `submissions` and its policies and guard trigger |

Manual, owner only (the ONLY ways to write `user_roles`; a trigger rejects every other writer, the secret key included):
`manual/promote-super-admin.sql` and `manual/set-role.sql` (researcher, reviewer, or back to user). Both are run by
`tests/auth/manual_scripts.sh` as part of `run_local.sh`.

## Rules every table here follows (and every later table must)
RLS enabled and forced; grants revoked from PUBLIC, anon, authenticated, service_role then re-granted explicitly;
policies `TO authenticated` with an explicit role list (`private.has_role(array[...])`), never `true`, never a negative
role test; trigger functions SECURITY INVOKER; SECURITY DEFINER functions pin `search_path = ''`; EXECUTE revoked from
PUBLIC on every function. `tests/auth/01_catalog.sql` fails if a later migration breaks any of this.

## Deferred (do NOT create before the step that needs them; ADR-0010 section 8)
Step 12B workspace and agent tables: `projects`, `saved_sources`, `notes`, `agent_conversations`, `agent_messages`,
`agent_jobs`, `agent_job_artifacts`, `fetched_documents`, `change_proposals`, `rate_limit_counters`.
Pattern each must follow:
- user-owned rows (`projects`, `saved_sources`, `notes`): `owner_id uuid not null default auth.uid()`; policies
  `TO authenticated` with `owner_id = (select private.current_uid())` and an explicit role list for the role that may
  write (R1-a); a two-user isolation test; `WITH CHECK` on insert and update; index `owner_id`.
- admin-only tables (`agent_*`, `fetched_documents`, `change_proposals`): no grants to `anon`; `authenticated` select
  only through `(select private.is_super_admin())`; writes by the server key or `super_admin` RPCs that check
  `is_super_admin_mfa()`, recent sign-in and write `audit_log`; RPCs live in `private` or have EXECUTE revoked from
  PUBLIC, anon, authenticated (S4); no Realtime until tested (ADR-0017 item 7).
- `app_settings_guard()` must be redefined in the 12B migration to cancel non-terminal `agent_jobs` and fail approved
  proposals without a PR on true -> false (ADR-0015 item 3), with a pgTAP test. Not done now: no `agent_jobs` table.
- ADR-0020 (publication RPCs, publication trigger, `publication_owner`, C4-C9) applies when `sources`, `claims` (with
  `review_status`) are created; not built at step 11.

## Not enforced yet (marked)
- Vera C2 second half (MFA factor at least 7 days old) and C9 (`amr` timestamp plus a live `auth.sessions` row):
  waits for the publication RPCs; claim and column names are unverified. Done now: `aal2` required for super_admin
  writes via `is_super_admin_mfa()` (flag `app_settings.require_mfa_super_admin`, owner-changeable only).
- Supabase-specific facts not verifiable offline (supabase.com was not reachable): that the migration role holds
  BYPASSRLS (migration 1 asserts it and stops otherwise), that `supabase_auth_admin` is the role firing the
  `auth.users` trigger, and the default function privileges. See the hand-off for the list.

## Applied to the live project (2026-12-10)

Applied by the main session with the owner's approval to "Climate Research Observatory" (ref `falvyfrlmeeztvxnhswc`,
Postgres 17.12; the local tests ran on Postgres 16). Supabase recorded the migrations under its own version numbers:

| Repo file | Live version | Name |
|---|---|---|
| 20261210120100_roles_and_helpers.sql | 20261210155234 | roles_and_helpers |
| 20261210120200_audit_log.sql | 20261210155446 | audit_log |
| 20261210120300_profiles_and_signup.sql | 20261210155542 | profiles_and_signup |
| 20261210120400_app_settings.sql | 20261210155559 | app_settings |
| 20261210120500_submissions.sql | 20261210155711 | submissions |

The SQL applied is byte-identical to the repo files (their header comment "Not applied to any live project" predates this).

Checked on the live project after applying:
- Preconditions: migration role `postgres` has BYPASSRLS; `supabase_auth_admin` exists; no prior trigger on auth.users.
- Security advisor: no lints. RLS enabled and forced on all 5 public tables. `anon` can execute 0 functions in
  public/private. No SECURITY DEFINER trigger function of ours (the 3 found belong to Supabase's `storage` schema).
- Size: our schemas 168 kB; whole database 11 MB (Free plan limit 500 MB; ADR-0010).
- Live smoke test in one transaction that was rolled back (nothing kept): a sign-up with metadata `role: super_admin`
  got role `user` and a profile; self-promotion through the `authenticated` role was blocked (42501); the user saw only
  their own role row; `service_role` could not change a role (42501). Afterwards: 0 users, 0 roles, 0 audit rows,
  1 settings row (agents off).
- NOT yet done (security K1): the full pgTAP suite against the real stack (pgTAP is not installed on the live project), a
  real sign-up through Supabase Auth, Google sign-in, and deletion through Auth. Do these before a second account exists.
