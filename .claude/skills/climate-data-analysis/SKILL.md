---
name: climate-data-analysis
description: "Handle station (GHCN-Daily), ERA5 reanalysis and CMIP6 data for the pilot with explicit baselines and data types. Use for heat-day counts, trends, normals and any projection, which must be shown as a range across models and scenarios."
---

# Station, reanalysis and projection analysis

## Purpose
Produce defensible temperature climatologies, trends and mid-century context for Miami-Dade, Broward and Palm Beach while
keeping station observations, reanalysis grid cells and model projections apart. Each data type answers a different
question; mixing them is the most common way to overstate local change.

## When to use
- Computing hot-night or heat-day counts, normals or trends for MIA, FLL or PBI or for an ERA5 grid cell.
- Specifying an Open-Meteo Historical (ERA5/ERA5-Land), Climate (CMIP6 HighResMIP) or NEX-GDDP-CMIP6 pull, and analysing
  the cached responses. You do not fetch from the web yourself: write the request spec (endpoint, parameters, models,
  period, grid point); the data-pipeline engineer or the GitHub Actions pipeline runs it and saves the responses with
  provenance; re-runs in Validate use the cache only.
- Writing any sentence about "the future", "record" years, or climate change in the pilot.
- Supplying temperature and humidity inputs to the `heat-stress-metrics` skill.

## Inputs
- Named baseline (default 1991-2020, NOAA normals period) and the exact threshold (e.g. Tmin >= 26.67 C / 80 F).
- Stations: Miami Intl USW00012839, Fort Lauderdale Intl USW00012849, Palm Beach Intl USW00012844 from NCEI Access Data
  Service (keyless) or CDO v2 (token, server-side), pulled by the pipeline (docs/research/dataset-inventory.md).
- For reanalysis: pinned `models=era5` or `era5_land`, `timezone=America/New_York`.
- For projections: list of models, scenarios and members available for the variable.

## Procedure
1. State the data type for every series: station observation, reanalysis, or projection (scientific-uncertainty.md §1).
2. Stations: parse string values to numbers; absent elements are missing. Compute seasonal counts only with >= 90% of days
   present and record completeness (data-quality-and-provenance.md §5). Check station moves and instrument changes before
   trends; airport sites do not represent neighbourhoods.
3. ERA5 via Open-Meteo: pin the model (default `best_match` adds IFS from 2017 and breaks trends). Store requested and
   returned coordinates; the sample request at 25.77,-80.19 was served from the 25.75 N, 80.25 W cell. Note the ~5-day delay.
4. Never call ERA5 station data. In 1-7 July 2024 ERA5 daily maxima were 29.1-31.4 C while Miami airport recorded
   31.1-33.9 C, about 2 C cooler (docs/research/dataset-inventory.md). Hyperlocal sites ran hotter still
   (clement2023-miami-hyperlocal, docs/research/climate-science.md).
5. Thresholds: report sensitivity. The ERA5 JJA mean Tmin (~26.0 C) sits just below 26.67 C, so small biases swing counts
   (climate-science.md, sample caveat 2). Avoid running-window percentile thresholds or correct for their bias
   [brunner2024-extremes-pitfalls].
6. Trends: give method, period, and an interval; one year (e.g. 2024's 83 ERA5 hot nights vs 1991-2020 mean 31.1) is weather,
   not attribution. Do not say an event was caused by climate change; no attribution study exists for South Florida.
7. Projections: compare model-future with the same model's historical run, never with ERA5. Present a range across models
   and scenarios; one model or member is an illustration only [hawkins2009-uncertainty]. Open-Meteo Climate serves 7 HighResMIP
   models, 1950-2050 only (2051+ returns "Invalid date"), no scenario choice; use NEX-GDDP-CMIP6 (`nasa-nex-gddp-cmip6`) for
   multi-model, multi-SSP or end-of-century work. Drop models lacking a variable and report the reduced ensemble size.
8. Match day definitions: Open-Meteo Climate returns GMT days without `timezone`; ERA5 requests use local days.
9. Heavy pulls run in the GitHub Actions pipeline or offline with cached responses; Open-Meteo free tier is non-commercial,
   rate-limited (429 observed) and needs CC BY 4.0 attribution. Cache climate responses permanently.
10. Save script, raw/trimmed responses and output as in docs/research/samples/climate/ (`reproducible-research` skill).

## Quality bar
- Every chart shows baseline, data type, grid or station, units and time zone.
- Projections appear as min-max or percentile spread across named models and scenarios, with the ensemble size.
- Station vs reanalysis bias stated whenever both appear; no reanalysis value placed on a tract choropleth.
- Claims pass docs/research/scientific-uncertainty.md §3-4 and use only sources in the bibliography.

## Common failure modes
- "Miami will have N hot nights in 2050" from one model run.
- Comparing CMIP6 future with ERA5 history; mixing GMT and local days.
- Presenting Open-Meteo `apparent_temperature` as the NWS heat index (formula unconfirmed).
- Upsampling a 25 km cell to tracts; calling it "your neighbourhood".
- Requesting 2041-2060 from the Open-Meteo Climate API; quoting IPCC confidence statements not re-read.

## Validate
- Re-run `python3 -I docs/research/samples/climate/miami_era5_cmip6.py OUT CACHE` and diff against
  miami_era5_cmip6_output.txt.
- Check station completeness and that baselines, units and model lists appear in the provenance sidecar.
- Statistician reviews trend method and intervals; methodology-auditor checks projection framing.
- `python3 scripts/verify_citations.py --strict` passes for any new citations.

## Knowledge
- docs/research/climate-science.md (sample results and six caveats)
- docs/research/atmospheric-science.md (gridded heat metrics, reanalysis bias)
- docs/research/dataset-inventory.md, docs/research/api-inventory.md §1 and §5, docs/research/dataset-register.csv
- docs/research/data-quality-and-provenance.md §3-5; docs/research/scientific-uncertainty.md
- docs/research/samples/climate/; docs/research/samples/data-sources/ncei-ads-daily-summaries.json
- knowledge/climatologist/ (step 8)
- https://www.ncei.noaa.gov/support/access-data-service-api-user-documentation
- https://open-meteo.com/en/docs/climate-api
