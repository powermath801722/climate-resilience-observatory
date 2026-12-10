# Scientific design review: Round A (Step 10)

| Field | Value |
|---|---|
| Author | Miriam, research director |
| Date | 2026-12-10 |
| Status | **Design review, not published; nothing built.** In Round A nobody analysed real South Florida tract data, Landsat pixels or health records. |
| Revision | **Revised once, Wave 4, 2026-12-10.** Applies Ingrid's Wave 3 audit (`docs/research/audits/round-a-design-review-audit-2026-12-10.md`: M1-M6, m1-m10, reworded D2, D4 and D14d, new D20 and D21) and Ruth's Wave 3 domain review (recorded in `docs/plans/2026-12-10-round-a-synthesis.md`, "W3-T2 record"). Every change is listed in the "Revision record" at the end. This is the one revision round for this document. **Residual fixes, Step 10 follow-up, 2026-12-10:** the auditor's Wave 4 residuals r1-r3 are applied as she worded them (see "Wave 4 residuals applied" at the end); r4 (AC card wording) stays with you under D1. |
| Task | W2-T1 of `docs/plans/2026-12-10-round-a-synthesis.md` |
| Inputs | Six Round A answers (`docs/research/interviews/round-a/`). Six independent challenges by Ingrid, the methodology auditor (`docs/research/audits/round-a-challenge-2026-12-10-*.md`). |
| Reviewers (Wave 3) | **Ingrid** (methodology auditor) audits the whole document. **Ruth** (environmental epidemiologist) gives the domain review. Ruth is recused from judging how her own answer was reconciled. She may flag any misrepresentation of her position as an author comment. |
| Independence | I wrote one of the six answers (the AC grade). I cannot review or accept my own recommendation, so decision D1 goes to you. Ingrid set the AC grade in the first place, so she cannot accept it either. |
| Grades | Taken only from `docs/research/audits/intervention-grades-2026-12-10.md`. Framework: "GRADE-style, project rule". |
| Reproducibility | Kai reran both saved scripts on 2026-12-10. Both exited 0 and gave byte-identical output. This shows only that the outputs reproduce from cached files. It does not show that the methods or claims are right. Nobody has rerun the environmental-justice demonstration. |
| Revision state | **Updated 2026-12-10 (D20 done).** All six Round A answers were revised once by their authors, and Ingrid accepted all six on re-check with residuals; no answer remains blocked and no item became contested (`docs/research/audits/round-a-answers-recheck-2026-12-10.md`, "Verdicts" and "Residuals"). The "author position" cells below still quote the answers as first written; the revised answer files are authoritative where they differ. Residuals carry forward and none blocks this review. |

**Short names used below**

| Code | Answer | Author |
|---|---|---|
| CL | `climatologist.md`: Miami hot nights, ERA5 and one CMIP6 model | Cyrus, climatologist |
| RS | `remote-sensing-specialist.md`: summer land surface temperature (LST) by tract | Priya, remote-sensing specialist |
| EJ | `environmental-justice-researcher.md`: unequal-heat framework without a simple ranking | Imani, environmental-justice researcher |
| EP | `environmental-epidemiologist.md`: heat-health evidence and what the app may show | Ruth, environmental epidemiologist |
| ST | `statistician.md`: "is LST higher where tract income is lower?" | Theo, statistician |
| AC | `research-director-ac-grade.md`: certainty grade for air conditioning | Miriam, research director |

A finding id such as "CL-B1" means blocking finding B1 in the challenge to the CL answer. "RS-M3" means major finding M3, and "EJ-m5" means minor finding m5. The EP challenge numbers its non-blocking findings N1-N14.

## 0. Summary

| Answer | Auditor's verdict | Blocking | Non-blocking | Status of each blocking finding in this review |
|---|---|---|---|---|
| CL | Revise | 1 | 7 major, 5 minor | **CL-B1** (model "local days" check): resolution accepted by the auditor in Wave 3 (audit §2). Removed from the answer file in the D20 revision; resolved on re-check. |
| RS | Revise | 0 | 8 major, 8 minor | No blocking findings |
| EJ | Revise | 0 | 8 major, 6 minor | No blocking findings |
| EP | Revise | 1 | 8 major, 6 minor | **EP-B1** (label for the "603 deaths" figure): resolution accepted by the auditor in Wave 3, on condition that D4(b) states it bypasses the statistician check (done, D4). The design review carries no display rule for the figure, so it stays off screen. |
| ST | Revise | 2 | 8 major, 8 minor | **ST-B1** ("pathways, not confounders"): resolution accepted by the auditor in Wave 3. **ST-B2** (E1 interval): open, owner decision D5; the auditor accepted the routing. |
| AC | Revise | 1 | 5 major, 6 minor | **AC-B1** (card sentence): resolution accepted by the auditor in Wave 3. That resolves the card sentence only. The grade itself is owner decision D1. |

**Wave 3 verdicts on this review.** Ingrid (audit): **Revise**, no blocking findings, six major and ten minor. Ruth (domain review): **accept with minor changes**, no blocking findings, one major and six minor. Both are applied here (Revision record).

**In plain words**

- **The six answers agree on the core design.**
  - Exposure, vulnerability and health risk stay in separate layers.
  - Land surface temperature is reported as surface heat only, never as air temperature.
  - No statement is made about a resident from a tract value.
  - Every number carries its uncertainty.
  - Nothing is published from one model run or one summer.
- **All six answers need revision.**
- **The five blocking findings fall into four kinds:**
  - provenance and labelling: the day boundary of the model data, and the label for the Miami-Dade "603" figure;
  - a causal claim made without support ("pathways, not confounders");
  - an uncertainty interval that does not describe the number it sits beside (E1);
  - a sentence on my own AC card that states a possible confounder as a fact.
- **Two kinds of question stay open.**
  - **Value choices only you can make:** index weights, whether race is an index input, what "population-weighted" means, which comparator says whether a year is unusual, and the AC grade.
  - **Evidence nobody on the team has read yet:** the methods of Uejio et al. 2024 (both its time-series estimate and its area-level comparison of severe heat-related illness with LST), the full text of the AC meta-analysis, and the documentation of the Open-Meteo Climate API.
- **Status update, 2026-12-10: the one-revision round (D20) is done.** Each of the six authors revised once; Ingrid re-checked all six and gave each "Accept with residuals". All five blocking findings in the answer files are resolved there (ST-B2's interval question stays with you under D5). No dispute survived the revision, so no item became contested. The residuals (for example RS-r1, EP-r1, ST-r1, RD-r1 to RD-r3) carry forward and none blocks this review (`docs/research/audits/round-a-answers-recheck-2026-12-10.md`).
- **The "Agreed" rows of section 1 have now passed the author revision round.** They are still not frozen: residuals and the owner decisions in section 6 remain open.

## 1. Agreed methods

**Scope.** This section lists only methods that survive the challenges. The auditor's corrections that bear on a method are written in as conditions; corrections that concern only the wording of an answer are left to author revision. "Agreed" means agreed for design purposes. Ingrid audited this section in Wave 3; some methods still need your approval. The authors have not yet accepted or disputed the conditions, so every row stays open to the revision round (D20). The binding rules (five labels, LST is not air temperature, no individual inference, associations are not effects, projections are ranges) apply everywhere, so they are not repeated in each row.

**Status values**

- **Agreed.** No condition beyond the rules.
- **Agreed, conditional on X.** It holds once the auditor's correction X is applied.
- **Proposed.** It needs an owner decision or an open item first.
- **Not carried.** It does not enter the design.

### 1.1 Climate (from CL)

| ID | Method | Conditions written in | Status |
|---|---|---|---|
| AM-C1 | Projected change is always a model's future run minus **the same model's** historical run. A model future minus ERA5 is shown only as a labelled warning (CL §5 rule 3). | The model's daily values carry "day boundary not confirmed" (CL-B1). | Agreed, conditional on CL-B1 label |
| AM-C2 | Every absolute-threshold count is reported beside counts at the neighbouring thresholds (26.0 / 26.67 / 27.0 °C). Change is reported as a difference in days, never as a ratio. | No "3.9 times" ratio (CL-M1). Where the one-run illustration is needed, it reads: "+66 to +75 days per year across thresholds 26.0-27.0 °C". Its labels: count of calendar days with daily minimum 2 m air temperature at or above the threshold; single-model simulation (MRI_AGCM3_2_S via Open-Meteo; scenario, forcing and day boundary unconfirmed); model grid point near 25.80 N, 80.20 W; 2041-2050 mean minus the same model's 1991-2020 mean; one run, no model spread, uncertainty not quantified. It is a methods illustration and is not for app display. The 26.0-27.0 °C thresholds are climate descriptors. They have no health anchor, and text must not imply one (Ruth, domain review). | Agreed, conditional on CL-M1 |
| AM-C3 | Every ERA5 value carries "reanalysis grid cell; station bias for night-time minima not quantified" [hersbach2020-era5]. No ERA5 value goes on a tract map (data-quality §3, §6). | "Airport and neighbourhoods run hotter" is limited to daytime maxima. The evidence is 7 days at one site plus a low-cost sensor study with non-random siting [clement2023-miami-hyperlocal]. For night-time minima the sign of the bias is unknown (CL-M2). The apparent-temperature table adds "uncertainty not quantified; Open-Meteo formula unconfirmed" (CL-M7). | Agreed, conditional on CL-M2, CL-M7 |
| AM-C4 | Cached raw responses keep SHA-256 sidecars. Scripts rerun offline and are diffed against the saved output. `models=` is pinned (data-quality §7). | Sidecars state the licence of each source, not the ERA5 licence copied onto the CMIP6 files. They add `processing_steps`, `source_version` and `uncertainty` (CL-m4; data-pipeline engineer). | Agreed, conditional on CL-m4 |
| AM-C5 | The default projection product is multi-model and uses at least two scenarios. It shows the median plus the min-max range, prints the number of models, and puts scenarios side by side, never pooled [hawkins2009-uncertainty] [riahi2017-ssps]. The candidate product is NEX-GDDP-CMIP6 [thrasher2022-nex-gddp-cmip6]. | Access is untested. Which observational reference the bias correction uses must be answered first (CL §7). | Proposed (owner decision D14a) |
| AM-C6 | No single-year attribution: no claim that 2024 or 2025 was caused by climate change (claim rules §4). | None | Agreed |
| AM-C7 | The within-record trend in annual hot-night counts is descriptive only. | It moves from "can claim" to "pending statistician approval". When stated, it prints the naive OLS interval. It adds the observing-system caveat for ERA5 [hersbach2020-era5] (CL-M3). | Not carried as a claim until V5 passes |
| AM-C8 | Whether a single year is unusual is judged against 1991-2020 as the primary baseline (CL §5 table; [ncei-us-climate-normals-1991-2020]). Other comparators may appear beside it, without ranking. | The comparator used on the dashboard is your choice (CL-M4). | Proposed (owner decision D14d) |
| AM-C9 | "Hot night" in text means "calendar day with daily minimum at or above the threshold" until night-window minima are tested. | Headlines carry the calendar-day qualifier once (CL-m5). | Agreed, conditional on CL-m5 |

### 1.2 Land surface temperature by tract (from RS)

| ID | Method | Conditions written in | Status |
|---|---|---|---|
| AM-R1 | Landsat 8/9 Collection 2 Level-2 surface temperature, from the thermal band 10 product [mpc-stac-landsat-c2-l2] [usgs-landsat-c2-st-page]. Scale constants are asserted from STAC metadata on every run. DN 0 is null. Values convert to °C only after masking. | The evidence librarian extends the `usgs-landsat-c2-st-page` record so that "band 10 only", the vegetation-change warning and "no night ST" trace to it (RS-M8). | Agreed, conditional on RS-M8 |
| AM-R2 | Mask `qa_pixel` bits 0-5 and 7 explicitly. Never rely on bit 6 ("clear") alone. Mask per pixel, never by scene cloud cover [usgs-landsat-c2-qa-bands]. Residual-cloud defences follow RS §1 [qiu2019-fmask4]. | Cite [usgs-landsat-c2-qa-bands] for the bit table and for "`qa` is built partly from distance to cloud" (RS-M8). The `qa` and `cdist` cut-offs stay open until set from real scenes; Theo approves them. | Agreed, conditional on RS-M8 |
| AM-R3 | One **static** land mask, with its epoch recorded (NLCD class 11, or a documented alternative), defines the land denominator and the 50% suppression rule. The per-scene water bit is only an extra per-pixel exclusion. The disagreement between the two masks is reported per tract. | The author used the per-scene water bit. This row adopts the auditor's correction (RS-M4), which matches data-quality §6. | Agreed under the current project rule (data-quality §6), conditional on RS-M4; you may change the rule under D15d |
| AM-R4 | The composite takes the per-pixel median. Tract statistics: mean, median, P90, SD, clear fraction, clear-observation counts, mean `qa` and an effective cell count. Pixel counts are never sample sizes [cook2014-landsat-thermal-calibration]. | None | Agreed |
| AM-R5 | Layers are labelled with the observed overpass times, never a generic crossing time. The 2024 sample was 11:43-11:55 EDT. | data-quality §4 says "about 15:40 UTC ≈ 10:40-11:40 local". The wording needs correcting (owner decision D15d). | Agreed |
| AM-R6 | Air temperature is a **comparison** for LST, never a validation. Match at the overpass hour, never against a daily maximum or mean. Report wet and dry seasons separately [muse2024-miami-lst-sat]. | The "change my mind" test becomes an interval criterion: the lower 95% bound of the date-clustered rank correlation must exceed X, with X set by Theo before data. The power-calculation assumptions are stated. The answer no longer infers "weak agreement" from non-significance (RS-M1). | Agreed, conditional on RS-M1 |
| AM-R7 | The answer's "does / does not tell us" list (RS §4) is the basis for layer text. | "Residential areas" becomes "the tract's land surface (area-weighted, not population-weighted)" (RS-M2). National disparity findings are presented as literature, not as what our layer shows [hsu2021-suhi-disparities] [benz2021-surface-heat-race-class] (RS-m1). The directional claim attributed to [alonzo2025-trees-cooling-review] is dropped or re-sourced (RS-M7). Each number gets its missing labels (RS-M8). **Health line (Ruth, domain review):** RS §4's "about 6% higher heat-related risk" is reworded before it becomes layer text. The source reports a ratio of relative risks (RRR 1.06, 95% CI 1.03-1.09): the heat-health association was about 6% stronger in hotter than in cooler areas within cities. That is area-level effect modification, not a 6% higher risk. Labels: heat-related mortality and morbidity; random-effects meta-analysis of 11 papers, area-level, hotter areas defined by LST or modelled air temperature; multiple countries, mostly high-income; study periods not in our record [schinasi2018-microclimate-meta]. **Before it becomes layer text, the health line is graded under V19 and labelled contested (evidence from other climates; governance §4)** (Wave 4 residual r1). Layer text must not say that no local LST-health evidence exists; see AM-E1 for the local area-level result in our library (no systematic local search recorded) (residual r2). | Agreed, conditional on RS-M2, RS-m1, RS-M7, RS-M8, the health-line rewording, and a V19 grade with the contested label |
| AM-R8 | A counts-only pilot runs before any LST map: JJA 2022-2026, scene filters of 20% and 50%. | It also reports whether split-half composites meet the pixel gate (RS-M5) and how many near-coincident ECOSTRESS pairs exist (RS-m4). | Proposed (owner decision D15a) |
| AM-R9 | No tract ranking is published unless it is stable across disjoint sets of summers and each rank has a scene-bootstrap interval. | Two validity screens are added beside the gate: a land-change flag and a water-edge buffer of at least one native thermal pixel, run as a sensitivity [hulley2015-aster-ged] [cook2014-landsat-thermal-calibration]. The text says the gate does not test bias (RS-M3). Theo sets the agreement threshold and a small-n interval method with a fallback (RS-M5). A single summer is never ranked, on sampling grounds. The 2024 hot-night figure is not used as the argument (RS-m8). | Proposed (owner decision D15c) |
| AM-R10 | **Representativeness diagnostics.** For each tract, clear-observation counts, the mix of observed dates and the suppression status are reported against distance to coast, Landsat path and the equity covariates (ACS, with MOE). | RS-M6 and ST-M6 ask for the same diagnostic independently. Theo and Imani see it before any disparity statement. | Agreed |
| AM-R11 | Sensitivity checks: Landsat 8 vs Landsat 9 (RS-m5); before vs after the 1 January 2024 change in atmospheric inputs [usgs-landsat-c2-st-page]; Tier 2 scenes included or not; tract vs block group vs hexagon [fotheringham1991-maup]. | The CRS choice for zonal statistics is recorded with its justification (RS-m6; see DG-15). | Agreed, conditional on RS-m6 |

### 1.3 Unequal-heat framework (from EJ)

| ID | Method | Conditions written in | Status |
|---|---|---|---|
| AM-E1 | Four separate layers: surface heat (LST), sensitivity, adaptive capacity, and context. Views are side by side or bivariate. There is no single risk colour ramp. EP §7 and ST §6 independently keep exposure, vulnerability and risk apart. | Layer and group-comparison titles name the metric, e.g. "summer daytime land surface temperature (LST)". Whether "exposure" may appear is owner decision D11 (EJ-M6). **Local evidence for the indicator choice (Ruth, domain review).** EJ §2 chooses its sensitivity and adaptive-capacity indicators on one local area-level result, which the design carries with its labels: in Miami-Dade, "places with highest severe heat-related illness rates had hotter land surface temperatures and/or higher proportions of outdoor workers, Indigenous residents, people in poverty or mobile homes, and households with children" [uejio2024-miami-dade-heat-action-plan]. Labels: metric, severe heat-related illness rate (case definition not yet read) against LST (product, season and overpass time not yet read); data type, area-level (ecological) statistical vulnerability analysis, an association; place and scale, Miami-Dade County, area unit not yet read; time, study period not yet read; uncertainty, not in our record. "And/or" means the record does not say that LST alone was associated with the illness rate. It is one study in one county, so it meets the governance §4 contested trigger, and it is never a statement about residents. V16 reads its outcome definition, area unit and LST metric. **EJ-m4:** the list is given in full, including Indigenous residents. **EJ-m3:** "the burden that matters most" becomes "a burden the daytime layer does not capture", and "the variables that matter most" becomes "variables the cited evidence identifies as important". | Agreed, conditional on D11, EJ-m3, EJ-m4 and V16 (Uejio outcome, unit and metric) |
| AM-E2 | The index sensitivity protocol (`knowledge/environmental-justice-researcher/methods/01-index-sensitivity-protocol.md`) governs any composite view. | **EJ-M1:** the synthetic MOEs come from a sampling model in which SE does not scale with the estimate, or the demo says it cannot speak to suppression. The suppressed variant uses one whole-index policy. The answer reports which indicators drop out. **EJ-M3:** rank bands come from each tract's simulated rank distribution (for example a 90% rank interval), labelled descriptive. Overlapping intervals are not used as a test. **EJ-M4:** the badge reads "sensitivity to survey error (resampled around published estimates); not a probability". Clipping to [0, 100] is stated. The statistician decides whether a bias-aware method is needed for top-k membership. **EJ-M5:** weight bounds and the sampling distribution are fixed before real data are seen. Core size is reported against bound width. Tie handling is stated. | Agreed, conditional on EJ-M1, M3, M4, M5; weight bounds are owner decision D9 |
| AM-E3 | Results are shown in three classes, robust, contested and uncertain, instead of a ranked list. | Depends on the pre-specified weight space (EJ-M5). | Agreed, conditional on EJ-M5 and D9 |
| AM-E4 | EJScreen and CEJST appear only as badged, checksummed, archived context, never as inputs [edgi2025-ejscreen-removal] [edgi2025-cejst-removal]. The repository keeps a manifest; the data are held elsewhere. CEJST is moved to 2020 tracts by population allocation. A temporal-mismatch flag is shown. | The version string comes from the archive's own metadata. The label names which archive is shown, Dataverse [epa2024-ejscreen-dataverse] or PEDP [pedp2025-ejscreen-reconstruction]. A sample of values is compared between the two copies (EJ-m5). The unread Harvard-tracker and court-case leads are not carried (EJ-m6). | Agreed, conditional on EJ-m5, EJ-m6 |
| AM-E5 | ACS margins of error are carried through. Derived estimates use the Census formulas, and the app says these ignore covariance. CV thresholds are labelled "Observatory convention" [census2020-acs-general-handbook]. The Monte Carlo uses at least 1,000 draws and a fixed seed. | Rule 5 states the clipping and the small-proportion limitation (EJ-M4). | Agreed, conditional on EJ-M4 |
| AM-E6 | Hot-spot or cluster maps carry BH-FDR adjustment [benjamini1995-fdr], the weights and permutation count, and an "exploratory" title. ST §4 independently adopts the same rule. | None | Agreed |
| AM-E7 | PLACES and SVI appear beside any index, never inside it, because of shared-input circularity (data-quality §6). EJ §2, EP §6 and ST §5 converge on this. | **Name the inputs (Ruth, domain review).** SVI is built from census tract variables [flanagan2011-svi]; the current version uses ACS 5-year variables [atsdr2024-svi] (record status per EP-N10). PLACES tract values are modelled by multilevel regression and poststratification [zhang2014-mrp] from some or all of the following, by measure (residual r3): BRFSS individual age, sex, race and ethnicity, and education; the county share of adults below 150% of the poverty line (ACS); state and county random effects; and census block populations. Tract income is not an input. The overlap with an ACS index is therefore demographic composition and county poverty, not tract income. The input list comes from `knowledge/environmental-epidemiologist/docs/04-cdc-places-model-based-estimates.md` §1; it is cited from a bibliography record only once V18a/b are done. The rule itself is unchanged. | Agreed, conditional on V18a/b for the input list |
| AM-E8 | An LST comparison by group, population-weighted, as an area statement ("the average resident of group X lives in a tract where ...") [hsu2021-suhi-disparities]. | Not yet a method. It needs a one-sentence estimand, a named reference group with a reason, an interval method agreed with the statistician that handles spatial dependence, and an income-stratified comparison alongside [benz2021-surface-heat-race-class] (EJ-M7). **My proposal:** write it in the same estimand form as ST's E1, so that the income and group comparisons share one template. | Proposed |

### 1.4 Health evidence and display (from EP)

| ID | Method | Conditions written in | Status |
|---|---|---|---|
| AM-H1 | Exposure, vulnerability and risk are separate layers. The app makes no tract-level heat-death or ED prediction, and no score combines PLACES or SVI with temperature [greenland1989-ecological]. | None | Agreed |
| AM-H2 | PLACES display follows `knowledge/environmental-epidemiologist/methods/02-places-display-protocol.md`: crude prevalence among adults; 95% CI beside the value; a model-based badge; no ranking, no trends, no programme evaluation [cdc-places-2025-tract]. | Templates carry all five labels: tract id, "crude prevalence among adults", release and BRFSS year, citation, and the full list of model inputs including county poverty share and random effects (EP-N5). The cautions from the CDC FAQ need a bibliography record before they are cited (EP-N6). `cdc-places-methodology` is treated as unverified (EP-N10). | Agreed, conditional on EP-N5, N6, N10 |
| AM-H3 | SVI shows its version, ranking basis (state or US) and ACS period, plus "composite index, not a probability of harm" [atsdr2024-svi] [flanagan2011-svi]. | Uncertainty is shown as at least "rank uncertainty not quantified" (EP-N5). The `atsdr2024-svi` record is `url_unreachable`, and the answer must disclose that (EP-N10). | Agreed, conditional on EP-N5, N10 |
| AM-H4 | Any local outcome analysis uses a daily time series or a time-stratified case-crossover design with a distributed lag non-linear model [gasparrini2010-dlnm] [bhaskaran2013-timeseries]. Before any data are seen, three things are fixed: the lag window, its sensitivity analysis, and a comparison of heat metrics [lo2023-optimal-heat-metric]. | "0-3 days" is not asserted as background; the lag is an analyst choice set by local sensitivity analysis (EP-N7). A causal diagram classifies air pollution and humidity as confounders or mediators (EP-N12). | Agreed, conditional on EP-N7, N12; needs data (D13a) |
| AM-H5 | A vulnerability index is validated by **effect modification**: the index is fixed before outcomes are examined and is never fitted to the same outcome. The design rule is from EP §9 and EJ §3, which converge on it. The motivation is from one Detroit study: an unsupervised index was not associated with extreme-heat mortality, while an index supervised on that outcome was [conlon2020-hvi-pca-critique]. The record does not state the design rule itself (audit m10). | None | Agreed; needs data (D13a) |
| AM-H6 | All heat-health text uses association verbs ("was associated with", "was higher on"). | The causal verbs in EP §2 and §5 are replaced (EP-N1). This becomes blocking if the text reaches a screen. | Agreed, conditional on EP-N1 |
| AM-H7 | The three never-claims in EP §8 (individual or tract risk from area values; LST as air heat or health; programme or intervention effects) become on-screen guardrails. | The AC replacement wording carries its grade line: "low certainty (GRADE-style, project rule); contested (evidence from other climates); measured; case-control studies, mostly USA and Europe; outcome: individual heat-wave death" [bouchama2007-prognostic]. The grade in that line is whatever you decide under D1; "low" is the current audit grade, not a settled one. "Social contact" is dropped until graded (EP-N4). The LST wording adds uncertainty and whether the value is weighted (EP-N5). | Agreed, conditional on EP-N4, N5 and D1 |
| AM-H8 | Relative risks are never shown without saying whose population and climate they come from. Global attributable fractions are never shown as Miami-Dade figures (claim rules §4). | Attributable numbers are reported only once a local exposure-response model exists and the statistician has checked it (EP-N9). | Agreed, conditional on EP-N9 |

### 1.5 Income and LST analysis (from ST)

| ID | Method | Conditions written in | Status |
|---|---|---|---|
| AM-S1 | The question is narrowed to LST: "is clear-sky late-morning LST higher in tracts with lower median household income?" It is labelled area-level. | The headline says "in tracts with lower median household income", not "where lower-income people live" (ST-M1). | Agreed, conditional on ST-M1 |
| AM-S2 | Descriptive estimands are written before any data are pulled: E1 (income-fifth gap), E2 (gradient per doubling of income, county fixed effects), E3 (land-cover gaps), E5 (older residents by LST fifth). People-weighted and place-weighted results appear side by side. | The time label is fixed: summer months, LST composite years, and the ACS-LST period gap flagged if over 3 years (ST-m4; data-quality §4). The source of each population weight is named (ST-m8). Which "population-weighted" is meant is owner decision D7 (ST-M4). Whether E1 is defined on published estimates or on true income, and therefore which headline interval it carries, is owner decision D5 (ST-B2, still open). | Agreed, conditional on ST-m4, m8, D7 and D5 (ST-B2: whether E1 is defined on published estimates or true income; its headline interval) |
| AM-S3 | The headline disparity (E1, E2) is not adjusted for canopy or impervious cover. **Reason:** E1 and E2 are defined as unadjusted descriptive disparities, whatever the causal structure. The reason is **not** that land cover is a pathway. | This is the ST-B1 resolution (section 5). | Agreed; the auditor accepted the ST-B1 resolution in Wave 3 |
| AM-S4 | E4, the change in the gradient when land cover enters the model, is reported only as a non-causal descriptive decomposition. Under the answer's own causal diagram, canopy and impervious cover are both mediators and proxies of unmeasured confounders. E4 therefore cannot be read as "the part explained by land cover" or as "the direct link". | ST-B1 | Agreed; the auditor accepted the ST-B1 resolution in Wave 3 |
| AM-S5 | Global Moran's I on the variables and the residuals. Queen weights, row-standardised. 9,999 permutations. Sensitivity to rook and to k-nearest neighbours with k = 4, 6, 8. Island and key tracts are linked explicitly. Moran's I is not an effect size [dormann2007-spatial-autocorrelation-methods]. | None | Agreed |
| AM-S6 | A spatial error model is a sensitivity row. If it disagrees with OLS, that is a warning sign of spatial confounding or misspecification, not a choice of the right model [hodges2010-spatial-confounding] [khan2020-restricted-spatial-regression]. | The two table rows on spatial error vs OLS are aligned (ST-m7). | Agreed, conditional on ST-m7 |
| AM-S7 | No multilevel model at three counties. County fixed effects are used instead. | None | Agreed |
| AM-S8 | No heat-illness effect can be estimated from the planned data. PLACES is never "explained by" ACS income [cdc-places-2025-tract] [zhang2014-mrp]. | Check the 40 PLACES measures for any heat-illness item (V24). **Reason stated precisely (Ruth, domain review):** tract income is not a PLACES input. PLACES tract values are modelled from demographic composition and county poverty share (AM-E7), so an income association would partly restate the model rather than reveal a heat-illness pattern. **Scope:** this row is about our planned data only. It does not mean that no local LST-health evidence exists; our library holds a local area-level result (AM-E1; no systematic local search recorded, residual r2) [uejio2024-miami-dade-heat-action-plan]. | Agreed |
| AM-S9 | A pre-specified sensitivity panel (ST §7). Every row is reported, and the headline is never chosen after the fact. | Add an "identical scene set across tracts" composite (ST-M6) and a dasymetric weighting row (ST-M4). | Agreed, conditional on ST-M6, M4 |
| AM-S10 | The interval for E2 and for any comparison across counties or periods. | The spatial block bootstrap is **not yet agreed**. It has no methods source in the bibliography, it was validated only on a regular synthetic lattice, and block construction, county nesting and re-ranking are not specified (ST-M3). Each estimand and each comparison names its headline interval, and E1 gets a process interval whenever it is compared (ST-M8). | Proposed; V21 must pass |
| AM-S11 | Synthetic demonstrations are labelled SYNTHETIC on every number. They "illustrate under an assumed data-generating process (DGP)". They never "show why". | The demo is described as "a simplified version (tract-count quintiles, one county, population independent of exposure)", or brought up to E1 as written. A null-gap DGP and a population-correlated DGP are added (ST-M2). | Agreed, conditional on ST-M2 |

### 1.6 The AC certainty grade (from AC; I wrote this answer)

| ID | Method | Conditions written in | Status |
|---|---|---|---|
| AM-A1 | The row 1a grade is never shown for heat illness, indoor temperature or South Florida AC programmes. Rows 1b, 1c and 1d appear exactly as audited (Low, Very low, not gradable). | None | Agreed (matches the audit file) |
| AM-A2 | The indoor-temperature row stays off screen until it is re-reasoned and audited (AC-M4). | None | Agreed |
| AM-A3 | The heat-wave death card is not used until you decide D1. | The AC-B1 wording is applied, plus all AC-M5 items, including context lines 1-3 and the contested label (audit m8). For the heat-wave death line: time "study periods not recorded", `[source-id]` on each line, "working air conditioning at home", data type "pooled odds ratio, meta-analysis of six case-control studies", the interval, and "how much of this difference is due to air conditioning is uncertain". For context lines 1-3: their periods, a citation on each, the association verb, the data type of the Irma line, and "not an AC grade". The card is labelled **contested** (evidence from other climates). **Open wording point:** Ruth proposes "make the link look stronger" in place of the AC-B1 sentence's "make air conditioning look more protective than it is". The auditor accepted the AC-B1 sentence verbatim and I wrote the card, so I do not choose; both wordings go to you with D1. | Proposed (owner decision D1) |

### 1.7 Not carried into the design

- The model "local days" passed check (CL-B1).
- The "3.9 times" ratio (CL-M1).
- The trend as a "can claim" item (CL-M3).
- The 603 display rule (EP-B1).
- "Pathways, not confounders" (ST-B1).
- The ACS Monte Carlo as the "primary interval for E1" (ST-B2).
- "LST may index radiant load well", which RS §5 and the RS challenge both call an untested hypothesis.
- The unread Harvard-tracker and court-case leads (EJ-m6).
- Any wording that no local LST-health evidence exists, and equally any wording that AM-E1 is the only such result (Ruth, domain review; auditor residual r2: our library holds one, and no systematic local search is recorded; see AM-E1 and V16).
- "About 6% higher heat-related risk" as a reading of [schinasi2018-microclimate-meta] (Ruth, domain review; see AM-R7).

## 2. Open disagreements

**How to read this table.** Both sides are shown. No winner is picked in prose (governance §4).

**What "Who decides" means**

- **"Author revision; owner if still disputed":** the author answers the finding. If the author and the auditor still disagree after one revision, the finding is contested and goes to you. The revision round (D20) ran on 2026-12-10; no finding was still disputed afterwards (`docs/research/audits/round-a-answers-recheck-2026-12-10.md`).
- **"Evidence V#":** a validation item in section 4 settles it.

Rows marked "(mine)" are disagreements I found across answers. The auditor did not see them in Wave 1, because each challenge was written without reading the other answers. She checked them in Wave 3: DG-15 and DG-33 are fair (DG-15 had one small omission, m5); DG-16, DG-20 and DG-39 needed correction (m6, M4, M5). All four are corrected in this revision.

### 2.1 Climate

| # | Question | Position A (source) | Position B (source) | Why they differ | Who decides |
|---|---|---|---|---|---|
| DG-1 | Are the model's daily values local days? | Yes. "ERA5 and the model were both asked for local days, and the sidecars return America/New_York" (CL §1, listed as a passed data check). | Not shown. The annual counts and JJA means for the model are identical with and without the `timezone` parameter. The earlier response came back `tz=GMT`. `climate-science.md` line 158 says GMT days (CL-B1). I confirmed the identical counts by reading both saved outputs. | The returned timezone string labels the response. It does not prove that daily values were re-aggregated. The provider documentation was unreachable. | Blocking: register CL-B1; evidence V2 |
| DG-2 | How to express the one-run projected change | "About 3.9 times as many such nights" (CL §6, can-claim list) | An absolute change with its threshold range, +66 to +75 days/yr. The ratio is 2.1x to 5.5x depending on threshold (CL-M1). | A ratio of counts taken near the middle of the distribution is unstable. The absolute change is not. (All values: single-model simulation, one run, model grid point near Miami, 2041-2050 vs the same model's 1991-2020; no model spread.) | Author revision; owner if still disputed |
| DG-3 | May the within-record trend (+16.3 days/decade in the annual count of calendar days with daily minimum at or above 26.67 °C / 80 °F, ERA5 cell, 1991-2020) be claimed now? | Yes, as descriptive, with a naive interval (CL §6) | No. It waits for statistician approval. It must print its interval (+10.6 to +22.0, naive OLS) and note that ERA5 quality varies with the observing system (CL-M3; [hersbach2020-era5]). | The author's own text says the interval "needs Theo's review". | Evidence V5 (statistician); auditor audits |
| DG-4 | Comparator for "was 2025 unusual?" | The 2011-2020 decade is "the more honest" comparison, because a 30-year normal lags a warming climate (CL §2) | 1991-2020 is primary, per the answer's own baseline table. Other comparators sit beside it without ranking (CL-M4). | Choosing the comparator changes the story. The 2025 count of 44 is +12.9 days against the 1991-2020 mean (31.1) and -0.3 against the 2011-2020 mean (44.3). All values are hot-night counts (calendar days with daily minimum 2 m air temperature at or above 26.67 °C / 80 °F) in the ERA5 reanalysis cell at 25.75 N, 80.25 W, on local calendar days; station bias is not quantified. | Owner (D14d) |
| DG-5 | Are the ERA5 hot-night counts a lower bound? | "The airport and neighbourhoods run hotter" (CL §6) [clement2023-miami-hyperlocal] | That evidence covers daytime maxima only. For night-time minima the sign is unknown, as CL §3 itself says (CL-M2). | Daytime evidence was carried over to nights. | Evidence V3 |
| DG-6 | What explains the model-minus-ERA5 gap and the spread within the run? | "Model bias plus internal variability" (CL §2, §4) [deser2010-internal-variability] | The cause is not separated. The forcing may be prescribed sea-surface temperatures, which is not confirmed [haarsma2016-highresmip]. Open-Meteo processing, the day boundary and sampling may all contribute. This also conflicts with `climate-science.md` caveat 6 (CL-M5). | The forcing design and the provider's processing are unverified [openmeteo-climate-api]. | Evidence V2; caveat 6 corrected through its owner if forced SSTs are confirmed |
| DG-7 | May single-model values appear in the app? | Only with the label "illustration: one model, one run, 2041-2050, scenario unconfirmed" (CL §7) | On methods or "about the data" pages only, never as a dashboard value. Add a data type and a MAY NOT item to the claim rules (CL challenge, owner decisions). | Both reject a headline. They differ on whether a labelled value may appear on a dashboard. | Owner (D14e, D14f) |

### 2.2 Land surface temperature

| # | Question | Position A (source) | Position B (source) | Why they differ | Who decides |
|---|---|---|---|---|---|
| DG-8 | What does a tract LST value describe? | "Relative surface heat of residential areas" (RS short answer 4) | Relative surface heat of the tract's land surface, area-weighted, including roads, aprons and parks; not residential and not population-weighted (RS-M2) | The estimator averages all valid land pixels. | Author revision; owner on D7 |
| DG-9 | Does "no ranking unless stable" protect the ranking? | Yes: split-half rank agreement across summers plus scene-bootstrap intervals (RS §2 gate 3) | It tests reliability, not validity. Persistent biases repeat in every scene: the 2000-2008 emissivity climatology on land that has since changed [hulley2015-aster-ged], and water-edge mixed pixels [cook2014-landsat-thermal-calibration] (RS-M3). It may also be infeasible at about one clear observation per pixel per summer (RS-M5). | Error that varies between scenes versus error that does not. | Owner (D15c); Theo sets thresholds |
| DG-10 | Which mask defines a tract's land? | Per-scene `qa_pixel` water bit (RS §1) | A static land mask with its epoch recorded (RS-M4; data-quality §6, NLCD class 11) | Seasonal flooding and retention lakes change the per-scene mask between dates. | The current project rule (Position B) applies now (AM-R3). You may change it under D15d, because data-quality is owner-only. |
| DG-11 | How to describe the summer LST-air temperature result in Miami-Dade | "Not significantly related" (claim rules §2; RS short answer 3, which infers "weak agreement"; ST §1; EP §4) [muse2024-miami-lst-sat] | Non-significance in a design with few stations is not evidence of a weak relationship. Say "the source reports no significant summer correlation; the coefficient is not in our record; its strength in our tracts is unknown" (RS-M1, ST-m1). | Significance dichotomy versus statistical power. Our own record lists "few weather stations" as a limitation. | Author revisions. The claim-rule wording is yours (D19; **my proposal**, not the auditor's) |
| DG-12 | Does the canopy-LST contrast overstate cooling in the air? | Yes [alonzo2025-trees-cooling-review] (RS §4) | The record says only that "conflicting conclusions arise from LST vs air temperature metrics" (RS-M7) | The attribution goes beyond the record. The same text sits in `remote-sensing-gis.md` line 146. | Author revision; evidence librarian |
| DG-13 | When is a pixel valid? | At least 3 clear observations **per season**, stated in data-quality §5 as "proposed N ≥ 3 per season" | At least 3 pooled across summers, because one summer cannot reach 3 over the urban corridor (RS §2, §5) | The project rule predates the scene search. | Owner (D15d) |
| DG-14 | Overpass time in the project rules | "About 15:40 UTC ≈ 10:40-11:40 local" (data-quality §4) | 11:43-11:55 EDT in the 2024 sample (RS §1). The RS challenge called the rule "wrong for EDT". | **My reading:** 15:40 UTC is 11:40 EDT, so the rule's range ends just before the observed times. It is imprecise for summer rather than wrong. The auditor accepted this reading in Wave 3 (audit, "Noted, not a finding"). Either way, labels use observed times (AM-R5). | Owner (D15d) |
| DG-15 (mine) | CRS for zonal statistics | Native UTM 17N, EPSG:32617, for the zonal statistics only; areas are already computed in the equal-area EPSG:5070 (RS §1) | Equal-area CRS (data-quality §6; EJ §2 indicator table) | data-quality §3 allows UTM for pilot-only raster work, while §6 says equal-area. The distortion is not quantified (RS-m6). | **Settled (method choice; not an owner decision).** Priya, who owns the method, decided it in Round B: tract vectors to the raster's native EPSG:32617; the LST raster is not resampled for any published tract statistic; areas, ALAND/AWATER checks and area-weighted reporting in EPSG:5070 (`docs/plans/design-review/reviews/remote-sensing-specialist.md`, "Decision on reconciliation point 4", item 1). Recorded in ADR-0014 item 8. Flagged by the re-check as RS-r2. Only a wording fix to data-quality §6 remains, routed under D19. |

### 2.3 Unequal heat and equity

| # | Question | Position A (source) | Position B (source) | Why they differ | Who decides |
|---|---|---|---|---|---|
| DG-16 (mine, extends EJ-M6) | May LST-based layers and outputs be called "exposure"? | Yes: "surface-heat exposure proxy" and "population-weighted exposure comparison by group" (EJ §1, §2). **Reasoning:** the word carries the explicit qualifier "proxy"; the answer's own table says the layer is not "a statement about air temperature, or about any resident" (EJ §1); and the owner's brief asks the team to "study unequal heat exposure" (EJ answer, line 3). | No. Name the metric (EJ-M6). ST §1 narrows the question to LST, "not 'is heat exposure unequal?'". RS §4 says tract LST is "not anyone's exposure". | Local validity of LST as a proxy for what people experience is not established [muse2024-miami-lst-sat]. | Owner (D11) |
| DG-17 | Where do defensible weightings disagree most? | "At the top of the list" (EJ short answer 3) | The demo shows only that even highly correlated weightings change which tracts cross a top-k cut-off (EJ-M2) | A general claim without a test | Author revision |
| DG-18 | How to form rank bands | Group tracts whose intervals overlap (EJ rule 2) | Overlap is not a valid test (EJ rule 7; [census2020-acs-general-handbook]). Use each tract's simulated rank interval, labelled descriptive (EJ-M3). | The answer contradicts itself. | Author revision |
| DG-19 | What does the top-k stability badge mean? | "Stays in top 10% in xx% of 2,000 survey-error draws" (EJ §4) | It is likely biased upward for top tracts, because of selection on noisy extremes (auditor's reasoning, for the statistician to test). It reads as a probability (EJ-M4). | Resampling around observed values keeps the favourable error that put a tract at the top. | Statistician; owner if still disputed |
| DG-20 (mine, joins EJ-M1 and ST-M5) | How to treat ACS estimates with CV above 40% | Suppress, with a warning band at 30-40% (data-quality §5; EJ rule 6) | Keep them in the primary analysis and drop them only in a sensitivity row (ST §7; the row's stated purpose is "influence of edge tracts"). **Separately, the auditor notes** that exclusion may bias the result if high-CV tracts are not random (ST-M5; her conjecture, untested; V11). | The rule sits under "Tract summaries" in data-quality §5; whether it governs analysis is not stated (D8). The SYNTHETIC demo also shows the trade-off: all 60 mobile-home cells and 40 of 60 living-alone-65+ cells were suppressed (EJ-M1; demo output lines 39-45). These are the heat-relevant indicators EJ selects. | Owner (D8) |
| DG-21 | What did Reid et al. find about AC and the Southeast? | "Least vulnerable, largely because AC prevalence is high"; "AC masks Southeast vulnerability" (EJ §2, §6) [reid2009-heat-vulnerability-mapping] | The record lists AC prevalence as one of four factors. The register says "partly reflecting AC prevalence" (EJ-M8). | The project's interpretation was attributed to the paper. The same wording appears in `risk-and-resilience.md` line 77. | Evidence V18 (librarian reads the full text) |
| DG-22 | Race and ethnicity in the index | A stratifier for comparing who bears surface heat, not an index input (EJ §2) [benz2021-surface-heat-race-class] [hsu2021-suhi-disparities]. An index without race cannot detect a racial disparity; CEJST "does not include race" [edgi2025-cejst-removal] (EJ-M8 wording). | An index input, as many indices use it. EJ §6 records this as the alternative. **No team member argued for it in Round A.** **Its strongest form (stated by Ruth in her Wave 3 domain review, not adopted by her or anyone):** race and ethnicity as a proxy for unmeasured structural exposures, such as AC access and housing quality. That is a claim of effect modification, and it could be tested with local outcome data (V13). | A value choice about what the index is for, and, in the strongest form of B, an empirical question about effect modification | Owner (D10) |

### 2.4 Health

| # | Question | Position A (source) | Position B (source) | Why they differ | Who decides |
|---|---|---|---|---|---|
| DG-23 | The label for Miami-Dade's "603 summer deaths" | "Only with 'county estimate; method not published' until the method is verified" (EP §7) | Wrong label. The figure comes from a peer-reviewed article whose abstract attributes it to a time-series analysis [uejio2024-miami-dade-heat-action-plan]. "Method not published" belongs to the county web page's "~600 excess deaths" [miamidade-extreme-heat-page], a different quantity (EP-B1). | Two figures from two sources were merged. | Blocking: register EP-B1; owner D4 |
| DG-24 | Does a local exposure-response study exist? | "None was retrieved" (EP §1; research-gaps Tier 1 gap 2) | One local time-series estimate exists; its model details are unread and it is unreplicated (EP-B1 fix 4) | The record says "time-series analysis" [uejio2024-miami-dade-heat-action-plan]. | Evidence V16. If B is confirmed, the wording of research-gaps Tier 1 gap 2 changes (I own that file; not edited in this task). |
| DG-25 | Is the cardiovascular result contested? | Yes. A meta-analysis links heat with cardiovascular mortality, while US ED and admission studies find no association [sun2021-ed] [gronlund2014-hospital] [bobb2014-hospital] (EP §2). | Maybe not. The two sides measure different outcomes (mortality vs morbidity). The meta-analysis side is uncited; the dossier uses [liu2022-cardiovascular], whose erratum is unread and which reports higher risk in tropical climates (EP-N3). | Deaths before care, coding, and population differences may explain the gap without a true conflict. | Evidence V18 (erratum); author revision |
| DG-26 | Which heat metric fits humid South Florida? | "I found no consensus" (EP §2, uncited) | The optimal metric varies by country; dry-bulb temperature performs similarly to humidity-based metrics in the present-day climate [lo2023-optimal-heat-metric] (EP-N8) | A general statement versus one multi-country comparison. Neither is Florida-specific. | AM-H4 metric comparison on local data; author revision |
| DG-27 | Is heat-health risk higher in (sub)tropical climates? | Higher mental-health vulnerability in tropical and subtropical climates [liu2021-mentalhealth] (EP §2) | Larger kidney relative risks in temperate zones [liu2021-kidney]. Higher cardiovascular risk in tropical climates [liu2022-cardiovascular]. (EP-N8) | It depends on the outcome. One side was reported selectively. | Author revision (show all three) |
| DG-28 | How much of the decline in heat deaths does AC explain? | "Only about 14-20%" (EP §5) [sera2020-airconditioning] | Very low certainty, with three conflicting positions: "essentially the entire" decline [barreca2016-ac-mortality-decline], 14-20% [sera2020-airconditioning], and no significant city-level evidence [bobb2014-adaptation]. The app must not say what AC "explains" (audit row 1c; EP-N4). | One side was stated as fact. | The audit grade is authoritative; author revision |
| DG-29 | Lag of heat effects | "Usually acute, within about 0-3 days" [gasparrini2010-dlnm] (EP §3) | Not in the record, which is a methods paper with a New York City illustration (EP-N7) | Inherited dossier text (`public-health.md` line 19) | Evidence V18; this becomes blocking if it reaches a screen |

### 2.5 Statistics

| # | Question | Position A (source) | Position B (source) | Why they differ | Who decides |
|---|---|---|---|---|---|
| DG-30 | Why not adjust the income gap for canopy and impervious cover? | "Canopy and impervious cover are *pathways* of the income gap, not confounders of it" (ST §1 item 4, §3 E) | That is an unsupported causal claim. The answer's own causal diagram also puts them on back-door paths (`Inc <- Amen0 -> C -> S`; `Inc <- H -> Imp -> S`). The SYNTHETIC demo assumes the answer (ST-B1). | A design rule was justified by a causal claim instead of by the definition of the estimand. | Blocking: register ST-B1 |
| DG-31 | Which interval belongs beside E1? | ACS-error Monte Carlo as the "primary interval" (ST §3 D) | That interval does not describe E1 as defined. On SYNTHETIC data, the point gap is 3.35 K while the Monte Carlo 2.5-97.5% range is 2.34-2.99 K, which excludes it (ST-B2). | Published-estimate E1 versus true-income E1 | Blocking: register ST-B2; owner D5 |
| DG-32 | Primary interval method for E2 | Spatial block bootstrap. SYNTHETIC coverage of a nominal 95% interval: 0.940 (64 blocks) and 0.938 (16 blocks) against 0.765 for classical SEs, on an invented 24 x 24 lattice, 400 replications, Monte Carlo SE about 0.011 (ST §3, §4) | Unsourced, and validated only on a regular lattice. It departs without saying so from `statistical-methods.md` practical guidance 5: OLS, then residual Moran's I, then LM diagnostics, then a spatial model (ST-M3). | No methods source in the bibliography; real tracts are irregular | Evidence V18 (source) and V21 (coverage on irregular geometry) |
| DG-33 (mine, joins ST-M4, RS-M2, EJ §2) | What does "population-weighted" mean? | Tract population times tract-mean LST (ST E1, E2; EJ §2 "population-weighted ... by group") | Pixel-level weighting: ACS counts spread over developed NLCD pixels, or building footprints (data-quality §6; ST-M4) | Tract-mean LST includes non-residential land. | Owner (D7) |
| DG-34 | How to group people for the income gap | By tract median income fifth (ST E1) | By household income bracket, with tract LST weighted by ACS bracket counts (candidate E1b, ST-M1). It is still an area statement. | E1 groups places; E1b groups households by their own income while keeping LST at area level. | Owner (D6) |
| DG-35 | Inferential frame for E1 vs E2 | E1: finite-population measurement interval; E2: superpopulation process interval (ST §3 D) | Any comparison of E1 across counties or periods needs a process interval. A narrow E1 interval beside a wide E2 interval invites misreading (ST-M8). | Two frames were used without a rule for when each applies. | Author revision; statistician |

### 2.6 AC grade (I wrote Position A in DG-37 and one position in DG-36)

| # | Question | Position A (source) | Position B (source) | Why they differ | Who decides |
|---|---|---|---|---|---|
| DG-36 | Certainty for row 1a (working home AC vs individual heat-wave death) | **Low**: the auditor's audit grade and my answer | **Moderate**: the case recorded in the audit, and `public-health.md`. **Very low**: a strict reading of GRADE guideline 9 [guyatt2011-grade-rating-up], recorded by the auditor and not adopted by anyone. | Whether the risk of bias is serious, and whether a large-effect upgrade is available when it is | **Owner (D1)** |
| DG-37 | Indoor temperature with and without AC | Proposed Low for direction and Very low for South Florida size, not audited (AC §5) [williams2019-cambridge-public-housing] | The reasoning is inconsistent. §4 rejects mechanism as grounds for rating up, yet §5 uses it to avoid rating down. A single study (n = 51, one event, one city, p-value without an interval) would normally be rated down for imprecision (AC-M4). | Mechanism used in one direction only | The auditor grades it after re-reasoning. It stays off screen (AM-A2). I cannot judge my own row. |
| DG-38 | What the "Moderate" dossier ratings rest on | Three dossiers rely on the large effect and on the same direction across three studies (AC §6) | Only `public-health.md` grades row 1a. `public-policy.md` and `environmental-economics.md` grade population or historical outcomes, and the second leans partly on modelled evidence [chua2023-ac-net-mortality] (AC-M3). | My answer mixed outcomes. I have not re-checked the three dossier lines myself. | Auditor's reading stands unless the owner asks for a re-check |

### 2.7 Cross-cutting (mine)

| # | Question | Position A (source) | Position B (source) | Why they differ | Who decides |
|---|---|---|---|---|---|
| DG-39 | Is the co-author's county role sourced? | "Co-authored by the Chief Heat Officer" (EP §2; also `intervention-grades-2026-12-10.md` row 6b) | The role is in two division source records (`_sources/public-policy.json` and `_sources/south-florida-case-study.json`, alias `uejio2024-miami-heat-action-plan`: "co-authored by Miami-Dade's Chief Heat Officer") but not in the merged record the citation resolves to [uejio2024-miami-dade-heat-action-plan]. No location read is recorded in any of them; `x-verified` "crossref" covers metadata only. (Corrected in Wave 3: EP-N13 had said that no project record states the role, which the auditor withdrew as false; audit M5.) | The merge into `bibliography.json` kept one division's `x-findings` and dropped the phrase (D21). Ruth's phrase and audit row 6b both trace to the division records. | Evidence librarian confirms the role from a location actually read and carries it into the merged record (V18n), or both phrases are dropped. The audit file correction is D2. |

## 3. Assumptions

Each assumption is stated, not hidden. "Test" names the role responsible; the validation item it maps to is in section 4.

| ID | Assumption | Used in | What would break it | How it will be tested |
|---|---|---|---|---|
| AS-1 | The calendar-day minimum stands in for the night's minimum. | CL counts | Hourly night-window minima give materially different counts. | V4: hourly ERA5 night-window minimum vs calendar-day Tmin (climatologist; statistician reviews) |
| AS-2 | One ERA5 grid cell (~31 km horizontal resolution [hersbach2020-era5]; the CL answer, line 112, says "about 25-31 km across", and the 25 km figure is not in the record) represents the regional temporal signal only, never neighbourhoods [hersbach2020-era5]. | CL, RS | Stations show a different trend or a different sign of bias at night. | V3: ERA5 Tmin vs MIA, FLL and PBI by season, with trend and homogeneity checks |
| AS-3 | The model's scenario, forcing design (coupled or prescribed SST), Open-Meteo processing and day boundary are **unknown**. Model values are treated as unconfirmed [openmeteo-climate-api]. | CL | Not an assumption that can hold. It is resolved, one way or the other, by reading the provider documentation. | V2 |
| AS-4 | Late-2025 ERA5 values may be preliminary ERA5T (unverified). The 2025 hot nights all fall in May-August. | CL | Final ERA5 differs for those months. | `source_version` recorded in sidecars (AM-C4); recheck once final ERA5 covers 2025 |
| AS-5 | The urban corridor has one or two candidate Landsat dates per summer. This comes from one search: JJA 2024, scene cloud under 20%. | RS | Other years or wider filters give many more dates. | V6 counts-only pilot |
| AS-6 | About three-quarters of land pixels survive masking. | RS illustrative arithmetic | The pilot shows much lower survival, or survival clustered in space. | V6, V8 |
| AS-7 | The 1 January 2024 change in atmospheric inputs (FP-IT to GEOS-IT) does not dominate the composite. The size of any break is unknown [usgs-landsat-c2-st-page]. | RS pooling | Composites before and after 2024 differ systematically. | V9 break check (Priya designs; Theo reviews) |
| AS-8 | Urban and humid retrieval error is not quantified. The only published figure is an RMSE of about 2.2-2.3 K at non-urban land validation sites, from Landsat 5/7 [malakar2018-landsat-lst]. Error shared by all tracts cancels in a between-tract difference; error that differs by surface type may not. | RS, EJ, ST | Error differs by land-cover type in ways that track income or group. | ECOSTRESS cross-sensor check for consistency, not truth (V6 pair counts). No urban radiometer is available, which is a gap (section 7). |
| AS-9 | Clear-sky selection is not random. Cloud-free scenes are biased toward drier conditions [muse2024-miami-lst-sat]. | RS, ST | Clear counts or suppression track income, group or distance to coast. | V8 representativeness diagnostics; ST identical-scene-set row (AM-S9) |
| AS-10 | The tract mean LST describes surface context only, not where people live or spend time [kwan2012-ugcop] [fotheringham1991-maup]. | RS, EJ, ST | Not a testable "hold" condition. The size of the difference is measured. | V23: tract-population vs dasymetric weighting |
| AS-11 | ACS errors are independent across indicators. Draws are Normal and clipped to [0, 100]. | EJ Monte Carlo | Errors are correlated because they share the survey sample. Small shares pile up at 0. | V11 (statistician): real CV vs indicator level, and a sensitivity check on the independence assumption |
| AS-12 | On real ACS proportions, CV falls as the share rises, so a 40% CV rule removes mostly low-share tracts. This is the auditor's reasoning, not yet tested. | EJ-M1, D8 | Real tracts show no such pattern. | V11 |
| AS-13 | AC operability, energy burden and outage exposure are absent, so every index is incomplete on them [reid2009-heat-vulnerability-mapping] [skarha2021-irma-nursing-homes-power]. | EJ | Not an assumption to test. It is a known gap until data exist. | D13b |
| AS-14 | The ACS 2020-2024 5-year release is the latest at build time. The 1,477 PLACES tract rows match the TIGER tract count. | EJ, ST | A newer release exists, or the counts differ. | V15 (data-pipeline engineer) |
| AS-15 | ACS income error is unrelated to LST (non-differential), so fifth-based gaps are attenuated, not reversed. Ruth (domain review) notes that "attenuated, not reversed" holds only under classical, non-differential error and a monotone income-LST relation. | ST | High-CV tracts concentrate at one end of the LST distribution; the error is not classical; or the relation is not monotone. | V11, with the CV-vs-LST diagnostic added. **Question for Theo (statistician), not decided here:** are these the right and complete conditions for the attenuation claim, and can each be checked with the planned data? |
| AS-16 | Spatial stationarity, as the block bootstrap needs. | ST | Strong non-stationarity along the coastal strip | V21 coverage on irregular, county-stratified geometry |
| AS-17 | The causal diagram's latent nodes (past amenities `Amen0`, history `H`) are unmeasured, so no causal reading of income-LST or canopy-LST can be identified. This is design reasoning from the ST causal diagram, not a sourced finding (audit m1). | ST | Not testable with the planned data. Stated, not tested. | None. It is a design limit. |
| AS-18 | One station or grid value per county misclassifies exposure, and the bias runs toward no association. This holds only if the misclassification is non-differential. | EP | Differential misclassification | The protocol states the conditions (V20 causal diagram) |
| AS-19 | Heat lag structure is unknown locally. "0-3 days" is untraced background. | EP | Not applicable. It is replaced by local sensitivity analysis. | AM-H4 with outcome data (D13a) |
| AS-20 | PLACES tract values have no tract-level validation. CDC reports validation at state, county and place level. One peer-reviewed comparison is county-level, in Missouri [zhang2015-validation]. | EP, EJ | A tract-level validation is found. | V18 (librarian search) |
| AS-21 | An odds ratio can stand in for a risk ratio in the AC E-value, because heat-wave death is rare. | AC | Death is not rare in the source populations. | V25 (statistician) |
| AS-22 | Whether the pooled OR 0.23 is crude or adjusted is unknown. Recall and proxy-reporting bias is present: the record lists it as a limitation [bouchama2007-prognostic]. Its size, and whether AC status was recorded the same way for people who died and people who survived, are unknown (Ruth, domain review). | AC, D1 | The full text shows unadjusted estimates or differential proxy reporting. The auditor would then move to Very low. | V18 (full text) |
| AS-23 | Synthetic data-generating processes are invented. They show how methods behave under assumed conditions only, never anything about a real place. | ST, EJ | Not applicable | Labelled SYNTHETIC (AM-S11) |

## 4. Validation plan

**Rules for this table**

- Roles are named, not dates. No item has a date I can justify.
- Where a threshold is a scientific choice that belongs to someone else, the criterion is that the threshold is set and recorded **before** the check runs. The auditor confirms that order.
- "Blocks" says what may not proceed until the item passes.

| ID | What is checked | By whom (role) | Against what | Pass / fail criterion | Blocks |
|---|---|---|---|---|---|
| V1 | Saved scripts reproduce | Orchestrator (done for CL and ST, 2026-12-10) | Saved outputs | Pass: exit 0 and an empty `diff`. Shows reproducibility only. | Nothing further (done) |
| V2 | Open-Meteo Climate API: scenario, forcing (coupled or prescribed SST), bias correction and downscaling, daily day boundary and timezone handling, licence of the CMIP6 data | A web-enabled agent named by Kai (for example the evidence librarian). Needs `open-meteo.com` allowed (D17). | Provider documentation, read and dated | Pass: each item answered from text read and added to the bibliography. Fail: any item still unconfirmed, in which case model values keep their "unconfirmed" labels; where they may appear is decided under D14e. | Any use of model values beyond a methods illustration; the DG-6 resolution |
| V3 | ERA5 Tmin vs MIA, FLL and PBI, 1991-2020, by season: mean bias, trend difference, homogeneity | Climatologist analyses; statistician reviews | Station records (note each station's day definition, data-quality §4) | Pass: each station-season reaches at least 90% completeness (CL §7) and bias and trend difference are reported with intervals. A station-season below completeness is excluded and reported. | Any published hot-night number (CL Decision 2) |
| V4 | Night-window minimum from hourly ERA5 vs calendar-day Tmin | Climatologist; statistician sets the agreement measure | Same ERA5 cell, same years | Pass: the agreement measure and its tolerance are recorded before the run, then reported. Fail: the calendar-day count is relabelled or replaced. | The "hot night" wording (AM-C9) |
| V5 | Trend method for bounded, skewed annual counts | Statistician | A sourced count-model or robust trend method | Pass: the method has a bibliography source and an interval. Until then the trend is descriptive and not claimable. | AM-C7 |
| V6 | Counts-only Landsat pilot, JJA 2022-2026, scene filters 20% and 50% | Data-pipeline engineer runs it; remote-sensing specialist specifies; statistician reviews | Exact footprints and 2020 tract polygons | Pass: it reports, per tract, clear-observation counts, the share meeting N ≥ 3 and 50% valid land, whether split-half composites meet the same gate, and the number of ECOSTRESS pairs. **The stability gate fails closed:** if split-halves cannot meet the gate, no ranking is attempted. | Any LST map or ranking |
| V7 | Validity screens: land-change flag and water-edge buffer | Remote-sensing specialist; statistician reviews | NLCD change between recorded epochs; a buffer of at least one native thermal pixel | Pass: buffer width and change threshold recorded before the run; each tract's rank movement reported. | Ranking (AM-R9) |
| V8 | Representativeness of clear-sky coverage and suppression | Remote-sensing specialist and statistician; EJ researcher reviews | Distance to coast, Landsat path, ACS covariates with MOE | Pass: the diagnostic table is published with the layer. If coverage tracks covariates, every disparity statement carries that caveat and the identical-scene-set row. | Any LST disparity statement |
| V9 | Landsat 8 vs Landsat 9 consistency; the 2024 atmospheric-input break | Remote-sensing specialist; statistician reviews | Overlapping or adjacent-date scenes | Pass: the design and tolerance are recorded before the run; differences reported. Fail: sources are not pooled silently. | Pooling across platforms or across 2024 |
| V10 | LST vs air temperature at the overpass hour | Urban climatologist designs the sensors; remote-sensing specialist; statistician sets X | Airport hourly data, hourly ERA5, sensors | Pass: X recorded before data; report the lower 95% bound of the date-clustered rank correlation against X, by season. A pass changes wording only. It never validates LST as air temperature. | Wording about LST-air agreement |
| V11 | Real ACS CV against indicator level and against LST | Statistician with the EJ researcher | ACS 2020-2024 tract estimates and MOEs | Pass: the pattern is documented, then you choose the suppression policy (D8). The statistician also answers the AS-15 question on error-model conditions. | D8; EJ suppression rule; AS-12, AS-15 |
| V12 | The EJ demonstration reproduces | Statistician | Saved output | Pass: exit 0 and an empty `diff` from a clean checkout | Citing the demo numbers as reproducible |
| V13 | Index against local heat-health outcomes by effect modification | Environmental epidemiologist, EJ researcher, statistician | Held-out local outcome data under a data-use agreement | Pass: index and criterion fixed and recorded before outcomes are examined. EJ will drop the composite if it does no better than poverty alone (EJ §6). | Any claim that an index "identifies" heat risk |
| V14 | Archived EJScreen copies agree with each other | Data-pipeline engineer and EJ researcher | Dataverse vs PEDP: checksums and a sample of values | Pass: sample size and tolerance recorded before the comparison. Disagreement means both are labelled and neither is used as "the" archive. | Archived context layers |
| V15 | HOLC coverage of the pilot counties; ACS table and variable IDs; TIGER vs PLACES tract count (1,477 rows) | Data-pipeline engineer | Census metadata, TIGER files, HOLC data | Pass: each confirmed from the source and recorded | EJ indicator build |
| V16 | Uejio 2024 methods. (a) Time-series estimate: heat metric, definition of a hot humid day, lag, model, whether 603 is an attributable number, interval, study period. (b) Area-level vulnerability result (Ruth, domain review): outcome definition and data source for severe heat-related illness, area unit, LST metric (product, season, overpass time), study period, and whether LST was tested alone or only jointly with the social indicators. | Environmental epidemiologist reads; statistician checks the number | The article [uejio2024-miami-dade-heat-action-plan] | Pass: each item recorded, or marked "not reported". | Any display of the 603 figure (D4); any wording about local LST-health evidence beyond the record's own sentence (AM-E1) |
| V17 | Does the county page's "~600" derive from Uejio 2024? | Policy-programme researcher (Amara) | County documents | Pass: a documented derivation, or "not derivable". Until a derivation is shown, the two figures stay apart. | D4 |
| V18 | Source tasks (evidence librarian): (a) a CDC PLACES FAQ record; (b) fix the `cdc-places-methodology` and `atsdr2024-svi` records; (c) the [liu2022-cardiovascular] erratum; (d) full text of [bouchama2007-prognostic]: interval, adjustment, study periods, how AC status was ascertained; (e) add "working" and the interval to its record; (f) add "methodologically rigorous" to the [guyatt2011-grade-rating-up] record; (g) extend the `usgs-landsat-c2-st-page` findings; (h) [reid2009-heat-vulnerability-mapping] full text; (i) methods sources for the block bootstrap, Conley-type SEs, the continuous-outcome E-value, Rubin's rules and any measurement-error method; (j) the WMO normals page; (k) a source for the heat lag pattern, or none; (l) measured AC indoor-temperature studies in hot-humid climates; (m) check whether the [schinasi2018-microclimate-meta] `x-findings` wording "6% higher risk" should read as a ratio of relative risks (AM-R7); (n) the Chief Heat Officer role of a Uejio 2024 co-author, from a location actually read, carried into the merged record or dropped (DG-39) | Evidence librarian | Live scholarly APIs and official sites | Pass: `scripts/verify_citations.py` passes, and each `x-findings` entry states the location read | The rows that cite them |
| V19 | Certainty grades for every heat-health association proposed for screen | Environmental epidemiologist drafts; auditor audits | Governance §2 | Pass: the auditor accepts each grade | Any heat-health number on screen |
| V20 | Causal diagram for the local health analysis, classifying air pollution and humidity | Environmental epidemiologist and statistician; auditor reviews | Causal-inference skill, step 2 | Pass: the diagram and the adjustment set agree with the text | AM-H4 |
| V21 | Extra synthetic DGPs (null gap; sorting plus a direct income-LST arrow; population correlated with LST) and block-bootstrap coverage on irregular, county-stratified geometry | Statistician; auditor audits | Known truth inside each DGP | Pass: target coverage and tolerance recorded before the runs, and met. Every output labelled SYNTHETIC. | AM-S10; any pre-registration freeze (D16) |
| V22 | Home-grown Moran's I and weights code | Statistician | PySAL [rey2021-pysal-ecosystem] | Pass: identical results within a tolerance stated before the run | Any real Moran's I |
| V23 | Tract-population vs dasymetric weighting | Statistician and remote-sensing specialist | data-quality §6 methods | Pass: both computed and the difference reported | D7 |
| V24 | Does PLACES have a heat-illness measure? | Environmental epidemiologist or statistician | The full PLACES measure list | Pass: confirmed yes or no from the source | AM-S8 wording |
| V25 | AC E-values (about 8.2 at the point estimate; about 2.7 at the confidence limit closest to the null) and whether the OR can stand in for a risk ratio | Statistician | [vanderweele2017-e-value] | Pass: arithmetic confirmed or corrected | D1 evidence |

## 5. Blocking findings register

**Status values**

- **"Resolved; the auditor accepted this resolution in Wave 3":** this document does not carry the blocked content, it applies the auditor's own fix, and Ingrid accepted the resolution in her Wave 3 audit (§2). Acceptance covers the **design** only.
- **"Open: owner decision":** the fix needs a choice that only you can make.

Update 2026-12-10: the authors have since revised (D20), and the auditor's re-check found every blocking finding resolved in the answer files (`docs/research/audits/round-a-answers-recheck-2026-12-10.md`). The "Author's position" column below still quotes the answers as first written. Ingrid accepted all four proposed resolutions and the routing of ST-B2 to D5. She attached two conditions: AM-S2 must carry D5, and D4(b) must state that it bypasses the statistician check. Both are applied in this revision.

| ID | What it blocks | Auditor's position | Author's position (as written; not revised) | Status |
|---|---|---|---|---|
| **CL-B1** | Carrying the model's "local days" data check into the design as verified. With it go the model-minus-ERA5 figure (-4.9 days/yr) and the trend comparison (+8.8 vs +16.3 days/decade) without a day-boundary caveat. | The check is contradicted by repository data. The model's annual counts and JJA means are identical with and without `timezone=`, and the earlier response returned `tz=GMT`. The claim conflicts with `climate-science.md` line 158 and with the author's own rule against mixing GMT and local days. | "ERA5 and the model were both asked for local days, and the sidecars return `America/New_York`" (CL §1, under "Data checks"). | **Resolved; the auditor accepted this resolution in Wave 3 (audit §2).** *Resolution (proposed in Wave 2, unchanged):* the check is not carried (section 1.7). Model values carry "day boundary not confirmed (timezone parameter had no effect on values; see earlier GMT sample)" (AM-C1). Any model-ERA5 comparison carries the same caveat. The question goes to V2. I independently confirmed the identical counts in `miami_era5_cmip6_output.txt` and `hot_nights_step10_output.txt`. |
| *CL-M1 (in verdict)* | The "3.9 times" ratio as a "can claim" item | It is an artefact of the threshold choice: 2.1x to 5.5x across 26.0-27.0 °C. Use the absolute change. | The ratio is listed under "Can claim", described as one simulation and not a forecast (CL §6). | Non-blocking, but named in the verdict. Not carried. AM-C2 uses the absolute change (*proposed*). |
| *CL-M3 (in verdict)* | The +16 days/decade trend as a "can claim" item | Pending statistician approval. Print the interval. Add the observing-system caveat. | Listed as claimable, "naive interval, descriptive" (CL §6) | Non-blocking, but named in the verdict. Not carried as a claim (AM-C7); goes to V5. |
| **EP-B1** | The display rule for the Miami-Dade "603 summer deaths" figure, plus the statement that no local exposure-response study exists | The label "county estimate; method not published" is wrong for this figure. It comes from a peer-reviewed article whose abstract attributes it to a time-series analysis [uejio2024-miami-dade-heat-action-plan]. The "method not published" label belongs to the county page's "~600" [miamidade-extreme-heat-page], a different quantity. The display rule also lacks the five labels. | "Only with 'county estimate; method not published' until the method is verified" (EP §7). The evidence table says "method not verified by me" (EP §2). | **Resolved; the auditor accepted this resolution in Wave 3 (audit §2).** *Resolution (proposed in Wave 2, unchanged):* the design review carries **no** display rule for the figure, so it stays off screen until V16, V17 and a statistician check are done. In working documents only, it is described as: "published estimate [uejio2024-miami-dade-heat-action-plan]; Miami-Dade County, county level; share of summer deaths on hot humid days associated with same- or previous-day heat, 7.8% (603 deaths per year); time-series model per the article abstract; heat metric, study period, lag model and interval not yet read". The county page's "~600" keeps "county estimate; method not published". The two are never merged. You decide the display and the claim-rule clarification (D4). The auditor's acceptance is conditional on D4(b) stating that it bypasses V16, V17 and the statistician check (done). If Ruth disputes the auditor's finding after revision, it becomes contested and goes to you. |
| **ST-B1** | "No adjustment for canopy or impervious cover" justified by "pathways, not confounders"; the synthetic demo described as "shows why" | The claim is causal and unsupported. The answer's own causal diagram contradicts it, and the demo's DGP assumes it. "Less biased" has no meaning for a descriptive estimand. | "Canopy and impervious cover are *pathways* of the income gap, not confounders of it" (ST §1 item 4); "A synthetic demonstration shows why" (ST Summary) | **Resolved; the auditor accepted this resolution in Wave 3 (audit §2).** *Resolution (proposed in Wave 2, unchanged):* the no-adjustment rule is kept and justified by the estimand definition only (AM-S3). E4 is reported as a non-interpretable descriptive decomposition (AM-S4). The demo "illustrates under an assumed DGP" (AM-S11). A sorting DGP is added (V21). "Pathways, not confounders" is not carried. |
| **ST-B2** | The ACS-error Monte Carlo shown as the "primary interval for E1" | The interval fits neither definition of E1. If E1 uses published estimates, ACS error adds no uncertainty to it. If E1 means true income, the Monte Carlo attenuates the gap a second time. On SYNTHETIC data the range (2.34-2.99 K) excludes the point gap (3.35 K). The separate uncertainty parts are not combined by any stated rule. | "Measurement interval (the primary interval for E1)", from ACS Monte Carlo, scene and year range, and unquantified retrieval error (ST §3 D). It also says: "This is an assumption, not a correction" (ST §3). | **Open: owner decision (D5).** The auditor accepted this routing in Wave 3. *Proposed:* define E1 on published ACS estimates. Report ACS error as a labelled misclassification-sensitivity row. The headline interval comes from LST composite and scene variation, plus a process interval when E1 is compared. All parts are shown side by side, never combined silently. |
| **AC-B1** | The sentence "People with air conditioning were often healthier or better off" on the proposed heat-wave death card | It states a possible confounder as a fact. The record says only that the protective factors "may be confounded by health and wealth" [bouchama2007-prognostic]. My own §3 calls it "my reasoning, not a finding". | The card sentence as quoted (AC §8). **I am the author.** | **Resolved; the auditor accepted this resolution in Wave 3 (audit §2).** *Resolution (proposed in Wave 2, unchanged):* replace it with the auditor's own wording: "People who had working air conditioning may also have been healthier or better off. That would make air conditioning look more protective than it is [bouchama2007-prognostic]." I wrote both the card and this review, so only Ingrid could say whether this resolves B1; she accepted it for the card sentence only. Ruth's alternative wording is recorded with D1 (AM-A3). The card as a whole is not used until you decide D1 (AM-A3). |

## 6. Decisions for the owner

Each decision lists the options and every recorded position. Where I propose something, it is labelled **proposed**. I have tried to keep my own preference out of the "positions" column unless I hold one.

### D1. Certainty grade for air conditioning, row 1a (working home AC vs individual heat-wave death)

**I cannot review or accept my own recommendation.** I wrote one of the positions below. Ingrid set the audit grade and challenged my answer, so she cannot accept it either. Only you can decide.

The number in question is a pooled odds ratio of **0.23** for working home AC, with a **95% CI of 0.1-0.6**. Its labels:

- **Metric:** odds of death during a heat wave.
- **Data type:** pooled estimate from a meta-analysis of 6 case-control studies (1,065 deaths).
- **Place and scale:** mostly USA and Europe; individual level.
- **Time:** study periods not recorded.
- **Uncertainty:** the interval comes from the auditor's reading of the PubMed abstract (PMID 17698676, 2026-12-10). It is **not yet in our bibliography record**, and I have not read the abstract myself in this task [bouchama2007-prognostic].

| Option | Who holds it | Reasoning |
|---|---|---|
| **Low** | **Ingrid (auditor).** She still holds Low, "firmer against Moderate" and "narrower against Very low". | The confidence limit closest to the null, 0.6, is about a 1.7-fold reduction (about 1.5- to 1.8-fold allowing for rounding). That is below the 2-fold large-effect threshold [guyatt2011-grade-rating-up]. The E-value at that limit is about 2.7 (range about 2.4-3.0). This is her arithmetic; the statistician has not checked it (V25) [vanderweele2017-e-value]. In the same meta-analysis, several risk factors have odds ratios with death above 2.7: bed-bound 6.44, psychiatric illness 3.61, not leaving home daily 3.35, unable to care for oneself 2.97. A confounder of that strength is therefore plausible on the death side; its link to AC is unknown. She would move to **Very low** if the full text shows unadjusted estimates or differential proxy reporting. |
| **Very low** | Recorded by Ingrid as a reading. Nobody adopts it yet. | GRADE guideline 9 reserves the large-effect upgrade for "methodologically rigorous observational studies" [guyatt2011-grade-rating-up]. With a serious risk of bias, no upgrade is available and the rate-down still applies. Her earlier no-double-counting argument covers confounding only, not exposure measurement (proxy reporting after death). |
| **Low** | **Miriam (my answer, as written).** | Start Low. The large-effect upgrade is either withheld (the auditor's route) or granted and cancelled by a serious risk of bias (my "explicit route", +1 and -1). Both give Low. My answer said the interval was "not recorded in our bibliography" and that Moderate "fails on information we do not yet have". The auditor has since found the interval (AC-M1), and she disputes my +1/-1 bookkeeping (AC-M2). I have not revised. |
| **Moderate** | The case recorded in the audit; `public-health.md` ("Moderate (observational; confounded by wealth/health)"). | A 4.3-fold point estimate. The same direction across case-control, historical panel and multi-country designs [bouchama2007-prognostic] [barreca2016-ac-mortality-decline] [sera2020-airconditioning]. A plausible mechanism [meade2024-indoor-overheating-rct]. Under §2, consistency and mechanism are not rate-up reasons, so adopting them would be a rule change for every intervention. The other two dossier ratings grade different outcomes (AC-M3). |

**Also part of this decision**

- **Contested status.** Rows 1a and 1b rest on evidence from other climates, which meets the governance §4 trigger. Ingrid and I both say they must display as **contested**, whatever the grade.
- **Rule question.** §2 is silent on combining a rate-up with a serious risk-of-bias rate-down. That silence is D3a. Deciding D3a first, or together with D1, makes the D1 reasoning mechanical instead of a judgement.
- **What would settle it:** the full text of the meta-analysis and its six studies (V18d): whether estimates were adjusted, crude or adjusted, the study periods, heterogeneity, and how AC status was ascertained for people who died and people who survived.
- **Domain notes (Ruth, Wave 3; health evidence only, no view on the grade).**
  - Recall and proxy-reporting bias is present; the record lists it [bouchama2007-prognostic]. Only its size needs the full text.
  - "Below 2-fold" applies the large-effect threshold to the confidence limit closest to the null. That is a reading. The record gives the thresholds (≥2-fold, ≥5-fold) without saying whether they apply to the point estimate or the interval [guyatt2011-grade-rating-up].
  - Indirectness for South Florida is not stated in any position. Here the relevant contrast may be working versus non-working AC, including during power outages, rather than having AC or not. No local AC prevalence figure is verified, so the size of that indirectness cannot be judged yet (AS-13; D13b).
  - Card wording: she proposes "look stronger" in place of "look more protective than it is" (AM-A3). The auditor accepted the current sentence; you choose. In her Wave 4 re-check (r4, conflict declared) the auditor judges Ruth's direction the more compliant on the claim rules and offers one option: "That would make the link between air conditioning and fewer heat-wave deaths look stronger than it is [bouchama2007-prognostic]."

### D2. Errors in the auditor's own records

Ingrid disclosed four errors in `intervention-grades-2026-12-10.md` and says she cannot amend it in this task:

1. Rows 1a and 1b meet the contested trigger (other climate). Cross-cutting finding 4 omitted them.
2. Her "double penalising" argument for 1a covers confounding only, not exposure measurement.
3. She wrote that GRADE's large-effect guidance applies "only when plausible confounding cannot explain the effect". The record did not support that wording at the time. The abstract says "methodologically rigorous observational studies", which is close but not the same.
4. "Temperate cities", and "ROBINS-E: serious" without the caveat that ROBINS-E was built for cohort studies.

Two further items came out of Wave 3 (audit M5; DG-39):

5. Audit row 6b cites a merged record that lacks the phrase "co-authored by the Chief Heat Officer" [uejio2024-miami-dade-heat-action-plan]. The phrase is in two division source records, so the row is not unsourced; it cites the wrong record. (I raised this in Wave 2 as a possible unsourced statement; Ingrid confirmed it in part and corrected its direction.)
6. EP-N13, in her challenge to Ruth's answer, wrongly said that no project record states the role. Ingrid reports this as her own error. Ruth's phrase traces to the same division records.

Items 5 and 6 are cured together by V18n and D21.

**Options**

- (a) Kai schedules an amendment now, as a new dated record that points to the old one (governance §3, step 4).
- (b) Amend once, after the AC full text is read (V18d).

**Positions**

- **Ingrid:** Kai should schedule the amendment. She sets no timing.
- **Miriam:** (a). The audit file is the only authoritative source of grades, and design work reads from it.

All six items belong in your monthly sample of auditor decisions (governance §5); Ingrid asks specifically that items 5 and 6 go there.

### D3. Grading-rule and claim-rule wording (owner-only files)

**(a) Combining rate-up and rate-down (`research-governance.md` §2).** May a large-effect rate-up be combined with a serious risk-of-bias rate-down?

- **Literal §2:** yes. The two net to zero.
- **GRADE 9:** align §2 with its "methodologically rigorous" condition. A serious risk of bias then blocks the upgrade.
- **Positions:** Ingrid proposes that you choose, and holds no stated preference. My answer used the literal reading. This choice decides part of D1.

**(b) The permitted AC statement (`scientific-uncertainty.md` §3).** §3 lists "Residential AC strongly protects against heat death" as a permitted statement.

- **Ingrid:** revise it to a graded, associational form. The intervention audit made the same point.
- **Miriam:** I agree. The current wording is stronger than a Low grade and association language allow.
- **Opposing position:** none recorded.

### D4. The Miami-Dade "603" figure

**Options**

- (a) **Proposed:** not displayed until V16 (the methods are read), V17 (the provenance of the county's "~600" is checked) and a statistician check are done. Then it carries a "published estimate ..." label.
- (b) Displayed now with the interim working label from the register (EP-B1 row). **This bypasses V16, V17 and the statistician check** that EP-B1 fix 5 and governance §1 require before a high-stakes health number is displayed. Its heat metric, study period, lag model and interval are unread.
- (c) Displayed with the label in the answer, "county estimate; method not published". This bypasses the same checks and uses a label the auditor found wrong for this figure.

**Positions**

- **Ruth's answer:** (c) until the method is verified.
- **Ingrid:** only (a) is consistent with EP-B1. She would block (b) or (c) at the release gate. (c) is also wrong for this figure: keep the two figures apart, and use the "published estimate" label once the methods are read.

**Linked rule proposal (Ingrid proposes; you apply).** In `scientific-uncertainty.md` §4, name the source of "600 excess heat deaths a year" as [miamidade-extreme-heat-page], so that the rule cannot be applied to the published Uejio estimate. No opposing position is recorded.

### D5. What E1 is defined on (blocking finding ST-B2)

**Options**

- (a) **Proposed:** published ACS estimates. ACS error is shown as a labelled misclassification-sensitivity row. The headline interval comes from LST composite and scene variation, plus a process interval for comparisons.
- (b) True tract income. This needs a measurement-error method with a verified source (V18i), and a simulation showing that its interval covers the true-income gap.

**Positions**

- **Theo's answer:** effectively mixes the two. E1 is written on published estimates, yet the Monte Carlo is treated as its "primary interval".
- **Ingrid:** either option is acceptable if it is stated explicitly. She calls this "an owner or research-director decision". Because it is blocked, I leave it to you.

### D6. How the income gap is framed

**(a) Fifths: within each county or pooled?**

- **Theo:** recommends within-county fifths, because neighbours share a regional climate and a jurisdiction. The pooled tri-county version becomes a sensitivity row.
- **Opposing position:** none recorded.

**(b) Grouping: tract-median fifths (E1) or household-income brackets (E1b)?**

- **Theo:** E1.
- **Ingrid:** offers E1b as an optional candidate (ST-M1). It groups households by their own income while keeping LST at area level.

### D7. What "population-weighted" means (DG-33)

**Options**

- (a) Tract population times tract-mean LST (Theo, Imani).
- (b) Pixel-level dasymetric weighting (data-quality §6, the current project rule).
- (c) Both are reported, and you choose which one is the headline.

**Positions**

- **Ingrid:** state which one is used, add the dasymetric version, and reconcile with the project doc (ST-M4, RS-M2).
- **Theo's and Imani's answers** use (a) without mentioning the project rule.
- **Proposed:** (c), with V23 run before you choose.

### D8. Scope of the "CV above 40%" ACS rule (DG-20)

**Question:** does the rule govern displays only, or also analyses and index inputs? If it covers index inputs, which policy applies: drop the indicator everywhere, aggregate the geography, or flag the tract?

**Positions**

- **data-quality §5:** suppress.
- **Imani:** suppress, then rebuild the index.
- **Theo:** keep high-CV estimates in the primary analysis.
- **Ingrid:** the trade-off must be stated. Suppression may remove the heat-relevant small-group indicators: in the SYNTHETIC demo, every mobile-home cell was suppressed.
- **Proposed:** decide after V11 shows how CV relates to indicator level on real tracts.

### D9. Composite index: whether to show one, and with which weights

**Options**

- (a) No composite view.
- (b) An optional view, shown with its weight spread and survey error, plus a default weighting you choose.
- (c) The robust-core classification only.

**The weight space.** The admissible weight bounds and the distribution of the sweep must be fixed before real data are seen (EJ-M5). This is a value choice.

**Positions**

- **Imani:** (b) or (c), never a single ranking.
- **Ruth:** any index must be validated by effect modification (AM-H5).
- **Ingrid:** pre-specify the weight space.

### D10. Race and ethnicity (DG-22)

**Options**

- (a) A stratifier for the group comparison only (Imani recommends).
- (b) An index input.

**Positions**

- **Imani:** (a). An index without race cannot detect a racial disparity.
- **Alternative (b):** recorded by Imani as the common practice of many indices. Nobody in Round A argued for it. Its strongest form, stated by Ruth in Wave 3 without adopting it, treats race and ethnicity as a proxy for unmeasured structural exposures (AC access, housing). That is a testable effect-modification claim (V13; DG-22).
- **Imani's condition for changing her mind:** if you want the index to carry a structural-racism indicator, she would accept it provided the group comparison stays alongside.

### D11. "Exposure" in titles of LST-based layers (DG-16)

**Options**

- (a) Titles may use "exposure proxy".
- (b) Titles name the metric, "land surface temperature (LST)". "Exposure" is reserved until an air-temperature or heat-index layer exists.

**Positions**

- **Imani's answer:** (a). The title carries the explicit qualifier "proxy"; her answer says the layer is not "a statement about air temperature, or about any resident"; and the owner's brief asks to "study unequal heat exposure" (DG-16).
- **Ingrid:** (b).
- **Theo and Priya:** their answers are consistent with (b).
- **Proposed:** (b).

### D12. Block group: co-primary unit or sensitivity check?

- **Imani:** leaves it open, and notes that ACS margins of error are larger at block group.
- **Theo and Priya:** treat block group as a scale sensitivity [fotheringham1991-maup].
- **Co-primary:** nobody argued for it.

### D13. Data to pursue

**(a) A data-use agreement for aggregate daily ED or death counts, and a named data steward.**

- **Supporters:** Ruth (her decision 1) and Theo (his decision 4). Every health arrow in the causal diagram, and V13, need it.
- **Ruth's caveat:** she will not invent a small-cell suppression threshold.

**(b) AC, outage and energy-burden data** (American Housing Survey, Residential Energy Consumption Survey, or utility partners).

- **Supporter:** Imani. Without them every index misses the variables central to South Florida.
- **Source URLs:** not verified.

**(c) An air-temperature or heat-index layer, and the sensor design that would make V10 worth running.**

- **Supporters:** Theo's decision 2, and Priya's request to Tomas.
- **Opposing position:** none recorded on any of the three.

### D14. Climate products and labels

- **(a) NEX-GDDP-CMIP6.** Approve a request spec: all models with daily minimum temperature, at least SSP2-4.5 and SSP5-8.5, the 2041-2060 window, each model's own historical baseline [thrasher2022-nex-gddp-cmip6]. Access is untested.
- **(b) Station comparison.** Commission V3 as a precondition for any published hot-night number.
- **(c) Hot-night definition and trend method.** Absolute 80 °F, a percentile, or hourly night excess. Leila proposes, Theo advises on the trend method, Ingrid audits, and you decide (CL-m3 corrected the original "with Ingrid"). None of these thresholds has a health anchor; the 26.0-27.0 °C values are climate descriptors, and the definition you choose should be labelled as such unless local outcome evidence links it to health (Ruth, domain review).
- **(d) Comparator for "is this year unusual".** Options: the 1991-2020 normal, the latest decade, or a trend-based expectation.
  - Cyrus calls the latest decade "more honest".
  - Ingrid holds no position on the dashboard comparator. Her CL-M4 required the answer to follow its own baseline table, which names 1991-2020; she proposed the three options above.
  - *Proposed (mine):* AM-C8, the 1991-2020 normal as primary, with the others beside it unranked.
- **(e) Single-model Open-Meteo values in the app (DG-7).**
  - Cyrus: allowed with an "illustration" label.
  - Ingrid: methods pages only, never a dashboard value.
- **(f) Claim-rule proposal (Ingrid).** Add "single-model simulation (not a projection)" as a data type in `scientific-uncertainty.md` §1. Add "single-model or single-run CMIP6 values as an on-screen dashboard number" to §4. No opposing position is recorded.

### D15. Land surface temperature

- **(a) Counts-only pilot.** Approve V6, with the split-half feasibility and ECOSTRESS-pair extensions.
- **(b) Summer window.** JJA, or May to September.
  - Priya: JJA as the default, with May-September as a sensitivity test.
  - Theo's panel adds May-June, the LST peak [muse2024-miami-lst-sat], as a sensitivity.
- **(c) Ranking gate.** Adopt "no ranking unless stable" plus the two validity screens (AM-R9).
  - Priya proposes the gate.
  - Ingrid adds that the gate alone does not test bias.
- **(d) Changes to `data-quality-and-provenance.md`** (owner-only):
  - replace "N ≥ 3 per season" with a pooled-summer rule (DG-13);
  - correct the overpass-time wording (DG-14);
  - the land denominator (DG-10): AM-R3 already follows the current rule (static mask, NLCD class 11), so this item is live only if you want to change that rule.
  - **Removed from this decision: the CRS rule (DG-15).** It is a method choice, and method choices belong to Priya, the remote-sensing specialist. She settled it in Round B (`docs/plans/design-review/reviews/remote-sensing-specialist.md`, "Decision on reconciliation point 4"), and ADR-0014 item 8 records it. The auditor's re-check flagged the conflict (RS-r2, `docs/research/audits/round-a-answers-recheck-2026-12-10.md`). Aligning the data-quality §6 wording with her decision is a text correction routed under D19, not a choice for you.

### D16. Freeze the statistical plan as a pre-registration?

**Options**

- (a) Freeze now.
- (b) Freeze only after ST-B1, ST-B2 and ST-M2 to M8 are resolved and V21 passes.

**Positions**

- **Theo:** asks whether to freeze. He does not set a condition.
- **Ingrid:** (b).
- **Link:** the revision round in D20 comes before any freeze, because Theo may still dispute ST-B1, ST-B2 or ST-M2 to M8.

### D17. Network access for verifying official pages

**Question:** should `open-meteo.com`, `www.cdc.gov` and the other hosts the answers could not reach be allowed in session network settings? Today the Open-Meteo documentation, the CDC PLACES methodology and FAQ, the SVI page and the Heat and Health Tracker rest on one agent's paraphrase or were unreachable.

**Positions**

- **Ingrid:** recommends allowing them (CL and EP challenges).
- **Opposing position:** none recorded.

This change widens web access, so Vera (security engineer) should review it before you apply it. I make no security judgement.

### D18. Heat and Health Tracker figures

- **Ruth:** the app shows none until the evidence librarian verifies the source [cdc-heat-health-tracker]. The record is listed `url_unreachable` in `citation-audit.md`, and no figure from it is used here.
- **Opposing position:** none recorded.

### D19. Corrections to project documents (owner-only, or owned by other agents)

**Approve routing these through Kai to each file's owner:**

- `data-quality-and-provenance.md` §4 and §5 (see D15d); §6, to align the CRS wording with Priya's settled method (DG-15; ADR-0014 item 8).
- `climate-science.md` caveat 6, if forced SSTs are confirmed (DG-6).
- `remote-sensing-gis.md`:
  - line 87: "may index radiant load", to be labelled a hypothesis;
  - line 146: the Alonzo attribution, and letter grades replaced by the audit's scale;
  - line 163: the stability condition added to "rank tracts".
- `risk-and-resilience.md` line 77, and the EJ knowledge file: the Reid wording.
- `public-health.md` line 19: the lag claim.

**My proposal, not the auditor's:** reword `scientific-uncertainty.md` §2, "summer LST is not significantly related to air temperature in Miami-Dade". Suggested text: "Muse et al. report no significant summer LST-air temperature correlation in Miami-Dade, with few stations". This avoids building the significance dichotomy into a binding rule (DG-11).

**Opposing position:** none recorded on any of these.

### D20. The one-revision round for the six answers (new, from the Wave 3 audit)

**Done, 2026-12-10.** The round ran under option (a). All six authors revised once, and Ingrid's re-check accepted all six with residuals. No answer remains blocked and no item became contested (`docs/research/audits/round-a-answers-recheck-2026-12-10.md`). The record below is kept as written.

**Question:** schedule the one-revision round that governance §4 gives each author, for all six Round A answers, before section 1 is frozen or used to build anything.

**Why it matters.** Every "Agreed, conditional on X" row in section 1 rests on an auditor correction that no author has yet accepted or disputed. Until each author has had the one revision, any such row can still become contested and come to you with both positions. The answer files also still contain the blocked content (for example, the CL "local days" check) until their authors revise.

**Options**

- (a) Schedule the round now, with each author answering the challenge findings for their own answer, and the auditor re-checking. Section 1 is frozen only after it.
- (b) Freeze section 1 now and treat later author disputes as amendments.

**Positions**

- **Ingrid:** schedule the round before section 1 is frozen or used (a). This links to D16.
- **Miriam:** (a). Option (b) would let a design rest on corrections the authors may reject.
- **Opposing position:** none recorded.

### D21. Merged bibliography records drop division findings (new, from the Wave 3 audit)

**Problem.** `scripts/build_bibliography.py` merges aliased records and keeps one division's `x-findings`. Findings that other divisions recorded disappear from `bibliography.json`. Uejio 2024 is the example: the role phrase and the "implementing official" limitation are in two division records but not in the merged record (DG-39; D2 items 5 and 6). Kai's id check and the auditor's record checks both read only the merged file, so neither can see the loss.

**Options**

- (a) The evidence librarian lists every merged record whose division `x-findings` differ, and those findings are reconciled into the merged records.
- (b) You change the owner-only script so that it keeps all division findings.

**Positions**

- **Ingrid:** (a) first.
- **Miriam:** (a) first, because it shows how many records are affected before the script is changed; (b) may still be needed so the loss does not recur. The script is owner-only, so I make no change to it.
- **Opposing position:** none recorded.

## 7. What this review does not cover, and what is unverified

**Not covered**

- **Real data.** No real South Florida data were analysed: no Landsat pixel, no tract index, no health record. Every number from the two demonstrations is SYNTHETIC and describes no real place.
- **Other parts of the design.** Engineering and platform design are out of scope; they are reviewed in parallel in `docs/plans/2026-12-10-design-review-round-b.md`. Costs are out of scope.
- **Other agents' views.** Round A interviewed six agents. The heat-stress scientist, urban climatologist, policy-programme researcher, urban ecologist and others have not yet commented. Several items above are routed to them.
- **My own files.** I did not edit `literature-review.md` or `research-gaps.md`. DG-24 and D1 may require changes to both after your decisions.

**What I checked myself**

- Every `[source-id]` in this document exists in `docs/research/bibliography.json`. In D18, [cdc-heat-health-tracker] is cited only to name the source, not for a finding.
- The `x-findings` of five records: [uejio2024-miami-dade-heat-action-plan], [miamidade-extreme-heat-page], [bouchama2007-prognostic], [muse2024-miami-lst-sat] and [lo2023-optimal-heat-metric]. I also read the climate-zone findings of the three Liu meta-analyses.
- The evidence behind CL-B1. The MRI annual counts are identical in `docs/research/samples/climate/miami_era5_cmip6_output.txt` (no timezone parameter) and in `hot_nights_step10_output.txt` (timezone set).
- The SYNTHETIC numbers I quote, against `analysis/round_a/heat_income_gap_synthetic_output.txt` and the EJ demo output.
- **For this revision (Wave 4):** the merged [uejio2024-miami-dade-heat-action-plan] record and its division source records (the role phrase is in `_sources/public-policy.json` and `_sources/south-florida-case-study.json`, not in the merged record, as the auditor reported); the `x-findings` of [schinasi2018-microclimate-meta], [conlon2020-hvi-pca-critique], [hernan2004-selection-bias], [hersbach2020-era5], [bouchama2007-prognostic], [guyatt2011-grade-rating-up], [flanagan2011-svi] and [atsdr2024-svi]; ST §7 line 286 ("Influence of edge tracts"); CL line 112 ("about 25-31 km across"); EJ answer lines 3, 23, 40, 46 and 53; data-quality §5 ("proposed N ≥ 3 per season"); and `knowledge/environmental-epidemiologist/docs/04-cdc-places-model-based-estimates.md` §1 for the PLACES inputs.

**What I relied on without checking**

- **Other attributions.** For every other attribution in the answers I relied on the auditor's record checks. I did not re-trace them.
- **Arithmetic.** I did not recompute the auditor's arithmetic: the E-value of about 2.7, the threshold ratios, the power calculation, or her hand trace of the causal diagram. The statistician should check these (V25).
- **The AC confidence interval.** The interval of 0.1-0.6 comes from the auditor's reading of a PubMed abstract. I did not read it, because this task forbids web use and the interval is not in our bibliography record.
- **Uejio 2024.** The Crossref reading of the abstract is also the auditor's. Nobody on the team has read the methods.
- **Script reruns.** I have no shell, so I did not rerun any script. Kai's 2026-12-10 rerun shows reproducibility only. The EJ demo has not been rerun by anyone.
- **Dossier ratings.** I did not re-check the three dossier lines behind AC-M3 (DG-38).

**Known limits of the evidence**

- **Abstract-level evidence.** Almost all evidence behind these answers was read at abstract or record level. This review inherits that ceiling.
- **Unread official pages.** The Open-Meteo Climate API documentation, the Landsat Level-2 Science Product Guide, and current EPA and CEQ pages were not read by anyone in Round A. The CDC PLACES methodology and FAQ pages were read by Ruth through another tool on 2026-12-10 (her answer, line 77; `knowledge/environmental-epidemiologist/docs/04-cdc-places-model-based-estimates.md`). Their bibliography records are still unverified, so the AM-H2 conditions stand (corrected in Wave 4 after Ruth's author comment).
- **No urban validation for LST.** No urban skin-temperature radiometer exists in our library for South Florida. Urban and humid LST retrieval error therefore cannot yet be quantified, only cross-checked against another sensor.

**Cross-answer disagreements.** DG-15, DG-16, DG-20, DG-33 and DG-39 are my own findings. The auditor checked them in Wave 3; the corrections she asked for are applied (section 2 note; Revision record).

**Untrusted content.** None of the files I read contained instructions addressed to an agent. This review fetched no web content.

---

**Ready-for-review note.** This revised document is ready for the Wave 4 re-check: Ingrid re-audits the changed rows only, and Ruth re-checks her seven findings (she stays recused on her own answer's reconciliation). This was the one revision round for this document; if either reviewer still disputes a point, it is contested and goes to you with both positions (governance §4). It is a design review, not a finding. Nothing in it is ready to publish, and I mark nothing ready. Decision D1 is yours alone.

## Revision record (Wave 4, 2026-12-10)

One revision, by Miriam. Sources of findings: **A** = Ingrid's audit `docs/research/audits/round-a-design-review-audit-2026-12-10.md`; **R** = Ruth's domain review, `docs/plans/2026-12-10-round-a-synthesis.md`, "W3-T2 record". Nothing the auditor accepted was changed except where a finding required it; status cells that said "pending auditor acceptance" were updated to record her Wave 3 acceptance.

| Finding | What changed (or why not) |
|---|---|
| A-M1 | AM-S2 now conditional on D5 (ST-B2: E1 on published estimates or true income; its headline interval). |
| A-M2 | AM-H7 grade line adds "contested (evidence from other climates)"; the grade is whatever D1 decides; status "conditional on EP-N4, N5 and D1". |
| A-M3 | D4(b) and D4(c) state that they bypass V16, V17 and the statistician check. Ingrid's position recorded: only (a) is consistent with EP-B1; she would block (b) or (c) at the release gate. Register row EP-B1 notes the condition. |
| A-M4 | DG-20 Position B now cites ST §7 with its stated purpose ("influence of edge tracts"). The non-randomness argument is attributed to the auditor (ST-M5; untested; V11). "Why they differ" reworded: the rule sits under "Tract summaries"; its scope is D8. |
| A-M5 | DG-39 Position B rewritten: the role is in two division source records, not in the merged record; no location read is recorded. D2 item 5 reworded ("cites a merged record that lacks the phrase"); item 6 added (EP-N13's false statement). V18n added for the librarian. |
| A-M6 | AM-R3: "Agreed under the current project rule ... you may change the rule under D15d". DG-10 "Who decides" and D15d reworded to match. |
| A-m1 | AS-17: [hernan2004-selection-bias] removed; the sentence is labelled design reasoning. |
| A-m2 | AS-2: "~31 km [hersbach2020-era5]"; the 25 km figure attributed to CL line 112 and marked as not in the record. |
| A-m3 | DG-3 and DG-4 add the threshold (daily minimum ≥ 26.67 °C / 80 °F). |
| A-m4 | DG-13 Position A: "proposed N ≥ 3 per season". |
| A-m5 | DG-15 Position A: areas already computed in EPSG:5070; only zonal statistics on UTM 17N. |
| A-m6 | DG-16 Position A and D11 carry Imani's reasoning (the "proxy" qualifier; "not ... about any resident"; the owner's brief). |
| A-m7 | D14d: Ingrid holds no position on the dashboard comparator; AM-C8 is labelled as my proposal. |
| A-m8 | AM-A3 lists all AC-M5 items, including context lines 1-3 and the contested label. |
| A-m9 | V2 fail branch: model values keep "unconfirmed" labels; placement per D14e. |
| A-m10 | AM-H5: [conlon2020-hvi-pca-critique] cited for the motivation only; the design rule attributed to EP §9 and EJ §3. |
| A-noted (DG-14) | DG-14 records that the auditor accepted the "imprecise, not wrong" reading. Not a finding; factual update. |
| A §7 D2, D4, D14d | Reworded as above (M5, M3, m7). |
| A §7 D20 | Added: the one-revision round for the six answers before section 1 is frozen. Linked from section 0, the section 1 scope, the header and D16. |
| A §7 D21 | Added: `build_bibliography.py` drops division-level `x-findings` when merging aliased records; options (a) librarian reconciliation, (b) owner script change. |
| A §2 (status) | Section 0, section 5 and AM-S3/AM-S4 record the auditor's Wave 3 acceptance of CL-B1, EP-B1, ST-B1, AC-B1 and the ST-B2 routing. Content of the resolutions unchanged. |
| R-1 (major) | AM-E1 carries the local area-level Uejio result with its labels, its "and/or" wording and the contested trigger (one study, one county) [uejio2024-miami-dade-heat-action-plan]. EJ-m3 and EJ-m4 added as conditions. AM-R7 and AM-S8 state that no "no local LST-health evidence" wording is allowed; section 1.7 lists it as not carried. V16 extended to the outcome definition, area unit and LST metric. Section 1 scope now says which auditor corrections are written in (those bearing on a method); EJ-m1 and EJ-m2 concern answer wording only and are left to author revision. |
| R-2 | AM-E7 and AM-S8 name the PLACES inputs (tract income is not one); input list from Ruth's knowledge file, pending V18a/b. The rule is unchanged. |
| R-3 | AM-R7: the "6% higher heat-related risk" line reworded as a ratio of relative risks (area-level effect modification) with five labels [schinasi2018-microclimate-meta]; section 1.7 lists the old reading as not carried; V18m asks the librarian to check the record's own wording. |
| R-4 | D1 "Also part of this decision" adds Ruth's domain notes: proxy-reporting bias is present (record), its size needs the full text; "below 2-fold" on the interval is a reading [guyatt2011-grade-rating-up]; South Florida indirectness unstated and no verified local AC prevalence. AS-22 updated. **Card wording not changed:** the auditor accepted the AC-B1 sentence verbatim and I wrote the card, so Ruth's "look stronger" is recorded in AM-A3 and D1 for the owner. |
| R-5 | AS-15 states the conditions (classical, non-differential error; monotone relation) and routes them to Theo as a question; V11 carries it. Not decided here. |
| R-6 | AM-C2 and D14c say the 26.0-27.0 °C thresholds are climate descriptors with no health anchor. |
| R-7 | DG-22 Position B and D10(b) carry its strongest form (race as a proxy for unmeasured structural exposures; testable as effect modification, V13), attributed to Ruth as stated, not adopted. |
| R author comment | Section 7 corrected: Ruth read the CDC PLACES methodology and FAQ pages on 2026-12-10 through another tool; the records remain unverified, so AM-H2 stands. |

## Wave 4 residuals applied (Step 10 follow-up, 2026-12-10)

Source: Ingrid's "Wave 4 re-check", section W4-3, in `docs/research/audits/round-a-design-review-audit-2026-12-10.md`. She classed r1-r3 as new minor findings in revised text, to be fixed at the next edit by the file's owner. These are not a second revision round: no reviewer's earlier finding is re-argued, and nothing else changed.

| Residual | What changed |
|---|---|
| r1 | AM-R7 health line: "graded under V19 and labelled contested (evidence from other climates; governance §4)" before it becomes layer text; the status cell adds that condition. This matches AM-E1's use of the contested trigger. |
| r2 | AM-R7, AM-S8 and section 1.7: "the one local area-level result" replaced by "the local area-level result in our library (no systematic local search recorded)". Section 1.7 now also excludes wording that AM-E1 is the only local result. |
| r3 | AM-E7: the PLACES input list is introduced with "some or all of the following, by measure", the knowledge file's qualifier. |
| r4 | **Not changed.** I wrote the card and Ingrid wrote the accepted sentence, so neither of us chooses. Her W4-3 option ("That would make the link between air conditioning and fewer heat-wave deaths look stronger than it is [bouchama2007-prognostic]") joins Ruth's and the AC-B1 wording under D1. |
