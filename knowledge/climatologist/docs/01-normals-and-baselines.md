---
title: Climate normals and baselines (WMO 1991-2020, NOAA normals, projection baselines)
agent: climatologist
sources:
  - {url: "https://community.wmo.int/site/knowledge-hub/programmes-and-initiatives/climate-services/wmo-climatological-normals", retrieved: "2026-12-10", institution: "World Meteorological Organization"}
  - {id: "ncei-us-climate-normals-1991-2020"}
  - {id: "arguez2011-wmo-normals"}
  - {id: "ipcc2023-ar6-wg1-ch4"}
  - {id: "ipcc2023-ar6-wg1-spm"}
  - {id: "brunner2024-extremes-pitfalls"}
summary: What a WMO climatological standard normal is, why 1991-2020 is our default baseline for "how unusual is now", why it is not the baseline for "how much has climate changed", and which baseline each comparison must state.
related: [docs/research/climate-science.md, knowledge/climatologist/docs/02-era5-vs-stations.md, knowledge/climatologist/methods/01-hot-night-counts-and-trends.md, knowledge/_shared/glossary.md]
---

# Climate normals and baselines

## What the official definitions say

From the WMO Knowledge Hub page (read 2026-12-10; WMO Technical Regulations as summarised there):

- **Period averages**: averages over any period of at least ten years starting 1 January of a year ending in 1.
- **Normals**: period averages over at least three consecutive ten-year periods.
- **Climatological standard normals**: averages over consecutive 30-year periods such as 1 January 1991 to 31 December 2020.
  Since the Seventeenth World Meteorological Congress (2015) the standard normal is the most recent 30-year period ending in
  a year ending in 0, updated every decade, instead of non-overlapping 30-year blocks.
- **1961-1990 is kept** as the standard reference period for long-term climate change assessment.
- WMO points to WMO-No. 1203 (2017) *Guidelines on the calculation of climate normals*. Not read here; its completeness and
  homogenisation rules are **unverified** for this note.

NOAA's 1991-2020 U.S. Climate Normals are 30-year averages and statistics from almost 15,000 stations, produced every 10 years
per WMO/NWS requirements; v1.0.0 was released May 2021 and 23 sites were reissued in 2023 (v1.0.1) [ncei-us-climate-normals-1991-2020].
[arguez2011-wmo-normals] discusses the definition of the WMO normal and alternatives; its findings were **not reviewed**.

## Which baseline answers which question

| Question | Baseline | Why |
|---|---|---|
| Was summer 2024 unusual compared with "recent normal" conditions? | 1991-2020 (WMO standard normal) | Matches NOAA station normals for MIA, FLL, PBI, so station and app numbers line up |
| How much has the climate changed? | A fixed early period (WMO keeps 1961-1990; IPCC AR6 uses 1850-1900 for global warming) [ipcc2023-ar6-wg1-spm] | A moving normal absorbs part of the change it is meant to measure |
| How much will a model project the future to change? | The **same model's** historical run over the model baseline (AR6 Ch. 4 uses 1995-2014 for near/mid/long term) [ipcc2023-ar6-wg1-ch4] | Model bias cancels only against its own history |
| Trend over the record | No baseline; state the period, method and interval | Trends depend on the start and end years |

## Technical details that matter here

- **A normal in a warming climate lags the present.** Our ERA5 cell near Miami averaged 15.1 hot nights per year in 1991-2000
  but 44.3 in 2011-2020 (docs/research/samples/climate/miami_results.json). The 30-year mean (31.1) describes neither decade well.
  "Anomaly vs 1991-2020" therefore understates change relative to earlier periods (docs/research/climate-science.md).
- **Absolute thresholds near the mean are fragile.** ERA5 JJA mean Tmin at that cell is 26.02 C, just below the 26.67 C (80 F)
  hot-night threshold, so a small bias swings the count (climate-science.md caveat 2).
- **Percentile thresholds have their own bias.** Running seasonal windows for percentile thresholds can overstate future changes
  by up to 30% in some regions [brunner2024-extremes-pitfalls]. If percentile thresholds are used, state the window and
  correction.
- **Station normals vs reanalysis "normals".** A 1991-2020 mean from ERA5 is a reanalysis climatology, not an official normal.
  Label it "ERA5 1991-2020 mean (reanalysis grid cell)", never "the normal".

## Limitations

- WMO-No. 1203 completeness rules not read; the project rule (>= 90% of days per season, data-quality-and-provenance.md §5)
  is a project choice, not a WMO quotation.
- NOAA normals for MIA/FLL/PBI were not pulled in this research; station normals vs ERA5 comparison is open (open-questions.md).

## How this applies to the Observatory

- Every chart and sentence names its baseline in the time label (five-label rule, scientific-uncertainty.md §1).
- Default dashboard baseline: 1991-2020. A second panel, if added, uses a fixed earlier period from station data with
  homogeneity checked; never ERA5-only for pre-1979 claims (not tested here).
- Projections: change vs the model's own baseline period, stated (methods/02-presenting-projection-ranges.md).
