# Step 11 QA report: auth migrations, RLS, authorize.mjs, client.mjs

Date 2026-12-10. Tester: Quinn (independent of the author, Sol). Environment: local sandbox, PostgreSQL 16.15, pg_prove 3.36.

## Results

| Suite | Command | Class | Ran | Passed | Failed | Skipped |
|---|---|---|---|---|---|---|
| pgTAP, 6 files | `bash tests/auth/run_local.sh` | local Postgres + Supabase shim, not the live project | 188 | 188 | 0 | 0 |
| Mutation controls, 16 mutants | same run | local Postgres + Supabase shim, not the live project | 16 | 16 killed | 0 survived | 0 |
| `authorize.test.mjs` | `node --test` | MOCKED (Auth and DB faked) | 18 | 18 | 0 | 0 |
| `client.test.mjs` (appeared during QA) | `node --test` | MOCKED | 14 | 14 | 0 | 0 |

Mutants are reported as their own class and are not part of the 188.

Schema size (ADR-0010) from the run: public tables total 188,416 bytes (184 kB) on an empty database.

## Not run
- Anything against the live Supabase project (shim only: no GoTrue, PostgREST, Realtime, supabase_* roles).
- Realtime isolation (strategy §4.2, TM-A5): not run, shim cannot show it.
- Playwright e2e, axe, WebKit and phone layouts: not in scope of this step; not run.
- Real browser use of `client.mjs`: not run (node mocks only).
- Mutation controls for the node code (§4.8.2: delete the role check or use "not viewer"): none exist, not run.

## Mutant verification (each read from runner output)
15 of 16 turn a named assertion red (first failing assertion printed by the runner). Mutant 16 (`16_drop_chain_trigger`) is
killed only weakly. I re-ran it alone: `05_audit_log.sql` dies in fixture setup
(`null value in column "id" of relation "audit_log"`, "planned 28 tests but ran 0") before any assertion. The chain
verification tests never execute against this mutant, so it proves the fixture breaks, not that the chain tests detect a
dropped trigger. Finding, major-minor.

## Coverage of the owner's required cases
| Case | Covered by | Verdict |
|---|---|---|
| Privilege escalation | 02: UPDATE, upsert, delete, super_admin write denied, service_role cannot grant super_admin (C1); mutants 03, 04, 12 | covered |
| Reading another user's rows | 02 (own role row only, own profile only, other profile 0 rows), 04 (researcher sees only own), 05 (plain user reads no audit_log) | covered |
| Self-promotion incl. sign-up metadata | 02 (self-promote by user, reviewer, researcher), 03 R1-b (role in user and app metadata gets user), mutant 08 | covered |
| Metadata-forged role | 02 forged claims JWT; authorize [MOCKED] | covered |
| Expired sessions | 02 and 04 expired JWT reads nothing, cannot approve; mutant 14; authorize [MOCKED] token rejected | covered (pgTAP simulates expiry via claims; live GoTrue/PostgREST expiry not run) |
| Reviewer approving own submission | 04 (approve and reject own, super_admin own); mutant 10 | covered |
| Catalog tests (§4.2 1 to 4) | 01 (RLS on, views security_invoker, search_path, no UPDATE/DELETE on audit_log, hash chain tamper detection) | covered; view test is vacuous (no views exist at step 11) |
| RLS mutants (§4.2 table) | 01, 02, 03, 05, 06 mutants; the "view without security_invoker" mutant is absent | partial |
| Two-user tests | researcher c1 vs c2 in 04; role/profile rows in 02 | covered for select and insert; update/delete of another user's submission is covered only via no-grant checks |

## Gaps
1. Mutant 16 weak (above).
2. No mutant for catalog 2 (view without `security_invoker`); the check has never been seen to go red.
3. No node mutants: nothing proves `authorize.test.mjs` fails if the role check is removed or replaced by "not viewer" (§4.8.2).
4. §4.8.2 callers not mocked: wrong-project token. Route matrix generated from the function list is not present; one route only.
5. Realtime and live-project behaviour untested; shim results do not establish Supabase platform behaviour.
6. Strategy §4.2 lists roles viewer/editor; the schema uses user/researcher/reviewer/super_admin, so the strategy needs updating (QA to do).

## Verdict
Pass for the shim and mocked scope, as labelled. Not a Quality release sign-off: browser, accessibility, live-project and Realtime tests did not run.
