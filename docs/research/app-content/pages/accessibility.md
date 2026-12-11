---
title: Accessibility statement
route: /about/accessibility
page_spec: P10 (docs/product/page-specs.md)
status: STUB. Draft, not published. Content owner: qa-accessibility-engineer (Quinn). A human publishes.
author: research-director (Miriam), 2026-12-11, as a stub only
revision: "2, 2026-12-11. Rev 1 after docs/research/audits/release1-content-audit-2026-12-11.md C20 (AC1). Rev 2 after docs/product/reviews/release1-flow-review-2026-12-11.md B-05 (placeholders and '(default: ...)' text replaced by plain 'Not yet tested'), F-05 (removed 'keeps the page you were on'; GitHub account needed) and the site-wide contact (GitHub issues URL)."
rule: "This page states only what has been tested, with method and date. Until a test has run, each item says 'Not yet tested' (page-specs P10). Quinn replaces the {{a11y.*}} placeholders from real test reports; mocked or simulated results are labelled."
reviewers: qa-accessibility-engineer (Quinn) owns and fills it; methodology-auditor (Ingrid) checks no claim outruns a test
---

# Accessibility statement

## Our target

This site aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA
(docs/architecture/decisions/ADR-0008-testing-and-accessibility-gate.md). A release cannot go out without a written
quality and accessibility sign-off (docs/research-governance.md, section 7).

Aiming for a standard is not the same as meeting it. The table below says what has actually been tested.

## What has been tested

<!-- Staff note (not for display; flow review B-05): Quinn replaces each "Not yet tested" row with the status, method
and date from a real test report. Mocked or simulated results are labelled. Until then every row reads "Not yet
tested", which is the true state as of 2026-12-11. Known gaps are filled the same way. -->

| Area | Status | Method | Date |
|---|---|---|---|
| Automated checks on every page | Not yet tested | None yet | None yet |
| Keyboard-only use | Not yet tested | None yet | None yet |
| Screen readers | Not yet tested | None yet | None yet |
| Zoom to 200% and narrow screens (320 px) | Not yet tested | None yet | None yet |
| Colour contrast and colour-blind safe maps | Not yet tested | None yet | None yet |
| Phone, tablet and desktop in a real browser | Not yet tested | None yet | None yet |
| Testing with disabled users | Not yet tested | None yet | None yet |

## Known gaps

Not yet assessed.

## Ways to read the data without the map

Every map is designed to have a table with the same data, and a written summary above it (not yet tested)
(docs/product/page-specs.md, P05 and P06).

## Report a problem

If something on this site does not work for you, please tell us on
[the project's GitHub issues page](https://github.com/powermath801722/climate-resilience-observatory/issues) (opens
another site), and say which page you were on. Posting there needs a free GitHub account, and issues are public, so
please do not include personal information.
