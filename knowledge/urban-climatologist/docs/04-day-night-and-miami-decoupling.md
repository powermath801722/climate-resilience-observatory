---
title: Day versus night heat, and the summer LST-air temperature decoupling in Miami-Dade
agent: urban-climatologist
sources:
  - {id: "muse2024-miami-lst-sat"}
  - {id: "clement2023-miami-hyperlocal"}
  - {id: "ziter2019-canopy-impervious"}
  - {id: "zhao2018-uhi-heatwave-interactions"}
  - {id: "li2013-uhi-heatwave-synergy"}
  - {id: "thomas2020-day-night-heatwaves"}
  - {id: "mcallister2022-florida-summer-heat-stress"}
  - {id: "kc2025-miami-planet-landsat"}
summary: In Miami-Dade, Landsat LST is strongly related to air temperature in winter (R = 0.91) but not significantly in summer, LST peaks in May/June while air temperature peaks in August, and night heat - the main Florida trend - is invisible to the late-morning Landsat overpass.
related: [docs/research/urban-climatology.md, docs/research/remote-sensing-gis.md, knowledge/remote-sensing-specialist/docs/04-lst-vs-air-temperature.md, knowledge/urban-climatologist/methods/01-air-temperature-layer-campaign-design.md]
---

# Day vs night, and the Miami decoupling

## Miami-Dade evidence

| Finding | Source | Caveat |
|---|---|---|
| Landsat 8 SUHI mean 3.43 C (2013-2022), strongest in spring (4.09 C) | [muse2024-miami-lst-sat] | Daytime overpass ~11:00-12:00 local; clear scenes only |
| LST peaks May/June; air temperature peaks August | [muse2024-miami-lst-sat] | Few stations |
| LST-air temperature correlation R = 0.91 winter, 0.59 spring, 0.40 fall, not significant in summer | [muse2024-miami-lst-sat] | Few stations; clear-sky selection biases toward dry days |
| Sensor sites +3.3 C max temperature, +6.1 C max heat index vs MIA (2018-2021) | [clement2023-miami-hyperlocal] | Low-cost sensors, non-random siting |
| Built-up areas higher LST, vegetated lower (Planet + Landsat) | [kc2025-miami-planet-landsat] | Surface only; peer-review depth unknown |

The saved STAC sample shows the acquisition clock time for summer 2024 scenes over the pilot was 11:43-11:55 EDT
(knowledge/remote-sensing-specialist/examples/summarise_stac_sample.output.txt), consistent with Muse et al.

## Night

- Night air temperature varied 2.1 C within Madison and was driven by impervious surface; canopy effects were limited at night
  [ziter2019-canopy-impervious] (temperate city).
- US night-time heat-wave days rose faster than daytime [thomas2020-day-night-heatwaves]; Florida daily minimum HI and WBGT rose
  significantly at all 8 stations [mcallister2022-florida-summer-heat-stress].
- UHI-heatwave synergy was found in Baltimore [li2013-uhi-heatwave-synergy] but depends on climate and time of day
  [zhao2018-uhi-heatwave-interactions]; it cannot be assumed for South Florida.

So the dominant observed Florida trend (warm nights) is the part of urban heat that daytime Landsat cannot see, and the season
when heat matters most (summer) is when LST says least about air temperature in Miami-Dade.

## How this applies to the Observatory

- Daytime LST is shown as a surface-heat ranking only, labelled "clear-sky, late-morning"; never as summer air temperature.
- The atlas needs air-temperature and heat-index layers from ground data (Tier-1 gap 1); see methods/01.
- Night layers come from stations, sensors or (with caveats) reanalysis, never from daytime LST.
