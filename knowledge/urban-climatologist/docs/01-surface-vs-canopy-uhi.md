---
title: Surface, canopy-layer and boundary-layer heat islands
agent: urban-climatologist
sources:
  - {id: "oke1976-canopy-boundary"}
  - {id: "arnfield2003-review"}
  - {id: "venter2021-crowdsourced-cuhi"}
  - {id: "chakraborty2022-urban-humidity"}
  - {id: "naserikia2023-lst-air-temp"}
  - {id: "jiang2019-amplified-uhi-heatwave"}
  - {id: "martilli2020-uhi-relevance"}
  - {id: "zhang2023-urban-humid-heat"}
summary: The three UHI types measure different media with different instruments; surface UHI is several times larger than air-temperature UHI and is not a substitute for it. UHI intensity depends on the reference chosen.
related: [docs/research/urban-climatology.md, knowledge/remote-sensing-specialist/docs/04-lst-vs-air-temperature.md, knowledge/_shared/glossary.md]
---

# Surface vs canopy-layer UHI

| Type | Medium | Instruments | Where people are? |
|---|---|---|---|
| Canopy-layer UHI (CUHI) | Air below roof level | Fixed stations, citizen stations, traverses | Yes (outdoors) |
| Boundary-layer UHI | Air above roof level | Towers, soundings, aircraft | No |
| Surface UHI (SUHI) | Radiometric skin temperature (LST) | Satellites, airborne thermal | Indirectly (radiant load) |

The canopy/boundary distinction came from Oke's Vancouver car traverses: an advective model failed because it did not separate
the two layers [oke1976-canopy-boundary]. UHI magnitude, timing and drivers depend on the medium and technique [arnfield2003-review].

## How big is the gap?

- Europe, 2019 heatwave, >50,000 citizen stations: mean SUHI 1.45 C vs CUHI 0.26 C, a sixfold overestimate; SUHI exceeded CUHI in
  96% of cities by day and 80% at night [venter2021-crowdsourced-cuhi] (European climates).
- LST was a poor proxy for the intra-urban distribution of heat index; vegetation's association with heat index was about one
  sixth of its association with LST [chakraborty2022-urban-humidity].
- Sydney: dense built areas showed insignificant or negative LST-air temperature relationships in summer [naserikia2023-lst-air-temp].
- In wet climates (summer precipitation > 570 mm), urban daytime wet-bulb temperature was ~0.17 C above rural, enough for 2-6 extra
  dangerous days per summer [zhang2023-urban-humid-heat]. South Florida exceeds that precipitation level, but Miami was not analysed
  (inference, urban-climatology.md).

## The reference problem

UHI intensity = urban minus "rural". In coastal Shanghai, coastal rural references reversed the diurnal UHI cycle
[jiang2019-amplified-uhi-heatwave]. Candidate references for the pilot (inland, coastal, Everglades wetland, ocean) are untested.
Whether urban-rural intensity is even the right metric for mitigation is debated [martilli2020-uhi-relevance] (findings not
reviewed); intra-urban differences and absolute values may matter more for the atlas.

## How this applies to the Observatory

- Every atlas layer is typed: LST, air temperature, or heat index/wet-bulb. LST is never "air temperature" or "how hot it feels".
- Any UHI number names its reference site and its medium; the atlas favours intra-urban contrasts over a single "UHI = X C".
- Surface UHI figures may be cited as surface figures only, with the note that they overstate air UHI, often several-fold.
