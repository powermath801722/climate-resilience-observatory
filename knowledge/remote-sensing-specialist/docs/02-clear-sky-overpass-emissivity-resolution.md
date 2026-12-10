---
title: Clear-sky bias, overpass time, emissivity and resolution in the pilot
agent: remote-sensing-specialist
sources:
  - {id: "muse2024-miami-lst-sat"}
  - {id: "mpc-stac-landsat-c2-l2"}
  - {id: "qiu2019-fmask4"}
  - {id: "hulley2015-aster-ged"}
  - {id: "cook2014-landsat-thermal-calibration"}
  - {id: "malakar2018-landsat-lst"}
  - {id: "fisher2020-ecostress"}
  - {id: "hulley2022-ecostress-validation"}
  - {id: "phan2018-modis-lst-review"}
  - {id: "gerace2017-stray-light-correction"}
  - {url: "https://www.usgs.gov/landsat-missions/landsat-collection-2-surface-temperature", retrieved: "2026-12-10", institution: "USGS"}
summary: In South Florida summer, usable Landsat scenes are clear, late-morning (11:43-11:55 EDT in the 2024 sample) and biased toward drier days; scene cloud cover understates land cloud; emissivity is a 2000-2008 climatology; 30 m pixels are resampled from 60-120 m thermal data.
related: [knowledge/remote-sensing-specialist/examples/summarise_stac_sample.output.txt, docs/research/remote-sensing-gis.md]
---

# Clear-sky bias, overpass, emissivity, resolution

## Clear-sky selection (evidence from our saved query)

The JJA 2024 query with `eo:cloud_cover < 20` returned 19 items (11 Landsat 9, 8 Landsat 8), on **13 unique dates**; 18 Tier 1,
1 Tier 2 (examples/summarise_stac_sample.output.txt). Items by month: June 5, July 11, August 3.

- Scene cloud cover ranged 4.13-19.73% but `landsat:cloud_cover_land` reached 62.50% (2024-08-26, path 014 row 042) and 46.84%
  (2024-07-17). Scene cover averages ocean and land; over land it can be several times higher. Scene cover is a search filter
  only; mask per pixel.
- Clear scenes are drier, sunnier days, so composites are "clear-sky conditional", not seasonal means [muse2024-miami-lst-sat].
- Fmask residual error (~5%) sits at cloud edges [qiu2019-fmask4]; buffer with `cdist`; the USGS ST page notes a known error relative to clouds and possibly cloud shadows [usgs-landsat-c2-st-page; cook2014-landsat-thermal-calibration]. Whether `qa` is partly built from distance to cloud is unverified (confirm in the Level-2 Science Product Guide), so `cdist` and `qa` are tested alone and together.

## Overpass time

- Sample acquisition clock times: 11:43-11:55 EDT (UTC `datetime` converted with America/New_York). Muse et al. report about
  11:00-12:00 local for Miami-Dade [muse2024-miami-lst-sat].
- Label layers with the observed late-morning scene times (about 11:43-11:55 EDT in summer 2024), never a generic
  equator-crossing time.
- One overpass misses the afternoon peak and all of the night. USGS: night acquisitions cannot be processed to ST. MODIS
  Terra/Aqua give 4 passes per day at 1 km [phan2018-modis-lst-review]; ECOSTRESS samples varying times at ~70 m
  [fisher2020-ecostress]; ECOSTRESS validation RMSE 1.07 K with a cold bias below 295 K [hulley2022-ecostress-validation].

## Emissivity

- ASTER GED climatology 2000-2008 [hulley2015-aster-ged], adjusted with NDVI; USGS documents erroneous ST where NDVI changed
  significantly since then. Urban materials are heterogeneous; use `emis` and `emsd` to describe emissivity error.
- An emissivity error maps to a temperature error that depends on temperature and atmosphere; we do not quote a K-per-0.01 rule
  because none was read this session.

## Resolution

- TIRS native thermal 60-120 m [cook2014-landsat-thermal-calibration], delivered on a 30 m grid (STAC). Adjacent 30 m pixels are
  not independent: aggregate to >= 90-100 m or to tracts, and do not use pixel counts as sample sizes in statistics.
- Band 10 only; stray light was corrected from 2017 [gerace2017-stray-light-correction].

## Accuracy

RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7) [malakar2018-landsat-lst]; 0.6-0.7 K only over water; urban and humid error not quantified. Detail: Landsat 5/7 mean bias 0.7 and 0.9 K at the SURFRAD
land sites; over inland water bias -0.3 and 0.4 K, RMSE 0.6 and 0.7 K. Humid atmospheres increase single-channel error;
no urban validation in South Florida exists.
