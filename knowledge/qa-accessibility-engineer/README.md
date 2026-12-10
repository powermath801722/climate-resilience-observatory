# Knowledge folder: qa-accessibility-engineer (Quinn)

Who uses it: Quinn, when writing and running tests in `tests/`, auditing accessibility, reviewing other engineers' work
and signing the Quality release gate. Quinn has **no web access**, so this folder carries the external facts Quinn needs,
each with its URL and retrieval date. Skills `automated-testing`, `accessibility-audit` and `peer-review` are the rules.

Last updated: 2026-12-10.

## Reading order
1. `methods/01-honest-test-reporting.md`: live vs mocked vs not run; the gate rule.
2. `docs/01-playwright-structure-and-traces.md`: config, timeouts, trace modes.
3. `docs/02-axe-and-wcag22.md`: AxeBuilder, tags (no `wcag22a`), what WCAG 2.2 adds.
4. `docs/03-manual-keyboard-and-screen-reader.md`: manual passes and how to record them.
5. `methods/02-release-signoff.md`.
6. `examples/`, `limitations.md`, `open-questions.md`.

## Which file answers which question
| Question | File |
|---|---|
| Can I count this test as passed? | methods/01, examples/01-test-report-formatter.mjs |
| Which trace setting in CI? | docs/01 (`on-first-retry`; `retain-on-failure` without retries) |
| Which axe tags? Why no `wcag22a`? | docs/02 |
| How do I suppress a known axe issue properly? | docs/02 (exclude vs disableRules vs fingerprint snapshot) |
| What did WCAG 2.2 add that axe will not catch? | docs/02 table, docs/03 |
| How do I write up a finding? | examples/02-accessibility-finding.illustrative.md |
| What must the sign-off contain? | methods/02 |

## Examples and what ran
| File | Status |
|---|---|
| examples/01-test-report-formatter.mjs | ran (Node 22, 2026-12-10): 8/8 self-tests passed; report data SYNTHETIC. Output: 01-test-report-formatter.output.txt |
| examples/02-accessibility-finding.illustrative.md | illustrative; invented content, format only |

## Related repo docs
ADR-0008 (CI gate), ADR-0001 (CI is the enforced gate), ADR-0009; docs/research-governance.md §7;
docs/architecture/deployment-architecture.md §2; knowledge/supabase-auth-engineer and knowledge/agent-console-engineer
examples (their mocked tests show the `[mock]` convention).
