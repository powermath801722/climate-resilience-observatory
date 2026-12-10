# Knowledge folder: supabase-auth-engineer (Sol)

Who uses it: Sol, when building sign-up, Google sign-in, roles, RLS policies and their tests (step 11), and reviewers
(security-engineer, qa-accessibility-engineer) checking that work. Read on demand; the preloaded skills (`supabase-auth`,
`postgis-database`, `secure-development`, `automated-testing`) are the short rules, this folder is the detail behind them.

Last updated: 2026-12-10. Official pages were read on 2026-12-10; URLs are in each note's header.

## Reading order
1. `docs/01-api-keys-and-server-verification.md`: publishable vs secret keys, `getUser` vs `getClaims` vs `getSession`.
2. `methods/01-server-role-check.md`: the 7 steps every admin function runs.
3. `docs/02-rls-patterns.md`: RLS rules from Supabase and our role-table choice.
4. `methods/02-migration-and-rls-workflow.md`: checklist for any auth/RLS migration.
5. `docs/04-pgtap-testing.md`: how policies are tested.
6. `docs/03-email-google-and-rate-limits.md`: SMTP, Google OAuth, rate limits.
7. `examples/`, then `limitations.md` and `open-questions.md`.

Added 2026-12-10 (step 11 prep): `docs/05-step10-decisions-roles-grants-publish.md` (roles, R1-b, S4, C1, C2, ADR-0012,
ADR-0020; all platform facts UNVERIFIED, supabase.com did not resolve) and `methods/03-step10-test-matrix.md` (pgTAP
matrix, catalog tests, mutants; not run). Examples 01-03 and methods/01 now use the four roles and the ADR-0012 order; example 03's output file was derived by hand and awaits `validate_knowledge.py --run`.

## Which file answers which question
| Question | File |
|---|---|
| What must step 11 implement from step 10? | docs/05, methods/03 |
| Can this key go in the browser? What does `sb_secret_` bypass? | docs/01 |
| How do I know who is calling a Netlify function? | docs/01, methods/01 |
| Why not read the role from the JWT or `user_metadata`? | docs/02 (points 4, 9), methods/01 step 4 |
| How do I write a policy that is fast and safe? | docs/02 |
| What does the user_roles migration look like? | examples/01-user-roles-migration.illustrative.sql (not applied, not run) |
| How do I test RLS? | docs/04, examples/02-user-roles-rls-test.illustrative.sql (not run) |
| What should 401 vs 403 vs 503 be? | methods/01, examples/03-authorize-request.mjs (+ .output.txt, mocked) |
| Why are confirmation emails not arriving? | docs/03 (2/hour; team-only without custom SMTP) |
| Google sign-in redirect errors | docs/03 |
| What is unknown or undecided? | open-questions.md, limitations.md |

## Examples and what ran
| File | Status |
|---|---|
| examples/01-user-roles-migration.illustrative.sql | illustrative; not applied anywhere; not run |
| examples/02-user-roles-rls-test.illustrative.sql | illustrative pgTAP sketch; not run |
| examples/03-authorize-request.mjs | ran with Node 22 on 2026-12-10; 10/10 expectations passed; **all mocked**; output in 03-authorize-request.output.txt |

## Related repo docs
ADR-0007, ADR-0009, ADR-0010, ADR-0008; docs/architecture/security-architecture.md (T1, T2, T9),
docs/architecture/data-architecture.md §3, §5; docs/architecture/platform-limits.md §2.
