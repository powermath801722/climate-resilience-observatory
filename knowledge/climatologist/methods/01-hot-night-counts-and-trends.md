---
title: How we compute hot-night counts, decadal summaries and trends
agent: climatologist
sources:
  - {id: "hawkins2009-uncertainty"}
  - {id: "brunner2024-extremes-pitfalls"}
  - {id: "ncei-us-climate-normals-1991-2020"}
  - {id: "hersbach2020-era5"}
summary: Step-by-step procedure for counts of days with Tmin >= 26.67 C (80 F) from station or ERA5 daily data, with completeness, threshold sensitivity, decadal means and a trend with an interval; validated by examples/hot_nights_decadal_check.py.
related: [.claude/skills/climate-data-analysis/SKILL.md, docs/research/samples/climate/miami_era5_cmip6.py, knowledge/climatologist/examples/hot_nights_decadal_check.py, docs/research/data-quality-and-provenance.md]
---

# Hot-night counts and trends (how we do it here)

The skill `climate-data-analysis` lists the rules; this note is the worked order of operations.

1. **Write the request spec, do not fetch.** Endpoint, parameters (`models=era5`, `timezone=America/New_York`, daily
   `temperature_2m_min`), period, requested point; or the NCEI station id. The data-pipeline engineer or GitHub Actions runs it
   and caches the full response with provenance. Ask for the **full** daily response to be kept, not a 10-day trim: the repo
   sample only has trims, so day-level re-derivation of the 30-year counts is impossible today (example output section 1).
2. **Label the series**: station observation or reanalysis; served coordinates; day definition.
3. **Completeness**: per year and per season count present days; a season counts only with >= 90% present
   (data-quality-and-provenance.md §5). ERA5 has no gaps (missing_tmin 0 in the sample); stations do.
4. **Count**: a day is "hot night" if Tmin >= 26.67 C. It counts calendar days, not night hours: the calendar-day Tmin
   usually falls near dawn (the preceding night); in convective summers it can be set in the afternoon (reviewer reasoning,
   not a repo source). Where hourly ERA5 exists, also count a night-window minimum (e.g. 20:00-08:00 local) and report
   agreement with the calendar-day count. Store per-year counts.
5. **Threshold sensitivity**: also count at 26.0 C and 27.0 C (proposal). Report how the 1991-2020 mean changes; with ERA5 JJA
   mean Tmin at 26.02 C the count is expected to be highly sensitive (climate-science.md caveat 2). Not yet computable from repo data.
6. **Decadal means and baseline**: 1991-2000, 2001-2010, 2011-2020 and the 1991-2020 mean, min, max. Our re-derivation matched the
   stored values exactly: 15.1, 34.0, 44.3; mean 31.1; range 6-68.
7. **Trend**: OLS slope in days per decade with a 95% interval; our example gives +16.3 (naive interval 10.6 to 22.0). The naive
   interval assumes independent residuals; check autocorrelation (lag-1 was 0.00 here) and have the statistician approve the
   method (e.g. a robust or count model). Counts are bounded and skewed; OLS is descriptive only.
8. **Place the current year**: rank against the baseline and against the most recent decade (2024: 83, rank 1 of 31; 38.7 above
   the 2011-2020 mean). Say it is one year of weather.
9. **Five labels** on the output: metric (count of days Tmin >= 26.67 C), data type, place (grid cell or station), time
   (period, local days), uncertainty (interval; "threshold sensitivity not quantified" until step 5 runs).
10. **Save** script, raw response hashes, output beside the code (`reproducible-research` skill); reviewers: Leila
    (heat-stress-scientist), Theo (statistician), Ingrid (methodology-auditor).

Do not: use running-window percentile thresholds without correction [brunner2024-extremes-pitfalls]; mix GMT and local days;
compare a CMIP6 future with ERA5 history; put an ERA5 count on a tract map.
