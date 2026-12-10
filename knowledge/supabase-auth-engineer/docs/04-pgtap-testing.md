---
title: Testing RLS with pgTAP and the Supabase CLI
agent: supabase-auth-engineer
sources:
  - {url: "https://supabase.com/docs/guides/database/testing", retrieved: "2026-12-10", institution: "Supabase (page marked \"Updated Nov 18, 2026\")"}
  - {url: "https://supabase.com/docs/guides/database/postgres/row-level-security", retrieved: "2026-12-10", institution: "Supabase (sections \"Policy tests\", \"Run the test suite\")"}
summary: SQL tests live in supabase/tests/, use pgTAP, run with `supabase test db` against the local stack, wrap each file in begin/rollback, and impersonate roles with set local role plus request.jwt.claim.sub.
related: [examples/02-user-roles-rls-test.illustrative.sql, docs/02-rls-patterns.md, .claude/skills/automated-testing/SKILL.md, docs/architecture/decisions/ADR-0008-testing-and-accessibility-gate.md]
---

# Testing RLS with pgTAP

## What the documentation says (read 2026-12-10)
- Two approaches: client-library tests in the app's language, or SQL tests through the Supabase CLI (minimum CLI v1.11.4).
- Files: `supabase/tests/database/*.sql` (testing guide) or `supabase/tests/<table>_rls_test.sql` (RLS page). Create with
  `supabase test new <table>_rls`; run with `supabase test db`. Every file uses pgTAP.
- Shape: `begin; select plan(n); ... select * from finish(); rollback;` so nothing persists.
- Impersonation in the RLS page's example: `set local role anon;` then `throws_ok(..., '42501', ...)` (no grant);
  `set local role authenticated; set local request.jwt.claim.sub = '<uuid>';` then `results_eq(...)` for allowed reads and
  writes, with `returning` to prove a write changed a row.
- Test users are inserted into `auth.users (id, email)` inside the transaction.
- For shared tables: assert that a non-owner member can do what policies allow and a non-member cannot.
- Community helpers (`supabase-test-helpers`: `tests.create_supabase_user()`, `tests.authenticate_as()`,
  `tests.rls_enabled()`) exist; not adopted here unless the security engineer agrees (third-party code in CI).

## Limitations
- Whether `request.jwt.claim.sub` alone is enough for `auth.uid()` on our CLI/Postgres version was not tested here; the RLS
  page uses it, but some setups read `request.jwt.claims` (JSON). Confirm on the first local run and record the result.
- No Postgres server is available in this knowledge-building session, so the example SQL was **not run**.

## How this applies to the Observatory
- ADR-0008 requires pgTAP RLS tests as a required check; CI runs them on a local Supabase stack without secrets.
- Minimum per admin table: anon denied (42501), authenticated non-admin sees 0 rows / cannot write, super_admin can select,
  nobody can update/delete `audit_log`, and `user_roles` cannot be inserted by `authenticated`.
- A test must fail if its control is removed (automated-testing skill step 2). Prove this once per table by temporarily
  dropping the policy locally and recording that the test failed.
