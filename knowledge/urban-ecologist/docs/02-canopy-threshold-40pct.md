---
title: The 40% canopy threshold - origin, limits and what a local test needs
agent: urban-ecologist
sources:
  - {id: "ziter2019-canopy-impervious"}
  - {id: "yang2022-global-tree-cooling-efficiency"}
  - {id: "yu2025-tree-cooling-229-cities"}
  - {id: "iungman2023-trees-mortality"}
  - {id: "szantoi2012-miami-tree-cover"}
  - {id: "fotheringham1991-maup"}
  - {id: "muse2024-miami-lst-sat"}
summary: The widely quoted ~40% canopy threshold comes from one summer of daytime air-temperature bicycle transects in Madison, Wisconsin, at block scale; it is a hypothesis to test in South Florida, never a target or a proven threshold.
related: [01-tree-cooling-by-metric.md, ../methods/02-local-canopy-threshold-test-spec.md, ../../../docs/research/urban-ecology.md, ../../../docs/research/scientific-uncertainty.md]
---

# The 40% canopy threshold

## Where the number comes from

[ziter2019-canopy-impervious] (alias `ziter2019-canopy-threshold` in `urban-ecology.md`) measured air temperature from
bicycle traverses every 5 m in Madison, Wisconsin, over one summer. The record says:

- daytime air temperature varied 3.5 °C within the city and decreased **non-linearly** with canopy cover, with the
  greatest cooling above about 40% canopy;
- the canopy effect was strongest at city-block scale (60-90 m radius);
- impervious cover warmed linearly;
- night variation was 2.1 °C, driven by impervious surface, with limited canopy effect.

Stated limitations in the record: one temperate mid-sized city, one summer, and mobile sampling confounds time and space
unless detrended.

## What the number is not

| Use | Allowed? | Why |
|---|---|---|
| "In Madison, daytime air temperature fell most steeply above ~40% canopy at block scale [ziter2019-canopy-impervious]" | Yes | Place, metric, scale and source stated |
| "Neighbourhoods need 40% canopy to cool" | No | Forbidden: `scientific-uncertainty.md` section 4, "That 40% canopy is a proven threshold for South Florida" |
| 40% as a tract-level planting target | No | Block-scale (60-90 m) result; tracts span kilometres (MAUP) [fotheringham1991-maup] |
| 40% applied to LST maps | No | Ziter measured air temperature; multi-city LST studies report roughly linear per-percent coefficients [yang2022-global-tree-cooling-efficiency; yu2025-tree-cooling-229-cities] |
| 40% applied to heat index or night | No | Not measured for heat index; little canopy effect at night in the source |
| 30% (European HIA) as an empirical threshold | No | It is a scenario input, not a finding [iungman2023-trees-mortality] |

Note that [yu2025-tree-cooling-229-cities] reports suggested optima of ~40% **impervious** cover in humid areas. This is a
different variable from canopy cover. Do not merge the two "40%" figures.

## Why transfer to South Florida is doubtful (each point is a reason, not a finding)

- Climate: temperate continental vs humid subtropical. The humidity trade-off (docs/03) may change the heat-index response.
- Season: Miami-Dade LST and air temperature decouple in summer [muse2024-miami-lst-sat], so a threshold seen in LST would not
  automatically appear in air temperature, and vice versa.
- Canopy structure and species: palms dominate parts of the region and give less shade (docs/04); a canopy-fraction
  threshold from broadleaf temperate trees may not carry over. This is an inference, not a measured result.
- Distribution: uniform county-wide canopy targets were judged ill-suited in Miami-Dade because cover is heterogeneous and
  temporally variable [szantoi2012-miami-tree-cover].

## Limitations

- Only the abstract-level record of [ziter2019-canopy-impervious] was available; how "greatest cooling above ~40%" was
  estimated (breakpoint, smoother, binned means) is not in the record. Do not describe the fitting method.
- No study in the bibliography tests a canopy threshold in a humid subtropical city.

## How this applies to the Observatory

- On any greening card, the 40% figure may appear only as "a temperate-city finding being tested locally", with source.
- The local test is a research feature the app can offer (`urban-ecology.md`, research gap 1). Its design is in
  `methods/02-local-canopy-threshold-test-spec.md`; the statistician reviews the analysis.
