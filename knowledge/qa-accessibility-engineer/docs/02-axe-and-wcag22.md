---
title: axe-core with Playwright, axe tags, and what WCAG 2.2 adds
agent: qa-accessibility-engineer
sources:
  - {url: "https://playwright.dev/docs/accessibility-testing", retrieved: "2026-12-10", institution: "Microsoft Playwright"}
  - {url: "https://github.com/dequelabs/axe-core/blob/develop/doc/API.md", retrieved: "2026-12-10", institution: "Deque Systems (axe-core API documentation)"}
  - {url: "https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/", retrieved: "2026-12-10", institution: "W3C Web Accessibility Initiative"}
summary: Use AxeBuilder.withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']) - tags do not cascade and there is no wcag22a tag. Automated scans miss many issues; WCAG 2.2 added nine criteria (six at A/AA) that mostly need manual checks.
related: [docs/01-playwright-structure-and-traces.md, docs/03-manual-keyboard-and-screen-reader.md, .claude/skills/accessibility-audit/SKILL.md, docs/architecture/decisions/ADR-0008-testing-and-accessibility-gate.md]
---

# axe-core and WCAG 2.2

## Playwright + axe (accessibility-testing page)
- Package `@axe-core/playwright`; `await new AxeBuilder({ page }).analyze()` scans the page **in its current state**, so
  open menus/dialogs and `waitFor()` the target state first.
- `.include(selector)` limits the scan; `.exclude(selector)` removes an element **and all descendants** from **all** rules;
  `.disableRules([...])` turns off rules by id. Both are for known issues and each needs a documented reason (ADR-0008
  "explicit documented exclusions only").
- Docs' WCAG example: `.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])`.
- Known issues alternative: snapshot a **fingerprint** (`rule id` + `node.target` selectors), never the whole violations array
  ("This is fragile").
- Attach full results for debugging with `testInfo.attach('accessibility-scan-results', { body, contentType: 'application/json' })`.
- Shared config via a fixture (`makeAxeBuilder`) so every test uses the same tags and exclusions.
- Disclaimer (verbatim): "Automated accessibility tests can detect some common accessibility problems such as missing or
  invalid properties. But many accessibility problems can only be discovered through manual testing." The page recommends
  "a combination of automated testing, manual accessibility assessments, and inclusive user testing."

## axe tags (axe-core API.md)
| Tag | Standard |
|---|---|
| `wcag2a`, `wcag2aa`, `wcag2aaa` | WCAG 2.0 A / AA / AAA |
| `wcag21a`, `wcag21aa` | WCAG 2.1 A / AA |
| `wcag22aa` | WCAG 2.2 AA |
| `best-practice` | not required by WCAG |
| `wcag111` etc. | a specific success criterion |
| `ACT`, `section508`, `TTv5`, `EN-301-549`, `experimental` | other rule sets |
- Tags are not cumulative: "To run both WCAG 2.0 Level A and Level AA rules, you must specify both `wcag2a` and `wcag2aa`".
- There is **no `wcag22a` tag** in the table; the 2.2 Level A additions (3.2.6, 3.3.7) have no axe tag of their own.
- Results have four arrays: `violations`, `passes`, `incomplete` ("needs review": could not be decided, needs a human) and
  `inapplicable`. Do not ignore `incomplete`; route it to the manual pass.

## What WCAG 2.2 adds (W3C "What's New", read 2026-12-10)
WCAG 2.2 became a W3C Recommendation on 5 October 2023; 9 new criteria; 4.1.1 Parsing is obsolete and removed.
| SC | Level | In brief (W3C) | How we test |
|---|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | focused component "not entirely hidden due to author-created content" | manual keyboard pass with sticky headers, bottom sheets, map overlays |
| 2.4.12 Focus Not Obscured (Enhanced) | AAA | not required | - |
| 2.4.13 Focus Appearance | AAA | not required | - |
| 2.5.7 Dragging Movements | AA | dragging has a single-pointer alternative | map pan/zoom buttons, slider steps |
| 2.5.8 Target Size (Minimum) | AA | targets >= 24x24 CSS px, or spacing/equivalent/inline/user-agent/essential exceptions | axe may flag some (`wcag22aa`); measure the rest |
| 3.2.6 Consistent Help | A | help mechanisms in the same relative order across pages | manual across routes |
| 3.3.7 Redundant Entry | A | do not ask for the same info twice in one process | manual on sign-up and forms |
| 3.3.8 Accessible Authentication (Minimum) | AA | no cognitive function test unless alternative/mechanism; password managers and copy-paste count as mechanisms | sign-in: magic link / Google; never block paste |
| 3.3.9 Accessible Authentication (Enhanced) | AAA | not required | - |

## Limitations
- Which axe rules carry `wcag22aa` was not listed on the page read; do not assume the tag covers every 2.2 AA criterion.
- axe-core and `@axe-core/playwright` versions were not pinned or checked; rule sets change between releases.

## How this applies to the Observatory
- Our tag set: `wcag2a, wcag2aa, wcag21a, wcag21aa` (ADR-0008) **plus `wcag22aa`** (accessibility-audit skill; ADR-0008
  amendment proposed). Zero violations or a documented exclusion.
- Every route and key state: signed out, signed in, `super_admin` Agents page, offline, error, open dialogs, map with
  data table expanded. `incomplete` items go into the manual checklist.
