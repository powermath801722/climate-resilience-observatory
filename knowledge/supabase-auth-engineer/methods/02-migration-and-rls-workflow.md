---
title: Writing an auth/RLS migration in this project
agent: supabase-auth-engineer
sources:
  - {url: "https://supabase.com/docs/guides/database/postgres/row-level-security", retrieved: "2026-12-10", institution: "Supabase"}
  - {url: "https://supabase.com/docs/guides/database/testing", retrieved: "2026-12-10", institution: "Supabase"}
summary: Checklist for any migration that touches auth, roles or policies, from ADR-0010 budget check to pgTAP proof and the manual migration workflow.
related: [docs/02-rls-patterns.md, docs/04-pgtap-testing.md, examples/01-user-roles-migration.illustrative.sql, docs/architecture/decisions/ADR-0010-supabase-free-plan-budget.md, docs/architecture/deployment-architecture.md §2]
---

# Migration and RLS workflow

1. **Budget gate (ADR-0010).** One project only; schema work starts at step 11; small relational data only. A role table
   is a few rows; no concern, but still record `pg_database_size` after applying (postgis-database skill step 8).
2. **Write SQL in `supabase/migrations/<timestamp>_<name>.sql`.** In one migration per table: create table, `enable row level
   security`, `revoke all ... from anon, authenticated`, the minimal grants, policies `to authenticated` (or `anon` for
   public research tables) using `(select ...)` wrappers, and indexes on policy columns (docs/02).
3. **Helpers** go in schema `private` (not exposed), `security definer`, `set search_path = ''`, fully qualified names,
   `stable`, `revoke execute from public`, explicit `grant execute to authenticated` only if policies call them.
4. **No role grants from the browser, ever.** `super_admin` is granted by a migration (bootstrap, for the owner's user id
   supplied at apply time, not committed) or by an admin RPC that also writes `audit_log` (ADR-0007).
5. **Tests in the same PR:** `supabase/tests/<table>_rls_test.sql` (docs/04). Run `supabase test db` locally and paste the
   real output (command, date, pass/fail counts) in the hand-off. If it was not run, say "not run" (automated-testing skill).
6. **Advisors.** After applying to the dev project, check the Supabase security advisor (it flags e.g. RLS disabled,
   PostGIS in `public`); paste findings. (Advisor rule names not verified this session.)
7. **Review:** security-engineer (Vera) and qa-accessibility-engineer (Quinn). Production apply only through the manual
   `workflow_dispatch` migration workflow with a required reviewer; never from the app or by an agent (`supabase/**` is on
   the in-app deny list).
8. **Record** the size check and date in the hand-off for the orchestrator to put in docs/STATUS.md.
