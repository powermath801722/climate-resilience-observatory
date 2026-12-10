# Dataset inventory

Division: data sources. Pilot: Miami-Dade (12086), Broward (12011) and Palm Beach (12099) counties, Florida.
Checked: 2026-12-10. Machine-readable register: `docs/research/dataset-register.csv`. API details: `docs/research/api-inventory.md`.
Provenance and quality rules: `docs/research/data-quality-and-provenance.md`. Saved responses: `docs/research/samples/data-sources/*.json`. Each file holds the exact request URL, HTTP status and a trimmed response.

## How to read this document

Each source has a **verification status**:

- **LIVE-OK**: a real request ran from this session on 2026-12-10 and returned South Florida data. A sample is saved.
- **LIVE-FAIL**: a request ran but failed. The status code is recorded.
- **DOCS-ONLY**: the host is not on this session's network allowlist, or a key is needed. No data request was made. Facts come from official documentation pages read on 2026-12-10 (through Firecrawl search or scrape) and are cited by URL.

Nothing below says a request worked unless it ran.

| Source | Status | Key |
|---|---|---|
| Open-Meteo Forecast | LIVE-OK (first attempt was refused by the session proxy; the retry returned 200) | no |
| Open-Meteo Historical (ERA5) | LIVE-OK (200; one later retry timed out) | no |
| Open-Meteo Climate (CMIP6) | LIVE-FAIL (2 connection failures, then HTTP 429 "Daily API request limit exceeded") | no |
| NASA POWER | LIVE-OK | no |
| NWS api.weather.gov | LIVE-OK (points, alerts, hourly forecast); 403 without a User-Agent | no (User-Agent required) |
| NWS HeatRisk | DOCS-ONLY (host not allowed) | no |
| NCEI CDO v2 | LIVE-FAIL as expected: 400 "Token parameter is required." | yes (token) |
| NCEI Access Data Service | LIVE-OK | no |
| Landsat C2 L2 on Planetary Computer | LIVE-OK (STAC search plus anonymous SAS token; no pixel reads) | no |
| MRLC Annual NLCD | DOCS-ONLY | no |
| USFS Tree Canopy Cover | DOCS-ONLY | no |
| Census ACS 5-year API | LIVE-FAIL for data without a key (302 to `missing_key.html`); metadata LIVE-OK | **yes** |
| TIGER/Line tracts | DOCS-ONLY | no |
| CDC PLACES (Socrata) | LIVE-OK | no |
| CDC/ATSDR SVI | DOCS-ONLY (svi2.cdc.gov not allowed) | no |
| FEMA NRI | LIVE: legacy host returns 301 to the RAPT page; OpenFEMA files are DOCS-ONLY | no |
| EPA AirNow | DOCS-ONLY | **yes** |
| EPA AQS | DOCS-ONLY | **yes** (email + key) |
| EPA EJScreen | DOCS-ONLY (removed by EPA 2025-02-05; unofficial archives) | no |
| CEJST | DOCS-ONLY (removed 2025-01-21/22; unofficial archives) | no |
| Crossref | LIVE-OK | no (mailto recommended) |
| OpenAlex | LIVE-OK without a key (usage-cost headers returned) | recommended (free key) |
| Europe PMC | LIVE-OK | no |
| PubMed E-utilities | LIVE-OK | optional |

---

## Family 1: Weather and climate (air temperature, humidity, radiation)

### Open-Meteo Forecast, Historical and Climate APIs

- **Owner:** OpenMeteo GmbH, Switzerland. It redistributes national weather-service models, ECMWF ERA5 and CMIP6 output.
- **Terms** (https://open-meteo.com/en/terms, read 2026-12-10):
  - The free API is for non-commercial use only.
  - Limits: fewer than 10,000 calls a day, 5,000 an hour and 600 a minute, and 300,000 a month.
  - Data is licensed CC BY 4.0. Limits apply per IP and per application.
  - "Public research conducted at public institutions" counts as non-commercial. Apps with subscriptions or advertising count as commercial.
  - Implication: if the Observatory ever adds ads or paid tiers, it needs a paid plan. The PWA should also call Open-Meteo through a caching proxy, not from each client. Calls from shared hosting IPs hit limits early, as the docs warn and as this session showed.
- **Forecast** (`api.open-meteo.com/v1/forecast`): blends forecast models ("best_match"), hourly, up to 16 days.
  - The sample for downtown Miami (25.7617, -80.1918) returned grid point 25.7729, -80.1983 at 5 m elevation, with `temperature_2m`, `relative_humidity_2m` and `apparent_temperature` in degC and %.
  - Supports: short-range outlooks of air temperature and apparent temperature.
  - Cannot support: street-level or neighbourhood heat differences (the model grid is kilometres wide), or observed values.
- **Historical** (`archive-api.open-meteo.com/v1/archive`), from https://open-meteo.com/en/docs/historical-weather-api:
  - ERA5 at 0.25° (~25 km) from 1940; ERA5-Land at 0.1° (~11 km) from 1950; ECMWF IFS at 9 km from 2017.
  - Updated daily with about a 5-day delay.
  - The default `best_match` mixes these sources. For trend analysis, pin `models=era5` or `models=era5_land`, so the series has no break when IFS enters in 2017.
  - Sample result, 1-7 July 2024: daily maximum 29.1-31.4 °C. Over the same days, NCEI recorded 31.1-33.9 °C at Miami International Airport. Reanalysis runs about 2 °C cooler in daily maximum than the airport station. This is expected for a smoothed grid and is a key reason reanalysis must not be presented as local observed heat.
- **Climate** (`climate-api.open-meteo.com/v1/climate`), from https://open-meteo.com/en/docs/climate-api:
  - Seven CMIP6 HighResMIP models: CMCC_CM2_VHR4 (30 km), FGOALS_f3_H (28 km), HiRAM_SIT_HR (25 km), MRI_AGCM3_2_S (20 km), EC_Earth3P_HR (29 km), MPI_ESM1_2_XR (51 km) and NICAM16_8S (31 km).
  - Downscaled to 10 km and bias-corrected against ERA5-Land. Daily, 1950-2050.
  - Not every model provides every variable. Relative humidity is limited in MPI_ESM1_2_XR, and soil moisture exists only in MRI and EC-Earth.
  - Supports: indicative mid-century heat-day context, shown as a spread across models.
  - Cannot support: scenario comparisons (SSP1-2.6 vs SSP5-8.5), end-of-century projections, or a full CMIP6 ensemble. NASA NEX-GDDP-CMIP6 on Planetary Computer (collection `nasa-nex-gddp-cmip6`, seen in the collections list) is the better candidate for that.
  - **This session's request failed** with HTTP 429 "Daily API request limit exceeded", most likely because the egress IP is shared. Treat this as a real operational risk: the app needs server-side caching and a fallback.

### NASA POWER

- **Owner:** NASA Langley. Keyless.
- **Resolution:** meteorology on a 0.5° x 0.625° grid (MERRA-2); solar on a 1° x 1° grid. A point request returns at most 20 parameters (https://power.larc.nasa.gov/docs/services/).
- The sample (API v2.10.5) returned T2M, T2M_MAX, RH2M and ALLSKY_SFC_SW_DWN for Miami, 1-7 July 2024.
  - Units: degC, %, and kW-hr/m²/day. Fill value -999. `time_standard` is LST (local solar time, not America/New_York).
  - Sources: MERRA2, SYN1DEG and POWER.
- Supports: coarse background meteorology and surface solar radiation.
- Cannot support: anything below roughly 50 km. One POWER cell covers much of Miami-Dade and the ocean.

### NWS API (api.weather.gov)

- **Owner:** NOAA NWS. Public domain.
- **User-Agent rule:** a User-Agent header that identifies the app is required. This session sent the same alerts request with an empty User-Agent and got HTTP 403 "Access Denied".
- **Alerts:** the `/alerts` endpoint holds only the past 7 days (https://www.weather.gov/documentation/services-web-api). It is not a historical archive.
- `/points/25.7617,-80.1918` returned:
  - office MFL, grid 110,50
  - forecast zone FLZ173, county zone FLC086
  - time zone America/New_York
- Pilot public forecast zones, from `/zones?type=forecast&area=FL`, filtered to CWA MFL:

| County | Zones |
|---|---|
| Palm Beach | FLZ067 Inland, FLZ068 Metro, FLZ168 Coastal |
| Broward | FLZ071 Inland, FLZ072 Metro, FLZ172 Coastal |
| Miami-Dade | FLZ073 Inland, FLZ074 Metropolitan, FLZ173 Coastal, FLZ174 Far South |

- On 2026-12-10, `/alerts/active?area=FL` returned 6 alerts (flood and coastal flood, central and north Florida). The pilot-zone query returned an empty FeatureCollection. That is a valid result.
- In 2025 the NWS renamed "Excessive Heat Watch/Warning" to "Extreme Heat Watch/Warning" (Hazard Simplification). Any code that filters alerts by `event` must match both the old and new strings.
- Supports: live, authoritative heat alerts and forecasts.
- Cannot support: analysis of historical alert frequency (that needs an external archive, such as the Iowa Environmental Mesonet; out of scope here).

### NWS HeatRisk (experimental)

- **Owner:** NWS Weather Prediction Center with CDC (https://www.wpc.ncep.noaa.gov/heatrisk/data.html, read 2026-12-10).
- **Formats:**
  - Daily 7-day forecast as KML and Mercator GeoTIFF, plus an archive directory.
  - ArcGIS ImageServer, WMS and WCS at `mapservices.weather.noaa.gov/experimental/.../NWS_HeatRisk/ImageServer`.
  - Historical HeatRisk for NCEI station locations by request form only. A third-party deposit of "NWS Historical HeatRisk, 2005-2024" exists on DataLumos (not verified).
- Values are 0-4 categories, defined relative to local climatology and the time of year. They are not absolute temperatures.
- Still labelled **experimental**.
- Not fetched: the host is not on the session allowlist.

### NOAA NCEI

- **CDO Web Services v2** (`/cdo-web/api/v2/`):
  - Token required, free by email.
  - 5 requests a second and 10,000 a day per token (https://www.ncdc.noaa.gov/cdo-web/webservices/getstarted).
  - Without a token, this session got `400 {"message":"Token parameter is required."}`.
  - The token must stay server-side.
- **Access Data Service** (`/access/services/data/v1`):
  - Keyless (https://www.ncei.noaa.gov/support/access-data-service-api-user-documentation).
  - It returned GHCN-Daily TMAX, TMIN and PRCP (metric) for the three first-order airport stations:

| Station | ID | Record starts |
|---|---|---|
| Miami International Airport | USW00012839 | 1948 |
| Fort Lauderdale International Airport | USW00012849 | 1945 |
| Palm Beach International Airport | USW00012844 | 1938 |

  - The record dates come from the NCEI Search Service. Data ran to 2026-12-02 on the check date.
  - Values arrive as strings.
- Supports: observed air temperature, heat-day climatology, and validation of reanalysis and forecasts.
- Cannot support: intra-urban variation. Airports are open, often near water, and unlike dense neighbourhoods. Also check homogeneity before computing trends.

---

## Family 2: Remote sensing and land surface

### Landsat Collection 2 Level-2 via Microsoft Planetary Computer

- **STAC search:** `collections=landsat-c2-l2`, bbox -80.9,25.1,-79.9,26.98, June-August 2024. It returned Landsat 9 scenes, e.g. `LC09_L2SP_014043_20240826_02_T1`:
  - 5.18% cloud, WRS-2 path 014, row 043
  - EPSG:32617 (UTM 17N)
  - assets include `lwir11` (ST_B10), `qa_pixel`, `emis` and `cdist`
- **SAS token:** an anonymous `GET /api/sas/v1/token/landsat-c2-l2` returned 200. Asset hrefs point to `landsateuwest.blob.core.windows.net`, which is Azure **West Europe** storage. Expect transatlantic latency and egress for every pixel read.
- **Licence field:** the collection metadata reports `license: proprietary`. USGS Landsat data is public domain, and Planetary Computer terms cover the hosting.
- **Surface temperature scaling:** Kelvin = DN x 0.00341802 + 149.0; fill value 0 (https://www.usgs.gov/faqs/how-do-i-use-a-scale-factor-landsat-level-2-science-products).
- **What it measures:** land **surface** temperature (LST) at a late-morning overpass (about 11:45 EDT in the summer 2024 scenes; [muse2024-miami-lst-sat] gives 11:00-12:00). LST is not air temperature and cannot stand in for human heat exposure without an explicit model.
- **Gaps:** summer convective cloud in South Florida removes many scenes. Mask cloud and shadow with `qa_pixel`.
- **Other relevant Planetary Computer collections:** `modis-11A1-061` and `modis-21A2-061` (daily LST, 1 km, day and night), `sentinel-2-l2a`, `naip`, `noaa-nclimgrid-daily-*`, `gridmet`, `daymet-daily-na`, `nasa-nex-gddp-cmip6`, `ms-buildings`, `noaa-c-cap` and `3dep-lidar-*`. There is **no NLCD collection** on Planetary Computer now.

### MRLC Annual NLCD (land cover and fractional impervious surface)

- Annual NLCD Collection 1.2, released 2026-06-10.
- Six products: Land Cover, Land Cover Change, Land Cover Confidence, Fractional Impervious Surface, Impervious Descriptor, and Spectral Change Day of Year.
- 30 m, CONUS, annual from 1985 (https://www.mrlc.gov/data/project/annual-nlcd; full archive at https://www.sciencebase.gov/catalog/item/655ceb8ad34ee4b6e05cc51a).
- Bulk GeoTIFF only. Not fetched: www.mrlc.gov is not on the allowlist.
- Supports: impervious fraction and land cover as covariates, and change over time.
- Cannot support: building-scale materials, roof albedo, or vertical structure.

### USFS Tree Canopy Cover

- NLCD TCC and Science TCC from the USDA Forest Service: 30 m, Landsat plus Sentinel-2.
- Annual 1985-2025 for CONUS, SE Alaska, HI and PR/USVI. Methods document v2025-6 (https://www.mrlc.gov/data/type/nlcd-tree-canopy-cover; https://data.fs.usda.gov/geodata/rastergateway/treecanopycover/).
- Not fetched.
- Modelled percent canopy. It tends to miss narrow street-tree canopy and gives no height or species. To evaluate canopy interventions, it would need local high-resolution canopy data (e.g. county lidar), which this register does not cover.

---

## Family 3: Population, vulnerability and health

### Census ACS 5-year API and TIGER/Line

- **Key now required.** A data query with no key returned HTTP 302 to `https://api.census.gov/data/missing_key.html`.
  - The current Query Limits page says "An API key must be used with all data queries" (https://www.census.gov/data/developers/guidance/api-user-guide.Query_Limits.html).
  - An older page still describes 500 keyless queries a day; the live behaviour contradicts it.
  - Metadata endpoints still work without a key. `/data/2024/acs/acs5/variables/B19013_001E.json` returned 200, which confirms the **2020-2024 5-year** vintage is in the API. `/data/2025/acs/acs5.json` returned 404.
- **Exact request** (needs a key; the key must not ship in the PWA):
  `https://api.census.gov/data/2024/acs/acs5?get=NAME,B01003_001E,B19013_001E,B19013_001M&for=tract:*&in=state:12+county:086,011,099&key=KEY`
- **Rules:**
  - Always pull the `_M` margin-of-error variables.
  - Null annotation sentinels (large negative values such as -666666666).
  - At most 50 variables per query.
- **TIGER/Line 2025:** released 2025-09-23. Florida tracts are in `tl_2025_12_tract.zip` under https://www2.census.gov/geo/tiger/TIGER2025/TRACT/. Not fetched.
  - Match the geometry vintage to the ACS vintage: 2020-vintage tracts for ACS 2020-2024.
  - Use cartographic boundary files for display, so polygons do not include water.

### CDC PLACES (Socrata)

- Dataset `cwsq-ngmh`: "PLACES: Local Data for Better Health, Census Tract Data, 2025 release". Public Domain.
- Rows last modified 2025-12-12 (from the `X-SODA2-Truth-Last-Modified` header).
- Live aggregation for the pilot (measure CASTHMA): 698 tracts in Miami-Dade, 415 in Broward and 364 in Palm Beach.
- 33 measures, mostly BRFSS year 2023 (some 2022), e.g. CASTHMA, CHD, COPD, DIABETES, BPHIGH, OBESITY, DISABILITY, MOBILITY and ACCESS2. Values are crude or age-adjusted prevalence (%) with 95% CI.
- **Scientific limits:**
  - These are model-based small-area estimates (multilevel regression and poststratification using ACS demographics), not observed local prevalence.
  - Correlating PLACES with ACS or SVI is partly circular, because they share demographic inputs.
  - Supports: area-level sensitivity proxies. Cannot support: individual risk or causal heat-health effects.

### CDC/ATSDR SVI

- Releases: 2000, 2010, 2014, 2016, 2018, 2020 and 2022 (2022 is built on ACS 2018-2022). Downloads come as CSV or geodatabase from `svi2.cdc.gov`.
- State-ranked and US-ranked versions exist. ZCTA files exist only for 2022 (https://www.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html, updated 2026-05-11).
- CDC itself warns that percentiles are **not comparable across years**, and that state and US rankings must not be mixed.
- Data corrections: 2022 MP_CROWD was fixed 2024-12-11. 2000 income and overall SVI were fixed 2026-01-15.
- No SVI dataset could be found on data.cdc.gov: catalog result `ypqf-r5qs` is a COVID-19 vaccine-hesitancy map view, not SVI.
- Not fetched.

### FEMA National Risk Index

- The legacy application and download paths on `hazards.fema.gov/nri/...` now **redirect (301) to the RAPT page**. This was tested live.
- Current NRI **v1.20 (December 2025)** is available through RAPT and as downloads on OpenFEMA (https://www.fema.gov/flood-maps/products-tools/national-risk-index, last updated 2026-01-07; https://www.fema.gov/about/openfema/data-sets/national-risk-index-data).
- Only the current release is served.
- Covers 18 hazards, including Heat Wave and Coastal Flooding, at tract and county level.
- Preferred citation: "Federal Emergency Management Agency. (2025). FEMA National Risk Index Data v 1.20.0."
- Not fetched: www.fema.gov is not allowed.
- Limitations: Heat Wave expected annual loss depends on county-level event records and exposed dollar value, so it ranks wealthy areas as higher-loss. Treat NRI as context, not as a heat-health measure.

---

## Family 4: Air quality and environmental justice

### EPA AirNow and AQS

- **AirNow** (https://docs.airnowapi.org/faq):
  - Free account and key required.
  - Data is preliminary.
  - Each key has an hourly call limit. Once it is reached, requests return nothing until the next hour, and limits cannot be raised.
  - Observations update hourly, generally 10-30 minutes past the hour, and should be cached.
  - Do not loop over ZIP codes to build a database; use the file products instead.
- **AQS** (https://aqs.epa.gov/aqsweb/documents/data_api.html):
  - Email plus key, via the signup endpoint.
  - No more than 10 requests a minute, with a 5-second pause between requests.
  - Each request covers up to 5 parameters within one calendar year.
  - Validated data arrives with a lag of months.
- Both are needed to control for ozone and PM2.5 when interpreting heat-health associations. Neither was fetched: a key is needed and the hosts are not allowed.

### EPA EJScreen and CEJST (removed in 2025)

- **EJScreen:** EPA removed it and its data pages on **2025-02-05** (EDGI, https://envirodatagov.org/epa-removes-ejscreen-from-its-website/).
  - The last official version was v2.32.
  - Public Environmental Data Partners (PEDP) hosts an **unofficial** copy (https://pedp-ejscreen.azurewebsites.net/; https://screening-tools.com/epa-ejscreen). PEDP also describes the copy as "v3.2022.3", using ACS 2018-2022 data.
- **CEJST:** access was removed **2025-01-21/22**. PEDP restored an unofficial Version 2 copy within days (https://screening-tools.com/climate-economic-justice-screening-tool).
- **Use rules:**
  - Either may be used only as frozen historical context.
  - Label as "archived, unofficial mirror".
  - Record the archive URL and file checksum.
  - Never present as current federal designations.
  - CEJST uses 2010 tract geography and needs a 2010-to-2020 crosswalk.

---

## Family 5: Literature APIs

- **Crossref** (`api.crossref.org`):
  - Keyless. This session's sample: `x-rate-limit-limit: 1`, `x-rate-limit-interval: 1s`, `x-api-pool: public-array`.
  - Crossref revised its limits from 2025-12-01 (https://www.crossref.org/blog/announcing-changes-to-rest-api-rate-limits/). A July 2026 update makes limits depend on request type and applies them per email address (https://community.crossref.org/t/refining-rest-api-limits-for-improved-stability-and-reliability/16137).
  - Send `mailto`. Back off on 429.
- **OpenAlex** (`api.openalex.org`):
  - Usage-based pricing: about $0.10 a day of free usage **without a key**, and $1 a day with a free key (https://help.openalex.org/access/pricing/; https://openalex.mintlify.app/api-reference/authentication).
  - The keyless list request in this session returned `x-ratelimit-cost-usd: 0.001` and `meta.cost_usd: 0.001`.
  - The research agents should register a free key.
- **Europe PMC:** keyless. REST API version 6.9 answered the sample search (317 hits).
- **PubMed E-utilities:** keyless. The `x-ratelimit-limit: 3` header (3 requests a second) was observed; an `api_key` raises it to 10.

---

## What the combined inventory can and cannot support

**Can support:**

- Area-level description of where land surface is hottest (Landsat or MODIS LST) and how that relates to impervious surface, canopy, sociodemographics (ACS/SVI) and modelled chronic-disease prevalence (PLACES), at tract level, with stated uncertainty.
- Station-based heat-day climatology and observed trends at three airports, plus regional reanalysis trends.
- Live NWS alerts and forecasts. HeatRisk, once its host is allowed.

**Cannot support without more data:**

- Individual exposure. LST is not air temperature, and tracts are not people.
- Causal intervention effects. Every layer here is observational and cross-sectional.
- Street-level air temperature, which needs mobile or dense sensor campaigns.
- Heat-related morbidity or mortality outcomes. No ED-visit or death data is in this register; Florida ESSENCE or vital statistics would need data-use agreements.
- Scenario-resolved end-of-century projections (use NEX-GDDP-CMIP6).

## Hosts to add to the allowlist (if the project wants live access)

- `www.fema.gov` (OpenFEMA NRI)
- `svi2.cdc.gov` (SVI)
- `www2.census.gov` (TIGER)
- `www.mrlc.gov` and `www.sciencebase.gov` (NLCD)
- `data.fs.usda.gov` (TCC)
- `www.wpc.ncep.noaa.gov` and `mapservices.weather.noaa.gov` (HeatRisk)
- `www.airnowapi.org` and `aqs.epa.gov` (both need keys)
- `landsateuwest.blob.core.windows.net` (Landsat pixels)
