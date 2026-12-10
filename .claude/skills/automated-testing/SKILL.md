---
name: automated-testing
description: "Write and run unit, integration, pgTAP, data-contract and Playwright plus axe tests for the ADR-0008 CI gate, and report results honestly with mocks labelled. Apply whenever code changes or a test result is reported."
---

# Automated testing

## Purpose
CI is the enforced gate on `main` (ADR-0001, ADR-0008, ADR-0009). This skill keeps the required checks meaningful and the
reporting truthful: a test is "passed" only if it ran, and anything mocked says so.

## When to use
- Any code change in `src/`, `netlify/functions/`, `pipeline/`, `supabase/` or `tests/` (proposed layout).
- Adding a CI job to `ci.yml`, or a fixture from docs/research/samples/.
- Writing a hand-off, PR body or STATUS.md entry that reports test results.

## Inputs
- ADR-0008 required checks: build and typecheck, unit tests, pgTAP RLS tests, Playwright e2e on Chromium and WebKit, axe scan
  of every route, manifest validation, allow-list diff check, bundle secret scan; plus data contract tests
  (deployment-architecture.md §2).
- CI runs **without secrets**; tests must not need production keys.

## Procedure
1. Choose the lowest level that proves the behaviour: unit (pure logic, parsers, allow-list, retry policy), integration
   (function + local Supabase stack), pgTAP (RLS per role), e2e (Playwright user flows).
2. Security-critical tests always exist and must fail when the control is removed: non-admin gets 401/403 on admin routes;
   RLS denies `anon`/`authenticated` on admin tables; allow-list rejects denied paths, `..`, oversize and binary files;
   Git tree creation always passes `base_tree`; kill switch stops a job at its next checkpoint; double approval creates one PR.
3. Agent harness tests: recorded Claude responses for `end_turn`, `tool_use`, `max_tokens`, `refusal`; the injected-document
   test set (security-architecture.md T4) checks that fetched instructions are not followed.
4. Pipeline tests in `pipeline/tests/`: parse each saved sample in docs/research/samples/data-sources/; unit conversions
   (NWS degF vs degC, Landsat scale factor), ACS MOE kept, data contract (columns, units, GEOID format, vintage).
5. e2e: Playwright on Chromium and WebKit; `@axe-core/playwright` `AxeBuilder` with WCAG A/AA tags on every route, zero
   violations except documented exclusions; offline and install tests for the PWA.
6. Mocks: name fixture files and test titles so mocks are obvious (e.g. `mock_` prefix or `[mock]` in the title); never hit
   live third-party APIs or the built-in Supabase email sender (2/hour) in CI.
7. Run the tests. Report: command, date, environment (local or CI run URL), counts passed/failed/skipped, which were mocked,
   which were not run and why.
8. A failing or flaky test is fixed or reported, never deleted or skipped to get green.

## Quality bar
- Every PR states what ran, where, and with what result; "should pass" is not a result.
- New behaviour ships with a test that fails without it.
- Quality release gate (research-governance.md §7): tests that actually ran, mocked results labelled, WCAG 2.2 AA, phone
  layouts, offline.

## Common failure modes
- Reporting a suite as passed when it was only written, or only typechecked.
- Mock results presented as live API or live model behaviour.
- Tests that depend on secrets and silently skip in CI.
- Weakening an assertion or adding an axe exclusion without a documented reason.
- Testing only Chromium; WebKit approximates iOS Safari and is required.

## Validate
- Paste the actual run summary (or CI run URL) into the hand-off; list mocks and not-run tests explicitly.
- Confirm required checks on `main` include the new job when one was added.
- Reviewer: qa-accessibility-engineer; security tests also by security-engineer.

## Knowledge
- docs/architecture/decisions/ADR-0008-testing-and-accessibility-gate.md, ADR-0001-pr-based-change-approval.md
- docs/architecture/deployment-architecture.md §2, docs/architecture/security-architecture.md
- docs/research/samples/data-sources/, docs/research/data-quality-and-provenance.md
- docs/research-governance.md §7
- knowledge/AGENT-NAME/ (step 8) for each engineer using this skill
- https://playwright.dev/docs/accessibility-testing
