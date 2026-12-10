# ADR-0014: The current data release is `data/releases/CURRENT` on `main`; geometry is versioned per geography vintage; the database mirrors a release only after merge

- Status: proposed (2026-12-10, Rowan); revised in Wave 4 (2026-12-10) for Vera's conditions S2, S3, S11, S12
  (`docs/security/design-review-security-review-2026-12-10.md`) and Priya's review
  (`docs/plans/design-review/reviews/remote-sensing-specialist.md`: B1, M1-M5, m1-m5, CRS decision). Depends on ADR-0013.
  Reviewers: Vera, Kai; Priya and Dev for the provenance and LST items; Theo (statistician) for the thresholds in item 8.
- Amends: ADR-0002 (publish step), ADR-0003 (geometry "per release"), ADR-0010 rule 2 (quantified, not changed),
  `data-architecture.md` §2-§3 and `app_settings.current_data_release`, `system-architecture.md` §4 flow 4.

## Context
- Two pointers were proposed: `data/releases/CURRENT` changed by a human-merged PR (ADR-0002, Dev) and
  `app_settings.current_data_release` (system-architecture.md §4). Two sources of truth can disagree; an admin RPC would be a
  second, non-PR path to change what the public sees.
- Juno (W1-T3) puts display geometry under a vintage folder, immutable and content-hashed, so a metric change never
  re-downloads geometry. Dev (W1-T2) put `geo/tracts_2020.geojson` inside each release. Pip's (W1-T6) cache keys follow the
  layout.
- Dev estimates 200k-300k `tract_metrics` rows per release if every variable is loaded, against ADR-0010's "a few metrics x
  about 1,500 tracts".
- ADR-0002 let the pipeline job, which reads untrusted external data, hold `SUPABASE_SECRET_KEY` to upsert candidates.
- Vera (Wave 3): `db-sync` holds the secret key but its Environment and trigger were unspecified (S2); the pipeline job
  still holds a repository-write token while parsing untrusted data (S3); region YAML feeds the job holding
  `CENSUS_API_KEY` (S11); Release assets are public and replaceable (S12).
- Priya (Wave 3): `tract_metrics` cannot carry the clear-sky and uncertainty fields an LST value needs, which breaks the
  five-label rule in `docs/research/scientific-uncertainty.md` §1 (B1, blocking for LST); the LST labels, field set, cache
  key, single-season guard and overpass time need fixing (M1-M5).

## Decision
1. **Pointer.** `data/releases/CURRENT` on `main` is the only source of truth: a small JSON document
   `{"version": "YYYY.MM.N", "manifest_sha256": "..."}`. It changes only through a PR with passing CI and a human merge.
   `app_settings.current_data_release` is dropped; the database mirror is `dataset_versions.status = 'current'`.
2. **Layout** (served files, ADR-0013):
   - `data/geometry/<geography_vintage>/tracts.display.<sha8>.geojson` and `counties.display.<sha8>.geojson`, EPSG:4326,
     immutable; a new vintage or a new simplification gives a new file name.
   - `data/releases/<version>/manifest.json`, `qa_report.json`, `README.md`,
     `layers/<layer_id>.json` (display metrics keyed by GEOID), `layers/<layer_id>.provenance.json`.
   - The manifest names the geometry file and its hash. Full Parquet layers and raw archives are Release assets (ADR-0013).
3. **The job that fetches and processes upstream data holds neither a database key nor a repository-write token.** (`db-sync`
   still loads files derived from untrusted data with the secret key; S2 narrows that residual.)
   - **`pipeline.yml`, two jobs** (Vera S3; gate: before `pipeline.yml` is written):
     - `build`: `permissions: contents: read`; secret `CENSUS_API_KEY` only; fetches, processes, runs QA and uploads a
       workflow artifact.
     - `publish`: `permissions: contents: write, pull-requests: write`; **no secrets**; does not install the pipeline
       package; downloads the artifact, validates schema, sizes and SHA-256 values, runs nothing from the artifact, opens
       the release PR (files plus `CURRENT` bump) and creates the `data-<version>` Release as a **draft** (ADR-0013 item 5).
     - **Separate-channel hash (Vera U1, 2026-12-10).** `build` computes the SHA-256 of the artifact archive and of
       `manifest.json` and emits both as **job outputs**. `publish` verifies the downloaded artifact against those outputs
       before reading anything else, then each file against the manifest. A manifest inside the same artifact detects
       corruption only, not substitution. Test: one tampered byte in the artifact, then artifact and manifest tampered
       together; both fail.
     - **Token scan (Vera U3).** `qa.py` scans **every text file in the artifact** (manifests, sidecars, QA reports, logs,
       CSV, JSON) for `key=`, `sig=`, SAS parameters (`se=`, `sv=`, `sp=`; names *unverified*), `token`, `Authorization`,
       `sb_secret_`, `sk-ant-`, `github_pat_`, `ghp_` and JWT `eyJ...`, and compares in-process against the exact and
       URL-encoded value of `CENSUS_API_KEY`, never printing a match. Test: a fixture with a planted fake key in each form
       fails.
     - The `main` ruleset chosen under decision D must not list GitHub Actions as a bypass actor. PRs opened by the workflow
       token may not trigger `pull_request` CI (*unverified*); with a ruleset the release PR then cannot merge (fail-closed),
       without one it merges unchecked. This couples to decision D, option (c).
   - **`db-sync.yml`** (Vera S2; gate: before the first `db-sync.yml` is written). After the merge, it inserts one
     `dataset_versions` row per layer (shared `release_version`), loads `tract_metrics`, sets the new rows `current` and the
     previous ones `deprecated`, and mirrors the evidence library. Rules:
     - Trigger `on: push: branches: [main]` only; no `pull_request_target`, no `workflow_run`, no `workflow_dispatch` that
       can choose a ref.
     - Environment `db-sync` with deployment branches limited to `main`. The same branch rule applies to the `pipeline`
       (`CENSUS_API_KEY`) and `migrate` Environments. Setting these is **owner evidence** (design-review §10 item 5).
     - `permissions: contents: read`; `concurrency: db-sync` with `cancel-in-progress: false`.
     - Before loading, verify `CURRENT.manifest_sha256` and every per-file SHA-256, so the database mirrors exactly what was
       reviewed (also S12).
     - Treat every file as untrusted input: schema-validate every row; parameterised inserts only; write only to
       `dataset_versions`, `tract_metrics` and the evidence mirror tables.
     - **Idempotent, never overwriting (Vera U2, 2026-12-10).** Insert with `ON CONFLICT DO NOTHING` keyed on
       `(dataset_version_id, ...)`, then compare stored hashes; any mismatch fails the run loudly. Never update rows of a
       `current` or `deprecated` version. The `candidate` to `current` flip and the demotion of the previous `current` run
       in one transaction guarded by `WHERE status = 'candidate'`. `sources` and `claims` load as `draft` or `ready` only
       (ADR-0020 item 6); a row whose hash matches is skipped even if now `published`; a trigger rejection is a failure,
       never retried. Never trust a hash read only from a Release asset; anchor on `CURRENT.manifest_sha256` on `main`.
       Tests (local Supabase): a double run gives identical counts and hashes; a changed hash fails; a re-run over a
       published row writes nothing and does not error.
     - Install dependencies from a hash-pinned lockfile **before** the secret enters the environment; expose the secret only
       on the load step.
     - Prefer a dedicated least-privilege Postgres role with grants on the mirror tables only, instead of `sb_secret_`.
       Whether that is possible on Free is *unverified*; Sol checks at step 11.
4. **`tract_metrics` scope.** Only metrics listed in `data/regions/<region>.yaml` `tract_metrics.published[]` are loaded;
   full layers stay in Parquet. Rows are kept for the current and previous release; older rows are deleted by `db-sync`
   (the archived bundle stays the record). Budget: at most 25 MB for `tract_metrics` including indexes (one tenth of the
   ADR-0010 alert), measured at step 11 and recorded in STATUS. Only `spatial_support = 'tract'` layers may load.
   - **LST rows carry their uncertainty (Priya B1; gate: before any LST layer is loaded, and before ADR-0014 is accepted
     for LST).** The long format is kept (no new columns): an LST layer loads as a group of metric rows per tract,
     `lst_mean_degC`, `lst_p90_degC`, `clear_frac`, `st_unc_mean_K` and `n_valid_px`, each with `n_obs` set. `qa.py` and
     `db-sync` refuse an LST layer in which any tract with an `lst_*` row lacks its `clear_frac` or `n_valid_px` row. A
     suppressed tract loads no `lst_*` row and carries the suppression flag instead. Cost: five rows per tract per LST
     layer (about 7,500 rows per layer at about 1,500 tracts; estimate, not measured), inside the 25 MB budget.
   - `dataset_versions` gains a required `uncertainty_text`. A layer row without it does not load. For LST it carries the
     wording in item 6.
5. **Manifests stay in the bundle.** `dataset_versions` stores `manifest_path` and `manifest_sha256` plus the summary columns
   below, not the full input and output manifests as `jsonb`.
6. **Provenance additions** (from Dev §0.2-0.3, accepted with these placements; revised for Priya M1 and m3):
   - `retrieval_method` vocabulary adds `census_api`, `socrata`, `ncei_ads`, `ncei_cdo`, `stac`, `open_meteo`, `nasa_power`,
     `nws_api`, `bulk_download`.
   - `dataset_versions` (one row per layer) adds `release_version`, `source_version`, `source_last_modified`, `licence`,
     `attribution`, `variable_kind`, `quantity_kind`, `spatial_support`, `geography_vintage`, `status_flags[]`,
     `uncertainty_text`.
   - **`variable_kind` is a controlled vocabulary** (Priya M1): `observation`, `satellite_retrieval`,
     `reanalysis_model_estimate`, `projection`, `survey_estimate`, `model_based_estimate`. No parenthetical variants. LST is
     `satellite_retrieval`. Which value each other source takes is set per source in Dev's table and confirmed by the
     methodology auditor before release.
   - **LST labels** (Priya M1): `quantity_kind = land_surface_temperature`; unit label "land surface temperature (skin),
     not air temperature". `uncertainty_text`: "RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7),
     0.6-0.7 K over water; urban and humid-subtropical error not quantified [malakar2018-landsat-lst]. This is a
     retrieval-validation RMSE, not a per-tract interval." (Wording is Priya's; Cyrus and Ingrid review it before
     release.)
   - Sidecar (`provenance.json`) adds `requested_coordinates`, `returned_coordinates`, `spatial_support`; `geography_vintage`
     becomes required in sidecar and manifest. `source_items[]` for Landsat records per item: id, `datetime`,
     `landsat:collection_category`, `updated` or ETag (or `"absent"`), and `proj:epsg` (Priya m1, m3, M3).
   - Every fetch writes a `fetch_record` (Dev §0.2: `fetch_id`, redacted URL, status, attempts, final URL, `retrieved_at` in
     UTC, `source_last_modified`, allow-listed headers, `raw_sha256`, `raw_bytes`, `checksum_scope`, `runner`). It lives in
     the raw archive; the manifest lists `fetch_id` and hash per input. Never in Postgres. `checksum_scope` adds the value
     `not_stored` for Landsat pixel reads (scenes are never stored): the record keeps the signed-URL pattern without the
     token, the item id and the asset ETag where present.
   - Redaction scan before publishing covers `key=`, `token`, and the SAS parameters `sig=`, `sv=`, `se=`, `sp=` and
     `skoid`-style parameters (Priya; parameter names *unverified*, Vera to confirm).
7. **App read path.** The front end fetches `CURRENT` (network-first), then `manifest.json`, then the geometry named in it and
   the selected layer's metrics. The service worker caches `release-<version>` and `geo-<vintage>` separately (§7 of the
   design review).
8. **LST layer contract** (Priya's method decision on reconciliation point 4, settled 2026-12-10, plus M2-M5 and m1-m5).
   Method choices are Priya's; thresholds marked "proposal" are Theo's to approve. Gate: before the Landsat pipeline step
   is written.
   - **CRS (settled).** Tract vectors are transformed to the raster's native EPSG:32617. The LST raster is **not resampled**
     for any published tract statistic. Areas, `ALAND`/`AWATER` checks and area-weighted reporting use EPSG:5070. The datum
     transformation (NAD83 to WGS 84) is recorded in `processing_steps[]` (magnitude expected metre-scale, not measured).
     Resampling is allowed only for hexagon/MAUP sensitivity grids and for display, never as an input to a published tract
     value. Dev's wording "zonal mean in EPSG:5070 (native EPSG:32617)" is retired.
   - **Per-item checks (m1).** Assert `proj:epsg == 32617` for every item and that all items share one pixel grid before
     the per-pixel composite; otherwise fail the layer with a message. Record `crs`, transform and "no resampling" in
     `processing_steps[]`.
   - **Compositing (m2).** Composite per pixel across all scenes covering the window before tract aggregation; the county
     matrix only partitions fetching. Tracts split across county windows or path/row overlaps are never aggregated per
     scene.
   - **Masks.** `qa_pixel` bits 0, 1, 2, 3, 4, 5, 7 (fill, dilated cloud, cirrus, cloud, shadow, snow, water); DN 0 is null.
     The land denominator is a **static land mask**, not the per-scene QA water bit. `cdist` buffer and ST_QA cut-off:
     open proposals for Theo.
   - **Clear observations and suppression.** At least 3 clear observations per pixel per season (proposal); a tract with
     less than 50% valid land pixels (static land-mask denominator) is suppressed (project convention). `no_land` tracts
     get no land LST.
   - **Statistic.** Primary: coverage-fraction-weighted mean with exact pixel-polygon coverage. Also median, P90 and SD.
     Pixel-centre-in-polygon is a sensitivity check only.
   - **Field set (M2)**, each defined in the sidecar: `lst_mean_degC` (primary), `lst_median_degC`, `lst_p90_degC`,
     `lst_sd_degC` (documented as "pixel spread, not uncertainty"), `st_unc_mean_K`, `n_land_px`, `n_valid_px`,
     `clear_frac = n_valid_px / n_land_px`, `n_obs_median_per_px`, `n_obs_min_per_px`, `n_scenes`, `n_unique_dates`,
     `scene_ids` (the list, not only a hash). `coverage_frac` is dropped as undefined. Any count of observations uses
     unique dates (adjacent path/rows share dates).
   - **Composite cache key (M3).** `sha256(sorted item ids + per-item updated or ETag, or "absent" + parameter block + code
     commit + region config hash)`. A contract test on a live STAC response checks for `updated`, ETag and `proj:epsg`.
     Until it has run, the reproducibility claim for Landsat releases is limited to "same item ids, same code, same
     parameters".
   - **Single season and atmospheric-input break (M4).** Sidecar `n_seasons_in_composite`; `status_flags` values
     `single_season_snapshot` and `atmospheric_input_break` (comparisons across the FP-IT to GEOS-IT change, 1 January 2024).
     `qa.py` rule: a `single_season_snapshot` layer may be shown as a labelled snapshot, but no rank, quantile or
     "hottest tracts" list may be published from it. The number of summers needed before a ranking is allowed is open
     (Theo). How this binds table sorting and class breaks is unresolved (design-review.md §12, item U-1).
   - **Observed overpass time (M5).** Sidecar `overpass_local_min`, `overpass_local_max` and `time_zone`, derived from the
     `datetime` of the items actually used. The layer label uses the observed range. The generic "about 10:40 to 11:40
     local" wording is retired from layer labels (its source line in `docs/research/data-quality-and-provenance.md` is
     for its owner to update).
   - **Tier 2 (m3).** Excluded by default; the count excluded is recorded; flag `includes_tier2` if the owner of that
     decision (Priya, open question 3) later includes them.
   - **Vintage and joins (m4).** LST `geography_vintage` must equal the manifest vintage. The GEOID-set-equality assert
     (ACS vs analysis vs display geometry) stays a hard check; the 1,477 PLACES count is a cross-check that warns, never
     fails. Later NLCD and canopy joins record `period_start`, `period_end` and a `temporal_mismatch` flag.
   - **Sensitivity run modes (m5).** The `verify` job can run: mean vs P90; pixel-centre vs exact coverage; tract vs block
     group vs hexagon (MAUP, handed to the statistician).
9. **Region config carries no hosts or URLs** (Vera S11; gate: before the fetch client is written). The fetch client in
   `pipeline/**` (a denied path) binds each key to its fixed host in code and never reads a host or URL from
   `data/regions/<region>.yaml`. A schema test rejects URL-like fields in region files. Region files never hold code, keys
   or credentials in URLs.

## Consequences
- One path changes what the public sees, with a diff, CI and a human merge (ADR-0001 principle). Each release costs one
  production deploy.
- Until decision D enables a ruleset, the release PR gate is advisory; and PRs opened by the workflow token may not trigger
  CI (**not verified**).
- The secret key is no longer present in the job that handles untrusted fetched data, and the repository-write token is
  confined to a `publish` job with no secrets that runs nothing from the artifact.
- `db-sync` still loads data derived from untrusted upstream sources with a powerful key; validation and least privilege
  reduce this, and the residual remains (Vera §7).
- Reviewers read candidates in the PR (files, `qa_report.json`), not in the database; there are no candidate rows to clean.
- If `db-sync` fails, the map still shows the right release (it reads files); server-side readers see the previous mirror
  until it is re-run. `db-sync` must be idempotent.
- Every LST number on screen can show its clear fraction, pixel count and retrieval uncertainty, and no LST tract value
  loads without them.
- Tests (none has run): `db-sync` re-run idempotent on local Supabase; `db-sync` stops on a changed per-file hash; a
  `db-sync` run on a non-`main` ref is refused by the Environment (owner evidence); `qa.py` rejects an LST layer missing
  `clear_frac` or `n_valid_px` for a tract, a layer without `uncertainty_text`, a `variable_kind` outside the vocabulary,
  and a rank output from a `single_season_snapshot` layer; per-item `proj:epsg` and grid asserts on fixtures; cache key
  changes when a mask bit, N, the code commit or an item's `updated` changes; region schema rejects a URL field; manifest
  grep for `key=`, `sig=`, `token` values. Fixtures are labelled `mock_`.

## Alternatives
- Database pointer only: instant, no deploy, but bypasses PR and CI. Rejected for public data.
- Both pointers, database authoritative: two sources of truth. Rejected.
- Geometry inside each release (Dev): re-downloads unchanged geometry and breaks Juno's caching. Rejected.
- Load every variable into `tract_metrics`: tens of MB per release, growing; rejected under ADR-0010.
- New `tract_metrics` columns for LST (`n_valid_px`, `n_land_px`, `clear_frac`, `unc_mean`), Priya's other option: they
  would be null for every non-LST row and change the table shape for one source. Rejected in favour of long-format rows,
  which Priya also offered. What would change this: a measured row count that breaks the 25 MB budget.
- One pipeline job holding both `CENSUS_API_KEY` and a contents-write token: a hostile upstream file or dependency could
  push to `main` while D is open. Rejected (S3).

## Sources (retrieved 2026-12-10)
- ADR-0001, ADR-0002, ADR-0003, ADR-0010, ADR-0013; `data-architecture.md`; `research-pipeline.md`; `system-architecture.md`
- `docs/plans/design-review/data-pipeline-engineer.md` §0.2-0.5, §5, §10; `geospatial-viz-engineer.md` §3, §4.1;
  `pwa-mobile-engineer.md` §2, §4; `netlify-engineer.md` §3.3
- `docs/plans/design-review/reviews/remote-sensing-specialist.md` (Priya, Wave 3); `docs/research/scientific-uncertainty.md`
  §1; `docs/research/bibliography.json` record `malakar2018-landsat-lst` (id checked present 2026-12-10; content not
  re-read by the architect)
- `docs/security/design-review-security-review-2026-12-10.md` S2, S3, S11, S12 (Vera, Wave 3)
- `knowledge/software-architect/examples/ADR-0012-current-release-pointer.md` (illustrative draft this replaces)
