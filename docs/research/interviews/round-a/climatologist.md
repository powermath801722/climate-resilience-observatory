# Step 10 interview, Round A: Cyrus (climatologist), 2026-12-10. Revised 2026-12-10

Revised once in answer to the auditor's challenge (`docs/research/audits/round-a-challenge-2026-12-10-climatologist.md`). Changes are listed in the "Revision record" at the end. Numbers are unchanged; labels, claim lists and some wording are changed.

**Question (project owner):** Fetch real daily maximum and minimum temperature and apparent temperature for Miami (1991-2020 and the latest full year) and one CMIP6 model for 2041-2060. Show the URLs. Count nights with minimum temperature at or above 80 F per year. Explain ERA5 vs stations, why one model is not a range, how to pick a baseline, and what this comparison can and cannot claim.

**Plain answer first.** In the ERA5 grid cell nearest downtown Miami, calendar days with a daily minimum at or above 80 F (called "hot nights" below; the metric is the daily minimum, not a night-window minimum) averaged **31.1 per year in 1991-2020** and were **44 in 2025**. One CMIP6 model gives **26.2 per year in its own 1991-2020 run and 101.4 per year in 2041-2050**. That last figure is one model, one run and one decade, with an unconfirmed scenario and an unconfirmed day boundary. It is a methods illustration, not a projection, not a forecast and not for display in the app. I could not get 2041-2060: the API stops at the end of 2050.

I did not fetch the data myself (I have no network access). The data-pipeline engineer's script ran on 2026-12-10, and I computed from its saved responses. Every file matched its recorded SHA-256 before I used it.

## 1. Data actually obtained (exact URLs from the provenance sidecars)

Requested point 25.77 N, -80.19 W, `timezone=America/New_York` on every request, units degrees C, retrieved 2026-12-10. ERA5 daily values are local days. For the model series the day boundary is **not confirmed** (see "Data checks"). Licence note: CC BY 4.0, "Weather data by Open-Meteo.com", non-commercial free tier; the licence text was not re-verified. The three CMIP6 sidecars carry "Underlying ERA5: Copernicus licence", which is wrong for model data; the terms for the CMIP6 data served by Open-Meteo are **not stated** (the data-pipeline engineer should fix the sidecar template).

| Series | HTTP | Served grid cell | Exact URL |
|---|---|---|---|
| ERA5 1991-2020 | 200 | 25.75 N, -80.25 W, 10 m | `https://archive-api.open-meteo.com/v1/archive?latitude=25.77&longitude=-80.19&timezone=America%2FNew_York&start_date=1991-01-01&end_date=2020-12-31&models=era5&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min` |
| ERA5 2025 | 200 | same cell | `https://archive-api.open-meteo.com/v1/archive?latitude=25.77&longitude=-80.19&timezone=America%2FNew_York&start_date=2025-01-01&end_date=2025-12-31&models=era5&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min` |
| CMIP6 MRI_AGCM3_2_S, model 1991-2020 | 200 | 25.800003 N, -80.2 W | `https://climate-api.open-meteo.com/v1/climate?latitude=25.77&longitude=-80.19&timezone=America%2FNew_York&start_date=1991-01-01&end_date=2020-12-31&models=MRI_AGCM3_2_S&daily=temperature_2m_max,temperature_2m_min` |
| CMIP6 MRI_AGCM3_2_S, model 2041-2050 | 200 | same | `https://climate-api.open-meteo.com/v1/climate?latitude=25.77&longitude=-80.19&timezone=America%2FNew_York&start_date=2041-01-01&end_date=2050-12-31&models=MRI_AGCM3_2_S&daily=temperature_2m_max,temperature_2m_min` |
| CMIP6 attempt 2051-2060 | **400** `{"reason":"Invalid date","error":true}` | none | `https://climate-api.open-meteo.com/v1/climate?latitude=25.77&longitude=-80.19&timezone=America%2FNew_York&start_date=2051-01-01&end_date=2060-12-31&models=MRI_AGCM3_2_S&daily=temperature_2m_max,temperature_2m_min` |

Three gaps, stated plainly:
- **2041-2060 is not available.** Only 2041-2050 came back. My knowledge files record the same limit: the Open-Meteo Climate API ends 2050-12-31 and has no scenario choice [openmeteo-climate-api] (knowledge/climatologist/docs/03-cmip6-scenarios-ensembles-downscaling.md).
- **I cannot state the scenario.** The sidecar says "SSP5-8.5 per Open-Meteo docs; unverified here", and my files say the forcing scenario and any bias correction were not confirmed (docs/03; docs/research/climate-science.md caveat 5). I treat the scenario as unknown.
- **No apparent temperature from the model.** The Climate API request asked only for max and min temperature. Apparent temperature is ERA5-only here.

Data checks: no missing Tmin in any file; every year at least 90% complete.

**Day boundary of the model series: not confirmed (corrected in revision).** The first version said ERA5 and the model were both on local days. The repository does not support that for the model. The earlier sample requested the same model without a `timezone` parameter and its response was labelled GMT (docs/research/climate-science.md, line 158: "Daily values are by GMT day"). The step 10 request set `timezone=America/New_York`, yet every annual count and both June-August means are identical to the earlier sample. So the parameter did not change the model values. The `timezone` string in the sidecar labels the response; it does not show that days were cut at local midnight. The likeliest reading is native model (perhaps GMT) days, but the Open-Meteo documentation was not reachable, so this is unverified. Model-versus-ERA5 comparisons below therefore mix a local-day series with a series of unknown day boundary.

## 2. The hot-night numbers

Metric: count of calendar days per year with daily minimum 2 m air temperature at or above 80 F (26.67 C). ERA5 days are local; the model's day boundary is unconfirmed. A calendar day counts, not night hours, so "hot night" here is a stand-in for a night minimum (a night-window minimum from hourly ERA5 has not been compared). Script: `docs/research/interviews/round-a/climatologist/hot_nights_step10.py`; real output beside it: `hot_nights_step10_output.txt`.

| Series (data type) | Place | Period | Hot nights per year, mean (annual range) | Uncertainty |
|---|---|---|---|---|
| **ERA5 reanalysis** | ERA5 cell 25.75 N, -80.25 W | 1991-2020 | **31.1** (6 to 68) | Spread across 30 years (sd 19.3). Bias vs stations for night-time minima: **not quantified** |
| ERA5 reanalysis, same cell | same | 1991-2000 / 2001-2010 / 2011-2020 | 15.1 / 34.0 / 44.3 | Decade means of a highly variable count |
| **ERA5 reanalysis, same cell** | same | **2025** (one year) | **44** | One year of weather. Late-2025 values may be preliminary ERA5T (sidecar; not verified) |
| **CMIP6 model, historical run** (single-model simulation, not a projection) | MRI_AGCM3_2_S cell 25.80 N, -80.2 W | 1991-2020; model daily values, day boundary not confirmed | **26.2** (1 to 61) | One model, one run; no model spread; forcing design and Open-Meteo processing unconfirmed |
| **CMIP6 model, future run** (single-model simulation, not a projection) | same cell | 2041-2050 (10 years only); day boundary not confirmed | **101.4** (69 to 129) | One model, one run, 10 years; scenario unconfirmed; no model spread |

Decade means of the model's own history are 18.6, 27.0 and 33.1.

Checks and reading:
- **The ERA5 numbers match the earlier project sample exactly** (31.1; 6-68; decades 15.1, 34.0, 44.3). I take that as reproduction, not as new evidence. The sample's within-record slope (+16.3 days/decade, naive OLS 95% interval +10.6 to +22.0) is descriptive only: OLS on bounded, skewed counts, one reanalysis cell, and ERA5 quality varies with the observing system over time [hersbach2020-era5]. The trend method awaits the statistician (Theo), so I do not claim the trend; see section 6.
- **2025 (44) sits inside the 1991-2020 range, rank 9 of 31 years.** Against the 1991-2020 baseline, the section 5 baseline for "is this year unusual", it is 12.9 above the mean. For comparison, side by side and without ranking one over the other: it is 0.3 below the 2011-2020 decade mean (44.3). The comparator changes the story (a 30-year normal lags a warming climate, docs/01-normals-and-baselines.md; a ten-year mean is noisy), and which comparator the dashboard uses is an owner decision (section 7).
- **2025 hot nights were all in May-August** (4, 13, 12, 15; none in Oct-Dec). That limits the exposure to the preliminary late-2025 caveat.
- **The 2024 value (83) is not recomputed here.** It comes from the earlier sample (docs/research/samples/climate/miami_era5_cmip6_output.txt). The 2025 count is far below 2024's, which shows how much a single year moves.
- **Like-for-like model comparison:** the model's 2041-2050 mean minus its own 1991-2020 mean is **+75.2 days/yr** at 26.67 C (26.2 to 101.4), and **+65.8 to +75.2 days/yr across thresholds of 27.0 to 26.0 C** (see the sensitivity table: +72.4 at 26.0, +75.2 at 26.67, +65.8 at 27.0). Against its own 2011-2020 decade the difference is +68.3. Even the lowest model year in 2041-2050 (69) is above the highest model year in 1991-2020 (61). That is a description of this one run (one model, one run, scenario and day boundary unconfirmed), not a statement about probability. I report the absolute change and not a ratio: the future/history ratio is 2.1 at 26.0 C, 3.9 at 26.67 C and 5.5 at 27.0 C, so it is an artefact of where the threshold sits relative to the model's June-August mean minimum (25.76 C) and I withdraw it (section 6).
- **Model vs reanalysis in the same period:** the model's 1991-2020 mean is 4.9 days/yr below ERA5's (26.2 vs 31.1), and its within-record slope is +8.8 days/decade against ERA5's +16.3 (descriptive, not an approved trend method). The cause is **not separated**. Candidates are model bias, Open-Meteo processing or bias correction (unconfirmed), a different day boundary (unconfirmed, see Data checks), and sampling. If the model is driven by prescribed sea-surface temperatures (not confirmed; the docs were unreachable), it would also share part of ERA5's year-to-year variability; the two annual series both peak in 1998, which is consistent with that, but I have not computed a correlation. None of this is climate change.

**Threshold sensitivity** (mean days/yr; same series). The count changes by a factor of about 1.7 to 4.5 across a 1 C range of threshold, depending on the series (ERA5 1991-2020 3.7, ERA5 2025 2.6, MRI 1991-2020 4.5, MRI 2041-2050 1.7), so it is not a robust number:

| Threshold | ERA5 1991-2020 | ERA5 2025 | MRI 1991-2020 | MRI 2041-2050 |
|---|---|---|---|---|
| 26.0 C | 69.6 | 88.0 | 66.1 | 138.5 |
| **26.67 C (80 F)** | **31.1** | **44.0** | **26.2** | **101.4** |
| 27.0 C | 18.7 | 34.0 | 14.6 | 80.4 |

The ERA5 June-August mean minimum is 26.02 C, just below the 26.67 C threshold, so small biases swing counts (climate-science.md caveat 2).

**Apparent temperature (ERA5 cell only, mean of daily values, June-August):**

| Period | Daily max air temp | Daily max apparent temp | Daily min air temp | Daily min apparent temp |
|---|---|---|---|---|
| 1991-2020 | 29.67 C | 35.15 C | 26.02 C | 30.14 C |
| 2025 | 30.20 C | 35.97 C | 26.45 C | 30.82 C |

Apparent temperature is a model-derived "feels like" index. Open-Meteo's formula was not confirmed in this project, so it is **not** the NWS heat index and I did not threshold it. Uncertainty: not quantified; ERA5 cell, station bias not quantified; formula unconfirmed.

## 3. Why an ERA5 grid cell is not a station record

- **Different thing measured.** A station is a point measurement, usually on airport grass. ERA5 is a model reconstruction constrained by assimilated observations, reported as a grid-cell average [hersbach2020-era5] (docs/02-era5-vs-stations.md). Coastal cells mix land and sea. The cell here is centred about 6 km from the point I asked for (25.75, -80.25 vs 25.77, -80.19).
- **Measured offset in this project.** For 1-7 July 2024, ERA5 daily maxima were 29.1-31.4 C against 31.1-33.9 C at Miami International Airport, about 2 C cooler (docs/research/dataset-inventory.md). That is seven days at one site: it shows sign and rough size, not a calibrated bias.
- **For daytime maxima, neighbourhood sensors ran hotter than the airport.** County sensor sites averaged 3.3 C higher maximum temperature and 6.1 C higher maximum heat index than the airport in 2018-2021 [clement2023-miami-hyperlocal] (low-cost sensors, non-random siting; maxima only). So for daytime maxima ERA5 was below the airport (seven days, one site), which was below many sensor sites. Nothing here covers night-time minima.
- **For night-time minima the sign is unknown, and nights drive our count.** Do not read the ERA5 hot-night counts as a lower bound. ERA5-Land WBGT has a night-time warm bias in the Southeast [thompson2026-wbgt-southeast]; reanalyses underestimate localised humid extremes [raymond2020-humid-heat-emergence]. These pull in opposite directions for Tmin. ERA5 compares well with stations globally but less well in the tropics [mistry2022-station-vs-reanalysis]. No Tmin comparison against MIA, FLL or PBI exists yet (knowledge/climatologist/limitations.md item 2; open-questions.md item 1).
- **Consequence.** Every number above is a grid-cell number. I will not call ERA5 "Miami's temperature", and it never goes on a tract map. Until the station comparison is done, each ERA5 hot-night figure carries "reanalysis grid cell; station bias for night-time minima not quantified".

## 4. Why one model is not a projection range

- Projection uncertainty has three parts: internal variability, model differences and scenario. For the next few decades at regional scale, model differences and internal variability dominate [hawkins2009-uncertainty]. A single-model 40-member ensemble shows internal variability alone gives large regional spread [deser2010-internal-variability].
- **My own data show it.** In the one run, the 2041-2050 annual counts run from 69 to 129 (sd 18.9), a 60-night swing between years in a single decade of one realisation. A second member or a second model would shift all of it by an amount I cannot estimate from one run.
- **The decade-length caveat.** A 10-year window carries more sampling noise than the 20 years the owner asked for. This is ordinary statistical reasoning (the variance of a mean falls with more years), not a finding of a cited source.
- **The within-run spread is not a full estimate of internal variability.** If MRI_AGCM3_2_S is driven by prescribed sea-surface temperatures (not confirmed), coupled ocean-atmosphere variability, which matters in the tropics [deser2010-internal-variability], is absent from it, and the 2041-2050 change would partly reflect the prescribed SST pathway rather than a coupled response. The forcing design is an open question (open-questions.md item 7).
- **The model is one of a family with known issues.** Some CMIP6 models run hot [hausfather2022-hot-models] (commentary; findings beyond the title not reviewed), and models can also understate regional change [vautard2023-europe-heat-faster] (Western Europe, not Florida). I cannot say which way MRI errs here. Its history slope is about half of ERA5's at this cell, which is a flag, not a verdict.
- **Scenarios carry no probabilities** [riahi2017-ssps]. Since I cannot confirm the scenario, I cannot even name the branch this one run belongs to.
- **What a range needs:** every model with the variable, at least two scenarios, change versus each model's own history, shown as median plus min-max per scenario with the model count printed, never one line labelled "Miami in 2050" (knowledge/climatologist/methods/02-presenting-projection-ranges.md). My default product for that is NEX-GDDP-CMIP6 (35 models, 4 SSPs, 0.25 deg, 1950-2100) [thrasher2022-nex-gddp-cmip6]. Access was not tested, and it cannot resolve urban heat.

## 5. How to pick a baseline

The baseline depends on the question (docs/01-normals-and-baselines.md):

| Question | Baseline | Used here |
|---|---|---|
| Is this year unusual against a recent normal? | 1991-2020, NOAA's current normals period [ncei-us-climate-normals-1991-2020] (the WMO standard-normal statement rests on an official WMO page read 2026-12-10 that is not yet in bibliography.json; evidence librarian to add) | ERA5 1991-2020 mean (31.1), labelled "ERA5 1991-2020 mean (reanalysis grid cell)", never "the normal" |
| How much does a model say will change? | The **same model's** historical run [ipcc2023-ar6-wg1-ch4] (AR6 uses 1995-2014) | MRI 1991-2020 (26.2); I also show MRI 2011-2020 (33.1) |
| How much has climate changed? | A fixed early period (IPCC uses 1850-1900 for global warming [ipcc2023-ar6-wg1-spm]; the WMO 1961-1990 reference period statement is not yet in bibliography.json) | Not computable from these files (ERA5 here starts 1991) |
| Trend | No baseline; state period, method and interval | +16.3 days/decade (ERA5, naive OLS 95% interval +10.6 to +22.0), descriptive only; method pending the statistician |

Rules I apply:
1. State the baseline in the time label of every number.
2. A moving normal absorbs part of the change it measures. ERA5 decades went 15.1, 34.0, 44.3, so 31.1 describes none of them.
3. Never difference a model future against ERA5. Doing it here gives +70.3 days/yr instead of the like-for-like +75.2, which blends the 4.9-day model-minus-ERA5 difference (cause not separated) into the "change".
4. For absolute thresholds, report the neighbouring thresholds (above). For percentile thresholds, state the window and any correction [brunner2024-extremes-pitfalls].

## 6. What this comparison can and cannot claim

**Can claim** (each with its labels):
- In the ERA5 reanalysis cell nearest (25.75 N, -80.25 W) to downtown Miami, calendar days with daily minimum at or above 80 F averaged 31.1 per year in 1991-2020 (range 6-68, annual sd 19.3) and numbered 44 in 2025 (12.9 above the 1991-2020 mean, rank 9 of 31; 0.3 below the 2011-2020 mean of 44.3). This is a reanalysis grid cell; station bias for night-time minima is not quantified.
- The Open-Meteo Climate API cannot give 2041-2060; it ends at 2050.

**Pending approval or confirmation (not claimable yet):**
- *Trend.* A within-record rise of about +16 days/decade in ERA5 (naive OLS 95% interval +10.6 to +22.0; counts are bounded and skewed; ERA5 quality varies with the observing system over time [hersbach2020-era5]). Awaiting Theo's method decision. The ERA5-versus-station trend comparison and a homogeneity check belong to Decision 2.

**Methods illustration only (not for app display, not a "can claim"):**
- One CMIP6 HighResMIP model, in one run, gives +66 to +75 days/yr more such days in 2041-2050 than in its own 1991-2020 run across thresholds of 27.0 to 26.0 C (+75.2 at 80 F; 26.2 to 101.4 per year; annual values 69-129). One model, one run, one decade, scenario and day boundary unconfirmed, ERA5 comparison confounded. Not a forecast and not a range. The earlier "3.9 times" ratio is withdrawn: it ranges 2.1 to 5.5 over the same thresholds.

**Cannot claim:**
- That Miami will have about 100 hot nights a year by mid-century. One model, one run, one decade.
- Anything about a station, an airport, a neighbourhood, a tract or a person. The cell is about 25-31 km across. For daytime maxima the airport and sensor sites ran hotter than the cell (seven days at one site; non-random low-cost sensors); for night-time minima the sign is unknown.
- That 2025 (or 2024) was caused by climate change. No formal attribution study of a South Florida heat event exists, and the claim rules forbid it (docs/04-attribution.md; [philip2020-attribution-protocol]). One year is weather.
- That the model-minus-ERA5 gap or the slope difference between them means anything about climate. Its cause (model bias, Open-Meteo processing, day boundary, sampling) is not separated.
- That apparent temperature is the NWS heat index.
- Any health, equity or intervention conclusion. Those belong to other agents.

## 7. Disagreements and decisions for the owner

- **I disagree with showing 101.4 as a headline, and the auditor recommends no dashboard value at all for single-model Open-Meteo Climate numbers.** I agree: they belong on methods or "about the data" pages only, labelled "single-model simulation, not a projection; one run, 2041-2050, scenario and day boundary unconfirmed". I would change my mind if a multi-model range with at least two scenarios exists. The owner decides whether single-model numbers may appear in the app at all.
- **Decision 0 (new, from the audit):** which comparator the dashboard uses for "is this year unusual": the 1991-2020 normal, the latest decade, or a trend-based expectation. They tell different stories for 2025 (+12.9, -0.3, and far below a naive extrapolated line).
- **Decision 1:** approve a request spec for NEX-GDDP-CMIP6 (all models with minimum temperature, at least SSP2-4.5 and SSP5-8.5, 2041-2060 window, each model's own historical baseline), to be run by the data-pipeline engineer. Access is untested, and open-questions.md item 6 (which observational reference the bias correction uses) must be answered first.
- **Decision 2:** commission a station comparison (ERA5 Tmin vs MIA, FLL, PBI, 1991-2020, completeness at least 90% per season). It is a precondition for any published hot-night number (open-questions.md item 1).
- **Decision 3:** which hot-night definition goes on the dashboard (absolute 80 F, a percentile, or hourly night excess), and which trend method (open-questions.md items 3-4). Leila proposes the definition; Theo advises on the trend method; Ingrid audits; the owner decides.
- **Open question for a web-enabled agent:** what scenario and processing Open-Meteo applies to MRI_AGCM3_2_S, the day boundary of Climate API daily values and how `timezone` is handled, and whether the model is coupled or prescribed-SST (open-questions.md item 7, extended). Also: the licence terms for the CMIP6 data served by Open-Meteo.
- **Claim-rule proposal for the owner (from the audit):** allow "single-model simulation (not a projection)" as a data-type value in scientific-uncertainty.md section 1, and add single-run CMIP6 values as an on-screen dashboard number to section 4. I support it; I cannot edit that file.

## Summary

ERA5 cell near Miami: 31.1 calendar days per year with a minimum at or above 80 F in 1991-2020 and 44 in 2025. One CMIP6 model: 26.2 in its own 1991-2020 run and 101.4 in 2041-2050 (+66 to +75 days/yr across 26.0-27.0 C); 2041-2060 is unavailable (API stops at 2050). These are reanalysis and single-model numbers, labelled as such. The model figure is a methods illustration only, and its day boundary is unconfirmed.

## Uncertainty and limits

- ERA5 vs station night-time minimum bias is not quantified. The only measured offset is about 2 C on daily maxima over seven July 2024 days.
- The count is sensitive to the threshold: 18.7 to 69.6 per year for ERA5 1991-2020 across 27.0 to 26.0 C.
- The trend interval is naive OLS and needs Theo's review.
- The CMIP6 scenario, forcing design, Open-Meteo's processing, any bias correction, the model day boundary (timezone parameter had no visible effect) and the apparent-temperature formula are unconfirmed.
- The WMO normals statements are not in bibliography.json yet. I did not re-run the script in this revision; no number changed, and the new derived figures (+72.4, +65.8, ratios 2.1/5.5, sensitivity factors) are hand arithmetic from the printed table.
- 2025 late-year values may be preliminary (not verified); no 2025 hot nights fall in Oct-Dec.
- I did not re-read WMO-No. 1203 or any IPCC chapter beyond the abstracts and the SPM; no AR6 confidence statements are quoted.

## Files changed

- `/home/user/climate-resilience-observatory/docs/research/interviews/round-a/climatologist.md`
- `/home/user/climate-resilience-observatory/docs/research/interviews/round-a/climatologist/hot_nights_step10.py` (unchanged)
- `/home/user/climate-resilience-observatory/docs/research/interviews/round-a/climatologist/hot_nights_step10_output.txt` (unchanged)
- `/home/user/climate-resilience-observatory/knowledge/climatologist/open-questions.md` (item 7 extended)
- `/home/user/climate-resilience-observatory/knowledge/climatologist/methods/02-presenting-projection-ranges.md` (step 2 citation fixed)

Re-run (no network): `python3 -I docs/research/interviews/round-a/climatologist/hot_nights_step10.py data/raw/open-meteo/step10 | diff - docs/research/interviews/round-a/climatologist/hot_nights_step10_output.txt`

## Needs review by

Leila (heat-stress-scientist), Theo (statistician), Ingrid (methodology-auditor). Not published; a human publishes. The orchestrator should update `docs/STATUS.md`.

## Decisions for the owner

See section 7 (Decisions 0-3, the claim-rule proposal, and whether single-model numbers may appear in the app).

## Revision record (2026-12-10, against the auditor's challenge)

| Finding | Change or reason not changed |
|---|---|
| B1 | Accepted. "Both local days" check deleted; model day boundary labelled unconfirmed (timezone parameter had no effect); caveat added to the model-vs-ERA5 bullets; item 7 extended (open-questions.md). |
| M1 | Accepted. 3.9x withdrawn; absolute change +66 to +75 days/yr across thresholds; marked methods illustration. |
| M2 | Accepted. Daytime-maxima restriction; night-time sign unknown. |
| M3 | Accepted. +16 days/decade moved to "pending"; interval and ERA5 observing-system caveat printed. |
| M4 | Accepted. 1991-2020 primary; decade comparison beside it, unranked; comparator is Decision 0. |
| M5 | Accepted. Cause not separated; forcing design added as open question. Correlation not run. |
| M6 | Accepted. Citation dropped; labelled statistical reasoning (also fixed in methods/02). |
| M7 | Accepted. Uncertainty label added. |
| m1-m5 | Accepted (m2: WMO marked not yet in bibliography; m4: licence gap stated, sidecar fix to data-pipeline engineer; m5: calendar-day qualifier). |

No finding disputed; none is contested under governance section 4.
