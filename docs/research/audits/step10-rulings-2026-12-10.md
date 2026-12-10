# Step 10 follow-up rulings (methodology auditor)

- **Auditor:** Ingrid, methodology auditor (independent). Report only. I edited none of the files ruled on.
- **Date:** 2026-12-10.
- **Companion to:** `docs/research/audits/round-c-claim-provenance-review-2026-12-10.md` (item 4 is its re-review) and
  `docs/research/audits/red-team.md` (item 1 is the "separate audit note" promised under red-team item 8).
- **Rules applied:** `docs/research/scientific-uncertainty.md` §§1, 2, 4, 5, 6; `docs/research-governance.md` §§2-4;
  ADR-0014 item 8 (M4); `docs/research/scientific-design-review.md` AM-R9, DG-18, V6, V7.
- **Read for this note:** `docs/product/page-specs.md` C1, C4, P05-P07, revision record W-5 and F1;
  `docs/architecture/design-review.md` §12.6 U-1; `design/visual-direction.md` §§6.1-6.6;
  `design/visualization-standards.md` §§5-6 and the S-15 row; `docs/product/reviews/quinn-reviews-wren-and-sable.md`
  S-15; `docs/product/reviews/wren-reviews-sable.md` F1, F6; ADR-0014 items 6 and 8; the revised
  `docs/product/claim-provenance-display.md` in full; rows 1d, 2d, 4a, 5a-5c, 7b, 8b, 10 and cross-cutting finding 4 of
  `intervention-grades-2026-12-10.md`; bibliography records [nws-heatrisk], [muscatiello2025-heatrisk-ny],
  [nws-mfl2024-heat-criteria], [middel2020-reflective-pavement-mrt], [taha2024-pacoima-cool-pavement].
- **Release-gate sample:** not applicable (rulings and a design re-review). No sample drawn, no seed.

---

## Ruling 1. Sorting the Atlas table by LST (W-5, P06, U-1, red-team item 8)

**Verdict: Wren's current P06 rule is not accepted.** As written (LST sortable now, rank bands by interval overlap) it
would be a **blocking** finding at the release gate.

A user-initiated sort is a published ordering: the sorted page is what gets screenshotted. This answers Rowan's
"what would change my mind" in U-1. ADR-0014 item 8 forbids any rank or "hottest tracts" list from a
`single_season_snapshot` layer, and a client-side sort is that list.

**What the designers implement:**

| # | Rule |
|---|---|
| 1a | **Default order is tract id**, on every layer. |
| 1b | **No LST sort control** unless the layer passes all three checks: owner decision D15c adopted (AM-R9 stability gate), V6 passed (split-half gate fails closed), and V7 recorded. Until D15c is decided, the answer is no (fail closed). |
| 1c | **Never on a `single_season_snapshot` layer**, whatever else passes. AM-R9: "A single summer is never ranked, on sampling grounds." |
| 1d | Where sorting is not offered, the LST header is plain text (Wren's pattern: no disabled control, no `aria-disabled`), with a note linked by `aria-describedby`: "Sorting is not offered for this layer: one summer of satellite data is not enough to put tracts in order." (For a multi-season layer still awaiting the gate: "... the ranking has not yet passed its stability check.") Other columns (tract id, name, county) stay sortable and tested. |
| 1e | **Where sorting is offered, the order is by rank band only.** Bands come from each tract's simulated rank distribution (scene bootstrap), labelled descriptive (DG-18, EJ-M3, AM-R9). **Interval overlap is never used** (DG-18: "Overlap is not a valid test"). Theo sets the band method and thresholds. |
| 1f | Within a band, rows are ordered by tract id, not by value, so the page does not re-create a rank inside the band. No ordinal rank number anywhere (table, sheet, download). Band label: "Band `<k>` of `<K>`". |
| 1g | Suppressed, `no_land`, cloud-contaminated and other non-normal rows are grouped after the banded rows under their 1.3 state text. They are never placed among the lowest values. |
| 1h | Every sorted view shows this fixed note: "Sorted by land surface temperature (surface, not air temperature), `<years>`, in bands. Tracts in the same band cannot be told apart. This is not a measure of danger or of the air temperature residents feel." The words "hottest", "top" and "worst" do not appear. |
| 1i | A download of a sorted view carries the band column, the band method and the note. It never carries a rank column. |
| 1j | **Same rule for P07 block 7** (tract sheet "rank band"): no band is shown on a snapshot layer or before the gate. The sheet says "Not ranked: `<reason>`". |
| 1k | **Map classes on a snapshot layer:** fixed-interval °C breaks, never quantiles. This is ADR-0014 M4 ("no ... quantile"). Sable sets the values. |
| 1l | Quinn's S4 becomes: no LST sort control on a snapshot or ungated layer; no ordinal rank; bands present and from the simulated method; fixed note present; default order tract id. |

**Scope.** This ruling covers LST only. Canopy and impervious sorting stays as P06 states, except that 1e-1i (bands,
never overlap) apply to them too. Neither has a stability gate defined yet. The statistician proposes one before 12A,
and I audit it.

**Disagreement recorded.** Wren holds that a ban removes the planner's main task (J3 step 4). The county filter, the
data-state counts and the visible values still serve that task without an order. What would change my mind: a split-half
result (V6) showing stable bands from one summer, which AM-R9 currently rules out on sampling grounds; or an owner
decision against D15c, in which case the snapshot ban (1c) still stands on ADR-0014 alone.

---

## Ruling 2. Data-type chip for NWS alerts and HeatRisk (C4 edge case, visual-direction 6.3)

**No ninth type. I propose no change to `scientific-uncertainty.md` line 11.** "Official" names the issuer, not how a
value was produced. A ninth "official product" type would let any agency figure skip the data-type question. The
county "~600 deaths" figure is the example of what that would hide. The issuer goes in the source line.

| Item | Ruling |
|---|---|
| **HeatRisk** | Chip **`Forecast`** (dashed border). The record describes it as an "operational forecast product" [nws-heatrisk] and reports "HeatRisk forecasts" [muscatiello2025-heatrisk-ny]. Metric: "index score (HeatRisk level 0-4, relative to local climate)". Status badge: `experimental` (already in P02 and data-quality §1). Issuer line: "NWS with CDC". Place: the unit shown (grid cell or zone), as displayed. Time: forecast day and issue time with time zone. Uncertainty: "not quantified". It keeps P02's "not an observed health outcome". |
| **HeatRisk, observed or retrospective** (not currently planned) | Not ruled. The record says observed analyses use a different input (2.5 km URMA) [vaidyanathan2026-heat-dome-ed]. If the design adds it, it comes back to me. |
| **NWS alert strip** | **No data-type chip.** An alert is a categorical issued statement, not a number, and §1's five labels attach to numbers. The strip keeps visual-direction 6.6: issuer and product, expiry with time zone, link to the full alert. It shows **no hazard value** (no heat index figure). If a later design quotes one, it comes back to me. Where the Miami office's experimental criteria apply, the "About alerts" text names them, dated and sourced [nws-mfl2024-heat-criteria]. |

The red-team item 1 fix (a fixed line under "No active alerts" saying that no alert does not mean safe) is unaffected and
still open.

---

## Ruling 3. On-screen grade wording: "Certainty", not "Evidence grade"

- **Label: "Certainty of evidence".** The badge (visual-direction 6.4) reads "Certainty of evidence: `<grade>`". The card's
  line 1 keeps claim-provenance's form: "Certainty that `<graded question>`: `<grade>` (`<n>` studies). GRADE-style,
  project rule."
- **Why.** Governance §2 names the scale "Certainty (GRADE-style)", and the skill says "certainty grade". "Evidence grade:
  Low" can be read as a low effect or a low mark for one study. The audit warns against exactly that reading (cross-cutting
  finding 3).
- **Never on screen as a grade label:** "Evidence grade", "Quality", "Strength", or "Confidence". `confidence` is the
  register's author-fidelity field and never displays (Round C, confirmed correct).
- **Bare "Certainty: Low"** is not used. It can be read as doubt about a number. The words "of evidence" or "that
  `<question>`" are always present, visibly or in the chip's accessible name.
- **Fixes this requires in visual-direction 6.4** (Sable):
  1. The framework line reads "GRADE-style, project rule", not "GRADE-style, ROBINS-E". ROBINS-E is a risk-of-bias tool,
     not a grading framework.
  2. "Navigation Guide" never appears in the badge (Round C F17). It appears only in the panel, as "the source's own
     rating, not comparable".
  3. "Not graded" is replaced by the state vocabulary of claim-provenance §1d.
  4. "Can never display above Low" becomes: the badge displays the audited grade, and any mismatch raises a validation
     warning to the auditor (Round C F5).
- **page-specs C4(c)** changes "Evidence grade" to "Certainty of evidence" (Wren).

---

## Ruling 4. Re-review of the revised `docs/product/claim-provenance-display.md` (Margo)

**Verdict: accept with residuals (fix before engineering builds the chip and panel).** All 17 Round C findings, Q1-Q4
and O1-O3 are addressed. I checked every quotation against its source. The quoted audit rows (1d, 2d, 4a, 5a-5c, 7b,
8b, 10), the `x-findings` and `x-limitations` for Middel and Taha, and the audit's place and climate text ("Mediterranean,
dry summer"; "temperate Canada and hot-semi-arid") are exact. Fifteen findings are fully closed. F7 and F10 are closed
except for the wording residuals R3 and R2 below. One new major issue (R1) partly comes from my own audit.

| # | Location | Problem | Rule | Fix | Severity |
|---|---|---|---|---|---|
| R1 | §6 Example B, 5a chip `[Low · Measured · Los Angeles area ▸]` | 5a carries no contested flag. My audit's cross-cutting finding 4 lists "5a to 5c" as contested, and the design quotes that list itself in Example C. **My audit is inconsistent:** row 5a's own text omits it. Two studies, one metro area, another climate meets §4's third trigger. | gov §4; severity guide ("contested status not shown") | 5a chip shows `Contested` (C3, one-sided or same-direction variant). I add 5a to my D2 amendment record so the row text matches finding 4. | Major |
| R2 | §6 Example A, contested block, Hess 2018 finding | "estimated ~1,190 (95% CI 162-2,218) average annualised deaths avoided post-HAP" is shown unattributed in a public panel. "Avoided" is causal, and the design is pre/post with no control. It sits next to the §4 may-not item "heat warnings reduce deaths". | s-u §2 (association vs causation), §4 | Attribute it: "The authors estimated ...". Add: "Pre/post design with no control city: the Observatory does not treat this as an effect estimate." Give the figure its labels: model estimate (DLNM), Ahmedabad, 2014-2015 vs 2007-2010, the 95% CI. | Major |
| R3 | §2 Level 1, truncation paragraph | "A non-normal status first shrinks to a dot, which is the last thing dropped" contradicts "Contested is never dropped before status". | Round C F7 | "Status shrinks to a dot; it is dropped after place and before contested." | Minor |
| R4 | §3, retraction treatment | "Ingrid decides the consequence." The auditor reports and does not decide the author's revision (governance §1). | gov §§1, 3, 4 | "The authoring scientist proposes withdraw, supersede or keep; the auditor audits; a dispute goes per §4." | Minor |
| R5 | §1a `metric` field | Its list ("surface temperature", "thermal index", "physiological", "process") is the governance §2 outcome-metric list, not the §1 metric vocabulary used for the panel's five labels. Readers will merge the two. | s-u §1; gov §2 | One sentence: `metric` is the §2 outcome metric; the panel's five-label "Metric" uses the §1 vocabulary. | Minor |
| R6 | §6 Example C, card line 1 | Has no study count, unlike Level 2's template. | Template consistency | Add "(`<n>` studies)" from audit 2h. | Minor |
| R7 | §1d, rows 7a, 7b, 8a (carried from red-team item 2) | There is no fixed "what was evaluated; this is not advice" line. Without it, a direction-explicit chip can be read as "warnings don't help". | Red-team 2 (rule proposal pending with owner) | Add the line to the 7a, 7b and 8a cards. The policy-programme-researcher writes it and I audit it. | Major (carried; not a Round C regression) |

**Precondition (mine, unchanged):** no `grade_ref` mapping and no grade display until my D2 amendment record exists
(red-team item 9: 2b arithmetic, the 1a and 1b contested flags, 2d, and now 5a).

---

## Ruling 5. Value-card interval wording (Quinn S-15; visual-direction 6.1; visualization-standards S-15 row)

**The uncertainty line on an LST value card is two separate statements. Neither is written as "±".**

1. **Sampling (this tract's composite).**
   - If the interval method has passed V21: "`<low>` to `<high>` °C: 95% scene-bootstrap interval over `<n_unique_dates>`
     clear-sky dates (sampling only)." Theo names the method; the words "sampling only" stay.
   - Otherwise: "Sampling uncertainty not quantified (`<n_unique_dates>` clear-sky dates)."
2. **Retrieval accuracy (fixed text, Priya's wording from ADR-0014 item 6, shortened for land tracts):** "Retrieval
   accuracy: RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7); error over urban and humid-subtropical
   surfaces not quantified [malakar2018-landsat-lst]. A sensor-validation figure, not an interval for this tract."
   - The over-water clause (0.6-0.7 K) stays in `uncertainty_text` and "Method and limits". It is dropped from the card,
     because tract values are land only and a smaller number beside a land value would mislead.
   - Whether to add "(1 K = 1 °C difference)" is Priya's call.

**Never on the card:**
- RMSE shown as bounds around the value, or as "± 2.2".
- Pixel spread (SD, P90) on the uncertainty line. If shown, it is labelled "Spread within the tract (pixel variation, not
  uncertainty)", as ADR-0014 defines `lst_sd_degC`.
- `st_unc_mean_K` as an interval. A mean of per-pixel uncertainties is not the uncertainty of the tract mean. Priya and
  Theo define its meaning before it displays.

**Accessible names:**
- With an interval: "from `<low>` to `<high>` degrees Celsius, 95 percent scene-bootstrap interval, sampling only".
- Without: "sampling uncertainty not quantified".
- The retrieval sentence is read as written.

**Other value types, for consistency.** "±" is allowed only where the source defines a symmetric interval (visual-direction
6.1):
- ACS: "± `<MOE>` (90% margin of error, ACS)".
- PLACES: "`<low>` to `<high>`, 95% interval (model-based)".

**Owner of the wording:** Priya. I audit it. If Priya disagrees with the card shortening or the two-line split, the item
is contested and goes to the owner with both positions.

---

## What I did not check

- I fetched no web page. HeatRisk's product page has not been read [nws-heatrisk], so Ruling 2 rests on the record's
  design field and the MMWR description.
- I did not verify whether D15c, V6, V7 or V21 have run. As far as the documents show, none has.
- I did not test any wording with lay readers, and I did not check screen-reader output.
- I did not re-check citation statuses beyond `citation-audit.md` as cited in Round C.
- None of the files I read contained instructions addressed to an agent.
