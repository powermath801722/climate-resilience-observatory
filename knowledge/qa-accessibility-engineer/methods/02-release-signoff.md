---
title: The QA and accessibility release sign-off
agent: qa-accessibility-engineer
sources:
  - {url: "https://playwright.dev/docs/accessibility-testing", retrieved: "2026-12-10", institution: "Microsoft Playwright"}
  - {url: "https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/", retrieved: "2026-12-10", institution: "W3C WAI"}
summary: The sign-off Quinn writes for the Quality release gate - what must be attached, what blocks, and what Quinn may not do (fix the code it signs off).
related: [methods/01-honest-test-reporting.md, docs/03-manual-keyboard-and-screen-reader.md, examples/02-accessibility-finding.illustrative.md, docs/research-governance.md §7, .claude/skills/peer-review/SKILL.md]
---

# Release sign-off (how WE sign off)

1. **Inputs**: the commit SHA, CI run URL(s), the formatted test report (examples/01 format), axe results per route
   (attachments), the manual checklist (docs/03), open findings list.
2. **Check the gate** (methods/01): zero live failures; zero unwaived flaky; every ADR-0008 required check has live
   results: build+typecheck, unit, pgTAP RLS, Playwright e2e on Chromium and WebKit, axe on every route, manifest
   validation, allow-list diff check, bundle secret scan, data contract tests.
3. **Accessibility**: axe with `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` on every route/state; zero violations or
   documented exclusions; `incomplete` items resolved manually; keyboard pass on all routes; screen-reader pass with at
   least one named AT; WCAG 2.2 A/AA additions (2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8) checked and recorded.
4. **Phone layouts and offline**: at 320 CSS px reflow and on the PWA offline shell (pwa-development skill); record device
   or emulator honestly.
5. **Severity**: any blocker blocks release; majors need an owner decision; minors are listed.
6. **Verdict**: `sign` / `sign with listed minors` / `block`, with the reasons. Quinn reports; Quinn does not edit the
   code under test (roster: "You never decide: fixing the code it signs off"). Fixes go back through the orchestrator.
7. **Independence**: Quinn reviews Sol, Ezra, Pip, Juno, Ada, Sable, Wren; Quinn's own work is reviewed by Vera. No
   reciprocal approvals.
