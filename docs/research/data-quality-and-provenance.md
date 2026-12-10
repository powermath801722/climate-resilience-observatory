# Data quality and provenance rules

Applies to every raw and derived layer the Observatory ingests, computes or displays. Written 2026-12-10, based on the sources in `dataset-register.csv`. Several rules below come from failures seen while checking those sources; they are marked "(observed)".

## 1. Provenance fields every layer must carry

Store these fields in a sidecar `provenance.json` (or as GeoParquet/COG metadata) and show them in the app's "About this layer" panel.

| Field | Example | Notes |
|---|---|---|
| `layer_id` | `lst_summer_median_2024_tract` | stable slug |
| `title`, `description` | | plain language |
| `variable`, `quantity_kind` | `land_surface_temperature` | controlled vocabulary; must say air temperature vs LST vs apparent temperature vs index |
| `units` | `degC` | UCUM-style string; never blank |
| `source_ids[]` | `["landsat-c2l2-pc"]` | ids from `dataset-register.csv` |
| `source_version` | `Collection 2 Level-2`, `ACS 2020-2024`, `PLACES 2025 release`, `NRI v1.20`, `SVI 2022 (FL-ranked)` | exact release |
| `source_items[]` | Landsat scene IDs, Socrata dataset id `cwsq-ngmh`, file names | enough to re-fetch |
| `request_urls[]` | exact URLs with keys redacted (`key=REDACTED`) | |
| `retrieved_at` | `2026-12-10T02:48:13Z` | UTC ISO 8601 |
| `source_last_modified` | from `Last-Modified` / `X-SODA2-Truth-Last-Modified` / release date | |
| `checksum_sha256` | of each downloaded raw file | essential for archived mirrors (EJScreen, CEJST) |
| `licence`, `attribution` | `CC BY 4.0`; "Weather data by Open-Meteo.com" | shown in the UI |
| `spatial_unit` | `tract (2020 vintage)`, `30 m raster`, `0.25° grid`, `station point` | |
| `crs` | `EPSG:4326` (storage) / native CRS recorded | |
| `geography_vintage` | `TIGER 2024 tracts` | must match the attribute vintage |
| `temporal_coverage` | `2024-06-01/2024-08-31` | ISO interval |
| `temporal_aggregation` | `median of cloud-free scenes, late-morning overpass (about 11:45 EDT in 2024)` | |
| `time_zone` | `UTC` or `America/New_York` | |
| `processing_steps[]` | ordered list with code commit hash | e.g. scale factor, QA mask, zonal mean |
| `uncertainty` | MOE, CI, model spread, n scenes | required for ACS, PLACES, CMIP6 |
| `missing_data` | percent of units/pixels missing and how handled | |
| `status_flags[]` | `experimental` (HeatRisk), `preliminary` (AirNow), `archived-unofficial` (EJScreen/CEJST), `model-based` (PLACES) | shown as badges |
| `generated_by`, `generated_at` | pipeline name and run time | |

The raw API response, or a trimmed copy plus its checksum, is kept beside the derived file. Use the pattern in `docs/research/samples/data-sources/`.

## 2. Units

- Store temperatures in **degC**, and convert for display only. NWS forecast periods return `temperature` in **degF** but `dewpoint` in degC in the same object (observed). Normalise every field from its own `unitCode` or `temperatureUnit`.
- Landsat ST: Kelvin = DN × 0.00341802 + 149.0. DN 0 is fill. Convert to degC after masking.
- NASA POWER solar radiation is **kWh/m²/day**. Open-Meteo `shortwave_radiation_sum` is **MJ/m²**. Never mix them without converting (1 kWh = 3.6 MJ).
- ACS dollar values are in **vintage-year inflation-adjusted dollars**. Comparing across vintages needs a CPI adjustment, and the base year must be recorded.
- Percent vs fraction: SVI `RPL_*` values are 0-1 percentiles, PLACES values are percentages, and NLCD impervious and TCC are 0-100 percent. Record the scale explicitly.
- Wind speed: NWS gives strings like "7 mph". Parse them, or prefer gridpoint numeric data.

## 3. Coordinate reference systems

| Use | CRS |
|---|---|
| Storage and exchange of vectors | EPSG:4326 (WGS84 lon/lat) |
| Web display | EPSG:3857 (tiles) |
| Area and distance calculations | equal-area **EPSG:5070** (CONUS Albers, NAD83), or UTM 17N EPSG:32617 for pilot-only raster work |

Native CRSs to record:

- Landsat on Planetary Computer: UTM 17N, EPSG:32617 (observed).
- NLCD and TCC: CONUS Albers.
- TIGER: NAD83, EPSG:4269.
- Open-Meteo, POWER and NWS: WGS84 lon/lat.

Rules:

- Do not compute areas or buffers in degrees.
- Reproject rasters with the resampling method recorded: **nearest** for categorical land cover; **average** (area-weighted) for continuous fractions and LST when coarsening.
- Never upsample a coarse grid (ERA5, POWER, CMIP6) to tract level and present it as tract-level variation. Show it at native cell size, or label it as a single regional value.
- Grid APIs snap the request to the nearest cell. Store both requested and returned coordinates. Open-Meteo moved 25.7617,-80.1918 to 25.7729,-80.1983 for the forecast and to 25.7645,-80.1961 for the archive (observed).

## 4. Time and time zones

- Store instants in **UTC** (ISO 8601 with `Z`). Store local civil dates as `YYYY-MM-DD` with `time_zone=America/New_York`.
- Know each source's day definition:

| Source | Day definition |
|---|---|
| Open-Meteo | local days only if `timezone=` is set (we set America/New_York); otherwise GMT |
| NASA POWER | daily values in **LST** (local solar time; observed `time_standard: LST`), about 21 min off EST at Miami's longitude and not DST-aware |
| NCEI GHCN-Daily | observer's day (airport first-order stations: local standard time midnight-to-midnight) |
| NWS | ISO timestamps with offset; `sent` and `expires` carry offsets |
| Landsat | `datetime` in UTC; overpass time is not a constant: label it from the observed item datetimes of each release (summer-2024 sample: 11:43-11:55 EDT), derived per release, never a fixed "10:40-11:40" |

- DST: daily maxima straddling DST changes need care. Hourly work should run in UTC, with conversion at the end.
- Reference periods:
  - Name the baseline explicitly (e.g. 1991-2020).
  - ACS 5-year estimates are period estimates (2020-2024), not a single year. Do not label them "2024".
  - PLACES "2025 release" is mostly BRFSS **2023** data, shown in the `year` field (observed).
- Temporal mismatch: when joining layers, record each layer's period. Flag a join when the gap between periods exceeds a set threshold, e.g. more than 3 years between LST and ACS, or CEJST (2010 tracts) against ACS 2024.

## 5. Missing-data policy

- **Never fill silently.** Every gap filled with an imputed value carries a flag column `<var>_imputed=true` and a method.
- **Sentinels to convert to null:**
  - ACS annotation values (e.g. -666666666, -999999999 and related)
  - SVI `-999`
  - POWER `-999`
  - Landsat DN `0`
  - Open-Meteo `null`
  - NCEI: absent element
- **Landsat:** mask cloud, cloud shadow, snow and water with `qa_pixel` bits. Require at least N clear observations per pixel (proposed N ≥ 3 per season) before a composite value is shown. Report the count per pixel or tract.
- **Tract summaries:** suppress, and show "insufficient data", when fewer than 50% of a tract's land pixels are valid. Suppress ACS estimates whose coefficient of variation exceeds 40% (show them with a warning between 30% and 40%). These cut-offs are a project convention; the Census Bureau handbook states no hard-and-fast rule [census2020-acs-general-handbook].
- **Station series:** compute annual heat-day counts only when at least 90% of days in the season are present, and record completeness.
- **Model outputs:** if a CMIP6 model lacks a variable (e.g. relative humidity in MPI_ESM1_2_XR), drop that model for that variable and report the reduced ensemble size. Do not substitute values.
- **Discontinued sources** (EJScreen, CEJST): keep them as frozen, flagged layers with checksums. Never mark them as current.
- **Live API failure:** show the last good cached value with its `retrieved_at` age. Do not show blank or zero. If the cache is older than the layer's freshness limit (alerts 15 min, forecast 6 h), show "unavailable". The Climate API 429 in this session (observed) is exactly this case.

## 6. Combining incompatible resolutions

| Combination | Rule |
|---|---|
| 30 m rasters (LST, NLCD impervious, TCC) → tracts | Area-weighted zonal mean in an equal-area CRS. Exclude water pixels (NLCD class 11) from the denominator. Also report standard deviation and percentile spread, not just the mean. |
| Population-weighted exposure | Weight pixels by population. Spread ACS block-group counts over developed NLCD pixels, or use building footprints (`ms-buildings`). Record which method was used, since this is a modelling choice. |
| Tract attributes (ACS, PLACES, SVI, NRI) | Join on 11-digit GEOID **with matching tract vintage**. 2010-based layers (CEJST, SVI ≤2018) need the Census 2010→2020 tract relationship file, with allocation by population, not area. |
| Coarse grids (ERA5 25 km, POWER ~50 km, CMIP6 10 km) with tracts | Do not disaggregate. Assign the grid value to the tract as a regional covariate, tagged `spatial_support=coarse`. Never put it on a tract choropleth as if it varied between tracts. |
| Station observations with areas | A station is a point. Use it for regional temporal signal and validation, not as the value for tracts. |
| LST with air temperature | Different physical quantities. Show them side by side. Any LST→air-temperature model must be documented and validated against stations or sensors, with error reported. |
| Different years | Prefer the closest matching periods. Record the gap. Use the same vintage across sources where possible (e.g. SVI 2022 with ACS 2018-2022). |
| Percentile indices (SVI, NRI, EJScreen) | Do not average percentiles from different rankings (state vs US) or different years. Recompute from raw estimates if a composite is needed. |

**Statistical cautions that every combined layer must note:**

- **MAUP and ecological fallacy:** results hold for tracts, not people. Re-test key results at block-group level and with different aggregations.
- **Spatial autocorrelation:** regressions across tracts must use spatial models or spatially clustered standard errors. Naive p-values overstate certainty.
- **Shared-input circularity:** PLACES, SVI and CEJST are all partly built from ACS. Do not treat their correlations as independent evidence.
- **Uncertainty propagation:** carry ACS MOEs (use the Census approximation formulas for derived ratios), PLACES 95% CIs and CMIP6 model spread into derived products, and display them.

## 7. Source-specific cautions

- **Open-Meteo:** pin `models=` for trend work. `best_match` changes model mix over time. The free tier is non-commercial only (CC BY 4.0 attribution required).
- **NWS alerts:** event names changed in 2025 ("Excessive Heat" → "Extreme Heat"). The archive is only 7 days, so the Observatory must log alerts itself for history.
- **HeatRisk:** experimental; categories are relative to local climatology.
- **PLACES:** model-based; not for evaluating local interventions.
- **NRI:** only the current v1.20 is served. Archive the file you used.
- **EJScreen and CEJST:** unofficial mirrors after 2025 federal removal. Record mirror URL, date and checksum.
- **Census:** a key is required for data queries (observed). Keep it server-side.
