# Round C peer review: Wren's IA/page specs and Sable's design, by Quinn (qa-accessibility-engineer), 2026-12-10

Saved verbatim by the main session (acting as orchestrator) from the reviewer's returned text.

# Round C peer review by Quinn (qa-accessibility-engineer)

Reviewer date: 2026-12-10. Independence: I wrote `docs/qa/*`, not these documents. Wren and Sable are both on my review list, and neither reviews me.

**Scope.** I read in full:
- `docs/product/information-architecture.md`
- `docs/product/page-specs.md`
- `design/visual-direction.md`
- `design/visualization-standards.md`
- `design/tools/check_palette.output.txt`
- my own `docs/qa/test-strategy.md` and `docs/qa/accessibility-requirements.md`

I did not read `design/tools/check_palette.py`, `bibliography.json` or ADR-0017 this round. I also did not read the WCAG Recommendation or the Understanding documents. WCAG thresholds below are the ones in my own requirements file.

**Tests.** No product test, axe scan, screen-reader pass or CVD simulation was run. No app exists. The one thing I did run is a throwaway Python script that applies the WCAG relative-luminance formula to hex pairs. It reproduced the recorded values for E4 (4.39 dark text, 3.77 vs white). That makes me trust the script's arithmetic. It is not a test of any product. The extra ratios below come from that script and are labelled "recomputed".

---

## Part 1. Wren: `information-architecture.md` and `page-specs.md`

### What holds up
- The map is never the only way in (ADR-0003). The Atlas table page, the text summary and the WebGL-failure fallback to the table all fit A11Y-1.
- States are defined once (S-load, S-empty, S-error, S-offline, S-missing, S-unpublished, S-stale).
- Offline never shows "none" for alerts.
- Tabs never disappear, and Help sits in the same place on every page including error and offline pages (3.2.6).
- The `/403` page does not name roles.
- There is no install banner. That makes A11Y-47 mostly vacuous for the banner, which is good. Please confirm it is deliberate.
- Mapping Wren's four journeys to my test-strategy tasks works for most rows:
  - Student, resident, planner "worst neighbourhood" and the offline task all match.
  - The resident "heat wave" task maps to the "Is it dangerous?" box and the Climate > Now link.

### Findings

**W-1 (major). Reading order puts the map before the table.**
- Location: `page-specs.md` P05 blocks, in order. The map is block 4 and "View as table" is block 7.
- Rule: A11Y-1 says the table is "reachable before the map in reading order". Sable's `visual-direction.md` §4 says "table and text summary first, map second" on phones.
- Evidence: the two designers contradict each other, and Wren's order contradicts my requirement. The skip link to the table (IA §3.2) helps keyboard users but not a screen-reader user reading linearly.
- Fix: put a text summary and a table link before the map. Decide one order for phone and desktop, and write it in P05.

**W-2 (major). Missing-state vocabulary differs between Wren and Sable.**
- Locations: P05 and P06 use "Insufficient data" and "hatched". Sable's `visualization-standards.md` §5.2 has four states with different words and encodings:
  - caution (dots)
  - suppressed (hatch)
  - flagged
  - no data (dashed outline)
- Problem: Wren's S-missing covers only one of these. Wren's table spec has a "flags" column but no defined strings.
- Why it matters: map-table parity depends on one shared list of state names. My S14 test needs exact strings.
- Fix: one shared table with state, legend text, table text, aria text and the rule that triggers it. Wren and Sable to own it. The statistician sets the thresholds.

**W-3 (major). The two-layer overlay is specified by Wren but has no visual encoding.**
- Location: P05 block 6, J3 step 1. Sable's files have no bivariate or overlay scheme.
- Problem: blending an ember layer with a teal layer creates a third colour that will read as "risk". That contradicts "never merged into risk".
- Fix: Sable and Wren to agree an encoding. My suggestion is to avoid a blended colour and use linked small multiples, or one layer as fill with the second layer's top class as a pattern. Until then P05 block 6 is not testable.

**W-4 (major). The table can lose its semantics.**
- Location: P06 "paginated or virtualised without losing row semantics".
- Problem: virtualisation breaks screen-reader row counts and browser find unless `aria-rowcount` and `aria-rowindex` are used. I did not verify the tract count, but three counties plausibly exceed a thousand rows.
- Fix: prefer pagination or a county filter, or require `aria-rowcount` and `aria-rowindex`. I will add an e2e check for it.

**W-5 (major). Sort rules conflict.**
- Locations: P06 ("sort disabled on health columns"); my S4 ("sort controls ... absent"); J3 step 4 (sort by single exposure column with rank bands).
- Problems:
  - The tract-sheet "rank band" and my S4 "no ordinal rank" overlap. My S4 is unclear on whether sorting by LST is allowed.
  - A disabled control needs `aria-disabled` and a stated reason.
- Fix: the methodology-auditor and Wren settle the scope. I will change S4 to match whichever they choose. This is also my own defect.

**W-6 (major). Alert auto-refresh is unspecified.**
- Location: P01 and P02 ("polite live region on change only").
- Rule: A11Y-37 and A11Y-40.
- Problem: the pages do not say whether alerts poll in the background. If they do, the polling interval, the pause control and the debounce must be stated. If they do not, say "updates on load or on user action". The S-stale freshness interval is also never given.

**W-7 (minor). S-error moves focus to the message.**
- For a background tile or feed failure this steals focus mid-task.
- Fix: use `role="alert"` or a summary link only when the user's action caused the failure.

**W-8 (minor). Offline and recovery wording is inconsistent.**
- Strings differ: "Can't check alerts now", "Alerts unavailable", "Can't check now; last received". No "back online" notice is specified (A11Y-44).
- Fix: fix the exact strings, because tests will match them.

**W-9 (minor). Focus and title on route change.**
- Not specified for any page (A11Y-24).
- Fix: add one line to the shared blocks: move focus to the `h1` and update the document title.

**W-10 (minor). Journey and test gaps for researchers.**
- Location: J2 step 7 and P32.
- Problem: my researcher task "export a reproducible reference as BibTeX" is blocked until the workspace role exists. The IA offers copy-citation and DOI only.
- Fix: this is my defect. I will re-scope that task to "copy citation plus download with provenance".

**W-11 (minor). Sign-in method differs.**
- Locations: IA §5 and P29 say "email and password, Continue with Google, one-time codes, no CAPTCHA". My A11Y-49 says "magic link or Google".
- Fix: Sol decides, and Quinn and Wren align to Sol's choice.

**W-12 (minor). Roles.**
- Wren follows ADR-0017 (`super_admin`, `editor`, `viewer`). My L4 and test-strategy text names `researcher`.
- Fix: I will fix mine. The owner decides roles (Wren's decision 1).

**W-13 (minor). Breadcrumb example is wrong.**
- "Atlas > Tract 12086000107 > About this layer" mixes two hierarchies. The layer page is `/atlas/layers/:id`.

**W-14 (minor). Footer count.**
- The footer "eight transparency links" becomes 11 once Glossary, Accessibility and Privacy are added. My crawl test needs the real list.

**W-15 (minor). Tab badge.**
- The Climate tab badge for an active official heat product needs a text alternative ("active heat alert"). A badge must not be the only signal (1.4.1).

**W-16 (minor). Session expiry is unspecified in P29.**
- Rule: A11Y-45.

### Not checked in Part 1
- The Apple HIG fit. I have no web access and did not re-read the HIG notes.
- Any wording claim, which belongs to the scientists and the methodology-auditor.
- The Release 2 admin pages beyond access labelling.

### Verdicts
- **`information-architecture.md`: accept with minor changes.** It is strong on honesty and state coverage. W-5, W-6, W-11, W-12, W-13 and W-14 touch it.
- **`page-specs.md`: revise.** W-1, W-2, W-3 and W-4 are major and need decisions across Wren and Sable. They are not blocking in the QA release-gate sense, because nothing is built.

---

## Part 2. Sable: `visual-direction.md`, `visualization-standards.md`, `check_palette.output.txt`

### What holds up
- Colour is reserved for data, and there are no red alerts or glow.
- Legend swatches get a frame (the "ink-outline" rule). That is the right way to meet 1.4.11 for pale classes. Recorded ratios: E1 1.10 and E2 1.51 vs white, frame 16.48.
- Uncertainty is never shown as lower opacity. This is correct and important.
- The text summary, "View as table" link and "uncertainty: not quantified" are all present.
- Interval beside the value is included in the value card.
- The honesty labels ("computed, recorded", "hand-estimated", "NOT RUN") are good practice, and I will mirror them.

### 2A. Contrast and the palette check

**S-1 (blocking for any citation of the checker as a pass). The checker's "0 failures: []" is wrong as a summary.**
- Evidence: the output lists two rows marked `best FAIL`:
  - ember class 4, `#d4613a`, best 4.39:1
  - teal class 4, `#2f8f8c`, best 4.28:1
- The summary ignores these text-on-fill rows. It also ignores the categorical rows below 3:1 on a surface:
  - light: `#E69F00` 2.25, `#56B4E9` 2.31, `#F0E442` 1.32
  - dark: `#000000` 1.14
- Rule: the honest-reporting rule. Do not report a pass that the data does not show.
- Fix: change the script so every row has a verdict, and so the exit status and summary count every FAIL. Documented waivers appear as WAIVED with their reason. Do not hand-edit the output.

**S-2 (major). Is the E4 and T4 failure a WCAG 1.4.3 failure?**
- Only if text is placed on those fills. Sable's rule is "no text directly on fills; use an opaque label chip", so under that rule it is not a failure. Teal class 4 is in the same position, and the design rule covers it too.
- Why it is still a defect: nothing enforces the rule.
  - MapLibre symbol labels have no native opaque chip. It needs a sprite with `icon-text-fit`. I have not verified this, and Juno must say whether it is feasible.
  - Table cells must never be coloured with text on them. State it.
  - The same rule covers tooltips, legend text and value badges.
- Fix:
  - Mark the rows WAIVED-BY-RULE in the checker.
  - Add a layer-config test (Juno) that rejects any text layer without a chip.
  - Alternatively, darken E4 and T4 until best text is at least 4.5:1. That would break the monotonic steps, so I recommend the rule.

**S-3 (major). The checker misses real 1.4.3 failures.**
- It runs the link colour `#1f6feb` only on white and on the dark surface.
- Recomputed:
  - on `canvas` `#f5f6f8`: 4.29
  - on `surface-chip` `#eef1f5`: 4.09
- Both are below 4.5:1 for normal text. Links on canvas and chips fail 1.4.3.
- Fix: darken the light accent until it is at least 4.5:1 on the lowest-contrast surface. Add a canvas and chip row for every text and accent colour in both themes.

**S-4 (major). Pattern ink was never checked against the fills it sits on.**
- `visualization-standards.md` §5.2 says "NOT RUN". The checker computes pattern ink only on `surface`.
- Recomputed: `#3d3d3d` on E5 1.33, on E4 2.88, on E1 9.85.
- A dot pattern on E4 and E5 fails 1.4.11. The "use with caution" state is carried only by those dots.
- Fix: per-class pattern ink (light ink on E4, E5 and on dark classes). Add every class-by-pattern pair to the checker.

**S-5 (minor). The selection ring against the classes.**
- Recomputed: `#0b5fff` on E5 1.60, on E4 1.36, on E1 4.65.
- It works only if the white halo stays and sits between the ring and the fill. §7.11 and §8 do not say whether the halo is inside or outside the ring.
- A 1 px halo is also thin. Specify the geometry, then measure.

**S-6 (major). Tract boundaries.**
- `visual-direction.md` §8: "0.5 px `ink-outline` at 60 %".
- A11Y-7 needs boundaries at 3:1 against adjacent colours. A half-pixel line at 60% over E4 or E5 cannot reach that, and it antialiases away on low-density screens. I did not compute it, so this is a measurement item.
- Fix: measure it, and consider a 1 px line with a light variant on dark classes.

**S-7 (minor). Dark theme.**
- Recorded and recomputed dark-surface ratios: E5 2.25, T5 2.13, P5 1.60. These pass only through the frame rule. Keep the rule.
- The checker has no text-on-fill rows for the dark theme.

**S-8 (minor). Categorical set.**
- The hex values are from Sable's memory, with no source in `bibliography.json`. Sable says so honestly.
- Four of the eight colours fail 3:1 on a light surface. Series are also distinguished by line style and direct labels, which may satisfy 1.4.11, but I have not checked the Understanding text.
- Fix: the evidence-librarian verifies the source before adoption. I have not verified the hex values either.

**S-9 (major). Glass controls.**
- Sable limits glass to the tab bar and map controls, which is good. Sable also records that white text on 35% dimmed glass failed at 2.66 and 3.52 over the lightest classes.
- An icon, unlike text, still needs 3:1 under 1.4.11 over any class, from E1 (L 0.90) to E5 (0.08). A single icon colour cannot do that over a translucent plate that shows the map through.
- Fix: opaque plates for map controls and for the tab bar by default. That answers open question 5 without waiting for measurement. Pip owns the device decision.

**S-10 (minor). `prefers-contrast` and `forced-colors`.**
- §5.3 covers `prefers-contrast`. `forced-colors` (Windows high contrast) is not mentioned.
- The map canvas ignores it, so the table must be the alternative there.

### 2B. Uncertainty and missing-data encodings

**S-11 (major). The caveat banner can be dismissed, but Wren's strip cannot.**
- Locations: `visual-direction.md` §6.6 ("Dismiss records the state and 'Caveat hidden' stays") vs `page-specs.md` C2 ("Not dismissible").
- My science tests S1 and S2 need the LST caveat to be persistent.
- Fix: the LST caveat strip is non-dismissible. Only general informational banners may collapse, and the choice goes in the shared spec.

**S-12 (major). "No data" and the lowest class are near-identical.**
- E1 `#fff3d6` is 1.10 against white. "No data" is a `surface` fill with a 1 px dashed outline. At county zoom these tracts read as the lowest heat class.
- In dark mode the relation reverses. This is the most dangerous misreading, because missing would look like coolest.
- Fix: a distinct no-data treatment (a mid-grey pattern fill, not near-white). Alternatively move E1 off near-white, and test both at 320 px.

**S-13 (major). Pattern states are invisible at county zoom.**
- Dots at 2 px on an 8 px grid, a 6 px hatch and a 1 px dashed outline cannot render on a tract that is only a few pixels across. Flag icons appear only at zoom 11 and above (§5.2).
- At the zoom where the whole region is visible, a "cloud-contaminated" or suppressed tract is unmarked. A map view that looks clean while a fraction of tracts is suppressed would mislead.
- Fix: put a text line above the map ("`<n>` tracts suppressed, `<m>` flagged in view") that is announced politely. This also gives screen-reader users parity. Wren's S-missing count exists for Explore but not for Atlas.

**S-14 (minor). Flag icons on fills.**
- The icon colour is unspecified, so 3:1 against E1 to E5 is unknown. An opaque icon chip fixes it.

**S-15 (major, wording). The value card.**
- Locations: §6.1 and `visualization-standards.md` §5.1. The example "34.1 °C ± 2.2 (retrieval error)" labels the interval as retrieval error.
- `page-specs.md` P05 says urban retrieval error is "not quantified" and the tract sheet uses "spread and clear scenes". The ± reads as a confidence interval.
- It is an illustrative placeholder, but a placeholder that models the wrong claim will be copied. Fix: the remote-sensing-specialist and methodology-auditor set the wording.
- For screen readers (A11Y-14, A11Y-42): "± 2.2" is ambiguous. Add an `aria-label` such as "from `<low>` to `<high>` degrees Celsius".

**S-16 (minor). Evidence-grade bar.** The unfilled segment colour is unspecified. Add 3:1 for filled versus unfilled, or rely on the text label (the text already carries the grade).

### 2C. Diverging scale and colour families

**S-17 (major). The diverging orange arm duplicates the heat family.**
- D+1 `#e3a07b` and D+2 `#a8432a` are close to E3 and E4 in hue. A "difference from median" map of canopy or any non-heat measure would read as hot.
- This breaks Sable's principle 1, "same colour never means two things".
- Fix: take the CVD simulation result. If purple-teal replaces blue-orange, use it. It also avoids Apple's named blue-orange pairing, which Sable flags.

**S-18 (minor). Adjacent step ratios of 1.31 to 1.47 at the low end.**
- There is no WCAG threshold between fills. In glare, E1 versus E2 (1.37) and T1 versus T2 (1.31) will be hard to separate. Legend text and the table are the real carriers (as Sable states). State that the map is a pattern view, not a lookup, in the visual doc.

### 2D. CVD simulation: the method I would use (not run)

**Status: not run. I have not run any CVD simulation. The method below is a proposal.**

- **Method.** The Machado, Oliveira and Fernandes (2009) physiologically based model, for protanomaly, deuteranomaly and tritanomaly, at severity 1.0 and again at 0.6, plus complete-loss approximations as a stress case. Its linear matrices run in linear RGB. Python's `colorspacious` offers this as `cvd_space`, which I understand to use that model. A named alternative is Viénot, Brettel and Mollon (1999) for protan and deutan, with Brettel (1997) for tritan.
- **Citation caveat.** I am naming these from memory. They are not in `bibliography.json`, and I cannot verify them. The evidence-librarian must verify the sources and the tool's implementation before I cite any result. Until then this is a proposal, not a source.
- **Procedure.**
  1. Simulate the swatches of every ramp and the diverging scale.
  2. Simulate real rendered Atlas screenshots, taken with Playwright in light and dark, with patterns and outlines on. The screenshots matter more than swatches. Patterns, outlines and label chips only behave in context.
  3. Convert simulated colours to CAM02-UCS. Fix the pass criterion before running: adjacent classes must stay above a ΔE threshold. The statistician or I set the number and record it. Report each adjacent pair per deficiency.
  4. Also check greyscale, and check the three families against each other.
  5. Check the blue-orange pair against tritan, where blue-yellow confusions occur. Do not assume the outcome. Let the simulation decide.
- **What it cannot show.** A simulation approximates one model of colour vision. It does not replace people with colour-vision deficiency, who should be in the usability round (test strategy §6). Real screens, glare and increased-contrast mode are separate checks. Put those limits in the report.

### Not checked in Part 2
- No script was run. I did not read `check_palette.py`.
- I did not verify the Apple HIG statements Sable cites.
- The wording of data-type chips is the methodology-auditor's call (Sable's open question 3).

### Verdicts
- **`design/tools/check_palette.output.txt`: revise.** S-1 is blocking before the output is cited as a pass, and S-3 and S-4 add checks that are missing. The main-session NOTE at the end is accurate and should stay.
- **`design/visual-direction.md`: revise.** S-9 and S-11 are major.
- **`design/visualization-standards.md`: revise.** S-2 and S-4 are major, and S-12, S-13 and S-17 are major design risks. The palette check can be rerun after the script fix.

## Decisions for the owner
- None new. The design questions I raised go to Wren, Sable and the named agents. Wren's roles decision and Sol's sign-in method also affect my test plan.

---

## Summary
Wren's IA and page specs are honest, state-complete and largely testable. Their main gaps are reading order (map before table), mismatched missing-data vocabulary with Sable, an unspecified overlay and unspecified alert refresh. Sable's palette work is careful about what was not checked. The palette check's "0 failures" is wrong, and the unchecked rows are real defects: link colour on `canvas` and chip, pattern ink on dark classes, glass-control icons, a dismissible LST caveat, and "no data" looking like the lowest class.

## Uncertainty and limits
- No tests ran. The luminance ratios I added come from a throwaway script and are labelled "recomputed".
- No CVD simulation was run; the method is proposed and its sources are unverified.
- I did not read the WCAG Recommendation or Understanding documents this round.
- No HIG, bibliography, ADR-0017 or checker source was read.
- No user, device or screen-reader testing exists.

## Files changed
None. No files were written. The main session should save this review (suggested path: `docs/qa/` review record).

## Needs review by
Vera (security-engineer) reviews my work. Follow-ups by owner:
- **Wren:** W-1 to W-6, W-10 to W-16.
- **Sable:** S-2 to S-18.
- **Kai (orchestrator):** route the checker script fix (S-1), because `scripts/` and `design/tools/` need a shell agent.
- **Juno:** label chips in MapLibre (S-2) and pattern sprites (S-4).
- **Pip:** opaque controls (S-9).
- **Sol:** sign-in method (W-11).
- **Methodology-auditor and remote-sensing-specialist:** value-card wording (S-15) and the sort rule (W-5).
- **Evidence-librarian:** CVD and categorical sources.
- **Quinn (me):** I will update S4, the role names, the researcher export task and A11Y-49 in `docs/qa/`.
