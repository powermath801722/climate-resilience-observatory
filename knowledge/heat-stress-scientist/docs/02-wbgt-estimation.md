---
title: WBGT - what it measures, how it is estimated, and why estimates differ
agent: heat-stress-scientist
sources:
  - {id: "budd2008-wbgt-history"}
  - {id: "brimicombe2023-wbgt-global"}
  - {id: "thompson2026-wbgt-southeast"}
  - {id: "spangler2022-county-heat-metrics"}
  - {id: "milrad2025-southeast-humid-heat"}
  - {id: "mcallister2022-florida-summer-heat-stress"}
  - {url: "https://www.wpc.ncep.noaa.gov/heatrisk/", retrieved: "2026-12-10", institution: "NOAA/NWS Weather Prediction Center (HeatRisk overview text on WBGT)"}
summary: WBGT combines natural wet-bulb, globe and air temperature for work/exercise in the sun. It is almost never measured; estimation method (Liljegren-type physical models versus simple approximations such as ACSM87), sun/shade assumption, wind and radiation inputs all change the number.
related: [docs/research/atmospheric-science.md, knowledge/heat-stress-scientist/methods/01-metric-spec.md, knowledge/heat-stress-scientist/limitations.md]
---

# WBGT estimation

## What WBGT is

A weighted combination of natural wet-bulb, globe (radiant) and dry-bulb temperature, devised for 1950s US military training.
At a given WBGT, conditions are more stressful when evaporation is restricted [budd2008-wbgt-history]. The NWS HeatRisk page
describes WBGT as measuring heat stress in direct sunlight, useful for strenuous activity in sun, less useful for the
heat-sensitive or homebound, and hard to forecast beyond a day or two (wpc.ncep.noaa.gov/heatrisk, read 2026-12-10).
The usual outdoor weighting is not quoted here because no source read in this session states it (unverified).

## Why estimates differ

| Source of difference | Effect | Evidence |
|---|---|---|
| Method: physical model (Liljegren-type) vs empirical approximation | Some approximations are inadequate; ACSM87 is "not adequate" | [brimicombe2023-wbgt-global] |
| Globe temperature from mean radiant temperature vs assumed full sun | Sun vs shade can dominate the value; must be stated | [brimicombe2023-wbgt-global]; atmospheric-science.md |
| Wind input (station 10 m wind vs reduced street wind) | Natural wet-bulb and globe both depend on ventilation | atmospheric-science.md (method limits) |
| Input data: reanalysis grid vs station | ERA5-Land WBGT broadly matches USCRN estimates but has a night-time warm bias in the Southeast; USCRN sites are rural | [thompson2026-wbgt-southeast] |
| Aggregation | County population-weighted ERA5-Land WBGT is area exposure | [spangler2022-county-heat-metrics] |

## Florida evidence

- Summer WBGT rose at most of 8 Florida stations 1950-2020; daily minimum WBGT rose significantly at all 8
  [mcallister2022-florida-summer-heat-stress].
- Dew-point increases exceed temperature increases as WBGT drivers in the Southeast; Florida and the Gulf coast gain nearly three
  extreme summer nights per decade [milrad2025-southeast-humid-heat] (reanalysis, estimated WBGT formula).
- Southern Florida is among areas with the most activity-restriction days in May [thompson2026-wbgt-southeast].

## How this applies to the Observatory

- Any WBGT layer states: method (named algorithm and version), sun or shade, wind source and height, radiation source, input
  data type and resolution. No method stated means no layer.
- Never show shade WBGT as sun exposure, or the reverse; never compare WBGT values numerically with heat index values (different
  scales; the HeatRisk page notes WBGT numbers are cooler than heat index numbers).
- Guidance thresholds for work/rest are occupational; the app shows them only with the source and population they were made for.
