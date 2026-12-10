---
title: Comparing LST with station and hourly ERA5 air temperature at overpass time, and the canopy covariate (joint with urban climatologist)
agent: remote-sensing-specialist
sources:
  - {id: "muse2024-miami-lst-sat"}
  - {id: "naserikia2023-lst-air-temp"}
  - {id: "hersbach2020-era5"}
  - {id: "malakar2018-landsat-lst"}
  - {id: "schwaab2021-urban-trees-lst"}
  - {id: "fotheringham1991-maup"}
  - {id: "clement2023-miami-hyperlocal"}
summary: Proposed joint design (remote-sensing specialist with the urban climatologist's Tier-1 gap-1 work) for comparing Landsat LST with station and hourly ERA5 air temperature matched to overpass time, by tract and season, plus the tree-canopy covariate that Tier-1 gap 3 needs. A comparison, not a validation of LST and not an LST-to-air model.
related: [knowledge/urban-climatologist/methods/01-air-temperature-layer-campaign-design.md, knowledge/remote-sensing-specialist/methods/01-lst-composite-and-tract-aggregation.md, knowledge/remote-sensing-specialist/docs/04-lst-vs-air-temperature.md, knowledge/urban-ecologist/methods/02-local-canopy-threshold-test-spec.md, knowledge/climatologist/docs/02-era5-vs-stations.md, docs/research/research-gaps.md]
---

# LST vs station and ERA5 at overpass time; canopy covariate

STATUS: proposal. Statistician approves the comparison statistics; urban climatologist co-owns the ground-data side.
Purpose: show, per tract and season, how far surface heat and air temperature agree (Tier-1 gap 1). Air temperature
cannot validate LST (different quantities); this answers "does LST rank places the way air temperature does?".

## Steps

1. **Scene list.** From the STAC search (methods/01 steps 1-2) keep scene id, UTC `datetime`, local time and clear-pixel
   fraction. Summer 2024 scenes were acquired 11:43-11:55 EDT (examples/summarise_stac_sample.output.txt).
2. **Match times.** For each scene take, at the scene's UTC hour:
   - station 2 m air temperature and dew point at MIA, FLL and PBI, nearest observation within a stated window (window:
     proposal). The GHCN-Daily ids in docs/research/dataset-inventory.md are daily only; an hourly station source is not
     yet specified (data-pipeline engineer);
   - ERA5 hourly 2 m temperature (UTC) for the cell(s) covering the pilot, with the cell id [hersbach2020-era5];
   - sensor or traverse readings from the urban climatologist's campaign when they exist.
   Never compare a late-morning LST with a daily maximum or daily mean.
3. **Spatial support.** LST: pixels around each station (state the radius) and tract statistics (methods/01 step 10).
   ERA5: one ~31 km cell; attach the cell id to each tract, never interpolate it to tracts. Stations: points, not tract values.
4. **By season.** Report wet season (JJA, plus SON) and dry season separately: in Miami-Dade the LST-air relationship was strong
   in winter (R = 0.91) and not significant in summer [muse2024-miami-lst-sat]; dense areas elsewhere showed weak or negative
   summer relationships [naserikia2023-lst-air-temp].
5. **Statistics.** Per season: n of matched scene-site pairs, correlation and rank agreement with intervals, mean difference
   LST minus air (a surface-air contrast, not an error). Small n is likely with few stations and clear scenes; report it.
6. **Clear-sky conditioning.** Matched pairs exist only on clear scenes, so they describe drier, sunnier late mornings, not
   the season or the night.
7. **Labels.** Each side keeps its own five labels; LST accuracy: RMSE about 2.2-2.3 K at non-urban land validation sites
   (Landsat 5/7) [malakar2018-landsat-lst]; 0.6-0.7 K only over water; urban and humid error not quantified.

## Canopy covariate (for gap 3)

Gap 3 (canopy vs LST vs heat index, testing the 40% non-linearity locally) needs a tree-canopy fraction per tract and per
comparison buffer, on the same grid as LST:
- Exposure is **tree canopy**, not NDVI or EVI, which do not separate trees from grass [schwaab2021-urban-trees-lst].
- Preferred: high-resolution (NAIP-derived) canopy; fallback NLCD tree canopy 30 m (urban-ecologist methods/02). Product
  versions and licences are unverified (limitations.md #11).
- Record canopy year against LST year; aggregate canopy to the same tract, block group and hexagon units used for LST
  (MAUP sensitivity [fotheringham1991-maup]).
- Carry impervious cover, elevation and distance to coast as covariates (urban-ecologist methods/02).

## Limitations

- No pixel has been read yet (limitations.md #1); nothing here has run.
- Three airport stations cannot describe neighbourhoods, which ran hotter than MIA [clement2023-miami-hyperlocal].
- Any LST-to-air model is out of scope here and needs separate validation with error reported (docs/04).

## How this applies to the Observatory

The output is a per-season agreement table and a caveat on the LST layer, not a new heat layer.
