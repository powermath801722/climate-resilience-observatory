# Limitations (qa-accessibility-engineer)

Last updated 2026-12-10.

- **Quinn has no web access.** Everything external in this folder was fetched on 2026-12-10 by the knowledge writer:
  Playwright test-configuration, trace-viewer and accessibility-testing pages; axe-core `doc/API.md` (GitHub); W3C
  "What's New in WCAG 2.2". If a question needs another page, ask the orchestrator to route it.
- **Automated checks are partial.** Playwright and axe both say automated scans catch only some issues; WCAG 2.2 Level A
  additions have no axe tag. Zero axe violations is never "WCAG 2.2 AA conformant".
- **Versions not pinned.** `@playwright/test`, `@axe-core/playwright` and axe-core versions were not checked; rule coverage
  of `wcag22aa` was not listed.
- **No devices.** No real iOS/Android devices or screen-reader vendor docs were used. WebKit in CI approximates iOS Safari
  only (ADR-0008).
- **Examples.** `examples/01-test-report-formatter.mjs` ran (Node 22, 2026-12-10; 8/8 self-tests passed) on SYNTHETIC
  results; it formats, it does not run Playwright. `examples/02-accessibility-finding.illustrative.md` is invented content
  that shows format only.
- **Traces can carry tokens** (network tab); retention and access settings for CI artifacts were not verified.
