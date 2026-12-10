# Round B, Wave 3 peer review: pipeline section, by Priya (remote-sensing-specialist), 2026-12-10

Saved verbatim by the main session (acting as orchestrator) from the reviewer's returned text.

# Peer review: design-review.md section 3, Dev's W1-T2 plan, ADR-0014 (LST, CRS, masks, vintages, provenance)

Reviewer: Priya (remote-sensing-specialist), roster reviewer for the data-pipeline-engineer. 2026-12-10. Read-only review; no files written, nothing built or run.

**Verdict: approve with required changes.** There are 1 blocking, 5 major and 5 minor findings. The CRS point (reconciliation #4) is resolved below as a method decision. Most of Dev's non-LST additions (`fetch_record`, `checksum_scope`, `retrieval_method` vocabulary, geometry split) are sound. The problems are where LST meets the five-label rule and the cache key.

## Decision on reconciliation point 4 (CRS and method)

I accept the architect's contract with these method choices. None are my reading of unverified docs; they follow from the project's own rules.

1. **CRS.** Tract vectors are transformed to the raster's native EPSG:32617. The LST raster is not resampled for any published tract statistic. Areas, ALAND/AWATER checks and any area-weighted reporting use EPSG:5070. Dev's "zonal mean in EPSG:5070 (native EPSG:32617)" is ambiguous and should be dropped in favour of this wording.
2. **This supersedes step 9 of my own spec.** My method file (`knowledge/remote-sensing-specialist/methods/01-lst-composite-and-tract-aggregation.md`, step 9) and the `remote-sensing` skill say "reproject... coarsen by area-weighted average". For tract statistics that coarsening step is withdrawn. Resampling is allowed only for the hexagon/MAUP sensitivity grids and for display, and it is never an input to a published tract value. I will have the method file updated through the orchestrator. Reason: the native thermal bands are 100 m (60 m for the older Landsat 5/7 TM/ETM+ bands), and USGS already delivers them on a 30 m grid. A second resampling adds smoothing that nobody can quantify, and tract values are the thing we rank.
3. **Primary statistic.** Coverage-fraction-weighted mean of the per-pixel composite, with the exact pixel-polygon coverage fraction. This matches Juno's "exact pixel coverage fraction (primary)". Also report median, P90 and SD. Pixel-centre-in-polygon is a sensitivity check only. Mean and P90 are the stated outputs, not the median alone (see M2).
4. **Masks.**
   - Per pixel, use `qa_pixel` bits 0, 1, 2, 3, 4, 5, 7 (fill, dilated cloud, cirrus, cloud, shadow, snow, water), with DN 0 set to null.
   - The land denominator comes from a **static land mask**, not the per-scene QA water bit. The QA water bit is scene- and moment-dependent and would move the denominator between dates.
   - The `cdist` buffer distance and the ST_QA cut-off remain open proposals for Theo to approve. Neither is set here.
5. **Clear observations and suppression.** Keep the proposal of at least 3 clear observations per pixel per season. Suppress a tract with fewer than 50% valid land pixels, using the static land mask as the denominator.
6. **Datum.** TIGER is NAD83 (EPSG:4269) and the raster is WGS 84 / UTM 17N. Record the datum transformation used in `processing_steps[]`. I expect the difference to be metre-scale and negligible against 30 m pixels, but I did not measure it.

## Findings

### Blocking

**B1. `tract_metrics` as specified cannot carry the uncertainty and clear-sky fields that an LST value requires.**
- Evidence: `data-architecture.md` line 76 lists `tract_metrics` columns as `(dataset_version_id, geoid, vintage, metric, value, moe, ci_low, ci_high, n_obs, unit, period_start, period_end, flags)`. ADR-0014 item 4 loads `published[]` metrics from this table. Item 6 adds `quantity_kind`, `variable_kind` and the other provenance fields to `dataset_versions` only. For LST there is no column for clear-pixel fraction, mean ST uncertainty, number of scenes or unique dates, or the overpass time.
- Rule: `docs/research/scientific-uncertainty.md` §1 (five labels on every number, "uncertainty" never blank) is binding, and a violation blocks release.
- Fix:
  - Either add `n_valid_px`, `n_land_px`, `clear_frac` and `unc_mean` columns, or load LST as several long-format metric rows. The metrics would be `lst_mean`, `lst_p90`, `clear_frac`, `st_unc_mean_K` and `n_valid_px`, each with `n_obs`.
  - Add a required `uncertainty_text` pointer on `dataset_versions`. For LST it should carry the RMSE wording under M1.
  - Add a rule that `tract_metrics` may not load an LST row whose `clear_frac` or `n_valid_px` is missing.
- This blocks ADR-0014 acceptance for LST only, and it is a small change.

### Major

**M1. LST data-type and accuracy labels are underspecified or weaker than the claim rules.**
- Evidence: Dev §10 sets `variable_kind = observation (satellite retrieval)` and `uncertainty` "RMSE about 2.2 to 2.3 K at non-urban land sites". The label rule is "Satellite retrieval (Landsat 8/9 C2 L2)". An enum value "observation" with a parenthetical does not survive being a controlled vocabulary.
- Fix:
  - Define `variable_kind` values `observation`, `satellite_retrieval`, `reanalysis_model_estimate`, `projection`, `survey_estimate` and `model_based_estimate`, and set LST to `satellite_retrieval`.
  - Fix `quantity_kind = land_surface_temperature`, with the unit label "land surface temperature (skin), not air temperature".
  - The uncertainty string must read: "RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7), 0.6-0.7 K over water; urban and humid-subtropical error not quantified [malakar2018-landsat-lst]". Dev's version drops the 0.6-0.7 K over-water clause and the "not quantified" for our setting. Add that this is a retrieval-validation RMSE, not a per-tract interval.

**M2. The tract LST field set mixes statistics and does not match the method.**
- Evidence: Dev §10 outputs `lst_median_degC`, `lst_sd`, `lst_p90`, `n_valid_px`, `coverage_frac`, `n_scenes`, `scene_ids` hash, `flags`. The method specifies mean, P90, pixel count, clear-pixel fraction and mean ST uncertainty. Three problems follow:
  - `coverage_frac` is undefined. It could be the polygon coverage of valid pixels, the share of land pixels that are valid, or the share of tract area that is land.
  - `lst_sd` is the spread among pixels. A reader will take it as uncertainty.
  - The mean ST uncertainty is missing.
- Fix: use `lst_mean_degC` (primary), `lst_median_degC`, `lst_p90_degC`, `lst_sd_degC` (documented as "pixel spread, not uncertainty"), `st_unc_mean_K`, `n_land_px`, `n_valid_px`, `clear_frac = n_valid_px / n_land_px`, `n_obs_median_per_px`, `n_obs_min_per_px`, `n_scenes`, `n_unique_dates` and `scene_ids` (the list, not only a hash). Define each in the sidecar.

**M3. The cache key (sorted item-id hash) is insufficient and can serve a stale composite.**
- Evidence: Dev §10 "Composites permanent, keyed by the sorted item id list hash". The Landsat C2 STAC ids in the saved sample have no processing-date component (for example `LC09_L2SP_016041_20240605_02_T1`), so a reprocessed scene would keep its id. The saved sample file holds no `updated` or `proj:epsg` property (grepped, 0 matches), so Dev's "record item `updated` and asset ETag" cannot be confirmed from it. Changing a mask bit, N, the ST_QA cut-off or the code would also leave the key unchanged.
- Fix: key on `sha256(sorted item ids + per-item updated/ETag (if present) + parameter block + code commit + region config hash)`. Record `updated` or ETag wherever present, and record "absent" when not. Add a contract test on the live STAC response for these fields. Until that test has run, the reproducibility claim for Landsat releases is limited to "same item ids, same code, same parameters".

**M4. Single-season rankings and atmospheric-input break have no guard in the schema or the published list.**
- Evidence: the output is keyed `lst_<season>_<year>`. Spec rules 8b and 8c (from the 2026-12-10 cross-review) say a single JJA composite is a single-season snapshot, that no tract ranking is published from one summer, and that cross-break comparisons across the FP-IT to GEOS-IT change (1 Jan 2024) carry a flag. Nothing in Dev's plan or ADR-0014 enforces these.
- Fix:
  - Add `n_seasons_in_composite` and `status_flags` values `single_season_snapshot` and `atmospheric_input_break`.
  - Rule in `qa.py`: an LST layer with `single_season_snapshot` may be shown as a labelled snapshot, but a rank, quantile or "hottest tracts" list is not allowed.
  - Add the number of summers needed before a ranking is allowed, which is a Theo decision (open).

**M5. Overpass time label is stated two ways and is not carried per release.**
- Evidence: Dev §10 and `data-quality-and-provenance.md` line 79 say "about 10:40 to 11:40 local". Our own saved-sample analysis gives 11:43 to 11:55 EDT in summer 2024 (`knowledge/remote-sensing-specialist/docs/02-clear-sky-overpass-emissivity-resolution.md`). The label must use the observed times.
- Fix: derive `overpass_local_min`, `overpass_local_max` and `time_zone` in the sidecar from the item `datetime` values actually used. Label with the observed range. Retire the generic "10:40 to 11:40" wording from the layer label.

### Minor

**m1. Per-item CRS is not asserted.** The contract assumes EPSG:32617. Assert `proj:epsg == 32617` for every item, or fail the layer with a message. Also assert that all items share the same pixel grid before the per-pixel median, because a mixed-grid composite would silently need resampling. I could not verify grid alignment across path/rows from the saved sample (no `proj:*` fields in it). Record `crs`, transform and "no resampling" in `processing_steps[]`.

**m2. Matrix by county.** Compositing must be per pixel across all scenes covering a window before tract aggregation. Tracts split between county windows or overlapping path/row footprints must not be aggregated per scene. State this in the pipeline step. Also, `n_scenes` and `n_unique_dates` must count unique dates, because adjacent rows share dates (the sample had 19 items on 13 unique dates).

**m3. Tier 2 items.** Dev records no `landsat:collection_category` per item. Add it to `source_items[]` and to the flags (`includes_tier2`). Whether to include Tier 2 is still an open decision of mine (open-questions.md #3). Until then, default to excluded and record the count excluded.

**m4. Boundary vintage.**
- Section 3 and §2 assert 2020-vintage tracts for `tl_2025_12_tract`, which is stated in the dataset inventory but marked "Not fetched", and Dev says he could not verify the GEOID set. The GEOID-set-equality assert (ACS vs analysis geometry vs display geometry) is the right guard, so keep it. Add a requirement that LST `geography_vintage` equals the vintage in the manifest, and a `no_land` flag so water-only tracts are not given a land LST.
- The 1,477 count is a PLACES cross-check only, so a mismatch should warn, not fail. Section 4 already says this.
- Landsat NLCD and tree-canopy epochs joined later need a recorded year gap. Add `period_start`, `period_end` and `temporal_mismatch` flag at the join step. ACS 2020-2024 against a 2024 LST is within the 3-year rule.

**m5. Sensitivity checks not yet in the plan.** Mean vs P90, tract vs block group vs hexagon (MAUP), and pixel-centre vs exact coverage should each be a run mode the `verify` job can invoke. Hand the MAUP test to spatial-statistics.

## Items checked and accepted

- **`fetch_record` fields and `checksum_scope`.** Closes the "hash of trimmed file only" gap. For Landsat, scenes are not stored, so `raw_sha256` for pixel reads cannot exist. Record the signed-URL pattern without token, the item id and the asset ETag where available, and mark `checksum_scope = not_stored`. Add that value to the enum.
- **SAS handling.** Hrefs stored without the SAS query, token never logged, refresh at 10 min and retry once on 403 matches `remote-sensing` skill step 3 and the 15-minute observed lifetime. Vera should confirm the redaction scan covers `sig=`, `sv=`, `se=`, `sp=` and `skoid`-style parameters. I did not verify the parameter names.
- **`retrieval_method = stac`, `spatial_support`, `variable_kind`, `status_flags[]`** placements in ADR-0014 item 6 are acceptable, subject to B1 and M1.
- **Geometry split (Juno), static land mask and "zero scenes is a flag, never 0"** are consistent with the method.
- **Declared unverified items remain unverified:** STAC `updated` and ETag stability, `proj:epsg` on all items, scene-grid alignment, the 6-hour/15-minute runner limits for Landsat reads, and whether the research sandbox can reach the Azure blob host (it cannot).

## Summary

The CRS conflict is settled: tract vectors move to EPSG:32617, the LST raster is not resampled for tract values, and areas use EPSG:5070. One blocking gap remains, `tract_metrics` cannot carry LST clear-fraction and uncertainty. Five major fixes cover the data-type and RMSE label, the field definitions, the cache key, single-season and atmospheric-break flags, and the observed overpass time. The rest of Dev's provenance and `fetch_record` additions are accepted.

## Uncertainty and limits

I read section 3 (and sections 4 and 8), Dev's full plan and ADR-0014, plus my method and knowledge files and the saved STAC sample. I could not check anything online: STAC `updated`/ETag, `proj:epsg`, grid alignment across path/rows, SAS parameter names and the TIGER GEOID set are unverified. The UTM/NAD83 magnitude is my expectation, not measured. No code ran. The thresholds (N at least 3, 50% suppression, ST_QA cut-off, `cdist` buffer, number of summers) are still proposals pending Theo.

## Files changed

None. (The main session saves this review.) Follow-up for the orchestrator: update step 9 of `knowledge/remote-sensing-specialist/methods/01-lst-composite-and-tract-aggregation.md` and the skill text to match the decision above (my path, can be done on request).

## Needs review by

Theo (statistic and thresholds, M2, M4), Cyrus (LST labelling and overpass wording, M1, M5), Ingrid (five-label wording, B1/M1, before release), Vera (SAS redaction scan).

## Decisions for the owner

None from me. For Rowan and Dev: the B1 schema change and the M3 cache key. For Theo: ST_QA cut-off and number of summers before ranking.
