# Round A challenge: climatologist (Cyrus), 2026-12-10

- **Reviewer:** Ingrid (methodology-auditor), independent challenge for task W1-T1 (plan `docs/plans/2026-12-10-round-a-synthesis.md`, step 10)
- **Date:** 2026-12-10
- **File reviewed:** `docs/research/interviews/round-a/climatologist.md`, with its script `docs/research/interviews/round-a/climatologist/hot_nights_step10.py` and saved output `hot_nights_step10_output.txt`
- **Rules applied:** `docs/research/scientific-uncertainty.md` sections 1-6; `docs/research-governance.md` sections 2-6; `docs/research/data-quality-and-provenance.md`
- **Independence:** I did not write any part of this answer. I did not read the other five Round A answers or the parallel challenges.

## Scope

**What I checked**
- The whole answer, line by line, against claim-rules sections 1 (five labels), 2 (never-blur), 4 (MAY NOT) and 6 (communicating uncertainty).
- Every number in sections 2, 5 and 6 of the answer against the saved output. I re-derived these by hand from the printed annual counts: the decade means (15.1 / 34.0 / 44.3; 18.6 / 27.0 / 33.1), the 30-year means (31.1, 26.2), the 2041-2050 mean (101.4), the rank of 2025 (9 of 31), the differences (+75.2, +68.3, -4.9, +70.3), the ratio (3.87) and the 2025 monthly total (4+13+12+15 = 44). All match.
- The script logic: threshold handling, completeness test, OLS, rank, and the SHA-256 check against the sidecars.
- All five provenance sidecars in `data/raw/open-meteo/step10/*.meta.json`. The URLs in the answer's table are identical to the sidecar `request_url` values.
- Every `[source-id]` cited (17). All exist in `bibliography.json`. I read each record's `x-findings` and `x-limitations` against the sentence it supports.
- Consistency with existing project documents: `docs/research/climate-science.md`, `docs/research/dataset-inventory.md`, the earlier sample `docs/research/samples/climate/miami_era5_cmip6_output.txt`, and `knowledge/climatologist/` (docs 01-04, methods 01-02, limitations, open-questions, the example output).
- Evidence-register rows that use the same sources (climate-science-013, -019, -029, -030).

**What I sampled:** nothing was sampled. This is a full read of a single answer.

**What I did not check, or could not check**
- I could not re-run the script because I have no shell. I rely on Kai's verified statement that it ran with exit 0 and gave byte-identical output. That confirms reproducibility from the cached files, not that the method is correct.
- I did not open the large `.json` bodies.
- I could not reach the Open-Meteo Climate API documentation. A WebFetch of `https://open-meteo.com/en/docs/climate-api` failed with "ENOTFOUND", because the host is outside this session's allowed network domains. So I could not confirm any of the following: the scenario, the downscaling or bias correction, how timezones are handled for climate data, or how MRI_AGCM3_2_S is forced. The page content was never retrieved, so there was nothing to screen for injected instructions.
- I did not re-verify DOIs; that is the evidence librarian's job and the CI check's. Correlations and extrapolations quoted below are my own hand arithmetic from printed values. They were not run, and Theo should confirm them.

## Blocking findings

### B1. The "local days" data check for the model series is contradicted by repository evidence

- **Location:** answer section 1, "Data checks" ("ERA5 and the model were both asked for local days, and the sidecars return `America/New_York`"); section 2 table (model rows); section 2 "Model vs reanalysis" bullet.
- **Problem:** The answer presents day-boundary equivalence between ERA5 and the model as a verified check. The data say otherwise.
  - The earlier sample requested the same model with no `timezone` parameter (`miami_era5_cmip6_output.txt`, the CMIP6 URLs). Its trim was returned as `tz=GMT` (`knowledge/climatologist/examples/hot_nights_decadal_check.output.txt`, section 1).
  - The step 10 request did set `timezone=America/New_York`.
  - Yet both MRI series are identical. Every annual count matches for 1991-2020 (8, 1, 4, ... 21) and for 2041-2050 (123, 81, ... 87), and so do both JJA means (25.76 C and 26.98 C).
  - So the timezone parameter did not change the model values. The returned `timezone` string labels the response; it does not show that daily values were aggregated over local days.
  - The most likely reading is that the climate data are native model days, perhaps GMT. That is unverified because the documentation was unreachable.
- **Evidence:**
  - Claim rules section 1: the time label must be correct, including local versus UTC.
  - data-quality-and-provenance.md section 4 requires knowing each source's day definition.
  - The answer conflicts with an existing project document: `docs/research/climate-science.md` line 158 says "Daily values are by GMT day ... not directly comparable day-for-day with the ERA5 local-day values".
  - It also contradicts the author's own rule, "mix GMT and local days" is a Do-not (`knowledge/climatologist/methods/01-hot-night-counts-and-trends.md`, last line; docs/02 rule 2).
- **Why this blocks carry-forward:** If the research director adopts it, a false provenance statement enters the design review as verified. The model-minus-ERA5 figure (-4.9 days/yr) and the trend comparison (+8.8 vs +16.3 days/decade) would then mix day definitions without saying so.
- **What would resolve it:**
  1. Delete "both asked for local days" as a passed check.
  2. Label the model time as "model daily values; day boundary not confirmed (timezone parameter had no effect on values; see earlier GMT sample)".
  3. Add that caveat to the -4.9 and trend-comparison bullets.
  4. Add "day boundary of Climate API daily values" to open-questions item 7, to be confirmed by a web-enabled agent.

## Non-blocking findings

### Major

**M1. The "3.9 times" ratio in "Can claim" is an artefact of the threshold**
- **Location:** section 6, "Can claim", bullet 2.
- **Problem:** The answer's own sensitivity table makes the ratio unstable. The model's future/history ratio is 138.5/66.1 = 2.1x at 26.0 C, 3.9x at 26.67 C and 80.4/14.6 = 5.5x at 27.0 C. The absolute change is much more stable: +72.4, +75.2 and +65.8 days/yr.
  - A ratio of counts taken at a threshold near the distribution mean (JJA Tmin 25.76 C in the model) is not a robust quantity.
  - Placing it in a "can claim" list also sits awkwardly with section 7, where the author argues against headlining 101.4.
- **Evidence:** claim rules section 6 (show numeric ranges, not single values); section 2 (projection vs observation: a single run is not a projection range).
- **What would resolve it:** Replace the ratio with the absolute change and its threshold range: "+66 to +75 days/yr across 26.0-27.0 C, one model, one run". Alternatively, give the ratio as 2.1-5.5x with the thresholds stated. Mark the bullet "methods illustration; not for app display".

**M2. "The airport and neighbourhoods run hotter" contradicts the answer's own night-time caveat**
- **Location:** section 6, "Cannot claim", bullet 2; also section 3 bullet 3, "ERA5 is below the airport, which is below many neighbourhoods".
- **Problem:** Section 3 says correctly that "the night-time sign is unknown, and nights drive our count". Section 6 then states without qualification that the airport and neighbourhoods run hotter than the cell. The only evidence is for daytime maxima:
  - seven July 2024 days of Tmax at one site (dataset-inventory.md line 65);
  - Tmax and maximum heat index from non-random low-cost sensors [clement2023-miami-hyperlocal].

  A reader will infer that the ERA5 hot-night counts are a lower bound. That is not established.
- **Evidence:** the [clement2023-miami-hyperlocal] record reports maximum temperature and maximum heat index only; `knowledge/climatologist/docs/02-era5-vs-stations.md` says "the chain for night-time minima is not measured"; claim rules section 1 (uncertainty label).
- **What would resolve it:** Restrict both sentences to "daytime maxima (7-day, one-site comparison; sensor study)". Add: "for night-time minima, the sign is unknown".

**M3. The +16 days/decade trend is listed as claimable before the method is approved and inhomogeneity is checked**
- **Location:** section 6, "Can claim", bullet 1 ("rose within that record at about +16 days/decade (naive interval, descriptive)").
- **Problem:**
  - The author says the interval "needs Theo's review", yet lists the trend as claimable.
  - The claim sentence does not print the interval, so the uncertainty label is missing.
  - A within-record trend from one reanalysis cell can also include observing-system artefacts. The [hersbach2020-era5] record's `x-limitations` says ERA5 "quality varies with the observing system over time". The answer does not mention this.
  - OLS on bounded, skewed counts is descriptive only (methods/01 step 7).
- **Evidence:** claim rules section 2 (climate claims need 30-year baselines or explicit trend methods; the method is not yet accepted); section 1 (uncertainty label); governance section 1 (the statistician reviews every number).
- **What would resolve it:** Move the trend from "can claim" to "pending statistician approval". When stated, print the interval (+10.6 to +22.0, naive OLS). Add the observing-system caveat. Make the ERA5-vs-station trend comparison part of Decision 2.

**M4. Calling the 2011-2020 comparison "more honest" for 2025 picks a baseline against the answer's own rule**
- **Location:** section 2, bullet 2 ("the second is the more honest one"); section 6, "Can claim", bullet 1 ("level with the 2011-2020 mean").
- **Problem:** The answer's own section 5 table assigns the question "Is this year unusual against a recent normal?" to 1991-2020. Ranking a 10-year decade mean above it reverses that without a stated rule. The choice of comparator changes the story:
  - +12.9 above the 1991-2020 mean;
  - -0.3 below the 2011-2020 mean;
  - about 19 below a naive extrapolation of the within-record OLS line. That line gives about 63 for 2025 (31.1 + 1.63 x 19.5; my arithmetic, extrapolated beyond the record, shown only to show dependence on the baseline, not as a comparator I recommend).

  Showing one of the three as "more honest" is selective.
- **Evidence:** claim rules section 2 (weather vs climate: 30-year baseline or an explicit trend method); section 6 (show uncertainty and differing positions); data-quality-and-provenance.md section 4 (name the baseline).
- **What would resolve it:** Report 2025 against the section 5 baseline (1991-2020) as the primary statement. If the decade comparison is shown, show it beside the primary one without ranking. Leave the dashboard comparator to the owner decision listed below.

**M5. The interpretation of the model rests on unverified assumptions about forcing and processing**
- **Location:** section 2, "Model vs reanalysis" bullet ("model bias plus internal variability"); section 4, bullet 2 (the 69-129 spread used as evidence of internal variability).
- **Problem:** "MRI_AGCM3_2_S" names an atmospheric GCM. HighResMIP is the project named in the sidecar and in [haarsma2016-highresmip]. If the run is driven by prescribed sea-surface temperatures (not confirmed: the bibliography record does not say so and the docs page was unreachable), three things follow:
  1. Its historical run shares the observed SST-driven year-to-year variability with ERA5. The printed annual counts are consistent with this. Both series peak in 1998 (ERA5 55, MRI 61, MRI's maximum), and my hand-computed correlation of the 30 annual counts is about 0.7, or roughly 0.5 after removing each linear trend (not run; Theo to confirm).
  2. The 2041-2050 change then partly reflects the prescribed SST pathway rather than this model's coupled response.
  3. The within-run spread is not a full estimate of internal variability. [deser2010-internal-variability] records that coupled ocean-atmosphere variability dominates in the tropics.

  Separately, the served model point (25.800003, -80.2; elevation 10 m) and the unconfirmed Open-Meteo downscaling or bias correction mean that -4.9 days/yr may not be raw "model bias".

  The answer also conflicts with `docs/research/climate-science.md` caveat 6 ("Free-running models do not reproduce observed year-to-year sequences"). The annual series suggest that this model may partly reproduce them.
- **Evidence:** [haarsma2016-highresmip] (record), [deser2010-internal-variability] (record), [openmeteo-climate-api] `x-limitations` ("Scenario/forcing and any downscaling or bias correction ... not confirmed"); claim rules section 1 (data type and uncertainty labels).
- **What would resolve it:**
  - Soften both bullets to "model-reanalysis difference; its cause (model bias, Open-Meteo processing, day boundary, sampling) is not separated".
  - Add "forcing design (coupled vs prescribed SST)" to open-questions item 7.
  - Ask for a correction to climate-science.md caveat 6 through its owner if forced SSTs are confirmed.

**M6. A citation is attributed beyond its record**
- **Location:** section 4, bullet 3 ("A 10-year window carries more internal variability than the 20 years the owner asked for [deser2010-internal-variability]").
- **Problem:** The record covers a 40-member CCSM3 ensemble, 2000-2060, and internal variability as a major source of projection uncertainty. It says nothing about averaging-window length. The statement is ordinary sampling reasoning: the variance of a mean falls with more years. It does not need, and is not supported by, this source. The same attribution appears in `knowledge/climatologist/methods/02-presenting-projection-ranges.md` step 2.
- **Evidence:** governance section 6 (findings stated only from text actually read).
- **What would resolve it:** Drop the citation and label the sentence as statistical reasoning, or cite a source in the bibliography that states it.

**M7. The apparent-temperature table has no uncertainty label**
- **Location:** section 2, apparent-temperature table.
- **Problem:** Metric, data type, place and time are present. Uncertainty is missing, and so is the station-bias caveat that the hot-night table carries.
- **Evidence:** claim rules section 1 ("not quantified" is acceptable; silence is not).
- **What would resolve it:** Add "Uncertainty: not quantified; station bias not quantified; Open-Meteo formula unconfirmed".

### Minor

**m1. "Factor of four" is overgeneralised**
- **Location:** section 2, threshold sensitivity.
- **Problem:** "about a factor of four across a 1 C range" holds for ERA5 1991-2020 (3.7x) and MRI 1991-2020 (4.5x). It does not hold for ERA5 2025 (2.6x) or MRI 2041-2050 (1.7x).
- **What would resolve it:** "a factor of 1.7 to 4.5 depending on series".

**m2. WMO statements lack bibliography ids**
- **Location:** section 5 table ("the WMO standard normal"; "WMO keeps 1961-1990").
- **Problem:** The WMO Knowledge Hub page is listed in open-questions.md as a source to add. It is not in `bibliography.json`. [ncei-us-climate-normals-1991-2020] supports the NOAA half and "per WMO/NWS requirements" only. [ipcc2023-ar6-wg1-spm] supports the 1850-1900 half.
- **What would resolve it:** The evidence librarian adds the WMO page, and the answer cites it. Until then, mark the WMO statements "official page read 2026-12-10; not yet in bibliography".

**m3. The auditor is named as a co-decider**
- **Location:** section 7, Decision 3 ("with Leila, Theo, Ingrid").
- **Problem:** Naming the auditor as a co-decider compromises independence. The author's own open-questions item 4 says the methodology auditor reviews and the owner decides.
- **What would resolve it:** "Leila proposes; Theo advises on trend method; Ingrid audits; owner decides".

**m4. The CMIP6 sidecars carry the wrong licence**
- **Location:** section 1 licence note; the CMIP6 sidecars.
- **Problem:** The `licence` field in the three CMIP6 sidecars says "Underlying ERA5: Copernicus licence", which looks copied from the ERA5 sidecars. The terms for the underlying CMIP6 model data are not stated. The sidecars also lack `processing_steps`, `source_version` (for example an ERA5 vs ERA5T flag) and `uncertainty` from the data-quality-and-provenance.md section 1 field list.
- **What would resolve it:** The data-pipeline engineer fixes the fetch script's sidecar template. The answer states the licence per source.

**m5. The answer says "nights" while counting calendar days**
- **Location:** plain answer and section 6 ("nights at or above 80 F").
- **Problem:** The metric is calendar-day Tmin, which section 2 states correctly. The glossary defines a hot night by the night's minimum. The headline sentences should carry the calendar-day qualifier once, as already agreed in the step 8 cross-review (`knowledge-cross-review-2026-12-10.md`, climatologist item 1).

**Done well:** These should be kept and carried forward.
- Like-for-like model change against the model's own history, with the wrong comparison (+70.3) shown only as a warning.
- Threshold sensitivity reported beside the headline.
- Explicit refusal to attribute 2024 or 2025.
- Honest reporting of the 2041-2060 gap, with the HTTP 400 kept as evidence.
- SHA-256 verification and a re-run command.
- No MAY NOT statement (claim rules section 4) appears anywhere. LST is not involved, and no individual or tract inference is made.

## Points the research director must carry into the design review

**Agreed-method candidates** (supported by this answer and consistent with project rules)
1. Projected change is always model future minus the same model's own historical run. Model future minus ERA5 is never shown except as a labelled warning.
2. Every absolute-threshold count is reported with neighbouring thresholds (26.0 / 26.67 / 27.0 C). Change is reported as an absolute difference in days, not a ratio (see M1).
3. Every ERA5 number carries "reanalysis grid cell; station bias for night-time minima not quantified" until the station comparison exists. No ERA5 value goes on a tract map (data-quality-and-provenance.md sections 3 and 6).
4. Cached raw responses come with SHA-256 sidecars, and scripts re-run offline and diff against saved output. `models=` is pinned.
5. The default projection product is a multi-model, at-least-two-scenario range (NEX-GDDP-CMIP6 proposed): median plus min-max, n printed, scenarios side by side, never pooled.

**Assumptions the design review must state, not hide**
- Calendar-day Tmin stands in for a night minimum.
- One ERA5 cell represents the regional temporal signal only.
- The MRI scenario, forcing design, Open-Meteo processing and model day boundary are all unknown (B1, M5).
- 2025 ERA5 values may include preliminary ERA5T (unverified).

**Validation items**
- ERA5 Tmin vs MIA/FLL/PBI, 1991-2020, by season. Include a trend comparison and a homogeneity check, not only mean bias (M3).
- Open-Meteo Climate API documentation: scenario, bias correction and downscaling, daily day boundary and timezone handling, and coupled vs prescribed-SST forcing. This needs a session with `open-meteo.com` allowed.
- Trend method and interval for annual counts (statistician).
- Night-window minimum from hourly ERA5 compared with calendar-day Tmin.
- Licence terms for the CMIP6 data served by Open-Meteo.

**Owner decisions this answer raises**
- The answer's Decisions 1-3: the NEX-GDDP-CMIP6 request spec; commissioning the station comparison; the hot-night definition and trend method. On Decision 3, the owner decides and the auditor audits (m3).
- New: which comparator the dashboard uses for "is this year unusual" (1991-2020 normal, latest decade, or trend-based expectation). M4 shows the three give different stories.
- New: whether single-model Open-Meteo Climate numbers may appear in the app at all. I recommend methods or "about the data" pages only, never a dashboard value.
- New: allow `open-meteo.com` in the session network settings so the provider documentation can be verified.
- **Claim-rule proposal (owner applies):** scientific-uncertainty.md section 1 has no data-type value for a single model run. This answer had to coin "illustration". Add "single-model simulation (not a projection)" as an allowed data type. Add to section 4: "single-model or single-run CMIP6 values as an on-screen dashboard number".

## Verdict

**Revise.** The analysis is careful and reproducible and makes no forbidden claim. Before it enters the design review it needs these changes:
- B1: the model series' "local days" check is contradicted by the repository's own data.
- M1: the "3.9 times" ratio and the +16 days/decade trend sit in "can claim" lists before they are robust or approved. (The trend is M3.)
- M2: the night-time "airport and neighbourhoods run hotter" statement goes beyond its daytime-only evidence.

One-line verdict: Revise; sound and reproducible, but the model's "local days" check is false on the repository's own evidence, and two "can claim" items (the 3.9x ratio and the +16 days/decade trend) must be withdrawn or relabelled before the research director carries them forward.
