# Round C re-review by Quinn (qa-accessibility-engineer), 2026-12-10

Against: `docs/product/reviews/quinn-reviews-wren-and-sable.md` (W-1 to W-16, S-1 to S-18).

## Scope and limits
Read: `docs/product/page-specs.md` (1.2 to 1.5, P05, P06, section 6), selected lines of `information-architecture.md`
(no revision record there; changes are logged in page-specs section 6), `design/visualization-standards.md` (5.2, 4, revision
record), `design/visual-direction.md` (6.6, 6.12 by grep), `design/tools/check_palette.output.txt`.
Not read: `check_palette.py`, WCAG Understanding text (no web access), the rest of the IA and visual-direction.
**Tests run: none.** No script rerun; ratios below are the main session's recorded output. "Recomputed" here means read off that
output, no new calculation. The checker output is evidence of a design check, not a product test.

## Part A. Disposition of my findings

| Id | Status | Note |
|---|---|---|
| W-1 | Resolved | One reading order in P05: summary, table link, then map. Not tested. |
| W-2 | Mostly resolved | 1.3 is the shared list. Strings not confirmed by Sable, and they differ (see R-2). |
| W-3 | Open (reconcile) | Sable specifies two small-multiple maps (visual-direction 6.12, standards 7.13); Wren's P05 block 9 still says "pending". Wren's stated preference is the same, so this should close once P05 is updated. |
| W-4 | Resolved | Pagination plus county filter; `aria-rowcount` rule if virtualised. |
| W-5 | Open | Routed to methodology-auditor. S4 unchanged until ruling. Plain-text headers instead of disabled controls: accepted. |
| W-6 | Resolved except values | No polling, "Check again", live region in DOM. Stale interval `<N>` unset (heat-stress-scientist, netlify-engineer). |
| W-7, W-8, W-9 | Resolved | Exact strings now testable. |
| W-10, W-12 | Mine | Done in earlier test-strategy changes? Not verified this round; still to do (see R-6). |
| W-11 | Deferred to Sol | Wren's file no longer names a method. A11Y-49 stays unaligned until Sol decides. |
| W-13 to W-16 | Resolved | Spot-checked in IA (breadcrumbs, 13 footer links, tab badge name). W-16 session lead time is Sol's value. |
| S-1 | Resolved | Every row has a verdict; summary lists 0 FAIL, 5 WAIVED, with reasons. Not hand-edited per main session. |
| S-2 | Accepted as a waiver (E4, T4) | Conditional on Juno's layer-config test existing and failing when a text layer lacks a chip. Section C manifest covers components, not the MapLibre layers. Feasibility of chips in MapLibre still unanswered. |
| S-3 | Resolved | Accent `#1a5fd0`: 5.41 canvas, 5.16 chip. |
| S-4 | Resolved | Section G per-class ink, all at least 4.26 on dark ink or at least 5.44 on white. |
| S-5 | Not resolved, see R-1 | |
| S-6 | Resolved on paper | Two strokes, at least 4.26 best-of on every fill. Antialiasing at low density not measured. |
| S-7, S-9, S-10, S-11, S-14, S-16, S-18 | Resolved | S-9 opaque plates adopted; S-11 non-dismissible strip in both files. |
| S-13 | Resolved with a conflict | See R-3. |
| S-15 | Resolved for the placeholder | Wording stays with remote-sensing-specialist and auditor. |
| S-17 | Resolved | Diverging scale removed and PARKED. |
| S-8 | See Part B | Hex source still unverified. |
| S-12 | See Part B | |

## Part B. Waivers

### S-8, line series below 3:1 (#E69F00 2.25, #56B4E9 2.31, #F0E442 1.32 on white): REJECTED
- The waiver says identity rests on direct labels and line style. That argument addresses 1.4.1 (not colour alone). It does not
  address 1.4.11, which concerns whether the graphic that carries the data is perceivable at 3:1. A line at 1.32:1 is close to
  invisible on white; a label naming it does not make its shape readable. My own A11Y-12 and A11Y-18 require chart marks that
  carry meaning at 3:1.
- I have not read the WCAG Understanding text (no web access), so this rests on my requirements file and the criterion as I
  know it. The evidence-librarian or a reviewer with web access can confirm. What would change my mind: Understanding text
  showing that a line fully identified by label and style is exempt as redundant, or a screenshot test showing the line remains
  readable.
- Resolution I would accept: on the light theme use only the five colours that pass (#009E73, #0072B2, #D55E00, #CC79A7,
  black), which fits the six-category cap; keep all eight in dark theme where all pass; framed markers stay as is; or darken the
  three. Checker rows then change from WAIVED to a documented "not used for lines". The markers and swatches PASS-FRAMED rows are
  accepted.
- Separately, #D55E00 and #E69F00 sit in the heat colour space (Sable's own note).

### S-12, neutral grey #a7adb5 for No data and Suppressed: ACCEPTED, conditional
- Fixes the dangerous reading (missing looks like coolest): 2.00 to 2.07 against each lowest class and 2.26 against white
  (checker F, design threshold 1.8, not a WCAG value). Swatch frame 16.48 carries 1.4.11. Hatch ink 7.29.
- Conditions: (1) the CVD and greyscale run, which Sable and I both list as not run; greyscale lightness is 0.414 vs ember E3
  0.429 and teal T3 0.452, so grey and a mid class will look alike in greyscale. Acceptance lapses if that run shows
  confusion; (2) No data and Suppressed share one colour and differ by hatch and dashed outline, which vanish at county zoom;
  the counts line is then the only separator, so it must be live in the Atlas; (3) 1.8 is a design number; the statistician or I
  should record why.

## Part C. New findings

**R-1 (major). Selection indicator fails 3:1 on four light fills.** Section I prints these as INFO "expected". Reading the
output, best of ring and casing: ember E3 2.34 vs 2.19; plum P3 1.88 vs 2.73; teal T3 2.45 vs 2.09; grey 2.27 vs 2.26. None reaches
3:1. A selected tract is a state indicator under 1.4.11 (my A11Y-18). The checker has no pass condition for it, so
"0 FAIL" hides it. Fix: add a best-of-ring-casing at least 3:1 row (FAIL when not met) and adjust the geometry or add a dark
outer stroke. Dark theme passes on the recorded values.

**R-2 (major). Legend strings differ between Wren's 1.3 and Sable's 5.2.** Wren: "Hatch: suppressed, insufficient data" and
"No data". Sable: "Grey with hatch: suppressed, insufficient data" and "Plain grey: no data". My test S14 and A11Y-1 need
identical strings. Wren says Sable has not confirmed. Sable to confirm, in one commit.

**R-3 (minor). Count semantics.** Sable's count line follows the map view ("in view", updated on map idle); Wren's follows layer
and place filter, deliberately not pan. They disagree. My preference is Wren's (no announcements on pan; map and table agree),
which I raised the "in view" wording for only as an example. Wren and Sable to pick one; the table header count must equal the
map count.

**R-4 (minor). Two maps, one page.** Two small-multiple maps mean two map regions with synchronised selection. Not specified:
focus order, which map owns the keyboard, announcement of synchronised selection, 320 px stacking. Needed before P05 block 9 is testable.

**R-5 (minor). Wren's table text and aria text contain `<reason>` placeholders** with no list of reasons. Test needs the
reason strings (statistician).

**R-6 (mine, open).** S4 sort rule (waiting for auditor), A11Y-49 sign-in method (Sol), researcher role names and BibTeX task
(W-10, W-12): not changed this round and not verified as already changed.

## Verdicts
- `docs/product/page-specs.md`: **accept with minor changes** (R-2, R-3, R-4, W-3 update).
- `docs/product/information-architecture.md`: **accept with minor changes** (spot-checked only).
- `design/visual-direction.md`: **accept with minor changes** (R-1 geometry, R-4).
- `design/visualization-standards.md`: **revise** (S-8 waiver rejected, R-1, R-2).
- `design/tools/check_palette.output.txt`: **accept as a design-check record, not as a clean pass**: add the R-1 row. "0 FAIL"
  is true of the rows the checker has, and R-1 shows a missing row. Waivers stand: S-2 (E4, T4) conditional; S-12 grey conditional;
  S-8 line series rejected.

## Files changed
- `/home/user/climate-resilience-observatory/docs/qa/round-c-rereview-2026-12-10.md` (new)
- `/home/user/climate-resilience-observatory/docs/qa/accessibility-requirements.md` (A11Y-1 aligned to page-specs 1.3 names)
- `/home/user/climate-resilience-observatory/docs/qa/test-strategy.md` (S14 and climate-dashboard line aligned to 1.3 names)

## Needs review by
Vera (security-engineer) for my work. Follow-ups: Sable (S-8, R-1, R-2), Wren (W-3, R-2, R-3, R-4), Juno (chip test, R-4), Kai
(checker row for R-1, since `design/tools/` is outside my paths).
