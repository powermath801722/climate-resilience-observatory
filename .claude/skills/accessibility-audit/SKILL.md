---
name: accessibility-audit
description: "Audit screens against WCAG 2.2 AA with an automated axe scan plus manual keyboard and screen-reader passes, and record findings with severity. Apply before merging UI changes and before every release."
---

# Accessibility audit

## Purpose
The Observatory must be usable by everyone it reports on. WCAG 2.2 AA is the bar (research-governance.md §7). Automated axe
checks catch only a subset of issues (ADR-0008), so every audit also includes manual keyboard and screen-reader passes.

## When to use
- A PR changes a page, component, chart, map control, form, dialog or the install/offline UI.
- Design review of new layouts (Apple HIG and Liquid Glass styling included: translucency must not break contrast).
- The Quality release gate.

## Inputs
- The routes and states to audit (signed out, signed in, `super_admin`, offline, error states).
- Playwright e2e setup with `@axe-core/playwright` (ADR-0008).
- Devices or emulators: desktop browser, iOS (VoiceOver), Android (TalkBack); a Windows screen reader (NVDA) if available.

## Procedure
1. Automated: run `AxeBuilder` on every route and key state with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` (ADR-0008) and
   also `wcag22aa`. Zero violations, or a documented exclusion with reason. Propose updating ADR-0008 to include WCAG 2.2 tags.
2. Keyboard pass: every control reachable with Tab and operable with Enter/Space/arrows; visible focus; logical order; no
   traps; focus not hidden behind sticky headers or sheets (2.4.11); dialogs return focus on close; skip link works.
3. Screen-reader pass: page title, landmarks and headings; names and roles of map controls and toggles; chart `ariaLabel`
   and `ariaDescription`; the map's data table and text summary read sensibly; live job status announced politely.
4. Visual: text contrast 4.5:1 (3:1 large), non-text and focus indicators 3:1; reflow at 320 CSS px and 200 % zoom without
   loss; no information by colour alone; targets at least 24x24 CSS px (2.5.8); respect reduced motion.
5. WCAG 2.2 additions: dragging movements have a single-pointer alternative (2.5.7, e.g. map pan buttons); consistent help
   (3.2.6); no redundant entry (3.3.7); accessible authentication without cognitive tests (3.3.8; magic link or
   password managers allowed).
6. Content: units and labels read aloud correctly (degC, LST); error messages state the fix.
7. Record each finding: route, criterion, severity (blocker, major, minor), steps to reproduce, assistive technology and
   version, suggested fix. State what was not tested.

## Quality bar
- Every claimed pass names the method: axe (automated), keyboard (manual), screen reader (which one, which device).
- Blockers on any route block release; the qa-accessibility-engineer signs the Quality gate.
- The map is never the only way to reach a finding (ADR-0003).

## Common failure modes
- Treating zero axe violations as WCAG conformance.
- Claiming a VoiceOver or TalkBack pass done only in an emulator or not at all; say so plainly.
- Translucent glass panels over the map failing contrast at some map positions.
- Tooltip-only values; icon buttons without accessible names; focus lost after route changes.

## Validate
- Attach the axe run output (or CI run URL) and the manual checklist with tester, date, browser and assistive technology.
- Re-test fixed items and record the re-test.
- Reviewer: qa-accessibility-engineer (for designers' and engineers' audits).

## Knowledge
- docs/architecture/decisions/ADR-0008-testing-and-accessibility-gate.md, ADR-0003-map-stack-maplibre-static-tiles.md
- docs/research-governance.md §7, docs/research/scientific-uncertainty.md §1
- knowledge/AGENT-NAME/ (step 8) for pwa-mobile-engineer, qa-accessibility-engineer, ui-designer-apple-liquid-glass,
  ux-designer-apple-hig
- https://www.w3.org/TR/WCAG22/
- https://www.w3.org/WAI/WCAG22/quickref/
- https://playwright.dev/docs/accessibility-testing
