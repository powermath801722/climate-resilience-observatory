---
name: remote-sensing
description: "Find, mask and summarise Landsat Collection 2 Level-2 surface temperature for the South Florida pilot through the Planetary Computer STAC. Use for any LST composite, cloud mask, emissivity or uncertainty question, or before labelling a satellite heat layer."
---

# Landsat surface temperature for the pilot

## Purpose
Turn Landsat 8/9 C2 L2 ST scenes over Miami-Dade, Broward and Palm Beach into clear-sky land surface temperature (LST)
layers with per-pixel masking, stated uncertainty and full provenance. LST is skin temperature, never air temperature:
summer LST is not significantly related to air temperature in Miami-Dade (see docs/research/remote-sensing-gis.md).

## When to use
- Planning or reviewing a Landsat LST composite, tract LST ranking or SUHI figure for the pilot.
- Writing or changing STAC search, SAS signing or `qa_pixel` masking code for the data pipeline (ADR-0002).
- Labelling any satellite heat layer, or checking a claim that compares LST with canopy, impervious cover or ACS data.
- Considering MODIS (`modis-11A1-061`) or ECOSTRESS to add night or other overpass times.

## Inputs
- Pilot bbox and season. The saved sample used bbox [-80.9, 25.1, -80.0, 26.98], JJA 2024, `eo:cloud_cover < 20`
  (docs/research/samples/remote-sensing/landsat_c2l2_southflorida_summer2024.json).
- Tract geometry with its vintage (TIGER) for zonal statistics; land/water mask.
- Decision on minimum clear observations per pixel (proposed N >= 3 per season) and tract suppression rule
  (< 50% valid land pixels) from docs/research/data-quality-and-provenance.md §5.

## Procedure
0. You have no web access: steps 1 and 3 are written as a request spec and run by the data-pipeline engineer or the
   GitHub Actions pipeline; you analyse the saved results. Never call these endpoints from your shell.
1. Search `https://planetarycomputer.microsoft.com/api/stac/v1/search`, collection `landsat-c2-l2`, POST with
   CQL2/query on `eo:cloud_cover` and `platform in (landsat-8, landsat-9)`; follow `links[rel=next]`. Search needs no key.
   Reuse the pattern in docs/research/samples/remote-sensing/query_landsat_stac.py (User-Agent set, stdlib only).
2. Record every item ID, `datetime` (UTC), WRS-2 path/row, `landsat:collection_category` (the sample had one Tier 2 item)
   and platform. Note that adjacent rows share dates, so unique acquisition dates are fewer than items.
3. Sign assets server-side only: anonymous token from `/api/sas/v1/token/landsat-c2-l2` (or `/api/sas/v1/sign?href=`).
   Check `msft:expiry` before each read; the observed token lived about 15 minutes (docs/research/api-inventory.md §6)
   and docs say public tokens are moving to 24 h. Never cache past expiry, never ship a token to the client bundle.
   Expired token = 403 from blob storage: refresh and retry.
4. Run pixel reads only in the GitHub Actions pipeline (docs/architecture/research-pipeline.md §3), never in Postgres or
   Netlify. Assets sit in Azure West Europe (`landsateuwest.blob.core.windows.net`); that host is blocked in the research
   sandbox, so unsigned/signed reads are documented, not tested.
5. Treat scene `eo:cloud_cover` as a search filter only; it is not pilot-area cloud cover. Mask per pixel with `qa_pixel`
   flags (fill, cloud, dilated cloud, cirrus, cloud shadow, snow, water), optionally buffer with `cdist`. Convert DN 0 to null.
6. Scale `lwir11` (ST_B10): K = DN x 0.00341802 + 149.0, then degC after masking. Read `qa` (ST uncertainty, K; scale 0.01,
   nodata -9999 in the sample metadata) and exclude high-uncertainty pixels; keep `emis`/`emsd` to describe emissivity error
   (ASTER GED 2000-2008 climatology, weak where land cover changed).
7. Composite (e.g. median) and keep per-pixel clear-observation counts. Label the result "clear-sky composite".
8. Reproject in UTM 17N (EPSG:32617, native) or EPSG:5070; coarsen with area-weighted average. Do not treat 30 m pixels as
   independent: native thermal resolution is 60-120 m. Aggregate to tracts: mean, P90, pixel count, clear-pixel fraction,
   mean ST uncertainty; water excluded from the denominator.
9. Write the provenance sidecar (see the `data-provenance` skill) with scene IDs, signed-URL pattern without the token,
   mask rules, thresholds and code commit.

## Quality bar
- Every LST value carries the five labels (docs/research/scientific-uncertainty.md §1): "Land surface temperature",
  "Satellite retrieval (Landsat 8/9 C2 L2)", tract or grid, "clear-sky scenes, dates, ~late-morning overpass", uncertainty.
- Clear-pixel fraction and observation count reported per tract; suppressed tracts say "insufficient data".
- Accuracy stated as RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7), 0.6-0.7 K over water; urban and humid error not quantified [malakar2018-landsat-lst]; never "1-2 K at best".
- Tract results labelled residential-area exposure (UGCoP) with a MAUP sensitivity note; hand MAUP tests to `spatial-statistics`.

## Common failure modes
- Calling LST "air temperature", "feels like" or "heat exposure"; converting LST into heat stress.
- Trusting scene cloud cover; 15-20% scene cover can still cover a tract entirely in the convective wet season.
- Presenting a summer composite as seasonally representative (clear-sky selection bias) or interpolating to a daily maximum.
- Caching or logging a SAS token; embedding a signed URL in provenance.
- Using band 11 or the Landsat 8 pre-2017 stray-light issue as if uncorrected (C2 ST uses band 10).
- Mixing NLCD/TCC epochs with the LST year without recording the gap.
- Treating LST-land cover correlations as intervention effects.

## Validate
- Re-run `python3 -I docs/research/samples/remote-sensing/query_landsat_stac.py` and compare item counts to the saved JSON.
- Pipeline QA (`qa.py`): range checks on degC, clear fraction and n per tract present, no null-unit layers.
- Cross-check sign of LST pattern against NLCD impervious and canopy; any LST-air temperature model validated against
  stations or sensors with error reported (data-quality-and-provenance.md §6).
- Statistician review of tract aggregation; methodology-auditor check of labels before release.

## Knowledge
- docs/research/remote-sensing-gis.md (methods-limits table, may/may-not list)
- docs/research/api-inventory.md §6; docs/research/dataset-inventory.md (Landsat, NLCD, TCC sections)
- docs/research/data-quality-and-provenance.md; docs/research/scientific-uncertainty.md
- docs/research/samples/remote-sensing/; docs/research/urban-climatology.md (SUHI vs canopy-layer UHI)
- docs/architecture/research-pipeline.md; docs/architecture/decisions/ADR-0002-heavy-processing-in-github-actions.md
- knowledge/remote-sensing-specialist/ (step 8)
- https://www.usgs.gov/faqs/how-do-i-use-a-scale-factor-landsat-level-2-science-products
