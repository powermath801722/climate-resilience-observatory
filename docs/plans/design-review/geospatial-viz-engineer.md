<!-- Saved verbatim by Kai (orchestrator) from Juno's (geospatial-viz-engineer) Wave 1 return, W1-T3, Step 10 Round B, 2026-12-10. Not yet reviewed (reviewers: Sable, Quinn; reconciled by Rowan). Received after Kai's hand-back. -->

# Design review section: geospatial design (W1-T3, Juno, geospatial-viz-engineer)

Date: 2026-12-10. Status: DESIGN ONLY. Nothing was built, run, committed or pushed.

Evidence rule for this section. Every WebFetch I tried failed with a host-resolution error (maplibre.org, developer.mozilla.org, www.census.gov), so **I read no external page in this task**. Claims come from two places:
- **[repo]** means a file in this repository, named in the row.
- **[unverified]** means general knowledge that I did not check against an official page today. It must be confirmed before it becomes a requirement.

Numbers I propose are labelled **proposal**. Numbers I compute are labelled **derived**. Nothing here is a measured result.

## 1. Scope and fixed inputs

| Item | Position |
|---|---|
| Stack | MapLibre GL JS; static, versioned release files; PMTiles when scale requires (ADR-0003) [repo] |
| PostGIS | Enabled in schema `extensions`; simplified polygons keyed `(geoid, vintage)`; no rasters, no tile generation (ADR-0004) [repo] |
| Where heavy work runs | GitHub Actions (ADR-0002). Supabase Free, no tables before step 11 (ADR-0010) [repo] |
| Not reopened | PR-based approval, public repo, Deploy Previews off, $10 Anthropic cap, Supabase Free, model tiers |
| Listed, not decided | Owner decisions D, F, G. Owner decision 8, "host for large map tiles" (STATUS.md line 92, ADR-0009), is listed in section 7. |
| Meaning of layers | Owned by the scientists. I render what a layer means and never change it. Colour scales belong to Sable. |

## 2. Coordinate reference systems

| Purpose | CRS | Why | Where reprojection happens |
|---|---|---|---|
| Source geometry (TIGER/Line) | EPSG:4269 (NAD83), as published [repo: data-quality §3] | Record it in provenance. Never assume it is WGS84. | Pipeline only |
| Storage and exchange of vectors (release files, `geographies.geom`) | EPSG:4326 | Project convention [repo: data-quality §3, data-architecture §3] | Pipeline, once, at "aggregate" |
| Display | EPSG:3857 (MapLibre renders Web Mercator) | MapLibre consumes lon/lat GeoJSON and Web Mercator tiles. The browser never reprojects data itself. | Inside MapLibre only |
| Analysis, multi-region default (areas, buffers, zonal statistics) | EPSG:5070 (CONUS Albers, equal-area) | One CRS works for any future US region, so expansion needs no per-region choice. Project rule: never compute area in degrees [repo]. | Pipeline: vectors to 5070 |
| Analysis, pilot Landsat LST | EPSG:32617 (UTM 17N), the native CRS of the Landsat scenes on Planetary Computer (observed in the repo sample, data-quality §3) | Reproject the tract **vectors** to the raster CRS. Do not resample the LST raster. This avoids resampling error on a variable that is already uncertain. | Pipeline: vectors to 32617 for LST only |
| Analysis, NLCD and tree canopy | EPSG:5070 (their native CONUS Albers [repo]) | Same rule: move vectors, not rasters | Pipeline |

Design consequences:
- **Florida State Plane is not chosen.** Two reasons: it splits the pilot by zone, and I have no verified EPSG code for it. Verified codes are only those in the repo.
- **UTM is not strictly equal-area.** I do not claim that its area error is negligible. A test (section 9, T1) compares the 32617 area with the 5070 area and with TIGER `ALAND` plus `AWATER`. The result goes in provenance.
- **Per-region analysis CRS.** UTM zones differ between regions. `regions.crs` (data-architecture §3) should store the region's analysis CRS. The pilot value is 32617 for raster work. Area-weighted exposure and `area_land_m2` use 5070.
- **Two CRSs in one tract row.** LST uses 32617 and NLCD uses 5070, so a tract row carries values from two grids. This is fine because each raster is aggregated on its own and the results join by GEOID. **No raster-to-raster co-registration is needed for tract-level work.** A population-weighted (dasymetric) layer would need a common grid. That belongs to the data-pipeline engineer and statistician, and I do not design it here.
- **Datum shift.** NAD83 to WGS84 may shift coordinates by about a metre or two [unverified]. That is far below the 30 m pixel size and the 60-120 m native thermal resolution [repo: remote-sensing-gis]. The transform used is recorded in `processing_steps[]`.
- **Axis order.** Pipeline code must force lon/lat (x, y) order. The test is T2.

## 3. Tract and county boundaries

| Question | Design | Source |
|---|---|---|
| Analysis geometry | TIGER/Line tracts, `tl_2025_12_tract.zip` (Florida), filtered to the three counties. It keeps the full polygon including water and carries `ALAND` and `AWATER`, which makes it the area truth for validation. | [repo: dataset-inventory line 188]. File not fetched. Not verified. |
| Display geometry | Census cartographic boundary file (generalised, shoreline-clipped), same vintage. Pick one resolution from the offered set after measuring size. | [repo: dataset-inventory line 190] says to use these "so polygons do not include water". The offered resolutions were **not verified**. |
| Why two geometries | Zonal statistics need exact tract footprints and `ALAND`. Display needs light, land-only shapes. **The join key between them is GEOID, never geometry.** The build asserts that the two GEOID sets are identical (T6). | Design |
| Vintage | `geography_vintage = 2020 tracts` for ACS 2020-2024 and PLACES 2025. The TIGER release year (2025) is recorded separately from the geography vintage. | [repo: dataset-inventory lines 188-189] |
| Key | 11-digit GEOID, a string (2 state + 3 county + 6 tract). Never numeric: leading zeros. Primary key `(geoid, vintage)`. | [repo: data-architecture §3] |
| Pilot counties | Miami-Dade 12086, Broward 12011, Palm Beach 12099. A tract is in the pilot if its GEOID starts with one of these 5-digit codes. | [repo: CLAUDE gis skill, dataset-inventory] |
| County boundaries | Same source family and vintage. GEOID is 5 digits. They are used for county outlines, the county-level choropleth, and an area check: the sum of tract land areas must equal county `ALAND`, within the T1 tolerance. | Design |
| Expected tract count | PLACES lists 698 + 415 + 364 = 1,477 tracts for the CASTHMA measure (derived sum, observed in the PLACES API sample). That is a cross-check, not the expected geometry count. Geometry may have more tracts, for example zero-population or water-only tracts that PLACES omits. The unmatched list is published in provenance, not hidden. | [repo: dataset-inventory line 196] |
| Special tracts | Tracts with `ALAND = 0` or near-zero population (open water, large Everglades or conservation tracts) are **kept** and carry a flag (`no_land`, `small_population`). They are not silently dropped. The flag is shown on the map and in the table. Large sparse tracts will dominate a choropleth visually. That is a presentation caveat that Sable and I review, not something we remove. | Expected from the geography [unverified]. Confirm on the data. |
| Tract changes between vintages | 2010-vintage layers (CEJST, SVI up to 2018) go through the 2010-to-2020 relationship file with **population allocation**. The join step refuses to join if `geography_vintage` differs without a crosswalk (T7). | [repo: data-quality §6, dataset-inventory line 252] |
| Release contents | `geometry/<vintage>/tracts.display.geojson` is **content-hashed and immutable per geography vintage**. Metric files are per release and per layer. Changing a metric does not re-download geometry. | Design, consistent with data-architecture principle 4 |

## 4. Spatial joins

### 4.1 Raster to tract (Landsat LST, NDVI; NLCD, canopy)

| Rule | Design |
|---|---|
| Weights | **Primary: exact pixel coverage fraction** of each pixel inside the tract (area-weighted, in the analysis CRS). **Sensitivity run: pixel-centre-in-polygon.** The two are compared in a test (T4). Small tracts and coastlines are where they differ. The library is the data-pipeline engineer's choice. I specify the contract, not the tool. |
| Partial pixels | Weight by coverage fraction. A pixel whose land fraction is partial is weighted by the land part only, as far as the land mask allows. |
| Masks before aggregating | Per scene: cloud, dilated cloud, cirrus and shadow from `QA_PIXEL`, plus a `cdist` buffer and an uncertainty cut from the `qa` band (cut-off chosen by the remote-sensing specialist). Fixed land mask: NLCD class 11 water is excluded from the **denominator**. [repo: remote-sensing-gis, data-quality §6] |
| LST units | Scale 0.00341802, offset 149, nodata 0 give kelvin [repo: sample asset `lwir11`]. Convert to °C, stored in °C, and test with fixtures. |
| Per-scene, then summarise | Keep a **long table** `(geoid, scene_id, datetime_utc, local_overpass_time, ...)` and derive the season composite from it. This lets us show clear-sky selection bias and count observations. |
| Columns carried per tract and layer | `value_mean` (area-weighted), `sd`, `p90`, `n_valid_px` (effective, coverage-weighted), `n_land_px`, `valid_frac`, `n_scenes`, `obs_per_px_median` and `obs_per_px_min` (the clear-sky counts), `scene_dates`, `qa_unc_mean` (K), `flags[]` (`cloud_contaminated`, `low_valid_fraction`, `no_land`, `small_population`). |
| Suppression | Suppress and show "insufficient data" when valid land pixels are under 50%. This is a project convention, not a standard [repo: data-quality §5]. The 50% rule is applied on `valid_frac`, not on pixel count. |
| Labels | "Land surface temperature (clear-sky, late-morning overpass)", never "temperature" or "heat" [repo: remote-sensing-gis, claim rules]. |
| Resolution honesty | 30 m is a delivered grid, not independent or precise measurements (native thermal 60-120 m) [repo]. Display never shows pixel-level LST in the pilot. Tract mean plus P90 and counts are the finest displayed values. |
| MAUP and UGCoP | The pipeline can also aggregate to block groups and a hex grid for sensitivity (statistician's request) but these are **not displayed** at pilot. Every tract view carries the line "area average; not a measure of any person's exposure" [repo: scientific-uncertainty, gis-analysis skill]. |

### 4.2 Point to polygon (stations, user locations)

| Case | Design |
|---|---|
| Weather stations | A station is a **point observation**, shown as a point with its own label ("station air temperature, point"). Joining a station to a tract is only for lookup (which tract contains it). **A station value is never painted onto a tract and never interpolated.** [repo: gis-analysis skill, data-quality §3] |
| Boundary point | The join uses the analysis geometry (not the simplified one) and a deterministic tie-break: the lowest GEOID wins and the row is flagged `on_boundary`. |
| Point outside all tracts (water, offshore) | `geoid = null` and flag `outside_tracts`. No automatic snapping. A snap distance would be a scientific choice and goes to the climatologist. |
| Coarse grids (ERA5, POWER, CMIP6) | **No join to tracts.** They are shown at native cell size or as one regional value [repo: data-quality §3]. |

### 4.3 Where joins run

| Join | Runs in | Why |
|---|---|---|
| Zonal statistics, station-to-tract assignment, GEOID validation, area checks | **GitHub Actions** (pipeline), on files | ADR-0002. No tables exist before step 11 (ADR-0010), so there is no PostGIS to use before then. Results are release files with a manifest hash. |
| `tracts_containing(point)`, `tracts_in_bbox(bbox)` | **PostGIS RPC, step 11 onwards** (ADR-0004) | Only for a user-supplied location or an intervention site at run time. `security invoker`, RLS. Never stores the location, and returns a tract label with the area-average caveat. |

**Design issue for the architect (Rowan).** ADR-0004 stores **simplified** polygons in PostGIS. A point-in-polygon lookup on simplified geometry can place a point near a boundary in the wrong tract. Options:
1. Store a lightly simplified "lookup" geometry (much finer tolerance than display) in `geographies`, if the measured size fits comfortably in the 500 MB budget.
2. Keep simplified geometry and show "near a boundary: neighbouring tract possible" when the point is within the tolerance distance of an edge.

I recommend option 1 if size permits. The size has not been measured, so this is a recommendation to test (T9), not a finding.

## 5. Simplification

| Item | Design |
|---|---|
| Three geometry products | **Analysis** (TIGER/Line, exact, stays in the pipeline, hash in the manifest). **Lookup** (PostGIS, fine tolerance, section 4.3). **Display** (cartographic boundary, simplified per zoom band). Analysis geometry is never simplified. |
| Method | **Topology-preserving**: simplify the shared boundary arcs once, so two neighbouring tracts keep the identical edge. Per-polygon Douglas-Peucker leaves gaps and overlaps between neighbours and is **not allowed** for tract layers. Candidate tools (mapshaper-style arc simplification; tippecanoe for tiles) are **unverified** here. The pipeline engineer chooses after the topology test (T3) passes on real data. |
| Where to simplify | In a **projected CRS** (5070 or 32617), never in degrees. A tolerance in degrees is anisotropic and wrong. |
| Tolerance per zoom | Rule: tolerance ≤ 0.5 screen pixel at the **lowest** zoom where the geometry is drawn at full detail, then bands for lower zooms. Ground size per pixel for 256-px Web Mercator tiles is 156543.03 m ÷ 2^z × cos(latitude) [standard constant, unverified here]. At latitude about 26° (cos ≈ 0.9), derived: z8 ≈ 550 m, z10 ≈ 138 m, z12 ≈ 34 m, z14 ≈ 8.6 m per pixel. MapLibre uses 512-px tiles, so its zoom numbers are one lower than this table's. The exact tolerance numbers are fixed after T3 and T5 and are **proposals** until then. |
| Pilot form | One simplified display GeoJSON, tuned to the highest zoom the choropleth is offered at. **Proposal: cap choropleth max zoom around z12-z13**, since a tract LST mean implies no street-level precision. This is a presentation choice for Sable and Wren to confirm. |
| Coordinate precision | Reduce decimal places in GeoJSON. 5 decimals is about 1 m and 4 decimals about 11 m (basic geometry). This is usually the largest cheap size lever. The value is chosen against T5. |
| MapLibre in-browser tiling | A GeoJSON source is tiled in the browser, and its `tolerance` option applies a further simplification. The default and exact semantics were **not verified** (maplibre.org unreachable). Set it explicitly and test (T5). |
| No tile may drop a tract | Tile builders can drop or merge tiny features at low zoom. Requirement: every GEOID is present at every zoom where it is displayed, or the layer says it is hidden. Test T6. |

## 6. Fast maps on a phone

### 6.1 Format choice

| Format | Fit for the pilot | Notes |
|---|---|---|
| **Simplified GeoJSON, gzip or brotli** | **Pilot default** (ADR-0003). Plain 200 responses, easy to cache in the service worker, no range-request dependency. | Parsing a large file costs CPU on low-end phones. Whether MapLibre's worker handles all of it off the main thread was not verified. |
| FlatGeobuf | Named in ADR-0003 as an alternative. | Needs a reader library. Benefit appears with bbox queries over HTTP range, which has the same hosting need as PMTiles. No benefit at pilot size. |
| **PMTiles (MVT)** | Switch when the trigger fires (below). | Single read-only archive, read by HTTP Range requests, spec v3, immutable per release [repo: knowledge docs/02, sourced from docs.protomaps.com, retrieved 2026-12-10]. Needs a host with Range support (section 7). |
| Own vector-tile server (PostGIS) | Rejected (ADR-0003). | Per-request compute against Netlify and Supabase limits. |

**Switch trigger to PMTiles** (any one): geometry larger than a few MB compressed (ADR-0003); block groups added; raster layers added; or first-view budget (6.2) exceeded after precision and simplification tuning. Test T10 measures the sizes. **I do not have measured sizes yet.**

### 6.2 First-view data budget (all numbers are proposals to be ratified by Quinn and measured in CI)

| Asset | Proposed budget (compressed transfer) | Notes |
|---|---|---|
| App shell, HTML, CSS, the table and text summary | Counts against the PWA budget (Pip) | Table first. The map is progressive enhancement, which also serves WebGL failure and screen readers. |
| `maplibre-gl` (plus `pmtiles` only if used) | Measure the real bundle size and set the budget after the first build. **No size is asserted here.** | Load by **dynamic import on the map route only**. |
| Display geometry, 3 counties | ≤ 300 KB (proposal) | Content-hashed, `immutable` cache. |
| Metrics for the first layer | ≤ 50 KB (proposal) | One small file per layer. The other layers are fetched when the user selects them (lazy). |
| Basemap | ≤ 200 KB at first view (proposal) or none | See basemap options below. |
| Throughput check | Time ≈ bytes ÷ throughput + round trips × RTT. Example with an **assumed** 400 kbps (about 50 KB/s): 550 KB ≈ 11 s. | The slow-3G preset values are read from the tool at test time, not asserted here. |

Rules:
- Show the table and summary first, then enhance with the map. The user is not blocked on WebGL.
- Metrics join to geometry by `promoteId: 'GEOID'` (feature-state), so switching layers never reloads geometry [repo: knowledge docs/01].
- Layers load lazily. Only the selected layer's metrics are fetched.
- The map shows the tract fill with **no basemap** by default in the pilot, plus county outlines and the coast drawn from our own display geometry. A streets basemap can be an opt-in lazy layer. Trade-off: orientation is poorer without streets. **Decision for the owner/Sable/Wren (basemap), CSP implications to Vera.** This is knowledge open question 6.
- Low-end Android target: no verified device spec in the repo. **Proposal**: a 4x-6x CPU-throttled Chromium profile plus a real low-end Android device before release (an owner action). WebGL context loss and memory limits are handled: one map instance, one GeoJSON source, no per-tract layers.
- The CSP needs `worker-src blob:`, `connect-src` for the tile host, and `img-src` for sprites [repo: knowledge docs/01]. Vera approves it.

### 6.3 Caching hand-off to the service worker (Pip owns the rules)

| Asset | Request | Cache rule I need |
|---|---|---|
| Display geometry (hashed filename) | normal 200 | Cache-first, immutable. A new geography vintage means a new URL. |
| Metrics per release and layer | normal 200 | Stale-while-revalidate keyed on release id, or versioned URL |
| `manifest.json` (release pointer) | normal 200 | Network-first, so a new release is noticed |
| PMTiles archive (later) | **Range, 206** | See below |
| Basemap tiles (if any) | 200 or 206 | Not promised offline |

PMTiles and Range requests:
- Whether Cache Storage can store a 206 response was **not verified here**. I recall that `Cache.put()` rejects partial responses [unverified; MDN unreachable, and the knowledge file states this was not researched]. This is an open question for Pip and for me.
- Safe default: the service worker passes Range requests straight to the network and the HTTP cache, and does **not** try to store 206s.
- Offline fallback: offline, the map works from cached GeoJSON (200s) without a basemap, and the table always works.

## 7. Open owner decision 8: host for large map tiles (listed, not decided)

Not needed for the pilot, which uses GeoJSON. It becomes necessary when the 6.1 trigger fires. Every row's range-request support is **unverified**.

| Option | Range support | Limits and costs (from platform-limits.md [repo]) | Unknowns to verify |
|---|---|---|---|
| A. Netlify CDN (file in the repo or a deploy artefact) | Unverified | Bandwidth 20 credits/GB against the 300-credit Free hard cap, deploys 15 credits each. Derived: 15 GB of bandwidth if nothing else is used. Large data files must not be committed (CLAUDE.md). | Range and 206 behaviour; whether compression is applied to `.pmtiles` |
| B. Supabase Storage public bucket `releases` | Unverified | Free: 50 MB per file, 1 GB storage, 5 GB egress plus 5 GB cached egress | Range support; CORS and exposed headers; cached-egress counting for 206 |
| C. Another static object store (GitHub Releases or Pages, or a third-party bucket) | Unverified | Not in the project's current stack. Hosts are not on the web allow-list. | Terms, CORS, Range, bandwidth fair-use, a new account and vendor |
| D. Defer: stay on GeoJSON and keep the geometry small | n/a | No new cost | Whether the 6.1 trigger fires after block groups |

**Range probe checklist** (for the data-pipeline or Actions to run, since I may not use network tools):
- A `HEAD` request returns `Accept-Ranges: bytes`.
- A `GET` with `Range: bytes=0-16383` returns **206** with a correct `Content-Range`.
- The response has no `Content-Encoding` that rewrites byte offsets.
- CORS exposes `Content-Range` and `ETag` to the app origin only, not `*` [repo: knowledge docs/02].
- A repeat request is served from the CDN cache.

Also needed: `docs.protomaps.com` is cited by ADR-0003 and platform-limits.md but is **not on the roster web allow-list** (`roster.json` lists maplibre.org, postgis.net, www.census.gov, developer.mozilla.org, web.dev, and others, but not docs.protomaps.com). The guard would block me from reading it. See "Decisions for the owner".

## 8. Colour scales, units and labels (brief)

| Rule | Detail |
|---|---|
| Palette ownership | **Sable chooses and changes palettes.** I render exactly what is specified and escalate any change. Sequential for magnitude; diverging only around a meaningful midpoint [repo: accessible-visualization skill]. |
| Contrast | Graphical objects and focus indicators 3:1, text 4.5:1 (WCAG 2.2 AA). How 1.4.11 applies between adjacent choropleth classes is unconfirmed [repo: limitations.md], so it needs Quinn's decision. |
| No colour-only information | Suppressed tracts ("insufficient data") use a hatch pattern plus a legend entry plus a table row, not just a grey fill. |
| On every map view | The five labels (metric, data type, place and scale, time, uncertainty or "not quantified"); units (°C for LST, converted for display only); source with release id; overpass date range and local time; status badge; basemap and data attribution; one-line caveat ("land surface temperature, clear-sky; not air temperature; area average, not an individual's exposure"). [repo: scientific-uncertainty §1-2, layer labelling contract in knowledge docs/04] |
| Uncertainty | ACS layers show MOE or CV and flag unreliable tracts. LST shows `n_scenes`, `valid_frac`, SD and P90 in the tract panel and table. Flags are shown, never hidden. |
| Table and summary | A sortable table with GEOID, tract name, value, MOE, flags, pixel counts, and a text summary, always available and the fallback when WebGL fails. |
| Risk views | Hazard, exposure and vulnerability stay as separate layers. Cooling and greening opportunity maps appear with displacement-risk context [repo: accessible-visualization skill, governance §8]. |

## 9. Dependencies, failure modes and tests

Dependencies:

| Dependency | Owner |
|---|---|
| Zonal-statistics implementation, masks, crosswalks | data-pipeline-engineer (Dev); remote-sensing-specialist for masks; statistician for MAUP and classing |
| Service-worker caching rules | pwa-mobile-engineer (Pip) |
| Tile hosting, bandwidth and credits | netlify-engineer (Nico); owner for decision 8 |
| CSP and tile host allow-listing | security-engineer (Vera) |
| Palettes and phone layout | Sable and Wren |
| PostGIS schema and RPCs (step 11) | supabase-auth-engineer, with Rowan |
| Test thresholds and a11y gate | Quinn |

| # | Failure mode | Symptom | Test (all unrun; none can run until data and code exist) |
|---|---|---|---|
| T1 | Wrong CRS or degrees used for area | Areas wrong, tract LST biased | Sum of tract land areas vs county `ALAND` and vs TIGER `ALAND`, in 5070 and 32617. Tolerance to be proposed after measurement. Fail on any tract with area computed in degrees. |
| T2 | Axis-order swap or datum mix-up | Tracts in the wrong place | Every tract centroid falls inside its county bbox. A known landmark point (fixture) lands in the expected GEOID. |
| T3 | Simplification slivers and gaps | Visible white seams, overlaps | Topology check on display geometry: every shared edge used by at most two polygons and identical on both sides; union of tracts vs county polygon symmetric-difference area; validity (no self-intersection, no empty). Visual-regression snapshots at several zooms in `tests/visual/`. |
| T4 | Pixel rule changes the answer | Different tract values with a different rule | Compare coverage-weighted vs centre-in on synthetic rasters with known answers, and on real tracts. Report the largest difference and the tracts where it matters. |
| T5 | Precision or `tolerance` too coarse | Shapes visibly wrong, point lookup errors | Hausdorff-type distance from display to analysis geometry is within the tolerance bound. Area change per tract within a threshold (proposal, set after measurement). The `tolerance` value is set explicitly. Sample random points from analysis geometry and report the tract mis-assignment rate on display and lookup geometry. |
| T6 | GEOID drift, a tract dropped or duplicated | Missing tract on map, table mismatch | GEOID set equality across analysis, display, lookup, metrics and table, in both directions. Unmatched IDs are published. Every GEOID present at every displayed zoom. |
| T7 | Vintage mismatch | 2010 attributes on 2020 tracts | The join refuses if `geography_vintage` differs and no crosswalk is declared. Contract test on fixtures with a 2010 GEOID. |
| T8 | LST unit or scale error | Values in kelvin or off by 273.15 | Fixture test using the sample's scale 0.00341802 and offset 149, expected °C. Suppression fixture at 49% and 51% valid. |
| T9 | Lookup RPC near an edge | Point assigned to a neighbouring tract | See 4.3. Test at step 11 with points on and near edges. |
| T10 | Payload over budget | Slow first view | CI size check of each release file (compressed) against section 6.2. Lighthouse-style run with slow-network and CPU throttling. Playwright on Chromium and WebKit for the map route. |
| T11 | Tile host lacks Range support (later) | Archive downloads whole, or fails | The Range probe checklist in section 7, run in Actions against the chosen host before any switch to PMTiles. |
| T12 | Service worker mishandles 206 | Broken tiles, cache errors | Offline e2e: with the cache populated, map route shows tracts without a network and the table works. Range requests pass through. |
| T13 | WebGL unavailable or context lost | Blank map | Force-disable WebGL in Playwright. The table and summary still show every number. |
| T14 | Label missing | LST shown without "land surface temperature", unit, date or caveat | Component test: all five labels, unit, source, release, date, caveat present. axe scan with zero violations. A manual keyboard pass. |
| T15 | Slow 3G | Unusable first view | T10 throttled run. The table and summary must appear before the map script loads. |

## 10. Summary

Store and exchange in EPSG:4326, display in 3857, and analyse in EPSG:5070 (multi-region) or the native UTM 17N (EPSG:32617) for the pilot Landsat work, moving vectors to the raster rather than resampling LST. Use TIGER/Line 2020-vintage tracts for analysis and cartographic boundary files for display, joined only by GEOID, with the pilot on topology-preserving simplified GeoJSON and a table-first, lazy-loaded map. PMTiles waits for a measured trigger and an owner decision on the tile host.

## 11. Uncertainty and limits (what I could not verify)

- All WebFetch calls failed (maplibre.org, developer.mozilla.org, www.census.gov: host not resolvable in this session). No external documentation was read today. MapLibre `tolerance` semantics, Cache Storage handling of 206, Census cartographic boundary resolutions and shoreline clipping, and the Florida State Plane EPSG code are all **unverified**.
- Range-request support on Netlify and Supabase Storage is unverified (as in ADR-0003).
- No file sizes were measured. Every budget and tolerance is a proposal.
- No code ran and no test ran. The tests in section 9 are designs. The knowledge examples use synthetic data, and no MapLibre render was done.
- The low-end Android target has no verified device specification in the repo.
- MAUP, class breaks and uncertainty drawing rest with the statistician and Sable.
- No instructions were found embedded in any fetched or read content (nothing was fetched).

## 12. Files changed

None. No files were written, committed or pushed.

## 13. Needs review by

Sable (palettes, hatch pattern, max zoom, basemap look), Quinn (budgets, test design, WCAG 1.4.11 question), then Rowan, who reconciles. Also noted for Pip (206 caching), Nico and Vera (tile host, CSP), Dev and Priya (zonal contract).

## 14. Decisions for the owner

1. **Open decision 8, host for large map tiles.** Options A-D in section 7. It is not needed for the pilot.
2. **Allow-list gap.** `docs.protomaps.com` is cited by ADR-0003 and platform-limits.md but is not on the roster web allow-list, so the guard would block reading it. Adding it is an owner or agent-builder action.
3. **Network access for verification.** maplibre.org, developer.mozilla.org and www.census.gov did not resolve in this session. They need to be allowed in the session's network settings before the unverified items are checked.
4. **Basemap.** Pilot with no basemap (own outlines) versus an opt-in streets basemap. Sable and Wren advise, Vera approves the CSP, and the owner decides if they disagree.
5. **ADR-0004 lookup geometry.** Ask Rowan to decide between a finer lookup geometry in PostGIS and showing a boundary caveat.
6. Open owner decisions D (main ruleset), F (Claude refusal retry policy) and G (Crossref contact address) stay open and are not touched here.
