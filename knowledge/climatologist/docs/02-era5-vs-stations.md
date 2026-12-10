---
title: ERA5 reanalysis versus station records, and the observed Miami bias
agent: climatologist
sources:
  - {id: "hersbach2020-era5"}
  - {id: "munozsabater2021-era5land"}
  - {id: "mistry2022-station-vs-reanalysis"}
  - {id: "raymond2020-humid-heat-emergence"}
  - {id: "thompson2026-wbgt-southeast"}
  - {id: "clement2023-miami-hyperlocal"}
  - {id: "openmeteo-historical-api"}
summary: ERA5 is a ~31 km model-assimilated reconstruction, not station data. In early July 2024 its Miami cell ran about 2 C below Miami International Airport daily maxima; the net bias for night-time minima is unknown and drives our hot-night counts.
related: [docs/research/climate-science.md, docs/research/dataset-inventory.md, docs/research/research-gaps.md, knowledge/climatologist/limitations.md, knowledge/urban-climatologist/docs/04-day-night-and-miami-decoupling.md]
---

# ERA5 versus station records

## What each data type is

| | Station (GHCN-Daily, e.g. MIA USW00012839) | ERA5 | ERA5-Land |
|---|---|---|---|
| Nature | Point measurement, 2 m, shelter, usually airport grass | Model reconstruction constrained by assimilated observations; hourly, ~31 km [hersbach2020-era5] | Land model re-run at higher resolution with ERA5 forcing [munozsabater2021-era5land] |
| Represents | That site (moves and instrument changes matter) | Grid-cell average; coastal cells mix land and sea | Grid-cell average, land only |
| Urban physics | Whatever the site is | None that resolves the UHI | None that resolves the UHI |
| Our label | "Station observation" | "Reanalysis" | "Reanalysis" |

## Observed bias near Miami (repo evidence)

- **Daily maximum, 1-7 July 2024**: ERA5 (Open-Meteo `models=era5`) 29.1-31.4 C vs NCEI Miami International Airport
  31.1-33.9 C, about 2 C cooler (docs/research/dataset-inventory.md, data-sources samples). Seven days, one site: a
  sign and rough size, not a calibrated bias.
- **Served cell**: request 25.77, -80.19 was served from 25.75 N, 80.25 W, elevation 10 m (miami_results.json). Store requested
  and served coordinates every time.
- **Neighbourhoods are hotter than the airport**: Miami-Dade sensor sites averaged +3.3 C max temperature and +6.1 C max heat
  index over MIA in 2018-2021 [clement2023-miami-hyperlocal] (low-cost sensors, non-random siting). So ERA5 < airport < many
  neighbourhoods in daytime maxima; the chain for night-time minima is **not measured** for the pilot.
- **Night-time sign unknown**: ERA5-Land WBGT has a night-time warm bias in the Southeast [thompson2026-wbgt-southeast];
  reanalyses underestimate localized humid extremes [raymond2020-humid-heat-emergence]. These pull in opposite directions for
  Tmin; the net bias at our cell is unknown (climate-science.md caveat 2).

## Literature

- Globally ERA5 compares well with stations for temperature-mortality modelling, but performance is lower in the tropics and
  heat-related excess mortality is likely underestimated [mistry2022-station-vs-reanalysis] (a correction was published).
- Humid heat extremes are highly localized and substantially underestimated by reanalyses [raymond2020-humid-heat-emergence].

## Practical rules (from the climate-data-analysis skill, with reasons)

1. Pin `models=era5` (or `era5_land`); Open-Meteo `best_match` mixes in IFS from 2017 and breaks trends.
2. Use local days (`timezone=America/New_York`) for ERA5; Open-Meteo Climate returns GMT days unless told otherwise.
   Our example prints this mismatch (examples/hot_nights_decadal_check.output.txt).
3. Never call ERA5 "Miami's temperature" or place a reanalysis value on a tract choropleth.
4. Whenever ERA5 and station values appear together, state the bias and its sample size.
5. ERA5 has a ~5-day publication delay; "yesterday" comes from stations or forecasts.

## Limitations

- The 2 C figure is 7 days of daily maxima; no Tmin, dew point or seasonal comparison exists yet (research-gaps.md Tier 2).
- Station homogeneity for MIA (moves, ASOS changes) has not been checked in this research.
- Open-Meteo's ERA5 processing and its `apparent_temperature` formula were not confirmed (documentation host unreachable).

## How this applies to the Observatory

- Before any hot-night layer is published, request (via the data-pipeline engineer) a 1991-2020 ERA5 vs MIA/FLL/PBI Tmin and
  dew-point comparison with daily completeness >= 90% per season; report mean bias, RMSE and threshold-exceedance agreement.
- Until then, every ERA5 hot-night number carries: "reanalysis grid cell; station bias for night-time minima not quantified".
