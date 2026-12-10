---
title: Honest test reporting - ran, mocked, not run
agent: qa-accessibility-engineer
sources:
  - {url: "https://playwright.dev/docs/test-configuration", retrieved: "2026-12-10", institution: "Microsoft Playwright (retries, forbidOnly)"}
summary: Every reported result is classified live, mocked, skipped, not run or flaky; only live results count toward "passed" for a gate; the formatter in examples/01 enforces this mechanically.
related: [examples/01-test-report-formatter.mjs, .claude/skills/automated-testing/SKILL.md, docs/research-governance.md §7]
---

# Honest test reporting (how WE report)

Rules come from the roster ("Never report a test as passed unless it ran. Label mocked results as mocked"; Quinn "never
decides" "counting mocked tests as live") and the automated-testing skill steps 6-8.

## Classes
| Class | Meaning | Counts as "passed" for a gate? |
|---|---|---|
| `live` | executed against the real component it claims to test (real browser, real local Supabase stack, real API) | yes, if it passed |
| `mocked` | executed, and the claim **depends on the replaced behaviour** (recorded responses, "GitHub returns 422 and we stop", "the model refuses") | **no**: reported separately as "passed (mocked)" |
| `unmarked_stub` | passed, but the source uses `page.route`, a fetch spy, msw or a stubbed `getUser` and carries neither `[mock]` nor `[mock-dep: ...]` | **no**; flagged and blocks the gate until marked |
| `skipped` | the runner skipped it (`test.skip`, missing env) | no; must give a reason |
| `not_run` | written but never executed, or only typechecked | no |
| `flaky` | failed then passed on retry | no; listed as a defect to fix |
| `failed` | executed and failed | blocks the gate |

Classification is by what the claim depends on (test-strategy 9.1). A test is `mocked` if its title or tags carry `[mock]` /
`@mock`, or its fixture file name starts with `mock_` (skill step 6). A test whose claim is about our code, with a dependency
replaced, carries `[mock-dep: <what>]`: it stays `live` and the report lists the dependency (for example "zero Anthropic
calls" with a fetch spy). If a test carries both markers, or is marked both live and mocked, it is mocked. Unknown status is
`not_run`. The formatter detects stubs from test source, so an unlabelled stub cannot be counted as live.

## Report header (always)
Command, date (UTC), environment (local machine or CI run URL), commit SHA, browser projects run (Chromium, WebKit),
counts per class, the list of mocked tests, the list of not-run tests with reasons, and what was out of scope.

## Phrases we do not use
"should pass", "tests pass" (without counts and class), "verified" for a mocked result, "accessible" from an axe run alone.

## Gate rule
`live` failures = 0, `flaky` = 0 (or each has an issue and an owner-accepted waiver), and every required check in
ADR-0008 has at least one `live` result, and **each security control** has at least one `live` test (the gate is per
control, not only per check, so an unrelated live test cannot hide it). Mocked-only coverage of a required check or control
means it is **not met**. Nothing is relabelled to get green.
