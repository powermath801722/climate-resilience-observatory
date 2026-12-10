---
title: Tree cooling by metric - LST vs air temperature vs heat index
agent: urban-ecologist
sources:
  - {id: "yang2022-global-tree-cooling-efficiency"}
  - {id: "yu2025-tree-cooling-229-cities"}
  - {id: "schwaab2021-urban-trees-lst"}
  - {id: "ziter2019-canopy-impervious"}
  - {id: "chakraborty2022-urban-humidity"}
  - {id: "venter2021-crowdsourced-cuhi"}
  - {id: "muse2024-miami-lst-sat"}
  - {id: "knight2021-urban-greening-review"}
  - {id: "krayenhoff2021-cooling-hot-cities-review"}
  - {id: "alonzo2025-trees-cooling-review"}
  - {id: "meili2021-tree-effects-partition"}
  - {id: "iungman2023-trees-mortality"}
  - {id: "chow2016-tropical-urban-forest-comfort"}
  - {id: "bowler2010-urban-greening-cooling"}
summary: The same canopy change produces very different "cooling" numbers depending on whether the metric is land surface temperature, 2 m air temperature or heat index, and on time of day and scale; this note lists the quotable numbers by metric with their labels.
related: [docs/02-canopy-threshold-40pct.md, docs/03-humidity-tradeoff.md, ../../docs/research/urban-ecology.md, ../../docs/research/urban-climatology.md, ../../docs/research/scientific-uncertainty.md]
---

# Tree cooling by metric

## Why the metric decides the number

`docs/research/scientific-uncertainty.md` section 2 forbids blurring LST and air temperature. For trees the gap is large and
systematic, not a rounding issue:

- Across European cities in the 2019 heatwave, satellites overestimated the urban heat island about sixfold relative to
  citizen-station air temperature (mean surface UHI 1.45 °C vs canopy-layer UHI 0.26 °C) [venter2021-crowdsourced-cuhi].
- In Miami-Dade, the LST-air temperature correlation was strongest in winter (R = 0.91) and **not significant in summer**;
  LST peaks in May-June while air temperature peaks in August [muse2024-miami-lst-sat]. Summer LST canopy "cooling" in the
  pilot therefore cannot be read as summer air-temperature cooling.
- Vegetation's association with heat index was about one-sixth as strong as with surface temperature in European stations
  [chakraborty2022-urban-humidity].
- A 2025 systematic map of 115 tree-cooling studies found that conflicting conclusions arise from LST vs air-temperature
  metrics, and that tropical zones are under-represented [alonzo2025-trees-cooling-review].

## Quotable numbers, by metric

Each row carries the five labels required by `scientific-uncertainty.md` section 1 as far as the source allows.
"Not quantified" means the abstract-level record in `bibliography.json` gives no interval.

| Metric | Number | Data type | Place and scale | Time | Uncertainty | Source |
|---|---|---|---|---|---|---|
| LST | ~0.063 °C lower per 1 percentage point tree cover (daytime); ~0.007 °C/pp at night | satellite retrieval, cross-sectional regression | 510 cities worldwide, city-level aggregates | day vs night overpasses | not quantified in record; bivariate estimates biased upward | [yang2022-global-tree-cooling-efficiency] |
| LST | 0.25 °C lower per 10 pp tree cover (day); 0.04 °C per 10 pp (night) | satellite retrieval, machine-learning attribution | 229 cities, four climate zones | day vs night | not quantified in record; associational | [yu2025-tree-cooling-229-cities] |
| LST | trees 0-4 K below continuous urban fabric (southern Europe), 8-12 K (central Europe); treeless green space cools 2-4 times less | satellite retrieval | European cities | summer | ranges as stated | [schwaab2021-urban-trees-lst] |
| Air temperature (canopy layer; sensor height not recorded, audit erratum 2, 2026-12-10, first labelled "2 m") | 3.5 °C daytime variation within the city; non-linear decline with canopy, steepest above ~40%; strongest at 60-90 m scale; little canopy effect at night | mobile bicycle traverses (observation) | Madison, Wisconsin; block scale | one summer, day and night | not quantified in record | [ziter2019-canopy-impervious] |
| Air temperature (under trees) | on average 0.8 °C cooler; urban forests 1.6 °C; treed areas can be warmer at night | meta-analysis of mostly measured studies | mostly temperate | mixed | pooled; heterogeneity not in record | [knight2021-urban-greening-review] |
| Air temperature (modelled) | ~0.3 °C per 0.10 increase in canopy cover (afternoon, clear-sky summer) | model estimate (review of 47 higher-quality modelling studies) | hot cities, neighbourhood scale | afternoon | strongly model-dependent | [krayenhoff2021-cooling-hot-cities-review] |
| Air temperature (modelled) | transpiration of well-watered trees up to 3.1-5.8 °C lower 2 m air temperature; non-transpiring tree can warm 2 m air up to 1.6-2.1 °C in some hours | model estimate | Phoenix, Singapore, Melbourne, Zurich (idealised canyon) | summer, hourly | depends on irrigation assumption | [meili2021-tree-effects-partition] |
| Heat index | vegetation association ~1/6 of its LST association | crowdsourced station observation | European cities | 2019 heatwave | not quantified in record | [chakraborty2022-urban-humidity] |
| Health (modelled) | tree cover to 30% modelled to cool cities by mean 0.4 °C and prevent 2,644 deaths (95% CI 2,444-2,824) | model estimate (HIA, Monte Carlo) | 93 European cities | summer 2015 | 95% CI from Monte Carlo | [iungman2023-trees-mortality] |

## Rules of thumb that follow (and their limits)

1. **Day vs night.** Every multi-city study above shows night-time LST cooling roughly an order of magnitude smaller than
   daytime [yang2022-global-tree-cooling-efficiency; yu2025-tree-cooling-229-cities], and Madison air-temperature transects
   found night heat driven by impervious surface [ziter2019-canopy-impervious]. Because the South Florida trend is strongest
   at night (`docs/research/literature-review.md`, point 1), greening addresses the part of the hazard that is growing
   least. Say so on any card.
2. **Per-percent coefficients are associations.** Cooling efficiency is a cross-sectional regression slope, not a
   dose-response causal estimate; bivariate versions overstate it [yang2022-global-tree-cooling-efficiency]. The
   consistency of the gradient across cities does count as a rate-up for the *direction* of daytime LST cooling (audit 2a,
   moderate); South Florida magnitude is **very low** (audit 2b; first recorded as low). Erratum 1, 2026-12-10: "Applied as written, those steps reach very low (low → moderate → low → very low)" (`docs/research/audits/intervention-grades-2026-12-10.md`).
3. **Trees vs "green".** NDVI and EVI do not separate trees from grass, and grass cools far less
   [schwaab2021-urban-trees-lst]. Canopy layers (NLCD tree canopy, NAIP-derived) are the right exposure for tree claims
   (`docs/research/urban-ecology.md`, "Relevant datasets").
4. **Humid vs dry.** Two global LST studies disagree on whether arid or humid cities get more daytime cooling per unit canopy
   [yang2022-global-tree-cooling-efficiency; yu2025-tree-cooling-229-cities]. Do not resolve this by assertion; show both.
5. **Model vs field.** Modelled air-temperature cooling is model-dependent [krayenhoff2021-cooling-hot-cities-review]; never
   graded above low as evidence of a real-world outcome (`docs/research-governance.md` section 2).

## Limitations

- All numbers above come from abstract-level records (`x-findings` in `bibliography.json`). Intervals, heterogeneity
  statistics and model specifications were mostly not available and must not be invented.
- No study in the bibliography measures canopy cooling of air temperature or heat index in humid subtropical South Florida.
  The nearest humid analogue is a single Singapore park [chow2016-tropical-urban-forest-comfort].
- [bowler2010-urban-greening-cooling] is the classic meta-analysis but its findings were not reviewed; do not quote it.

## How this applies to the Observatory

- The heat atlas shows LST, air temperature and heat index as separate maps (`literature-review.md`, "What this means").
  A greening card must say which of these its number refers to, and must never transfer an LST coefficient onto an air or
  heat-index map.
- Local claims in the pilot need local data: LST from the remote-sensing pipeline, air temperature from stations or
  sensors (in-situ-sensing skill), heat index from the heat-stress scientist. Until then, quote external studies with place,
  metric and design ("published studies estimate X in Y").
