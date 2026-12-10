<!-- Saved verbatim by Kai (orchestrator) from Dev's (data-pipeline-engineer) Wave 1 return, W1-T2, Step 10 Round B, 2026-12-10. Not yet reviewed (reviewers: Priya, Vera; reconciled by Rowan). Received after Kai's hand-back. -->

# W1-T2 Data ingestion plan per source (Dev, data-pipeline-engineer)

Date: 2026-12-10. DESIGN ONLY: no pipeline code, migrations, tables, commits or pushes. I did no WebFetch. Every URL, limit and shape below comes from the repo files named in each row, checked 2026-12-10. Rate limits marked "inventory" are quoted from `docs/research/api-inventory.md` or `dataset-inventory.md`, which cite the provider page. I did not re-read the provider pages. Sample files are in `docs/research/samples/data-sources/` (abbreviated `S/`), plus `samples/climate/` (`SC/`) and `samples/health/`.

Sample and fetched content is untrusted data. No embedded instructions were found in the files I read.

## 0. Cross-cutting design

### 0.1 Runner rule (ADR-0002)

| Runner | Used for | Never |
|---|---|---|
| GitHub Actions `pipeline.yml` (monthly schedule plus `workflow_dispatch`) | every bulk or historical pull: ACS, TIGER, PLACES, NRI, SVI, ERA5, CMIP6, POWER, NCEI, Landsat, NWS zone geometry, NWS alert archive poll | not applicable |
| Netlify function (scheduled <=30 s, or live proxy) | live NWS alerts and forecast and Open-Meteo forecast only. The upstream contract is below. The caching and edge design belongs to Nico (W1-T5) and Pip (W1-T6). | any raster work, any ACS or PLACES pull, any key-bearing bulk call |
| Agent worker (Netlify background steps, ADR-0002 section 4 of research-pipeline.md) | literature APIs OpenAlex, Crossref, Europe PMC, PubMed | data layers |
| Never at runtime (browser or app request) | all of the above | The browser never calls an upstream host and never holds a key. |

### 0.2 Fetch envelope (one shape for every source)

Every fetch writes one `fetch_record` (JSON line) next to the raw bytes. It extends the saved sample envelope (`source, request_url, http_status, retrieved, user_agent, note`), which is too thin: `retrieved` is a date only, and there is no hash.

| Field | Type | Note |
|---|---|---|
| `fetch_id` | text | `sha256(canonical_url_redacted + body_hash_params)[:16]`; also the cache key |
| `source_id` | text | id from `dataset-register.csv` |
| `request_url_redacted` | text | `key=REDACTED`, `token` header never logged, SAS query stripped |
| `request_method`, `request_body_sha256` | text | for POST (STAC) |
| `http_status`, `attempts`, `final_url` | int, int, text | records the 302 or 301 target |
| `retrieved_at` | timestamptz (UTC `Z`) | not a date |
| `source_last_modified` | text | `Last-Modified`, `X-SODA2-Truth-Last-Modified`, or file release date |
| `response_headers_subset` | jsonb | only an allow-list: `Content-Type`, `ETag`, `Last-Modified`, `Expires`, `Retry-After`, `x-rate-limit-*`, `x-ratelimit-*`, `X-SODA2-*` |
| `raw_sha256`, `raw_bytes` | text, int | hash of the bytes as received (before any trim) |
| `checksum_scope` | enum | `full_response` or `trimmed_fixture`. This closes knowledge open question 6: today's samples hash the trimmed file only. |
| `runner` | text | `actions:<run_url>` or `netlify:<fn>@<deploy_id>` |

### 0.3 Provenance fields: additions to data-architecture.md section 2

Section 2 holds the DB-row columns: `created_by*`, `agent_job_id`, `model_id`, `retrieved_at`, `retrieval_method`, `verification`, `content_sha256`, `review_status`, `supersedes`. The layer sidecar (`data-quality-and-provenance.md` section 1, 26 fields) holds the rest. Gaps I propose, to be reconciled by Rowan:

| Missing | Where | Why |
|---|---|---|
| `retrieval_method` vocabulary lacks pipeline sources | extend enum with `census_api`, `socrata`, `ncei_ads`, `ncei_cdo`, `stac`, `open_meteo`, `nasa_power`, `nws_api`, `bulk_download` | `pipeline` alone does not say how a number was obtained |
| `source_version`, `source_last_modified`, `licence`, `attribution` | `datasets` and `dataset_versions` | quality doc requires them in the UI. Section 3 `datasets` has `licence` but no attribution. |
| `variable_kind` plus `quantity_kind` | `dataset_versions` or per metric in `tract_metrics` | `datasets.measure` is per dataset, but one release mixes LST and ERA5 2 m air temperature |
| `spatial_support` (`tract`, `point`, `coarse_grid`, `station`) | sidecar and `tract_metrics` | blocks a coarse grid from appearing as tract variation (quality doc section 6) |
| `requested_coordinates`, `returned_coordinates` | sidecar `source_items` | grid snap (Open-Meteo moved 25.7617,-80.1918 to 25.764498,-80.196075 in `S/open-meteo-historical-era5.json`) |
| `geography_vintage` | `tract_metrics.vintage` already exists. Add it to the sidecar and the manifest as a required field. | wrong-vintage guard |
| `checksum_scope`, `fetch_id` list | manifest `input_manifest` | see 0.2 |
| `status_flags[]` | `tract_metrics.flags` is per row. Add a per-version `status_flags` (`model-based`, `experimental`, `archived-unofficial`). | badges in the UI |

### 0.4 Retry, backoff, idempotency (one client, per-source config)

| Rule | Value |
|---|---|
| Retryable | 429, 500, 502, 503, 504, connection reset or timeout. Everything else is permanent: log, stop that request, mark the layer `partial`. |
| Backoff | exponential, base 2 s, cap 60 s, full jitter, max 5 attempts. `Retry-After` (seconds or HTTP-date) overrides the computed wait if longer. |
| Special case: daily quota | An Open-Meteo 429 with reason "Daily API request limit exceeded" (`S/open-meteo-climate-cmip6.json`) is not retried within the run. It is marked `quota_exhausted` and the run resumes on the next day from the cache. |
| 302 or 301 | Never followed silently for key-gated hosts. Census 302 to `missing_key.html` is a hard failure ("key missing or invalid"), not an empty result. NRI legacy 301 is a hard failure ("host moved"). |
| Idempotency | A request is identified by `fetch_id`. If the raw file for that `fetch_id` exists and is within TTL, the step is a cache hit and makes no call. Outputs are written to `*.tmp` and renamed. A re-run with the same SHA and the same raw cache gives identical output hashes. |
| Concurrency | Sequential per host. Matrix jobs are used only across counties for Landsat reads, not for API calls. |
| Headers | `User-Agent: climate-observatory-research/0.1 (+CONTACT_URL)` on every call. `CONTACT_URL` is a project page URL, not a personal email. |

### 0.5 Versioning, storage and how the app picks the current release

| Item | Design |
|---|---|
| Release id | `YYYY.MM.N` (data-architecture.md `dataset_versions.version`). One release is an atomic set of layers, not one version per layer. |
| Layout | `data/releases/<version>/manifest.json`, `qa_report.json`, `README.md`, `layers/<layer_id>.parquet` (attributes), `layers/<layer_id>.provenance.json`, `geo/tracts_2020.geojson` (simplified, EPSG:4326), optional `.pmtiles` |
| File naming | `<layer_id>__<source_version>__<geography_vintage>.<ext>`, for example `acs5_2020-2024__tiger2020.parquet`. The hash is recorded in the manifest, not the name, so a rename never changes the hash chain. |
| Hashes | SHA-256 of every raw input (`input_manifest`) and every output (`output_manifest`). A manifest self-hash is stored in `data/releases/CURRENT`, so a tampered manifest is detected. |
| Where stored | (1) `data/releases/<v>/` in the public repo for files up to about 5 MB each (my working cap to keep git history small; not a platform limit). (2) GitHub Release assets for larger bundles. ADR-0010 section 3 names "repository or GitHub Releases". (3) Supabase Storage `releases` only if a file cannot live in the repo, and nothing over 50 MB (ADR-0010 section 5, platform-limits.md). **Inconsistency for Rowan:** `research-pipeline.md` step 10(a) uploads every bundle to Storage, and ADR-0010 makes Storage opt-in. I follow ADR-0010. |
| Raw inputs | Not committed if large. Small raw responses (ACS, PLACES, NCEI, POWER, ERA5, CMIP6, NWS) are packed as `raw-<version>.tar.zst` and attached to the GitHub Release, with hashes in the manifest, so a re-run does not depend on the Actions cache (10 GB per repository, platform-limits.md; eviction rules not verified). Large bulk files (TIGER zip, NRI CSV, SVI CSV) are re-fetched and the hash is checked. A mismatch fails the run with "upstream bytes changed". Landsat scenes are never stored. |
| Postgres | Only `dataset_versions` rows (candidate to current) and a deliberately small `tract_metrics` (section 5 below). Size check after every load (ADR-0010 rule 7). |
| Current release | The pipeline opens a PR bumping `data/releases/CURRENT` (ADR-0001/0009). A human merge sets it. After merge the migration or upsert step sets `app_settings.current_data_release`. The app reads that value, then `releases/<v>/manifest.json`, then the layer files. Candidate rows are not visible to `anon` (data-architecture.md section 5). |
| Corrections | Append-only. A new version `supersedes` the old one. Old bundles are never overwritten. |

## 1. Census ACS 5-year (`census-acs5`)

| Item | Design |
|---|---|
| Example request (from `dataset-inventory.md` Family 3 and the census-survey-data skill; the keyless 302 is `S/census-acs5-nokey.json`) | `https://api.census.gov/data/2024/acs/acs5?get=NAME,B01003_001E,B01003_001M,B19013_001E,B19013_001M&for=tract:*&in=state:12+county:086,011,099&key={CENSUS_API_KEY}`. The live data call is **not run**: no key exists in the session. Keyless metadata is run: `https://api.census.gov/data/2024/acs/acs5/variables/B19013_001E.json` (200, `S/census-acs5-2024-variable-metadata.json`). `/data/2025/acs/acs5.json` returned 404 (inventory). |
| Auth | `CENSUS_API_KEY`, GitHub Actions secret. Key goes in the query string, so URL redaction is mandatory in logs and manifests. Owner action needed (knowledge open question 8). |
| Limits | at most 50 variables per query (inventory); the Census Query Limits page says a key is required for all data queries (inventory; I did not re-read it). Numeric daily limit: not verified. |
| Output schema | `acs5_<period>__tiger<vintage>.parquet`, long form: `geoid` text(11), `vintage` int (2020), `variable` text (e.g. `B19013_001`), `estimate` double, `moe` double (90% level, null if the estimate is null), `unit` (`persons`, `USD_2024_inflation_adjusted`), `period_start` 2020, `period_end` 2024, `annotation` text, `flags` text[]. CRS: not applicable (attributes). `geoid = state(2)+county(3)+tract(6)` built by concatenation, zero-padded, never numeric. |
| Parsing rules | Array of arrays, row 0 is the header, all values are strings. The sentinels (-666666666, -999999999 and related) become null with an annotation. The `_M` variable is paired with every `_E`. The row count per county is checked against the TIGER tract count. |
| Cache | Permanent per vintage (a released vintage never changes). Key `fetch_id`. Re-fetch only on a new vintage (a new `data/{year}/acs/acs5` path appearing). |
| Failure checks | 302 means key missing (hard fail). 400 plain text means a bad variable (permanent). 204 means no rows (permanent; fail, since three counties must return rows). |
| Provenance extras | `source_version = "ACS 2020-2024 5-year"`, never "2024". `geography_vintage = "TIGER2020 tracts"`. Dollar variables carry the base-year label. |
| Runner | Actions only. |

## 2. TIGER/Line and county boundaries (`tiger-tracts`)

| Item | Design |
|---|---|
| Example request (DOCS-ONLY: `www2.census.gov` is not on the allow-list; URL from `dataset-inventory.md`) | `GET https://www2.census.gov/geo/tiger/TIGER2025/TRACT/tl_2025_12_tract.zip`. Not run. Counties (`tl_2025_us_county.zip`) are the same host family; the exact path is not verified. |
| Vintage trap | TIGER2025 `tl_2025_12_tract` is described in the inventory as 2020-vintage tracts. The ACS 2020-2024 join needs the 2020 vintage, and I could not verify the GEOID set from this session. The pipeline must therefore assert, at join time, that every ACS GEOID is in the geometry and vice versa (match rate reported). |
| Auth, limits | none; limits not published, so one file download per release. |
| Output schema | `geo/tracts_2020.geojson` (the display copy comes from the cartographic boundary file so polygons exclude water, per inventory; see Juno W1-T3 for simplification). Fields: `geoid` text(11), `vintage` int, `county_fips` text(5), `name`, `aland_m2` double, `awater_m2` double, `geometry` MultiPolygon, EPSG:4326 (native NAD83 EPSG:4269 recorded). Areas for statistics are computed in EPSG:5070, never in degrees. Filtered to counties 12086, 12011, 12099 (1,477 tracts expected from the PLACES counts 698+415+364, a cross-check only). |
| Cache and version | Download once per release. Hash recorded. A new TIGER year is a new `geography_vintage`, never an overwrite (`geographies` key is `(geoid, vintage)`). |
| Runner | Actions. |

## 3. CDC PLACES (`cdc-places`, Socrata `cwsq-ngmh`)

| Item | Design |
|---|---|
| Example request (`S/cdc-places-tract-2025.json`, ran 200) | `https://data.cdc.gov/resource/cwsq-ngmh.json?$where=countyfips in('12086','12011','12099')&$limit=5`. For the real pull: add `$limit=50000&$offset={n}&$order=locationid,measureid,datavaluetypeid`, so paging is deterministic. |
| Auth | none required. Optional `X-App-Token` (`SOCRATA_APP_TOKEN`) raises the throttle; without it 429 is possible (inventory). Numeric limit: not verified. |
| Output schema | `places_2025__tiger2020.parquet`: `geoid` text(11) (= `locationid`), `vintage` int, `measureid`, `datavaluetypeid` (`CrdPrv` or `AgeAdjPrv`), `value` double (%), `ci_low`, `ci_high` double (95% CI), `unit` `%`, `data_year` int (from `year`, mostly 2023, some 2022), `totalpopulation` int, `flags` (`model-based`, `circular_with_acs`). Strings parsed to numbers in the transform, never in the fetcher. Centroid `geolocation` is dropped (geometry comes from TIGER). |
| Versioning | `source_version = "PLACES 2025 release"`, with `data_year` carried separately. Do not label it 2025 data. `source_last_modified` from `X-SODA2-Truth-Last-Modified` (observed Fri, 12 Dec 2025 17:27:31 GMT). |
| Cache | per release. Weekly HEAD-style check of `X-SODA2-Truth-Last-Modified` in a cheap Actions job. A change opens an issue, it does not rebuild automatically. |
| Failure checks | 400 `{code,message}` means bad SoQL (permanent). Row-count check: tracts per measure should equal the inventory's 698 / 415 / 364 (CASTHMA) for the 2025 release. A mismatch warns. |
| Runner | Actions. |

## 4. FEMA NRI (`fema-nri`) and CDC/ATSDR SVI (`cdc-svi`)

| Item | NRI | SVI |
|---|---|---|
| Example request | **Fails on purpose** (`S/fema-nri-legacy-host.json`, 301): `https://hazards.fema.gov/nri/data-resources`. The current source is OpenFEMA at `www.fema.gov/about/openfema/data-sets/national-risk-index-data`. Exact file URL: **not verified** (host not on the allow-list). | `svi2.cdc.gov` CSV by year, state, geography (inventory). Exact file URL: **not verified**. The SVI docs page is `https://www.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html` (inventory, updated 2026-05-11). |
| Auth, limits | none, no numeric limit | none |
| Version | v1.20 (December 2025). Only the current version is served. The raw CSV **must be archived with its hash in the release**, otherwise the version is unrecoverable. | 2022 is built on ACS 2018-2022, on 2020 tracts. SVI up to 2018 is on 2010 tracts. State-ranked and US-ranked files differ. |
| Output schema | `nri_v1.20__tiger2020.parquet`: `geoid` (tract), `vintage`, `variable`, `value`, `unit`, `rating` (text). I would keep only the fields a scientist specifies. Heat Wave EAL is dollar-based and favours wealthy areas (inventory); it is context, not a heat-health measure. | `svi_2022_<usnat|FL>__tiger2020.parquet`: `geoid`, `vintage`, `variable`, `value`, `scale` (`percentile_0_1`), `rank_basis` (`state` or `us`). `-999` becomes null. Percentiles from different years or ranking bases are never averaged. A 2010-vintage SVI needs the 2010 to 2020 relationship file with population allocation (open question 3: scientists specify, Dev implements). |
| Cache | per release, hash checked | per release |
| Failure | 301 means source moved, so the pipeline stops. A changed hash for the same version label means a silent upstream correction (SVI 2022 MP_CROWD was fixed 2024-12-11, per inventory), so it is a QA failure with a diff. | same |
| Runner | Actions | Actions |

## 5. Tract metrics budget (ADR-0010 check, estimate)

| Item | Estimate (not measured; no tables exist) |
|---|---|
| Tracts | 1,477 (from the PLACES counts) |
| PLACES | 33 measures x up to 2 value types x 1,477 is up to about 97k rows |
| ACS | 40 variables x 1,477 is about 59k rows |
| Total with NRI, SVI, LST | roughly 200k to 300k rows per release |
| Concern | ADR-0010 says "a few metrics x about 1,500 tracts". At about 100 bytes of heap plus indexes per row, 250k rows is tens of MB per release, and releases accumulate. |
| Proposal (for Rowan and the owner) | `tract_metrics` loads only the metrics the app displays (a published list in the region config). Full layers stay in Parquet in the release bundle. Size is measured at step 11 and recorded in STATUS. |

## 6. NWS api.weather.gov (alerts, points, forecast)

| Item | Design |
|---|---|
| Example requests (ran 200) | Points: `https://api.weather.gov/points/25.7617,-80.1918` (`S/nws-points.json`: grid MFL 110,50; zone FLZ173; county FLC086). Hourly forecast: `https://api.weather.gov/gridpoints/MFL/110,50/forecast/hourly` (`S/nws-hourly-forecast.json`). Alerts, pilot zones: `https://api.weather.gov/alerts/active?zone=FLZ067,FLZ068,FLZ168,FLZ071,FLZ072,FLZ172,FLZ073,FLZ074,FLZ173,FLZ174,FLC086,FLC011,FLC099` (`S/nws-alerts-pilot-zones.json`, an empty FeatureCollection is valid). Heat filter, **not run**: `/alerts/active?area=FL&event=Extreme%20Heat%20Warning,Heat%20Advisory,Extreme%20Heat%20Watch`. |
| Auth and headers | No key. `User-Agent` required. An empty one got an HTML 403 (`S/nws-no-user-agent.json`; its metadata field `user_agent` says the real UA, which is wrong: the request was sent with an empty UA, so I do not treat that field as evidence). `Accept: application/geo+json`. |
| Limits | not published (inventory). The documented behaviour is that over-limit requests error and clear in about 5 s. Policy: at most 1 request per second, sequential. |
| Event names | NWS renamed "Excessive Heat" to "Extreme Heat" in 2025 (knowledge note); the filter must contain both old and new names. |
| Output: alerts archive | `nws_alerts_<yyyy>.parquet` (append-only, dedupe on `id`): `alert_id`, `event`, `severity`, `urgency`, `certainty`, `area_desc`, `ugc[]`, `same[]`, `sent`, `effective`, `onset`, `expires`, `ends` (all UTC `Z`, converted from offsets), `sender_name`, `headline`, `message_type`, `fetch_id`. Geometry is usually null; join through UGC zone polygons (`zones/forecast`, `zones/county` pulled monthly). Zone polygons: EPSG:4326. |
| Output: forecast | live only, not a release layer. Normalise `temperature` (degF) and `dewpoint` (degC) to degC from their own unit fields. `windSpeed` strings like "7 mph" are parsed to m/s. Store the point's grid id. |
| Caching (inventory) | alerts 60 s with `If-Modified-Since`, forecasts 15 to 60 min keyed on grid, points and zones months. |
| Alert history | NWS keeps only 7 days (inventory). **Design:** an Actions job every 3 days fetches the last 7 days of heat alerts and appends them, so one missed run still leaves an overlap. A gap longer than 7 days is recorded as a `gap` row and never filled. Whether `/alerts` accepts `start` and `end` parameters is **not verified** here (docs host not fetched); the fallback is polling `/alerts/active` more often. A contract test is needed before relying on it. |
| Failure | 403 HTML means UA missing (config bug). 404 means point outside coverage. 5xx on `/gridpoints` is retried, then fall back to the last cached forecast with its age (quality doc section 5: alerts older than 15 min and forecasts older than 6 h show "unavailable"). |
| Runner | Alerts and forecast live via Netlify function. Alert archive and zones via Actions. |

## 7. NOAA NCEI: Access Data Service and CDO v2

| Item | ADS (`ncei-ads`) | CDO v2 (`ncei-cdo-v2`) |
|---|---|---|
| Example request | `https://www.ncei.noaa.gov/access/services/data/v1?dataset=daily-summaries&stations=USW00012839,USW00012849,USW00012844&startDate=2024-07-01&endDate=2024-07-03&dataTypes=TMAX,TMIN&units=metric&format=json&includeStationName=true` (ran 200, `S/ncei-ads-daily-summaries.json`) | `https://www.ncei.noaa.gov/cdo-web/api/v2/datasets` returned 400 `Token parameter is required.` (`S/ncei-cdo-v2-no-token.json`). With a token, **not run**: `/data?datasetid=GHCND&stationid=GHCND:USW00012839&startdate=2024-07-01&enddate=2024-07-31&datatypeid=TMAX,TMIN&units=metric&limit=1000`. |
| Auth | none | header `token: {NOAA_CDO_TOKEN}`. Optional, owner action. Prefer ADS and use CDO only for metadata it lacks. |
| Limits | no published numeric limit. Policy: one station-year per request, 1 request per second. | documented 5 req/s and 10,000/day per token, `limit` at most 1000 (inventory) |
| Output | `ghcnd_daily.parquet`: `station_id`, `date` (local civil date `YYYY-MM-DD`), `element` (`TMAX`, `TMIN`), `value` double (degC), `unit`, `missing` bool, `completeness_season`. The station coordinates (point, EPSG:4326) are stored separately. Values arrive as strings. A missing element is absent from the record, so the transform builds the date grid and marks gaps. It never fills them. | same output if used |
| Semantics | Station is a point observation (observer's day, local standard time), not a tract value. TMAX and TMIN here are air temperature, a different quantity from Landsat LST and from the ERA5 grid. In the overlapping three days the grid TMAX was 2.0 to 2.4 degC below the Miami station (knowledge limitations; three days only, not a bias estimate). | |
| Cache | Older than 2 weeks: permanent. Re-pull the last 30 days weekly (inventory). | same |
| Failure | an empty array is valid for a short window. Check station presence against the search service (`.../access/services/search/v1/data?dataset=daily-summaries&stations=...`, ran 200, inventory). | 400 means no token. 429 means daily cap, resume next day. |
| Runner | Actions | Actions |

## 8. Open-Meteo ERA5 archive and CMIP6 climate API

| Item | ERA5 archive (`openmeteo-historical`) | CMIP6 (`openmeteo-climate`) |
|---|---|---|
| Example request | `https://archive-api.open-meteo.com/v1/archive?latitude=25.77&longitude=-80.19&start_date=1991-01-01&end_date=2020-12-31&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min&timezone=America/New_York&models=era5` (ran; from `SC/miami_era5_cmip6_output.txt`; trimmed `SC/sample_era5_1991_2020_trimmed.json`). Also `S/open-meteo-historical-era5.json` (best_match, 7 days). | `https://climate-api.open-meteo.com/v1/climate?latitude=25.77&longitude=-80.19&start_date=2041-01-01&end_date=2050-12-31&models=MRI_AGCM3_2_S&daily=temperature_2m_max,temperature_2m_min` (ran; `SC/sample_cmip6_mri_2041_2050_trimmed.json`). The `S/open-meteo-climate-cmip6.json` attempt failed with 429, so it holds no data. The repo does have one real CMIP6 sample (`SC/`), so the inventory's "no CMIP6 sample" wording is outdated (see Section 15). |
| Auth, limits | none; free tier non-commercial only; 600/min, 5,000/h, 10,000/day, 300,000/month (inventory, from open-meteo.com/en/terms). Limits are per IP, and GitHub runners share IPs, so 429 can occur at low counts. | same |
| Pinning | Always send `models=`. Never use default `best_match`: it blends ERA5, ERA5-Land and IFS and the mix changes in 2017 (knowledge note), which breaks trends. `S/open-meteo-historical-era5.json` used best_match, so I treat it only as a format fixture. | `models=` is required. The API serves dates only up to 2050-12-31 (a 2041 to 2060 request returns "Invalid date", from the script docstring). Ensemble size is recorded. A model missing a variable is dropped for that variable and the reduced size is reported. |
| Output | `era5_daily_<cell>.parquet`: `cell_id`, `requested_lat`, `requested_lon`, `returned_lat`, `returned_lon`, `elevation_m`, `date` (local civil date), `variable`, `value` degC, `variable_kind = model_estimate (reanalysis)`, `spatial_support = coarse_grid`. Never on a tract choropleth. | `cmip6_daily_<model>_<cell>.parquet`, same shape, `variable_kind = projection`, plus `model`, `scenario` (not stated by the API response in the sample; **not verified**, to be taken from the docs by the climatologist), `ensemble_n`. |
| Day definition | `timezone=America/New_York` gives local days, but the response says `utc_offset_seconds: -18000` and `GMT-5` even in July (open question 4: whether daily extremes use standard-time days is unverified). | The climate sample returns `timezone: GMT`, so days are **UTC days**, a different day definition from ERA5 local days. Combining the two for hot-night counts needs a documented alignment (climatologist decides). |
| Cache | Cache forever once older than 7 days. Re-fetch inside the delay window (inventory; the "5-day delay" is the inventory's wording, not re-verified). Round coordinates to the model cell so keys collapse. | permanent; computed once offline per release for the pilot grid, never on demand |
| Failure | JSON `{"error":true,"reason":...}` with 4xx. 429 daily quota: stop, resume next day. | same, plus "Invalid date" 400 |
| Runner | Actions | Actions |

Hot-night counts and similar thresholds are the scientists' choice (the 26.67 degC threshold in the sample script is theirs); the pipeline only stores daily values and the sidecar records the threshold if a derived count is made.

## 9. NASA POWER (`nasa-power`)

| Item | Design |
|---|---|
| Example request (ran 200, `S/nasa-power-daily.json`) | `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,T2M_MAX,RH2M,ALLSKY_SFC_SW_DWN&community=RE&longitude=-80.1918&latitude=25.7617&start=20240701&end=20240707&format=JSON` |
| Auth, limits | none. No numeric limit found in the pages read. At most 20 parameters per point request, regional requests one parameter (inventory). Policy: sequential, 1 request per second. |
| Output | `power_daily_<cell>.parquet`: `date` (YYYYMMDD to `YYYY-MM-DD`), `parameter`, `value`, `unit` (from the response `parameters` block), `fill_value_applied` bool (-999 becomes null), `time_standard = LST` (solar time, about 21 min off EST at Miami, not DST-aware), `spatial_support = coarse_grid` (about 50 km). Solar radiation is kWh/m2/day, which must not be mixed with Open-Meteo MJ/m2. Header `api.version` (v2.10.5 in the sample) is stored in `source_version`. |
| Cache | immutable once final. Re-fetch the latest 3 months (inventory). |
| Failure | fill -999, schema changes (the api version string changes), no explicit error shape observed. |
| Runner | Actions. Use is as a covariate or cross-check for ERA5, not a tract layer. |

## 10. Landsat Collection 2 Level-2 via Planetary Computer STAC (`landsat-c2l2-pc`)

| Item | Design |
|---|---|
| Example request (ran 200, `S/planetary-computer-landsat-c2-l2.json`; script `samples/remote-sensing/query_landsat_stac.py`) | `https://planetarycomputer.microsoft.com/api/stac/v1/search?collections=landsat-c2-l2&bbox=-80.9,25.1,-79.9,26.98&datetime=2024-06-01/2024-08-31&limit=2`. For the real run use POST with CQL2 (`eo:cloud_cover < 20`, `platform in (landsat-8, landsat-9)`). Token: `GET https://planetarycomputer.microsoft.com/api/sas/v1/token/landsat-c2-l2` (200, anonymous, about 15 min: issued 02:49Z, expiry 03:04:14Z, inventory). Note: the script uses bbox `-80.9,25.1,-80.0,26.98` and the inventory example uses `-79.9` as the east edge. The bbox must come from the region config (union of the three TIGER county bounds), not from either hard-coded value. |
| Auth | none (anonymous SAS). The token is never logged and the href is stored **without** the SAS query. |
| Limits | not documented in the pages read. Policy: 0.2 s pause between STAC pages (the script's value), windowed COG reads on the pilot bbox only. Hrefs resolve to Azure West Europe storage (observed), so latency is high. |
| Processing choices (Priya and Juno own the method; Dev implements) | ST scale: Kelvin = DN x 0.00341802 + 149.0, DN 0 is fill, convert to degC after masking (quality doc section 2). `qa_pixel` mask for cloud, shadow, snow, water. At least N clear observations per pixel (proposed N at least 3 per season). Tract suppressed under 50% valid land pixels. Zonal mean in EPSG:5070 (native EPSG:32617). |
| Output | `lst_<season>_<year>__tiger2020.parquet`: `geoid`, `vintage`, `period_start`, `period_end`, `lst_median_degC`, `lst_sd`, `lst_p90`, `n_valid_px`, `coverage_frac`, `n_scenes`, `scene_ids` hash, `flags`. The quantity is **land surface temperature**, clear-sky, late-morning overpass (about 10:40 to 11:40 local, quality doc), **never air temperature**. `quantity_kind = land_surface_temperature`, `variable_kind = observation (satellite retrieval)`, `uncertainty` states RMSE about 2.2 to 2.3 K at non-urban land sites (cited in the gis-analysis skill). Rasters are not stored. Optional derived COG is out of scope. |
| Cache | STAC results per (bbox, season) for days. Composites permanent, keyed by the sorted item id list hash. Raw scenes are never stored, so reproducibility rests on the item ids plus the manifest. If USGS reprocesses an item the same id could change bytes. **Open point:** whether item `updated` and the asset ETag are recorded. I propose recording both, and it is not verified that STAC exposes ETag consistently. |
| Failure | expired SAS gives a 403 from blob storage: refresh the token at 10 min, retry once with a fresh token. STAC 5xx gets backoff. Paging via `links[rel=next]`. Zero scenes for a tract is a flag, never a zero value. |
| Runner | Actions only (6 h per job limit, matrix by county). The single-CPU 15-minute job limit in platform-limits.md (search excerpt only) must be checked before choosing a runner size. |

## 11. Literature APIs (OpenAlex, Crossref, Europe PMC, PubMed)

Runner: the agent worker (Netlify background steps, at most 15 min), never a pipeline layer. Results are stored per `fetched_documents` (URL, hash, size; not full text in Postgres, ADR-0010 rule 6). Cache 30 days, and retraction status is re-checked before publishing (inventory).

| API | Example request (all ran 200) | Auth and headers | Limit (inventory) | Output fields kept | Notes |
|---|---|---|---|---|---|
| Crossref | `https://api.crossref.org/works?query=urban+heat+island+Miami&rows=2` (`S/crossref-works.json`) | `mailto` query parameter for the polite pool; see below | observed `x-rate-limit-limit: 1` per `1s`, `x-api-pool: public-array`; revised from 2025-12-01, per-email limits from July 2026 | DOI (lowercase), title, authors, issued year, container, `update-to`, `relation`, `type` | retraction check through `update-to` and `relation` |
| OpenAlex | `https://api.openalex.org/works?search=urban%20heat%20Miami&per-page=2` (`S/openalex-works.json`) | optional `OPENALEX_API_KEY` | keyless about USD 0.10/day, free key USD 1/day; observed cost USD 0.001 per list call | id, DOI, `is_retracted`, abstract (inverted index, reconstruct) | budget tracked from `x-ratelimit-remaining-usd` |
| Europe PMC | `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=%22urban%20heat%22%20AND%20Florida&format=json&pageSize=2` (`S/europepmc-search.json`) | none | no published key or limit; policy at most 3 req/s | PMID, DOI, `resultList.result[]` | `cursorMark` paging |
| PubMed | `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=urban+heat+island+Florida&retmode=json&retmax=3` (`S/pubmed-esearch.json`) | send `tool` and `email` parameters; optional `api_key` | observed `x-ratelimit-limit: 3` req/s keyless, 10 with key | `esearchresult.idlist`, then `esummary` or `efetch` | the `email` parameter has the same owner-decision dependency as Crossref |

**Crossref contact address (owner decision G, open, not decided here).** The polite pool wants `mailto`. The `User-Agent` contact and PubMed `email` have the same question. Until the owner decides, the design must work without it: the public pool at 1 request per second, sequential, and a `CROSSREF_MAILTO` config value that is empty by default. The fetcher must refuse to send a personal address that is not in the secret or config, and a unit test checks that the committed config holds no email-shaped string. Provenance records `x-api-pool` so a reader can see which pool served a response. This must not be committed in the repo (it is a public repo, so any address in a config file would be public).

## 12. Dependencies

| Dependency | Needed by | Status |
|---|---|---|
| `CENSUS_API_KEY` in Actions secrets | ACS | owner action, open (open question 8) |
| `NOAA_CDO_TOKEN`, `OPENALEX_API_KEY`, `SOCRATA_APP_TOKEN` | optional | optional |
| Region config `data/regions/<region>.yaml` (bbox, counties, vintages, metric list) | all | not yet created; I propose its fields in Section 14 |
| Lockfile (uv.lock) | reproducibility | not created |
| Host allow-list: `www2.census.gov`, `svi2.cdc.gov`, `www.fema.gov`, `www.mrlc.gov`, HeatRisk hosts, Landsat blob host | live verification of DOCS-ONLY rows | owner decision (open question 7); this does not affect the runtime, only my ability to verify |
| Climate scientists' variable lists, QA mask bits, thresholds, weighting, crosswalk | Landsat, ACS-derived, SVI 2010 to 2020 | scientists specify; Dev implements and does not choose |
| Step 11 | any Postgres load | no tables before step 11 (ADR-0010) |

## 13. Failure modes and tests

All tests in CI run without secrets and without network. Fixtures from the saved samples are labelled `mock_` or `[mock]` in test names (automated-testing skill). No test is reported as passed until it has run. None have run, because nothing is built.

| Failure | Detection | Behaviour | Test (fixture) |
|---|---|---|---|
| API down, 5xx, timeout | retry policy exhausted | last cached value kept with its `retrieved_at`; the layer is marked `stale`; release blocked if a required input is stale beyond its freshness limit | unit: scripted 503, 503, 200 sequence; 429 with `Retry-After`; a 400 is not retried |
| Daily quota (Open-Meteo 429) | reason string | stop that source, resume next run, no partial overwrite | `S/open-meteo-climate-cmip6.json` as the 429 fixture |
| Missing or wrong key | Census 302 to `missing_key.html`, CDO 400 "Token parameter is required." | hard failure with a message, never an empty parse | `S/census-acs5-nokey.json`, `S/ncei-cdo-v2-no-token.json` |
| Missing User-Agent | NWS 403 HTML | config bug, fail before any request. A pre-flight test asserts the UA is set on every client. | `S/nws-no-user-agent.json` (metadata field is wrong, see section 6) |
| Schema change | contract test: required keys, types, units block present (for example `daily_units`, `parameters`, the ACS header row) | fail the layer with a diff of keys | one parse test per file in `S/` (20), plus `SC/` samples |
| Partial data | row-count assertions (tracts per county vs TIGER; PLACES per measure; days per series), completeness per season | the missing parts are flagged. Imputation is never silent (`<var>_imputed`). Suppression thresholds from the quality doc apply. | truncated-fixture test: drop 5% of tracts and expect a failure |
| Wrong vintage | ACS GEOIDs vs geometry vintage; layer `vintage` vs `geography_vintage`; temporal gap (LST vs ACS over 3 years) | join refused, or a `temporal_mismatch` flag | fixture with 2010 and 2020 GEOIDs mixed |
| Upstream bytes changed with the same version label | raw hash differs from the manifest | QA failure with a diff, a new version supersedes | hash-mismatch unit test |
| Stale cache | `retrieved_at` vs TTL per source | re-fetch if past TTL, else hit | clock-injected unit test |
| Units | NWS degF vs degC in one object, Landsat scale factor, POWER kWh vs Open-Meteo MJ, percent vs fraction | conversions from the field's own unit; blank units fail QA | `S/nws-hourly-forecast.json`, `S/nasa-power-daily.json` |
| Sentinels | -666666666, -999, DN 0, null, absent NCEI element | become null with a flag | parse tests on sentinel rows |
| Key leak | URLs, manifests, logs | scan for `key=`, `sig=`, `token` values, key-shaped strings; fail the release | the existing `knowledge/data-pipeline-engineer/examples/check_sample_envelopes.py` check, extended to manifests |
| Sidecar completeness | required 26 fields, `units` not blank, `uncertainty` for ACS, PLACES, CMIP6, satellite | block the release | schema test in `qa.py` |
| Determinism | same SHA and same raw cache give the same output hashes | the `verify` job. Its tolerance and sample rule are undefined (open question 5). | needs a spec from the architect and the statistician |
| Size | `pg_database_size` and disk after every load; alert at 250 MB (ADR-0010) | stop the load | measured at step 11, recorded in STATUS |

Live checks (one real call per source, saved and hashed) are run by Actions, labelled live. Fixture runs are labelled mock.

## 14. Region config fields (proposal, for the architect)

`region_id`, `state_fips`, `county_fips[]`, `bbox` (derived from TIGER, not typed by hand), `geography_vintage`, `acs.vintage`, `acs.variables[]`, `places.release`, `places.measures[]`, `landsat.seasons[]`, `landsat.cloud_max`, `era5.cells[]`, `cmip6.models[]`, `nws.zones[]`, `ghcnd.stations[]`, `tract_metrics.published[]`. Config hash goes in the manifest.

## 15. api-inventory.md

I did not change `docs/research/api-inventory.md`. Two items for a later edit by whoever owns it (I can do it on request):
1. Section 1 shows the climate request as "failed 429" but a real CMIP6 sample exists at `docs/research/samples/climate/sample_cmip6_mri_2041_2050_trimmed.json`, and the 2041 to 2050 limit appears in the script. The knowledge `limitations.md` still says "no CMIP6 sample with data exists".
2. The Landsat example bbox (`-79.9` east edge) differs from the repo script (`-80.0`). Cosmetic, but the config rule above removes the ambiguity.

---

**Summary.** Every source has a runner, example request from a saved sample or the inventory, auth, limits (cited as "inventory", or marked not verified), output schema, cache rule, failure mode and test. One versioning scheme covers all of it: atomic `YYYY.MM.N` release bundles with a hashed manifest and a human-merged `CURRENT` pointer. The three things I would most like reviewed are: (1) `tract_metrics` may exceed the ADR-0010 "few metrics" assumption unless only displayed metrics are loaded; (2) the research-pipeline.md "upload to Storage" step conflicts with ADR-0010's opt-in rule; (3) the NWS alert archive depends on an unverified `start`/`end` parameter.

**Uncertainty and limits.**
- I fetched nothing from the web. Rate limits are quoted from the repo inventory, which cites provider pages checked 2026-12-10; I did not re-read them.
- The Census data call, CDO with a token, TIGER, NRI and SVI file URLs, NWS heat-event filter, and `/alerts` `start`/`end` support were not run or verified.
- The tract and row counts, the 5 MB repo cap, and the Postgres size estimates are my arithmetic or working policy, not measurements or platform limits.
- ERA5 delay window, Actions cache eviction, and whether the STAC response exposes a stable ETag are not verified.
- The ERA5 `GMT-5` in July and the CMIP6 UTC-day definition are unresolved (open question 4).
- The CMIP6 scenario is not in the saved response; I did not assume one.
- Nothing is built, so no test has run.

**Files changed.** None. I wrote no files. Kai saves this text to `/home/user/climate-resilience-observatory/docs/plans/design-review/data-pipeline-engineer.md`.

**Needs review by.** Priya (Landsat, LST labelling, CRS, masks, vintage joins). Vera (secret handling, URL redaction, Crossref and `email` addresses in a public repo, SAS token handling, the fetch allow-list). Rowan reconciles the Storage conflict, the section 2 provenance additions and the `tract_metrics` budget.

**Decisions for the owner (listed, not decided).**
- D: main ruleset. It affects whether the `CURRENT` pointer PR is actually enforced as the human gate (CODEOWNERS only works with a ruleset).
- F: Claude refusal retry policy. Not relevant to data ingestion except the $10 cap on the literature pipeline.
- G: Crossref (and PubMed `email`, User-Agent contact) address. The design works without it, at 1 request per second on the public pool.
- Related, not on the plan's list: set `CENSUS_API_KEY` (required) and optional `NOAA_CDO_TOKEN`, `OPENALEX_API_KEY`, `SOCRATA_APP_TOKEN` in Actions secrets; add the data hosts to the allow-list so DOCS-ONLY rows can be verified (open questions 7 and 8).
