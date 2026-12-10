---
title: UTCI, wet-bulb temperature, and the debate over human limits
agent: heat-stress-scientist
sources:
  - {id: "brode2012-utci"}
  - {id: "dinapoli2020-era5-heat"}
  - {id: "sherwood2010-adaptability-limit"}
  - {id: "vecellio2022-psu-heat"}
  - {id: "vecellio2023-lower-tolerance"}
  - {id: "vanos2023-survivability-liveability"}
  - {id: "lu2023-heat-index-fatal"}
  - {id: "lu2023-35c-threshold"}
  - {id: "raymond2020-humid-heat-emergence"}
  - {id: "filingeri2025-heat-tolerance-review"}
summary: UTCI is a model-based equivalent temperature that needs mean radiant temperature and wind; wet-bulb temperature is thermodynamics, not physiology. There is no single survival threshold - positions range from a 35 C theoretical limit to empirical and age-dependent limits well below it.
related: [docs/research/atmospheric-science.md, knowledge/heat-stress-scientist/docs/01-nws-heat-index.md, docs/research/scientific-uncertainty.md]
---

# UTCI and wet-bulb limits

## UTCI

- Defined as the air temperature of a reference environment producing the same physiological response in the multi-node
  UTCI-Fiala model, with an adaptive clothing model [brode2012-utci].
- Inputs: air temperature, humidity, wind, **mean radiant temperature** (MRT). MRT dominates in sun; without it, a "UTCI" is
  really a shade assumption and must say so.
- ERA5-HEAT supplies hourly UTCI and MRT at 0.25 deg from 1979 [dinapoli2020-era5-heat]: a grid-cell value, not street level.
- Assessment category boundaries are not quoted here (not read this session; unverified).

## Wet-bulb temperature (Tw)

Tw is the lowest temperature reachable by evaporative cooling. It is a thermodynamic quantity. Positions on human limits:

| Position | Value | Basis | Source |
|---|---|---|---|
| Theoretical upper limit | Sustained Tw 35 C | Idealised resting, wet, ventilated person in shade | [sherwood2010-adaptability-limit] |
| Empirical laboratory limit | Mean critical Tw ~30.6 C in warm-humid conditions, lower in hot-dry; no subject reached 35 C | Young healthy adults, PSU HEAT trials | [vecellio2022-psu-heat] |
| Projections with empirical limits | Much greater exposure at +3 C global warming | Uses the lower limits | [vecellio2023-lower-tolerance] |
| Physiology-based survival limits | ~25.8-34.1 C (young), ~21.9-33.7 C (older) depending on humidity | Model; liveability declines most with age | [vanos2023-survivability-liveability] |
| Heat-index model | Critical Tw 20-32 C, fatal Tw 24-37 C for light/moderate exertion; explains 95% of variance in lab critical Tw | Steadman-based model; light/moderate exertion indoors; laboratory data on young adults | [lu2023-heat-index-fatal]; [lu2023-35c-threshold] |

Part of the disagreement is definitional: onset of uncompensable heat stress (rising core temperature) versus death
(atmospheric-science.md). A 2025 review proposes a broader perceptual/physiological/functional tolerance framework
[filingeri2025-heat-tolerance-review].

Some coastal subtropical stations have already reported Tw of 35 C: brief peaks; station humidity quality uncertain; not the
sustained Tw of [sherwood2010-adaptability-limit]; Miami conditions are far below it. Reanalyses underestimate the most extreme
localized humid heat [raymond2020-humid-heat-emergence].

## How this applies to the Observatory

- Never present any Tw as "the" survival limit or a safe/unsafe line (scientific-uncertainty.md §4). If Tw is shown, show the
  range of positions with their populations and definitions.
- Miami's routine conditions are far below 35 C Tw but within ranges where heat illness occurs (atmospheric-science.md).
- UTCI layers state MRT source, wind height and the reference clothing/activity model; ERA5-HEAT is labelled grid cell.
- Health effect sizes are the environmental epidemiologist's call, not ours.
