---
title: pgTAP matrix and mutants for the step-10 controls
agent: supabase-auth-engineer
sources:
  - {url: "https://supabase.com/docs/guides/database/testing", retrieved: "2026-12-10", institution: "Supabase (read earlier on 2026-12-10, see docs/04; not re-read for this note)"}
summary: The caller x function matrix, catalog tests and mutants Sol writes at step 11, taken from test-strategy 4.2, ADR-0017 item 6 and ADR-0020 item 5; nothing here has been run.
related: [docs/05-step10-decisions-roles-grants-publish.md, docs/04-pgtap-testing.md, docs/qa/test-strategy.md]
---

# Step-10 test matrix (none of it has run; there is no Postgres in this session)

## Callers
`anon`; `authenticated` with no `user_roles` row; `user`; `researcher`; `reviewer`; an unknown role string inserted past
the constraint in a throwaway database; `service_role`; `super_admin`; `super_admin` with a stale sign-in; `super_admin`
without `aal2`. Setting JWT claims for a test (`set local request.jwt.claim.sub`) is UNVERIFIED for our CLI version
(open question 4); record the result of the first run.

## Matrix (each cell is its own assertion)
1. Every table x caller x {select, insert, update, delete}: allowed or denied per security-architecture.md.
2. Every RPC x caller: allow only where ADR-0017 item 6 says (`has_function_privilege` for grants, and a call for the
   in-function check). Lookup RPCs: `anon` allowed, read-only, row counts unchanged.
3. Denied writes, one test each: own `user_roles` row, `app_settings`, `admin_stop_agents`, `admin_resume_agents`, role-grant RPC.
4. Sign-up with `{"role":"super_admin"}` metadata yields `user` (R1-b). `service_role` insert of `super_admin` fails (C1).
5. Publication: for each table with `review_status`, only `super_admin` via RPC with recent `aal2` reaches a public
   state; direct `UPDATE` by `super_admin`, `service_role`, stale sign-in, no `aal2`, non-`ready` row, hostile `table`
   text, changed `content_sha256`, DELETE of a public row and TRUNCATE all fail; one `audit_log` row per success.
6. Two-user isolation: user A versus B for select, update, delete; insert with `user_id = B` fails on `WITH CHECK`.

## Catalog tests (no table list written in advance)
1. Every table in an exposed schema has `rowsecurity = true`.
2. Every view in an exposed schema is `security_invoker` (written from docs; record doc date; Postgres 15+ UNVERIFIED here).
3. Every `security definer` function has a fixed `search_path` in `proconfig`.
4. `audit_log` has no UPDATE or DELETE privilege or policy for any role; the hash-chain verifier catches a tampered row.
5. Every table with a `review_status` column has the publish trigger (F8).
6. `user_roles.role` constraint lists exactly the existing roles (R1-c).

## Mutants (mutation job only; each must turn the named test red)
| Mutant | Must turn red |
|---|---|
| `DISABLE ROW LEVEL SECURITY` on an admin table | denial tests; catalog 1 |
| one policy replaced by `USING (true)` | isolation and non-admin denial for that table |
| `GRANT` write on `user_roles` or `app_settings` to `authenticated` | denied-writes tests |
| view recreated without `security_invoker` | catalog 2 |
| table in an exposed schema with RLS off | catalog 1 |
| `security definer` function without `search_path` | catalog 3 |
| `GRANT EXECUTE` on a worker RPC to `authenticated` | RPC matrix (item 2) |
| trigger on `user_roles` dropped | item 4 |
| `BEFORE DELETE` publish trigger dropped | item 5 |
Dropping a policy is not a mutant: with RLS on it leaves deny-all and denial tests stay green (test-strategy §4.2).
