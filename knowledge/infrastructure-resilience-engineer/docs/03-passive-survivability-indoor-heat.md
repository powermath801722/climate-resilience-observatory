---
title: Passive survivability and indoor heat without AC
agent: infrastructure-resilience-engineer
sources:
  - id: baniassadi2019-passive-survivability
  - id: williams2019-cambridge-public-housing
  - id: meade2024-indoor-overheating-rct
  - id: meade2024-fans-critical-review
  - id: stone2021-grid-failure-heat-wave
  - id: stone2021-phoenix-blackout-indoor
  - id: barreca2016-ac-mortality-decline
  - id: romitti2022-ac-inequality
  - id: uejio2024-miami-heat-action-plan
summary: Indoor temperature is the exposure that matters in many heat deaths; homes without working AC overheat, newer codes help in extreme heat but not moderate weather (simulated), core temperature rises at 31-36 °C indoor in a lab trial, and fans do not protect above 35 °C; no observed South Florida outage indoor record exists.
related: [04-grid-peak-demand-outage-risk.md, ../examples/indoor_temp_outage_synthetic.py, ../../../docs/research/infrastructure.md]
---

# Passive survivability and indoor heat

## Definitions

**Passive survivability**: a building's ability to stay at safe temperatures without mechanical cooling, for example during
an outage [baniassadi2019-passive-survivability] (term as used in `infrastructure.md`). There is no single agreed
"safe" indoor temperature in the bibliography; see the lab evidence below.

## Evidence

| Tag | Finding | Place | Source |
|---|---|---|---|
| MODELLED | Indoor overheat time in homes without AC may rise up to 25% by mid-century; newer codes reduce comfort in moderate weather but perform better in extreme heat; authors cite that indoor exposure is implicated in nearly half of fatal US heat cases (statistic from other sources) | eight US cities, archetypes | [baniassadi2019-passive-survivability] |
| MEASURED | Units without central AC averaged 25.6 °C vs 23.2 °C with central AC; higher indoor temperature associated with disrupted sleep and raised heart rate and skin response; little behavioural adaptation | Cambridge, MA public housing, one heat event | [williams2019-cambridge-public-housing] |
| MEASURED (lab RCT, crossover) | vs 22 °C, core temperature rose +0.7 °C at 31 °C and +0.9 °C at 36 °C, +0.2 °C at 26 °C; cardiovascular strain rose progressively above 26 °C; supports a 26 °C upper limit for vulnerable occupants in temperate continental climates | Ottawa laboratory, small healthy older sample | [meade2024-indoor-overheating-rct] |
| REVIEW | Fans do not meaningfully reduce core temperature above 35 °C air temperature; agencies should advise against fan use above 35 °C, especially for adults 65+ | critical review | [meade2024-fans-critical-review] |
| MODELLED | Concurrent heat wave and grid failure exposes 68-100% of urban residents to elevated heat-exhaustion/stroke risk (modelled indoor temperatures for archetypes) | Atlanta, Detroit, Phoenix | [stone2021-grid-failure-heat-wave] |
| NOT REVIEWED | Phoenix concurrent blackout indoor exposure study | Phoenix | [stone2021-phoenix-blackout-indoor] |

## AC: protective and a single point of failure

- AC is associated with lower heat mortality (low certainty, measured; audit 1a individual home AC, 1b population AC
  prevalence) [barreca2016-ac-mortality-decline]; estimates of the share of the 20th-century US decline explained by AC
  conflict (very low, audit 1c) (`docs/research/audits/intervention-grades-2026-12-10.md`).
- AC prevalence is unequal within cities (modelled AC probabilities, not observed use) [romitti2022-ac-inequality].
- Miami-Dade's vulnerability analysis found severe heat illness concentrated where, among other factors, mobile homes were
  more common (area-level) [uejio2024-miami-heat-action-plan].

## The synthetic model in `examples/`

`examples/indoor_temp_outage_synthetic.py` is a one-node (1R1C) model. It shows qualitatively that thermal mass (time
constant) delays but does not prevent indoor warming toward a level set by outdoor temperature plus internal and solar
gains. It is **synthetic and modelled**; graded as no evidence. Do not quote its hours-to-threshold numbers for any real
building. Real assessments need building-energy simulation with humidity, validated against measured indoor data.

## Limitations

- Lab thresholds come from a temperate continental population at laboratory humidity; humid subtropical conditions differ
  [meade2024-indoor-overheating-rct].
- No observed indoor-temperature record during a South Florida outage is in the bibliography (`infrastructure.md` gaps).
- Indoor heat index or WBGT (humidity) is not represented in any reviewed passive-survivability source.

## How this applies to the Observatory

- Do not state that a building is safe or unsafe in an outage from area data (`infrastructure.md`, May NOT).
- Fans above 35 °C: never presented as adequate (`scientific-uncertainty.md` s.4).
- A low-cost indoor sensor study during post-hurricane outages would fill the largest local gap; design with the
  heat-stress scientist and environmental epidemiologist (health-data-governance skill if linked to health data).
