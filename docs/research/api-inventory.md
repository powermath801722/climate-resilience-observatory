# API inventory

Checked 2026-12-10. "Observed" means seen in a response from this session. "Documented" means taken from the cited documentation page. Example requests marked **[ran]** were executed, and their trimmed responses are in `docs/research/samples/data-sources/`. Requests marked **[not run]** were blocked by the session allowlist or need a key.

Common client rules for the Observatory:

- Send `User-Agent: climate-observatory-research/0.1 (+contact URL)` on every request.
- Keep keys server-side. Never ship keys in the PWA bundle.
- Route all third-party calls through a caching edge function, so many users do not multiply upstream calls.
- Treat HTTP 429 and 5xx as retryable: exponential backoff with jitter, honouring `Retry-After`.
- Treat other 4xx responses as permanent.

---

## 1. Open-Meteo

| | Forecast | Historical | Climate |
|---|---|---|---|
| Endpoint | `https://api.open-meteo.com/v1/forecast` | `https://archive-api.open-meteo.com/v1/archive` | `https://climate-api.open-meteo.com/v1/climate` |
| Key params | `latitude, longitude, hourly=, daily=, timezone, forecast_days (<=16), past_days, models, temperature_unit` | `latitude, longitude, start_date, end_date, daily/hourly, timezone, models (era5, era5_land, ...)` | `latitude, longitude, start_date, end_date (1950-2050), models (required), daily=` |
| Rate limit (documented, free tier) | 600/min, 5,000/h, 10,000/day, 300,000/month per IP/app; non-commercial only | same | same |

Docs: https://open-meteo.com/en/terms, https://open-meteo.com/en/docs/historical-weather-api, https://open-meteo.com/en/docs/climate-api.

**Example requests:**

- **[ran, 200]** `https://api.open-meteo.com/v1/forecast?latitude=25.7617&longitude=-80.1918&hourly=temperature_2m,relative_humidity_2m,apparent_temperature&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FNew_York&forecast_days=3`
- **[ran, 200]** `https://archive-api.open-meteo.com/v1/archive?latitude=25.7617&longitude=-80.1918&start_date=2024-07-01&end_date=2024-07-07&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max&timezone=America%2FNew_York`
- **[ran, failed 429]** `https://climate-api.open-meteo.com/v1/climate?latitude=25.7617&longitude=-80.1918&start_date=2050-07-01&end_date=2050-07-07&models=MRI_AGCM3_2_S,EC_Earth3P_HR&daily=temperature_2m_max`

**Response shape** (observed):

```
{latitude, longitude, generationtime_ms, utc_offset_seconds, timezone, timezone_abbreviation, elevation,
 hourly_units:{time:"iso8601", temperature_2m:"°C", ...}, hourly:{time:[...], temperature_2m:[...]},
 daily_units:{...}, daily:{time:[...], ...}}
```

- Arrays are parallel; null means missing.
- The returned latitude and longitude are the grid cell centre, not the requested point. Store both.

**Failure behaviour** (observed):

- JSON body `{"error":true,"reason":"..."}` with an HTTP 4xx status.
- The quota error was HTTP 429 with reason "Daily API request limit exceeded. Please try again tomorrow."

**Caching advice:**

- Forecast: cache 1 h per (rounded lat/lon, variable set).
- Historical: cache indefinitely once older than 7 days. Data inside the ERA5 5-day delay window changes; re-fetch it.
- Climate: cache permanently. Pre-compute for the pilot grid offline, not on demand.
- Round coordinates to the model grid, so cache keys collapse.

## 2. NASA POWER

- **Endpoint:** `https://power.larc.nasa.gov/api/temporal/{daily|hourly|monthly|climatology}/point`, plus `/regional`.
- **Params:** `parameters` (≤20 per point request), `community` (RE|AG|SB), `latitude, longitude, start, end (YYYYMMDD), format (JSON|CSV|NETCDF|ASCII)`, `time-standard` (LST|UTC on hourly).
- **[ran, 200]** `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,T2M_MAX,RH2M,ALLSKY_SFC_SW_DWN&community=RE&longitude=-80.1918&latitude=25.7617&start=20240701&end=20240707&format=JSON`
- **Shape:** GeoJSON Feature with `properties.parameter.{NAME:{YYYYMMDD:value}}`, plus `header` (api version v2.10.5, sources, fill_value -999, time_standard LST) and `parameters` (units, longname).
- **Rate limits:** no numeric limit found in the pages read. Regional requests are limited to one parameter (https://power.larc.nasa.gov/docs/services/api/temporal/monthly/). Be conservative: run requests sequentially.
- **Caching:** archive data is effectively immutable once final. Near-real-time values are revised, so re-fetch the most recent 3 months.

## 3. NWS api.weather.gov

- **Docs:** https://www.weather.gov/documentation/services-web-api
- **Required header:** `User-Agent`. Observed: an empty User-Agent got **403 Access Denied** (an Akamai-style HTML body, not JSON).
- **Accept:** `application/geo+json` (default) or `application/ld+json`. The CAP format is also available for alerts.

| Purpose | Request | Ran |
|---|---|---|
| Grid lookup | `GET /points/25.7617,-80.1918` → MFL 110,50; forecastZone FLZ173; county FLC086 | 200 |
| Hourly forecast | `GET /gridpoints/MFL/110,50/forecast/hourly` | 200 |
| Active alerts, state | `GET /alerts/active?area=FL` | 200 (6 features) |
| Active alerts, pilot | `GET /alerts/active?zone=FLZ067,FLZ068,FLZ168,FLZ071,FLZ072,FLZ172,FLZ073,FLZ074,FLZ173,FLZ174,FLC086,FLC011,FLC099` | 200 (0 features) |
| Zone list | `GET /zones?type=forecast&area=FL` | 200 |
| Heat alerts only | `GET /alerts/active?area=FL&event=Extreme%20Heat%20Warning,Heat%20Advisory,Extreme%20Heat%20Watch` | not run |

**Response shapes:**

- Alerts: a GeoJSON FeatureCollection. `properties` include `id, event, severity, urgency, certainty, areaDesc, geocode{SAME, UGC}, sent, effective, onset, expires, ends, senderName, headline, description, instruction`. `geometry` is often null for zone-based alerts; join on `geocode.UGC` to the zone polygons instead.
- Hourly forecast: `properties.periods[]` with `startTime` (ISO with offset), `temperature` (degF integer), `temperatureUnit`, `dewpoint{unitCode:"wmoUnit:degC"}`, `relativeHumidity`, `windSpeed` (string, e.g. "7 mph").
- Units are mixed in one response: temperature in degF, dewpoint in degC. Normalise them.

**Rate limit:** not published; the docs describe a generous limit for typical use. Requests above the limit get an error and can be retried once it clears, typically within about 5 s.

**Failure behaviour:**

- 403 without a User-Agent.
- 404 for points outside coverage.
- Transient 5xx on `/gridpoints` is commonly reported (not observed in this session). Retry and fall back to the last cached forecast.
- Errors are `application/problem+json`, except the 403, which is HTML.

**Caching:**

- Alerts: 60 s. Use `If-Modified-Since` and `Expires`.
- Forecasts: 15-60 min, keyed on grid.
- Points and zones: cache for months.
- Alerts history is only 7 days. To build an archive, the Observatory must poll and store alerts itself.

## 4. NWS HeatRisk [not run, host not allowed]

- **Daily files:**
  - `https://www.wpc.ncep.noaa.gov/heatrisk/data/HeatRisk_{1..7}_Mercator.tif` (GeoTIFF)
  - `HeatRisk_Day{1..7}_Fcst.kml`
  - `HeatRisk_Entire_Fcst.kml`
  - Archive at `/heatrisk/data/archive/`
- **Services:** `https://mapservices.weather.noaa.gov/experimental/rest/services/NWS_HeatRisk/ImageServer` (REST `identify`/`exportImage`), WMS/WMTS and WCS.
- **Caching:** once a day, after WPC issuance. Store the date-stamped archive copy for provenance.

## 5. NOAA NCEI

- **CDO v2:** `https://www.ncei.noaa.gov/cdo-web/api/v2/{datasets|datacategories|datatypes|locations|stations|data}`
  - Header `token: <TOKEN>`.
  - Documented limits: 5 req/s and 10,000 req/day per token; `limit` ≤ 1000.
  - **[ran]** without a token → `400 {"status":"400","message":"Token parameter is required."}`
  - Example once a token exists **[not run]**: `/data?datasetid=GHCND&stationid=GHCND:USW00012839&startdate=2024-07-01&enddate=2024-07-31&datatypeid=TMAX,TMIN&units=metric&limit=1000`
- **Access Data Service:** `https://www.ncei.noaa.gov/access/services/data/v1`
  - **[ran, 200]** `?dataset=daily-summaries&stations=USW00012839,USW00012849,USW00012844&startDate=2024-07-01&endDate=2024-07-03&dataTypes=TMAX,TMIN&units=metric&format=json&includeStationName=true`
  - Shape: a JSON array of flat records `{DATE, STATION, NAME, TMAX:"31.1", TMIN:"24.4"}`. Values are strings, and missing elements are simply absent.
  - The companion search service `https://www.ncei.noaa.gov/access/services/search/v1/data?dataset=daily-summaries&stations=...` **[ran, 200]** returns station period of record and data-type coverage.
  - No published numeric rate limit found. Keep requests to ≤1 station-year chunk each.
- **Caching:** daily summaries more than 2 weeks old rarely change. Cache them and re-pull the last 30 days weekly.

## 6. Microsoft Planetary Computer STAC (Landsat C2 L2)

- **Search:** `POST|GET https://planetarycomputer.microsoft.com/api/stac/v1/search`
  - **[ran, 200]** `?collections=landsat-c2-l2&bbox=-80.9,25.1,-79.9,26.98&datetime=2024-06-01/2024-08-31&limit=2`
  - Use POST with CQL2 to filter `eo:cloud_cover<20` and `platform in (landsat-8, landsat-9)`.
- **Token:** `GET https://planetarycomputer.microsoft.com/api/sas/v1/token/landsat-c2-l2` **[ran, 200]**, anonymous. Returns `{token, msft:expiry}`. Observed: the token was issued at 02:49Z and `msft:expiry` was 03:04:14Z, so it lives about 15 minutes. Append the token as a query string to asset hrefs, and refresh it before expiry.
- **Shape:** STAC ItemCollection. Items carry `properties.datetime`, `eo:cloud_cover`, `platform`, `landsat:wrs_path/row` and the projection code, and `assets.{lwir11, qa_pixel, red, nir08, ...}.href` (COG).
- **Failure behaviour:**
  - Expired token → 403 from blob storage.
  - STAC 5xx under load.
  - Paging via a `links[rel=next]` token.
- **Caching:** search results per (bbox, season) for days. Derived LST composites stored permanently with their item IDs.

## 7. Census Data API (ACS 5-year) [key required]

- **Endpoint:** `https://api.census.gov/data/{vintage}/acs/acs5` (also `/acs5/subject`, `/acs5/profile`).
- **Params:** `get=` (≤50 vars), `for=tract:*`, `in=state:12+county:086,011,099`, `key=`.
- **[ran]** without a key → **302** to `missing_key.html`.
- **Metadata [ran, 200, keyless]:**
  - `/data/2024/acs/acs5.json`
  - `/data/2024/acs/acs5/variables/B19013_001E.json`
  - `/data/2025/acs/acs5.json` returned 404.
- **Shape:** a JSON array of arrays. The first row is the header, and all values are strings. Geography columns: `state, county, tract`.
- **Failure behaviour:**
  - 302 when the key is missing.
  - 400 with a plain-text error for bad variables.
  - 204 when there are no rows.
- **Caching:** an ACS vintage never changes after release. Cache permanently, keyed by vintage.

## 8. CDC PLACES (Socrata SODA)

- **Endpoint:** `https://data.cdc.gov/resource/cwsq-ngmh.json` (tract, 2025 release).
- **[ran, 200]** `?$where=countyfips in('12086','12011','12099')&$limit=5`
- **[ran, 200]** aggregation `?$select=countyname,count(distinct locationname) as tracts&$where=countyfips in(...) and measureid='CASTHMA'&$group=countyname`
- **Params:** SoQL `$select, $where, $group, $order, $limit` (default 1000), `$offset`. An optional `X-App-Token` header raises the throttle.
- **Shape:** an array of flat objects. Numbers arrive as strings. `geolocation` is a GeoJSON Point (tract centroid).
- **Response headers to store:** `X-SODA2-Truth-Last-Modified` (observed: Fri, 12 Dec 2025 17:27:31 GMT) and `X-SODA2-Fields`/`Types`.
- **Failure behaviour:** 400 with a JSON `{code, message}` for bad SoQL; 429 when throttled without a token.
- **Caching:** per release. Check `Last-Modified` weekly.

## 9. FEMA NRI, SVI, TIGER, NLCD, TCC (bulk files, not APIs) [not run]

- **NRI:** OpenFEMA downloads (https://www.fema.gov/about/openfema/data-sets/national-risk-index-data). Only the current v1.20 is served. The legacy `hazards.fema.gov/nri/*` → 301 to the RAPT page **[ran]**.
- **SVI:** `svi2.cdc.gov` CSV by year, state and geography.
- **TIGER:** `https://www2.census.gov/geo/tiger/TIGER2025/TRACT/tl_2025_12_tract.zip`
- **NLCD:** MRLC or ScienceBase GeoTIFFs.
- **TCC:** FS raster gateway.

Advice for all of these:

- Download once in a build pipeline.
- Record SHA-256, file name and release date.
- Convert to cloud-optimised GeoTIFF or GeoParquet, clipped to the pilot.
- Serve from the Observatory's own storage.

## 10. EPA AirNow and AQS [not run, keys required]

- **AirNow:**
  - Endpoints: `https://www.airnowapi.org/aq/observation/latLong/current/?format=application/json&latitude=25.76&longitude=-80.19&distance=25&API_KEY=...` and `/aq/forecast/latLong/`.
  - Per-key hourly limit. When it is exceeded, no data is returned until the next hour.
  - Errors are XML messages.
  - Cache observations for 1 h (they update 10-30 min past the hour) and forecasts for 1 day. For bulk data, use the file products (`files.airnowtech.org`).
- **AQS:**
  - Endpoint: `https://aqs.epa.gov/data/api/dailyData/byCounty?email=..&key=..&param=44201,88101&bdate=20240101&edate=20241231&state=12&county=086`
  - Limits: ≤10 req/min, 5 s pause, ≤5 params, one calendar year per request.
  - The response is wrapped as `{Header:[{status, rows, ...}], Data:[...]}`.

## 11. Literature APIs

| API | Example **[ran, 200]** | Limits | Notes |
|---|---|---|---|
| Crossref | `https://api.crossref.org/works?query=urban+heat+island+Miami&rows=2` | observed `x-rate-limit-limit: 1` per `1s` (public pool); polite pool needs `mailto`; per-email limits from 2026 | `message.items[]`; for corrections and retractions check `update-to` and `relation` on the work record |
| OpenAlex | `https://api.openalex.org/works?search=urban%20heat%20Miami&per-page=2` | keyless ≈ $0.10/day; free key $1/day; observed `x-ratelimit-cost-usd: 0.001` per list call, `x-ratelimit-remaining-usd` headers | `meta.count`; `results[].abstract_inverted_index`, `is_retracted` |
| Europe PMC | `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=%22urban%20heat%22%20AND%20Florida&format=json&pageSize=2` | no published key; keep ≤ a few req/s | `resultList.result[]`; use `cursorMark` paging |
| PubMed | `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=urban+heat+island+Florida&retmode=json&retmax=3` | observed `x-ratelimit-limit: 3` req/s keyless; 10 with `api_key` | `esearchresult.idlist`; then `esummary`/`efetch`; send `tool` and `email` |

Caching: literature metadata can be cached for 30 days. Re-check retraction status before publishing.
