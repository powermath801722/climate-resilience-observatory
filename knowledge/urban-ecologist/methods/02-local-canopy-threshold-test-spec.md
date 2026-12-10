---
title: Spec - testing canopy-temperature relationships (and the 40% non-linearity) in the pilot counties
agent: urban-ecologist
sources:
  - {id: "ziter2019-canopy-impervious"}
  - {id: "muse2024-miami-lst-sat"}
  - {id: "chakraborty2022-urban-humidity"}
  - {id: "yang2022-global-tree-cooling-efficiency"}
  - {id: "fotheringham1991-maup"}
  - {id: "schwarz2015-trees-grow-on-money"}
  - {id: "dormann2007-spatial-autocorrelation-methods"}
  - {id: "kwan2012-ugcop"}
summary: An analysis specification (not yet run) for estimating how daytime and night-time air temperature, heat index and LST vary with canopy at block, block-group and tract scale in Miami-Dade, Broward and Palm Beach, with a pre-registered test of non-linearity.
related: [../docs/02-canopy-threshold-40pct.md, ../docs/03-humidity-tradeoff.md, ../../statistician/methods/03-maup-sensitivity-panel.md, ../../../docs/research/statistical-methods.md]
---

# Spec: local canopy-temperature test

Status: **specification only**. Nothing here has been run; no local result exists. The urban ecologist owns the question;
the statistician owns the analysis code and review; the remote-sensing specialist supplies LST; the urban climatologist and
heat-stress scientist supply air-temperature and heat-index data. The ecologist has no shell, so code is written and run
by the statistician or data-pipeline engineer.

## 1. Question and estimand

Descriptive-associational, not causal: "Across locations in the pilot counties, how does mean summer afternoon (and
night-time) 2 m air temperature, heat index and LST change per 10 percentage points of tree canopy within radius r,
adjusting for impervious cover, distance to coast and elevation, and is the relationship non-linear?" State the estimand
this way on every output; never call the slope an "effect" (`scientific-uncertainty.md` section 2).

## 2. Data (each with the five labels)

| Layer | Source (owner) | Notes |
|---|---|---|
| Air temperature, dewpoint | quality-controlled stations / low-cost sensors / traverses (urban-climatologist; in-situ-sensing skill) | needs dewpoint for heat index; same hours as air temperature |
| Heat index | computed by heat-stress scientist from air temperature and humidity | method and formula version stated |
| LST | Landsat C2 L2 summer composites (remote-sensing specialist) | late-morning overpass (about 11:43-11:55 EDT in the summer 2024 scenes); clear-sky bias; decoupled from air temperature in summer [muse2024-miami-lst-sat] |
| Canopy | high-resolution canopy (NAIP-derived) preferred; NLCD tree canopy 30 m as fallback | must separate trees from grass |
| Impervious cover, elevation, distance to coast | dataset-register.csv entries | confounders identified in `urban-ecology.md` "Methods and measurement limits" |

## 3. Scale (MAUP is part of the design, not a footnote)

- Point-buffer radii: 10, 30, 60, 90, 150 m around each sensor or traverse point (the 60-90 m block scale comes from
  [ziter2019-canopy-impervious]).
- Areal units: block group, tract (and ZCTA only if a health join needs it).
- Report every scale; results may change unpredictably with scale and zoning [fotheringham1991-maup]. Use the
  statistician's MAUP sensitivity panel (`knowledge/statistician/methods/03-maup-sensitivity-panel.md`).

## 4. Models (statistician to finalise)

1. Linear model of outcome on canopy (per 10 pp) + impervious + elevation + coast distance, each metric separately, day and
   night separately.
2. Non-linearity test, **pre-specified before looking**: compare (a) linear canopy term, (b) natural spline with 3 df,
   (c) piecewise-linear with breakpoint estimated over 20-60% canopy. Report the breakpoint estimate with a bootstrap
   interval, or report "no evidence of a breakpoint" - do not report a 40% figure because it is expected.
3. Residual Moran's I; if residual autocorrelation is present, spatial error or lag model (canopy-income relations are
   spatially autocorrelated [schwarz2015-trees-grow-on-money]; residual autocorrelation inflates type I error
   [dormann2007-spatial-autocorrelation-methods]).
4. For traverses: detrend for time of sampling (the confound named in the Ziter record).

## 5. Outputs

- Table: metric x time of day x scale x model, with slope per 10 pp canopy, 95% interval, n, residual Moran's I.
- Side-by-side figure of LST, air temperature and heat-index slopes (accessible-visualization skill).
- Text: "area-level association in [place, period]; not an effect; heat index computed with [method]".

## 6. Threats to note in the report

- Sensor siting and radiation bias (in-situ-sensing skill); few stations in Miami-Dade [muse2024-miami-lst-sat].
- Residential exposure ignores mobility (UGCoP) [kwan2012-ugcop].
- Canopy and humidity measured in different years.
- Humid-climate transfer of the European heat-index finding [chakraborty2022-urban-humidity] is exactly what is tested.

## 7. What would change the greening cards

- A credible local air-temperature or heat-index slope with interval would replace the indirect rows on the card
  (still graded starting from low; observational).
- No change to the "40% is not a target" rule unless a local breakpoint is estimated with a tight interval across scales.
