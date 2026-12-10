---
title: Playwright test structure, configuration and traces
agent: qa-accessibility-engineer
sources:
  - {url: "https://playwright.dev/docs/test-configuration", retrieved: "2026-12-10", institution: "Microsoft Playwright"}
  - {url: "https://playwright.dev/docs/trace-viewer", retrieved: "2026-12-10", institution: "Microsoft Playwright"}
  - {url: "https://playwright.dev/docs/accessibility-testing", retrieved: "2026-12-10", institution: "Microsoft Playwright"}
summary: Config basics (testDir, forbidOnly, retries, workers, use.baseURL, use.trace, projects, webServer), default timeouts, and trace modes; CI uses trace 'on-first-retry' (or 'retain-on-failure' without retries). Traces hold network bodies, so treat them as sensitive artifacts.
related: [docs/02-axe-and-wcag22.md, methods/01-honest-test-reporting.md, .claude/skills/automated-testing/SKILL.md, docs/architecture/decisions/ADR-0008-testing-and-accessibility-gate.md]
---

# Playwright structure and traces

Quinn has no web access; these facts were read for Quinn on 2026-12-10 by the knowledge writer.

## Configuration (test-configuration page)
The documented basic config:
```js
import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,          // fail CI if a test.only was left in
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  globalTimeout: 60 * 60 * 1000,         // whole run stops with a report instead of hanging
  reporter: 'html',
  use: { baseURL: 'http://localhost:3000', trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: { command: 'npm run start', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI },
});
```
- "test runner options are **top-level**, do not put them into the `use` section."
- Per-test timeout default 30 s (includes fixtures and `beforeEach`); `expect` web-first assertions default 5 s.
- Default test file match: `**/*.@(spec|test).?(c|m)[jt]s?(x)`; `testIgnore` / `testMatch` override.
- `outputDir` (default `test-results`) holds screenshots, videos, traces.

## Traces (trace-viewer page)
| `trace` value | Behaviour (docs) |
|---|---|
| `'on-first-retry'` | record only when retrying a test the first time (the documented CI setting) |
| `'on-all-retries'` | record on every retry |
| `'retain-on-failure'` | record every test, delete traces of passing tests (use if retries are off) |
| `'on'` | every test; "not recommended as it's performance heavy" |
| `'off'` | none |
- Open: `npx playwright show-trace path/to/trace.zip`, or `https://trace.playwright.dev` (loads "entirely in your browser
  and does not transmit any data externally").
- A trace contains action snapshots (DOM before/action/after), screenshots film strip, console, and a **Network** tab with
  request and response headers and bodies.

## Our analysis
- **Retries hide flakiness.** With `retries: 2`, a test that fails and then passes on retry can leave the run green. Read
  the per-test retry results and report such tests as flaky, never as passed (methods/01). (How each reporter labels
  them was not read this session.)
- **Traces may contain secrets.** Network bodies include auth headers and responses. CI runs without production secrets
  (ADR-0008, deployment-architecture.md §2), but test-user access tokens from the local stack still appear. Upload traces
  as CI artifacts with short retention; never attach them to public issues. (Retention mechanics are GitHub Actions
  settings, not verified here.)
- `webServer` lets Playwright start `netlify dev` or the static build; the exact command is the PWA engineer's choice.

## How this applies to the Observatory
- Projects required by ADR-0008: Chromium **and WebKit**; add phone-sized device projects for layout checks (device
  names from Playwright's `devices` registry, not verified here).
- Suggested project layout in `tests/`: `tests/e2e/*.spec.ts` (flows), `tests/a11y/*.spec.ts` (axe per route and state),
  `tests/fixtures/axe.ts` (shared AxeBuilder fixture, docs/02). Note `tests/e2e/**` is also on the in-app agents' allow-list
  (new tests only), so agent-written tests arrive by PR and need review like any code.
