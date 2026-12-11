---
title: Data sources
route: /about/data-sources
page_spec: P18 (docs/product/page-specs.md)
status: draft, not published. A human publishes.
author: research-director (Miriam), 2026-12-11
revision: "3, 2026-12-11. Rev 3 applies docs/research/audits/release1-content-recheck-2026-12-11.md RC15 to the matching 'What verified means' line (not named in RC15; same wording issue). Rev 1 after docs/research/audits/release1-content-audit-2026-12-11.md C14 (DS1-DS3). Rev 2 removes the tract-boundaries clause about finding 'the tract a place falls in' (Release 1 has no place lookup)."
reviewers: methodology-auditor (Ingrid); environmental-epidemiologist (Ruth); data-pipeline-engineer (Dev) for placeholder names
---

<!--
PLACEHOLDER CONVENTION (proposal for the data-pipeline-engineer and pwa-mobile-engineer; they decide the mechanism)

- `{{release.X}}` comes from `data/releases/<version>/manifest.json` (ADR-0014 item 2): version, date, pipeline_commit_sha,
  manifest_sha256, actions_run_url, geography_vintage, parameters.*.
- `{{release.layers.<key>.<field>}}` comes from that layer's `provenance.json` sidecar. `<field>` uses the sidecar names
  (source_version, retrieved_at, source_last_modified, temporal_coverage, checksum_sha256, licence, attribution,
  status_flags, n_seasons_in_composite, overpass_local_min, overpass_local_max, uncertainty).
- `<key>` is a content key mapped by the build to the manifest `layer_id`: lst, canopy, impervious, acs, places, svi,
  nri_heatwave, geometry, stations. `{{release.source_count}}` is read from the release copy of bibliography.json,
  never hard-coded (page-specs P27).
- Proposed build rules: (1) an unresolved placeholder fails the build; (2) if a layer is not in the manifest, its section
  renders "Not in this release" with the reason, never an empty field; (3) dates render with time zone.
- Upstream update cadence and limits below come from docs/research/dataset-register.csv (checked 2026-12-10), not from
  the manifest. If the manifest's source_version disagrees with this page, the manifest wins and the page is corrected.
-->

# Data sources

Every map layer and chart on this site comes from a public source. This page lists each one: who publishes it, which
version this release uses, how often the source is updated, and what it cannot tell you. Each layer also has its own
"About this layer" page with the full processing steps.

- **Release:** `{{release.version}}`, built `{{release.date}}`.
- **Pipeline commit:** `{{release.pipeline_commit_sha}}`. **Manifest checksum (SHA-256):** `{{release.manifest_sha256}}`.
- **Build record:** `{{release.actions_run_url}}`.
- **Tract boundaries:** `{{release.geography_vintage}}`.

"Update cadence" means how often the publisher updates the source. The Observatory updates a layer only when a new
release is built and merged by a person; there is no fixed schedule.

---

## Map layers (Atlas)

### Land surface temperature (Hazard group)

- **What it is:** the temperature of roofs, roads, soil and leaves seen from space. **Surface, not air temperature.**
- **Data type:** satellite retrieval.
- **Source:** USGS Landsat 8 and 9, Collection 2 Level-2 surface temperature [usgs2020-landsat89-c2l2], read through
  Microsoft Planetary Computer [mpc-stac-landsat-c2-l2]. Method of the surface temperature product:
  [malakar2018-landsat-lst]; product page [usgs-landsat-c2-st-page].
- **Version in this release:** `{{release.layers.lst.source_version}}`. Scenes used: clear-sky, `{{release.layers.lst.temporal_coverage}}`;
  summers in the composite: `{{release.layers.lst.n_seasons_in_composite}}`. Retrieved `{{release.layers.lst.retrieved_at}}`.
- **Update cadence (upstream):** a new scene about every 8 to 16 days, with clouds removing many summer scenes
  (dataset-register.csv, `landsat-c2l2-pc`).
- **Limits:**
  - Clear-sky, late-morning only (observed pass times `{{release.layers.lst.overpass_local_min}}` to
    `{{release.layers.lst.overpass_local_max}}` local). Night-time passes cannot be processed to surface temperature
    [usgs-landsat-c2-st-page], so this layer says nothing about night heat.
  - Retrieval accuracy: root-mean-square error about 2.2 to 2.3 K at non-urban land validation sites (Landsat 5/7);
    error over urban and humid subtropical surfaces not quantified [malakar2018-landsat-lst]. Not an interval for any
    tract.
  - USGS documents a known error near clouds and possibly cloud shadows [usgs-landsat-c2-st-page].
  - In a Miami-Dade study, summer LST and station air temperature were not significantly correlated
    [muse2024-miami-lst-sat]. Do not read this layer as the air temperature residents feel.
  - If `{{release.layers.lst.status_flags}}` includes "single-season snapshot": the layer shows one summer only and is
    not ranked or sorted (docs/research/audits/step10-rulings-2026-12-10.md, ruling 1).

### Tree canopy (Context group)

- **What it is:** the share of each tract covered by tree canopy, seen from above.
- **Data type:** model estimate (modelled from satellite imagery).
- **Source:** USDA Forest Service Tree Canopy Cover (dataset-register.csv, `usfs-tcc`). The national product is
  modelled from satellite data [coulston2012-tree-canopy].
- **Version in this release:** `{{release.layers.canopy.source_version}}`, period `{{release.layers.canopy.temporal_coverage}}`.
  Retrieved `{{release.layers.canopy.retrieved_at}}`.
- **Update cadence (upstream):** annual (dataset-register.csv).
- **Limits:** 30 m resolution; tends to miss small street trees; does not give species or height (dataset-register.csv,
  `usfs-tcc`). Canopy share is a description of land cover, not a measured cooling effect.

### Impervious surface (Context group)

- **What it is:** the share of each tract covered by hard surfaces such as roofs and paving.
- **Data type:** model estimate (classified from satellite imagery).
- **Source:** USGS Annual National Land Cover Database (NLCD), fractional impervious surface (dataset-register.csv,
  `mrlc-annual-nlcd`).
- **Version in this release:** `{{release.layers.impervious.source_version}}`, year `{{release.layers.impervious.temporal_coverage}}`.
  Retrieved `{{release.layers.impervious.retrieved_at}}`.
- **Update cadence (upstream):** annual (dataset-register.csv).
- **Limits:** classification error; 30 m pixels mix surfaces and can understate fine features (dataset-register.csv,
  `mrlc-annual-nlcd`).

### Selected American Community Survey variables (Vulnerability and Context groups)

- **What it is:** tract estimates such as income, age and housing type, used to describe who lives where.
- **Data type:** survey estimate.
- **Source:** US Census Bureau, American Community Survey 5-year estimates (dataset-register.csv, `census-acs5`).
- **Version in this release:** `{{release.layers.acs.source_version}}` (a 5-year period, not a single year).
  Retrieved `{{release.layers.acs.retrieved_at}}`.
- **Update cadence (upstream):** annual, each December (dataset-register.csv).
- **Limits:** every value has a sampling margin of error, published at the 90% level and shown beside it
  [census2020-acs-general-handbook]. Unreliable estimates are shown "Use with caution" or "Suppressed" by Observatory
  convention (see [Methodology](/about/methodology), section 5). Five-year averages blur recent change.

### CDC PLACES health estimates (Vulnerability group)

- **What it is:** estimated share of adults with certain health conditions, by tract.
- **Data type:** model estimate. **These are not counts of real patients.**
- **Source:** CDC PLACES, census tract data [cdc-places-2025-tract].
- **Version in this release:** `{{release.layers.places.source_version}}`. Survey years behind the estimates:
  `{{release.layers.places.temporal_coverage}}`. Retrieved `{{release.layers.places.retrieved_at}}`.
- **Update cadence (upstream):** annual release (dataset-register.csv).
- **Limits:** tract values are modelled largely from the demographic make-up of each tract, so they partly repeat the
  Census data. CDC cautions that the model cannot detect effects of local interventions and should not be used to
  evaluate programmes [cdc-places-2025-tract]. Each value is shown with its 95% model-based interval. They are never
  plotted against surface temperature as a health finding (docs/research/audits/red-team.md, item 3).

### Social Vulnerability Index (Vulnerability group)

- **What it is:** a CDC/ATSDR index combining census variables in four themes into one percentile rank [atsdr2024-svi].
- **Data type:** model estimate (composite index built from survey estimates).
- **Version in this release:** `{{release.layers.svi.source_version}}` (state- or US-ranked as stated there).
  Retrieved `{{release.layers.svi.retrieved_at}}`.
- **Update cadence (upstream):** irregular, about every two years (dataset-register.csv, `cdc-svi`).
- **Limits:** a composite index, **not a probability of harm**, and not specific to heat [atsdr2024-svi]. Ranks are
  relative and cannot be compared across years or between state and national rankings (dataset-register.csv). The
  official page carries a court-order notice about restoring its earlier version [atsdr2024-svi].

### FEMA National Risk Index: heat wave (Context group, if included)

- **Status in this release:** `{{release.layers.nri_heatwave.status}}`.
- **Condition for inclusion:** this layer is shown only after the team has read FEMA's technical documentation for the
  heat-wave component. As of 2026-12-10 it had not been read [fema-nri-techdoc]. If it has not been read by release, the
  layer is left out (docs/research/audits/red-team.md, item 5).
- **What it is, if shown:** expected annual heat-wave loss as a relative percentile. It is titled by that quantity and
  never called "risk". The National Risk Index estimates expected annual loss from exposure, frequency and historic loss,
  and combines it with social vulnerability and community resilience into relative scores [zuzak2022-nri].
- **Data type:** model estimate.
- **Version:** `{{release.layers.nri_heatwave.source_version}}`.
- **Update cadence (upstream):** irregular; only the current version is served, so the file used is archived
  (docs/research/data-quality-and-provenance.md, section 7).
- **Limits:** the heat-wave component uses county-scale event history, and expected loss is driven by the value of what
  is exposed (dataset-register.csv, `fema-nri`; not yet checked against FEMA's documentation).

### Tract boundaries

- **Source:** US Census Bureau TIGER/Line census tracts (dataset-register.csv, `tiger-tracts`).
- **Version:** `{{release.layers.geometry.source_version}}`; vintage `{{release.geography_vintage}}`.
- **Limits:** the map shows simplified outlines for display. Map zoom stops at a level where tract averages still
  make sense.

---

## Climate pages

### National Weather Service alerts and forecasts (Climate: Now)

- **Data type:** forecast (forecasts); official alerts are issued statements, not numbers, and carry no data-type label
  (docs/research/audits/step10-rulings-2026-12-10.md, ruling 2).
- **Source:** NOAA National Weather Service API (dataset-register.csv, `nws-api`).
- **Not part of the data release.** Fetched when you open the page or press "Check again"; never stored as current.
- **Update cadence (upstream):** continuous.
- **Limits:** the NWS keeps only about 7 days of past alerts, so the Observatory does not show alert history it has not
  logged itself (dataset-register.csv). Heat alert criteria differ by county: per a 2024 NWS Miami notice, the office
  uses experimental, lower heat-index criteria in Miami-Dade (since 2023) and Broward (since 1 July 2024) than in Palm
  Beach; whether these criteria are still in force has not been verified [nws-mfl2024-heat-criteria]. Product names
  are reported to have changed in 2025 ("Excessive Heat" to "Extreme Heat"); this is not yet confirmed on an NWS page
  (docs/research/data-quality-and-provenance.md, section 7).

### NWS HeatRisk (Climate: Now, if shown)

- **Data type:** forecast, labelled **experimental**. Issued by the NWS with the CDC [nws-heatrisk].
- **What it is:** a 0 to 4 heat level relative to local climate. It is not an observed health outcome.
- **Limits:** experimental; levels are relative to local climate, not absolute temperatures (dataset-register.csv,
  `nws-heatrisk`).

### Weather station records (Climate: Past)

- **Data type:** station observation.
- **Source:** NOAA NCEI GHCN-Daily records for the Miami International, Fort Lauderdale International and Palm Beach
  International airport stations (dataset-register.csv, `ncei-ads`). Baseline: 1991-2020 climate normals
  [ncei-us-climate-normals-1991-2020].
- **Version:** retrieved `{{release.layers.stations.retrieved_at}}`.
- **Update cadence (upstream):** daily, about 1 to 2 weeks behind (dataset-register.csv).
- **Limits:** airport stations are single points and do not show differences between neighbourhoods; station moves and
  instrument changes can affect trends (dataset-register.csv). A 30-year normal lags a warming climate.

### Reanalysis (Climate: Past, if used)

- **Data type:** reanalysis (grid cell, not a station).
- **Source:** ERA5 [hersbach2020-era5] through the Open-Meteo Historical Weather API [openmeteo-historical-api].
- **Limits:** grid cells about 31 km across [hersbach2020-era5] smooth out the urban heat island and coastal
  differences, and can include sea for coastal points; values are not station measurements (dataset-register.csv,
  `openmeteo-historical`). How far
  reanalysis differs from the airport stations here has not yet been measured (docs/research/research-gaps.md, Tier 2).

### Future climate (Climate: Future): not yet published

Projection ranges need many models and at least two scenarios. The source tested so far does not provide that
[openmeteo-climate-api]; a candidate multi-model source has not yet been tested [thrasher2022-nex-gddp-cmip6]. The page
says "Not yet published" until a range can be shown (docs/product/page-specs.md, P04).

### Hot nights: not yet published

A hot-night count needs a comparison with station records and an agreed definition first
(docs/product/page-specs.md, P03).

---

## Evidence library

- **Source:** the project's bibliography of `{{release.source_count}}` records (docs/research/bibliography.json).
- **What "verified" means:** citation metadata (title, authors, year, DOI) matched a scholarly registry, or, for web
  pages, the address loads. **Findings were not checked by that step** (docs/research/audits/red-team.md, item 7).

---

## Not used in this release

- **EPA EJScreen** and **the Climate and Economic Justice Screening Tool (CEJST)** were removed from federal websites in
  early 2025, according to archivists (EJScreen on 5 February 2025 [edgi2025-ejscreen-removal]; CEJST in late January
  2025 [edgi2025-cejst-removal]). They are not in the Release 1 pipeline. If used later, they will be labelled as
  archived, unofficial copies.

## Known missing data

These are not available at tract level for this region, so the site cannot show them. Missing is not the same as zero
or low (docs/product/page-specs.md, P18; docs/research/research-gaps.md):

- Air temperature or heat index by neighbourhood.
- Night-time heat by neighbourhood.
- Whether homes have working, affordable air conditioning.
- Exposure to power outages.
- Local heat-related illness and death by tract.
