---
title: How we build a night-time humid heat climatology (dew point, minimum heat index, minimum WBGT)
agent: climatologist
sources:
  - {id: "mcallister2022-florida-summer-heat-stress"}
  - {id: "milrad2025-southeast-humid-heat"}
  - {id: "ennis2024-florida-autumn-heat-stress"}
  - {id: "thompson2026-wbgt-southeast"}
  - {id: "raymond2020-humid-heat-emergence"}
  - {id: "davis2016-humidity-primer"}
  - {id: "brimicombe2023-wbgt-global"}
  - {id: "hersbach2020-era5"}
summary: The Florida heat-stress trend is strongest at night and is driven by moisture, so we add a night-time humid heat climatology (dew point, daily minimum heat index, daily minimum WBGT) beside the Tmin hot-night count. ERA5 stays at grid-cell level with a cell id attached to each tract; no reanalysis choropleth.
related: [knowledge/climatologist/methods/01-hot-night-counts-and-trends.md, knowledge/climatologist/docs/02-era5-vs-stations.md, knowledge/heat-stress-scientist/methods/01-metric-spec.md, .claude/skills/heat-stress-metrics/SKILL.md, docs/research/atmospheric-science.md]
---

# Night-time humid heat climatology (how we do it here)

## Why this, beyond Tmin

- Daily minimum heat index and WBGT rose significantly at all eight Florida stations studied, 1950-2020
  [mcallister2022-florida-summer-heat-stress]; in central and southern Florida autumn night-time increases exceeded daytime
  ones [ennis2024-florida-autumn-heat-stress].
- In gridded WBGT, trends are larger and more significant at night and in summer, and dew-point increases exceed temperature
  increases as WBGT drivers [milrad2025-southeast-humid-heat].
- A Tmin count alone misses the moisture signal. Certainty of these trends under the project rule: not yet assessed
  (observational, starts low); see limitations.md #9.

## Steps

1. **Request spec, do not fetch.** Hourly 2 m temperature and 2 m dew point (ERA5, `models=era5`,
   `timezone=America/New_York`) for each grid cell touching the pilot counties, 1991-2020 plus the latest summers; and station
   hourly or daily dew point for MIA, FLL, PBI. The data-pipeline engineer runs it and caches the full response with provenance.
2. **Humidity variable.** Use dew point (mass-based), not daily-mean RH, which is biased by the diurnal cycle
   [davis2016-humidity-primer]. Derive RH hourly from T and Td only where an index needs it.
3. **Night window.** Compute each metric over a fixed local night window (e.g. 20:00-08:00, the same window as methods/01
   step 4) and also as the calendar-day minimum; report both and their agreement.
4. **Metrics per night** (definitions and algorithms owned by the heat-stress scientist; `heat-stress-metrics` skill):
   - mean night-time dew point;
   - minimum heat index, naming the algorithm (NWS polynomial or extended heat index);
   - minimum WBGT, naming the estimation method and "shade" [brimicombe2023-wbgt-global].
5. **Climatology.** 1991-2020 baseline per month (JJA and SON separately), decadal means, and counts of nights above
   thresholds proposed by the heat-stress scientist (none chosen yet; do not invent one). Trend as in methods/01 step 7,
   descriptive until the statistician approves a method.
6. **Spatial support.** Keep ERA5 at grid-cell level. Attach to each tract the id of the ERA5 cell that contains (or covers
   most of) it, so tract pages can say "reanalysis grid cell N"; never colour tracts by a reanalysis value
   (docs/02-era5-vs-stations.md, rule 3).
7. **Bias statement.** ERA5-Land WBGT has a night-time warm bias in the Southeast [thompson2026-wbgt-southeast]; reanalyses
   underestimate localized humid extremes [raymond2020-humid-heat-emergence]. Until the station comparison runs
   (open-questions #1), label every value "reanalysis grid cell; night-time humidity bias not quantified".
8. **Five labels** on every output: metric and algorithm; data type (reanalysis or station observation); place (cell id or
   station id); time (period, night window, local time); uncertainty (interval or "not quantified").

## Limitations

- No dew-point or night-time humid-heat series is in the repo yet; nothing here has been computed (limitations.md #1).
- WBGT is estimated, never measured, and estimation methods differ in quality [brimicombe2023-wbgt-global].
- ERA5 cells (~31 km) cannot show neighbourhood differences [hersbach2020-era5].

## How this applies to the Observatory

A night-time humid heat panel sits beside the hot-night count on the climate page, per cell and per station, never as a
tract choropleth. Reviewers: heat-stress scientist (metrics), statistician (trend), methodology auditor.
