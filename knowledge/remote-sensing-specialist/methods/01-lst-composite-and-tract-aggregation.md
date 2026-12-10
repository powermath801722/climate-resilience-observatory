---
title: How we build a clear-sky LST composite and aggregate it to tracts
agent: remote-sensing-specialist
sources:
  - {id: "usgs-landsat-c2-st-page"}
  - {id: "mpc-stac-landsat-c2-l2"}
  - {id: "mpc-sas-docs"}
  - {id: "qiu2019-fmask4"}
  - {id: "malakar2018-landsat-lst"}
  - {id: "fotheringham1991-maup"}
  - {url: "https://www.usgs.gov/landsat-missions/landsat-collection-2-quality-assessment-bands", retrieved: "2026-12-10", institution: "USGS"}
summary: The pilot LST method spec in order - search spec, signing, per-pixel masking, scaling, uncertainty screening, compositing with observation counts, reprojection and tract statistics with suppression - with which steps are approved and which are proposals.
related: [.claude/skills/remote-sensing/SKILL.md, knowledge/remote-sensing-specialist/examples/, docs/research/data-quality-and-provenance.md, docs/architecture/research-pipeline.md]
---

# LST composite and tract aggregation (method spec)

| Step | What | Status |
|---|---|---|
| 1 | Request spec: `landsat-c2-l2`, pilot bbox [-80.9, 25.1, -80.0, 26.98], season, `eo:cloud_cover < 20`, `platform in (landsat-8, landsat-9)` | As in saved sample |
| 2 | Record item metadata (id, UTC datetime, local time, platform, path/row, tier, scene and land cloud cover); report unique dates | examples/summarise_stac_sample.py |
| 3 | Decide on Tier 2 items (sample had 1): include with flag or exclude | Open question |
| 4 | Sign server-side, read `lwir11`, `qa_pixel`, `qa`, `emis`, `emsd`, `cdist` in GitHub Actions | Skill rule |
| 5 | Mask QA_PIXEL bits 0,1,2,3,4,5,7; DN 0 -> null; optional `cdist` buffer (distance proposed, not set) | Bits confirmed (USGS); buffer proposal |
| 6 | Scale: K = DN x 0.00341802 + 149.0; C = K - 273.15 | Confirmed |
| 7 | Screen ST_QA above a cut-off (2.0 K used only as a placeholder in the example) | Threshold proposal, statistician to approve |
| 8 | Composite: per-pixel median of clear observations; keep n_obs per pixel; require n >= 3 per season (proposal, data-quality-and-provenance.md §5) | Proposal |
| 8b | Label a single JJA composite a **single-season snapshot**. 2024 was a record year (ERA5 grid cell near Miami: 83 days with Tmin >= 26.67 C against a 1991-2020 mean of 31.1; docs/research/climate-science.md), so one summer may not represent typical patterns. Require composites from several summers before any tract ranking is published | Rule (cross-review 2026-12-10); number of summers: proposal, statistician to set |
| 8c | Treat the atmospheric-input change FP-IT (2000-2023) to GEOS-IT (from 1 Jan 2024) as a possible break between years (limitations.md #9): compare years within each side, report any cross-break comparison with a flag, never pool across it silently | Rule; size of the break unknown (open question 6) |
| 9 | **Round B decision (2026-12-10):** reproject tract vectors to EPSG:32617 (the native grid) and run zonal statistics with exact coverage-fraction weights, so published tract values involve no raster resampling. Compute tract and land areas in EPSG:5070. Resample (area-weighted average) only for the hexagon/MAUP sensitivity grids and for display, and record the method. Treat 30 m pixels as non-independent | Decision (Round B); the shared `remote-sensing` skill step 8 still says otherwise |
| 10 | Tract stats: mean, P90, pixel count, clear-pixel fraction, mean ST_QA; water excluded from the denominator using a static land mask with a recorded epoch (NLCD class 11), the per-scene QA water bit only as an extra pixel exclusion (Round A revision); suppress tracts with < 50% valid land pixels ("insufficient data") | Proposal (data-quality-and-provenance.md §5) |
| 11 | MAUP sensitivity: block group, tract, hexagon; mean vs P90 [fotheringham1991-maup] (hand to spatial-statistics) | Planned |
| 12 | Provenance sidecar: scene ids, unsigned href pattern, mask bits, thresholds, constants, code commit | data-provenance skill |
| 13 | Labels: LST; satellite retrieval; tract; clear-sky dates and the observed late-morning time (about 11:43-11:55 EDT in summer 2024); per-pixel ST_QA and "RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7) [malakar2018-landsat-lst]; 0.6-0.7 K only over water; urban and humid error not quantified" | Claim rules |

Reviewers of this spec: Cyrus (climatologist), Theo (statistician), Ingrid (methodology-auditor).
