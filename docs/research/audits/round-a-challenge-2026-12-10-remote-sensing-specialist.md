# Round A challenge: remote-sensing specialist (tract-level summer Landsat LST method)

| Field | Value |
|---|---|
| Reviewer | Ingrid, methodology auditor (independent) |
| Date | 2026-12-10 |
| File reviewed | `docs/research/interviews/round-a/remote-sensing-specialist.md` (Priya, Round A design interview) |
| Task | W1-T2, Wave 1, plan `docs/plans/2026-12-10-round-a-synthesis.md` |
| Rules applied | `docs/research/scientific-uncertainty.md` §1-6; `docs/research-governance.md` §2-6; `docs/research/data-quality-and-provenance.md` |
| Framework | Claim rules plus house severity guide (`knowledge/methodology-auditor/methods/claim-audit-procedure.md`). No intervention grades are made in the answer, so none are audited. |
| Verdict | **Revise** (no blocking findings; eight major) |

## Scope

**Checked in full**

- Every sentence of the answer against claim-rules §1 (five labels), §2 (never-blur), §4 (MAY NOT list) and §6.
- All 26 cited `[source-id]`s exist in `docs/research/bibliography.json`. Each attributed finding was compared with the record's `x-findings`, `x-study-design`, `x-geography` and `x-limitations`, and with `docs/research/evidence-register.csv` where a row exists.
- Every number in section 2 was re-derived from the saved scene search, `docs/research/samples/remote-sensing/landsat_c2l2_southflorida_summer2024.json`, via the saved summary `knowledge/remote-sensing-specialist/examples/summarise_stac_sample.output.txt` and the item records in the JSON. Results: 19 items; 13 dates; 11 L9 and 8 L8; 18 T1 and 1 T2; scene cloud 4.13-19.73%; land cloud median 21.58% (10th of 19 sorted values), max 62.50%, 10 items at or above 20%; per-tile counts and dates; 11:43-11:55 EDT; sun elevation 62.7-69.1; 8-day spacing per path. All match.
- The corridor-coverage indication in §2 was checked against the saved item `bbox` fields. 015/042 spans lon -81.58 to -79.28, lat 24.93-27.04. 016/042 ends at -80.84 E and 016/041 at -80.46 E. 014/042 starts at -80.04 W. Using my own approximate city coordinates (also not repository data), only path 015 covers Miami and Fort Lauderdale. This is consistent with the answer, and the answer's own caveat about tilted footprints still applies.
- The power-calculation floor (about 29 pairs for r = 0.5) re-derived with the Fisher z formula. It holds only for two-sided alpha 0.05 and 80% power, which the answer does not state.
- Consistency with `docs/research/remote-sensing-gis.md`, `docs/research/data-quality-and-provenance.md` §1-6, and `docs/research/climate-science.md` line 218 (the 83 vs 31 hot-night figure).

**Sampled:** nothing. This was a full read, so no release-gate sample was drawn and no seed applies.

**Not checked**

- Primary texts. Records were checked, not papers. The `muse2024-miami-lst-sat` register rows are abstract-level only.
- Anything that needs pixels, blob access, the USGS Level-2 Science Product Guide or the known-issues page. I fetched no web content.
- The other five Round A answers and parallel challenges, by instruction. **Disclosure:** one Grep I ran over `docs/research/` for "radiant", "N ≥ 3" and "15:40" returned one matching line each from `interviews/round-a/climatologist.md` and `interviews/round-a/statistician.md`. I did not open those files, and those lines do not inform any finding below.

## Blocking findings

None. Nothing in the answer presents LST as air temperature, makes an individual inference, states a MAY NOT item, or uses causal language from associational evidence. Every number traces to a record or to the saved search.

## Non-blocking findings

### Major

**M1. Non-significance is read as weak agreement, and the "change my mind" test is a significance test.**

- **Location:** Short answer item 3 ("found no significant summer relationship ... so I expect weak agreement"); §3B "What would change my mind" ("showed a significant summer correlation").
- **Problem:**
  - "Not significant" in a study with "few weather stations" (`muse2024-miami-lst-sat` x-limitations) is not evidence of a weak correlation. It can equally reflect low power.
  - The record does not say whether R was computed across dates at stations or across sites. §3B asks a spatial ranking question ("does LST rank places the way air temperature does?"), so the inference from Muse to the expected spatial rank agreement is indirect.
  - The mind-change criterion is dichotomous significance. The power floor omits its alpha, power and sidedness assumptions.
- **Evidence:**
  - scientific-uncertainty.md §2: statistical significance vs practical importance, "effect sizes with intervals first".
  - statistical-analysis skill: no significance dichotomy [greenland2016-p-value-misinterpretations].
  - Register rows remote-sensing-gis-017 and urban-climatology-019 are both "abstract".
- **What would resolve it:**
  - Restate as: "Muse et al. found the summer relationship not statistically significant in a design with few stations [muse2024-miami-lst-sat]; its strength in our tracts is unknown."
  - Pre-specify an interval-based criterion instead, e.g. "the lower 95% bound of the date-clustered rank correlation exceeds X", with Theo setting X.
  - State the power-calculation assumptions.
  - The physical claim that LST is not air temperature needs no help from Muse; keep the two arguments separate.

**M2. "Relative surface heat of residential areas" does not match the estimator.**

- **Location:** Short answer item 4; §4 "It does tell us".
- **Problem:** The statistic is an area-weighted mean over all valid land pixels: roads, roofs, industrial land, airport aprons, parks and wetland. It is not over residential land, and it is not population-weighted.
  - A tract containing an airport or an industrial estate can rank hot while its homes sit on cooler land.
  - Calling it "residential areas" invites the reading that it describes where people live.
- **Evidence:**
  - scientific-uncertainty.md §1, Place and scale: "population-weighted or not".
  - §2: area estimate vs individual.
  - data-quality-and-provenance.md §6, population-weighted exposure row.
  - remote-sensing-gis.md, MAUP row: "compute population-weighted means where population grids exist".
- **What would resolve it:**
  - Say "relative surface heat of the tract's land surface (area-weighted, not population-weighted)".
  - Add a population- or building-weighted variant (method recorded per data-quality §6) as a sensitivity or a second layer.
  - Flag tracts whose land is dominated by non-residential cover.

**M3. The "no ranking unless stable" gate tests reliability, not validity.**

- **Location:** §2 gate 3; §3C.
- **Problem:** Split-half and scene-bootstrap agreement only detect error that varies between scenes. Two biases are spatially structured and repeat in every scene, so a biased ranking would pass the gate as "stable":
  - (a) the ASTER GED 2000-2008 emissivity climatology in land that changed since, which USGS warns gives erroneous ST (knowledge/remote-sensing-specialist/docs/01, "USGS-stated caveats"; [hulley2015-aster-ged]);
  - (b) water-edge mixed pixels. Native thermal is 60-120 m [cook2014-landsat-thermal-calibration] on a 30 m grid, so pixels the 30 m `qa_pixel` calls land, next to canals, retention ponds, bays and the Intracoastal, carry a water signal.

  The answer flags changed land "threshold not set" but makes it neither a gate nor a sensitivity, and does not address water-edge contamination.
- **Evidence:** The answer's own resolution row; remote-sensing-gis.md "Land/water edges" row; data-quality §6 (exclude water from the denominator).
- **What would resolve it:**
  - Add two validity screens beside the stability gate:
    - a land-change flag (e.g. NLCD change between recorded epochs) whose tracts are ranked separately or suppressed until a rule is set;
    - a water-edge buffer of at least one native thermal pixel (for example 100-120 m), run as a sensitivity, reporting each tract's share of land inside the buffer and how far its rank moves.
  - State explicitly that the stability gate does not test bias.

**M4. The land denominator is defined by a per-scene water bit.**

- **Location:** §1 "Cloud masking" (bit 7 water "for land statistics"); "Tract statistics" (water excluded from the denominator; under 50% valid land suppressed).
- **Problem:** `qa_pixel` water is classified scene by scene. In a pilot with Everglades marsh, seasonal flooding and many retention lakes, a per-scene water bit changes the "land" denominator between dates and summers. This moves the 50% suppression decision for reasons unrelated to cloud. Data-quality §6 specifies NLCD class 11 for the denominator, so the answer conflicts with that doc without saying so.
- **Evidence:** data-quality-and-provenance.md §5 and §6; remote-sensing-gis.md "Land/water edges".
- **What would resolve it:**
  - Fix one static land mask with a recorded epoch (NLCD, or a documented alternative) for the denominator and the suppression rule.
  - Use the per-scene water bit only as an additional per-pixel exclusion.
  - Report the disagreement between the two masks per tract.

**M5. The stability test and rank intervals may be infeasible under the proposed pooling.**

- **Location:** §2 gate 3 and "Candidate pooling"; §2 "Illustrative arithmetic".
- **Problem:** By the answer's own arithmetic, about one clear observation per pixel per summer:
  - Three pooled summers barely reach the N ≥ 3 pixel gate.
  - A split-half of three summers is 1 vs 2 summers, and neither half meets N ≥ 3. The halves would be compared on composites that the method itself says may not be shown.
  - A scene bootstrap with 3-6 scenes per tract has very few distinct resamples and understates variance.

  The counts-only pilot is designed to test the pixel gate, not whether the stability gate can be computed.
- **Evidence:** The answer's §2 arithmetic and gate 1; statistical-methods.md practical guidance (intervals must be credible).
- **What would resolve it:**
  - Make the counts-only pilot also report whether split-half composites (or a leave-one-summer-out or stratified scene-split alternative) meet a stated minimum N.
  - Have Theo specify the interval method for small scene counts, with a fallback, before any ranking is attempted.
  - If feasibility requires pooling across the 1 January 2024 FP-IT to GEOS-IT change [usgs-landsat-c2-st-page], say so and plan the break check.

**M6. The clear-sky sample may be spatially non-random, and suppression may correlate with later equity covariates.**

- **Location:** §2 "day-to-day weather problem"; §1 suppression rule.
- **Problem:** The answer recognises that cloud is not random and that tracts may be observed on different days. It does not plan to test whether clear-observation counts, the observed-date mix or suppression are associated with geography (for example distance to coast, which [naserikia2023-lst-air-temp] reports matters) or with the covariates later used for LST disparity statements. If suppression is non-random, any local disparity estimate built on the layer inherits the bias. That is the permitted LST-disparity claim in scientific-uncertainty.md §3.
- **Evidence:** remote-sensing-gis.md "Clear-sky selection bias" and research gap 1; data-quality §5 ("Never fill silently") and §6 statistical cautions.
- **What would resolve it:**
  - Add to §3C a diagnostic table: per-tract clear counts, date mix and suppression status against distance to coast, path coverage and the equity covariates (ACS, with MOE).
  - Report it with the layer and hand it to Theo and Imani before any disparity statement.

**M7. A finding is attributed to a source whose record does not contain it.**

- **Location:** §4 "Causes or interventions": "A canopy-LST gap is leaf-surface temperature and overstates cooling in the air [alonzo2025-trees-cooling-review]".
- **Problem:** The record's `x-findings` and register row urban-climatology-026 say only that "conflicting conclusions arise from LST vs air temperature metrics". The directional claim ("overstates") is not in it. The answer inherits this attribution from remote-sensing-gis.md line 146.
- **Evidence:** research-governance.md §6 ("Findings are stated only from text actually read"); bibliography.json `alonzo2025-trees-cooling-review`.
- **What would resolve it:**
  - Either cite the sources the dossier itself uses for the contrast ([schwaab2021-urban-trees-lst] for large tree LST contrasts, with the urban-climatology division's air-temperature source), after checking their records, or restate Alonzo's actual finding.
  - The research director should also flag dossier line 146.

**M8. Missing labels and untraced attributions.**

- **Location and problem:**
  - §1 "Cloud masking" is tagged "Confirmed (USGS bit table)" with no `[source-id]`. [usgs-landsat-c2-qa-bands] exists and is the right citation. The same applies to the uncited "USGS says `qa` is built partly from distance to cloud" in "Residual cloud".
  - Three statements are cited to [usgs-landsat-c2-st-page], but that record's `x-findings` does not contain them: "ST from band 10 only", the vegetation-change warning, and "no night ST". They are recorded as read in knowledge/remote-sensing-specialist/docs/01, so the record, not the reading, is incomplete. "Band 10 only" is supported by [montanaro2014-tirs-stray-light] (x-limitations) and the STAC `lwir11` = ST_B10 asset [mpc-stac-landsat-c2-l2].
  - Five-label gaps (§1 of the claim rules):
    - "83 days ... mean of 31": no grid size and no uncertainty. climate-science.md line 218 requires "reanalysis grid-cell values with the caveats above".
    - "R = 0.91 in winter": no interval, and the period 2013-2022 is missing.
    - "about six times": the time (2019 heatwave, 342 European urban clusters) is missing.
    - "RRR 1.06": the place (mostly high-income countries) is missing.
    - "3.3 C higher": no uncertainty, and the low-cost-sensor siting caveat is not given.
    - The label template omits "not population-weighted" and the sampling uncertainty of the composite (scene-bootstrap interval, n scenes). It gives only the retrieval RMSE.
- **Evidence:** scientific-uncertainty.md §1 ("Missing label = finding; 'not quantified' is acceptable, silence is not"); research-governance.md §6; CLAUDE.md "Cite every claim as [source-id]".
- **What would resolve it:**
  - Add the missing ids and labels, or "not quantified".
  - Ask Margo (evidence librarian, via Kai) to extend the `usgs-landsat-c2-st-page` `x-findings` with the caveats actually read, so the citations trace.

### Minor

**m1.** §4: "nationally, LST is higher on average in poorer tracts and tracts with more residents of colour [hsu2021-suhi-disparities]". Hsu compares the average person within each urbanized area, and the income finding is Benz's (76% of counties). Use the §3 permitted form, "on average ... in most US cities", cite [benz2021-surface-heat-race-class] for income, and move the point out of "what *our* tract LST tells us": it is literature, not our layer.

**m2.** §4: "whose authors note that humid subtropics may differ [chakraborty2022-urban-humidity]". That caveat is in our record's `x-limitations`, which the librarian wrote. It is not established as the authors' statement. Say "our record notes".

**m3.** §4: "dominant LST correlates [zhou2018-suhi-review; benz2021-surface-heat-race-class]". Zhou's record says SUHI "varies with" those factors, and Benz's "driven mainly" refers to disparities. Use "major correlates", or cite precisely.

**m4.** §3A ECOSTRESS cross-check:
- The quoted cold bias applies below 295 K, which is irrelevant to summer South Florida surfaces.
- The validation sites are homogeneous and not urban (`hulley2022-ecostress-validation` x-limitations).
- The number of near-coincident ECOSTRESS-Landsat clear pairs is unknown. Add it to the counts-only pilot.

**m5.** No Landsat 8 vs Landsat 9 consistency check is planned, although both platforms are pooled (11 L9 and 8 L8 items in 2024). Add platform as a §3C sensitivity.

**m6.** §1 "Resolution" runs zonal statistics on UTM 17N. Data-quality §6 says "equal-area CRS", while §3 allows UTM for pilot raster work. The two parts of the doc disagree. The distortion is likely negligible at pilot latitudes, but that is not quantified. Record the choice and its justification.

**m7.** §3A cites [fisher2020-ecostress; phan2018-modis-lst-review] for "product versions are unverified because those pages were blocked". The sources do not support that statement. Drop the citations from that sentence.

**m8.** §2 gate 4 argues that 2024 was "unusual" from night-time Tmin counts. The layer is clear-sky late-morning LST. The rule "a single summer is never ranked" stands on sampling grounds; the hot-night figure is not evidence about daytime surface conditions. Drop it, or label its relevance.

## Points the research director must carry into the design review

**Agreed-method candidates** (adopt, subject to the fixes above):

1. Landsat 8/9 C2 L2 ST, band 10. Scale constants asserted from STAC on every run; DN 0 null; Celsius only after masking.
2. Mask `qa_pixel` bits 0-5 and 7 explicitly, never bit 6 alone. Mask per pixel, never by scene cloud cover.
3. A static land mask for denominators (M4), and per-pixel clear counts stored.
4. Per-pixel median composite, with tract statistics carrying mean, median, P90, SD, clear fraction, counts, mean `qa` and an effective-cell count. Pixel counts are never sample sizes.
5. Label layers with observed overpass times (11:43-11:55 EDT in the 2024 sample), never a generic crossing time.
6. Air temperature is a comparison, not validation. Match at the overpass hour, never against daily max or mean. Report wet and dry seasons separately.
7. The answer's "does / does not tell us" list, with M2 and m1 applied, as the basis of layer copy.

**Assumptions to record as assumptions:**

- One or two candidate dates per summer over the corridor (one search, one year, scene filter under 20%).
- About 75% of land pixels survive masking.
- The FP-IT to GEOS-IT break is of unknown size.
- The `qa` confidence level is unstated.
- Urban and humid retrieval error is not quantified.

**Validation items:**

- Counts-only pilot, JJA 2022-2026, scene filters of 20% and 50%. Extend it to report split-half feasibility (M5) and ECOSTRESS pair counts (m4).
- Validity screens: land change and water-edge buffer (M3).
- Representativeness diagnostics for clear counts and suppression (M6).
- Platform and GEOS-IT break checks.
- Theo sets the interval-based agreement criterion (M1) and the small-n rank-interval method (M5).

**Conflicts with project docs** (the research director should route to the owner, since these files are owner-only):

- data-quality-and-provenance.md §4 says "overpass about 15:40 UTC ≈ 10:40-11:40 local". The saved sample shows 15:43-15:55 UTC = 11:43-11:55 EDT in summer. The doc is wrong for EDT. The answer is right.
- data-quality §5 "N ≥ 3 per season" conflicts with the answer's pooled-summer rule. This is an owner decision.
- data-quality §6 specifies an NLCD water denominator and an equal-area CRS. The answer uses the per-scene QA water bit and UTM (M4, m6).
- remote-sensing-gis.md line 163 says the app MAY "rank tracts by relative surface heat" with no stability condition. The answer's gate is stricter. Adopt the stricter rule and update the dossier.
- remote-sensing-gis.md line 87 ("LST may index ... radiant load well"). I agree with Priya that this is an untested hypothesis. Label it so.
- remote-sensing-gis.md line 146 uses letter grades ("C", "B") and the Alonzo attribution in M7. Grades must come only from `docs/research/audits/intervention-grades-2026-12-10.md` in the project's high/moderate/low/very low scale.

**Owner decisions:**

1. Approve the counts-only pilot, with the M5 and m4 extensions.
2. JJA vs May-September.
3. Adopt the "no ranking unless stable" gate, plus the validity screens (M3).
4. Replace "N ≥ 3 per season" with a pooled-summer rule in data-quality §5, and correct §4's overpass time.
5. Route the web fetches: the Level-2 Science Product Guide (Tier 2 handling), the known-issues page, and MODIS and ECOSTRESS versions.

## Verdict

**Revise.** The method is sound and unusually candid about its limits, but its stability gate cannot detect persistent biases, its land denominator and "residential" framing do not match the estimator, and several attributions and labels do not trace; fix M1-M8 before the research director adopts it as the agreed method.
