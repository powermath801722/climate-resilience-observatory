---
title: The humidity trade-off - transpiration cooling vs added moisture in humid climates
agent: urban-ecologist
sources:
  - {id: "chakraborty2022-urban-humidity"}
  - {id: "meili2021-tree-effects-partition"}
  - {id: "chow2016-tropical-urban-forest-comfort"}
  - {id: "li2014-cool-green-roofs"}
  - {id: "gunawardena2017-green-blue-uhi"}
  - {id: "yang2022-global-tree-cooling-efficiency"}
  - {id: "yu2025-tree-cooling-229-cities"}
  - {id: "alonzo2025-trees-cooling-review"}
summary: Transpiration lowers air temperature but adds water vapour, so in humid climates heat-index relief can be much smaller than air- or surface-temperature cooling; this is the most important open question for Miami and has almost no local evidence.
related: [01-tree-cooling-by-metric.md, ../open-questions.md, ../../../docs/research/urban-ecology.md, ../../../docs/research/atmospheric-science.md]
---

# The humidity trade-off

## Mechanism (what the sources support)

- Trees cool through shade (radiation) and transpiration (latent heat). Model experiments in four cities found transpiration
  of well-watered trees alone can lower local 2 m air temperature by up to 3.1-5.8 °C; stomatal closure at high
  vapour-pressure deficit (VPD) caps this; shade lowers surfaces but a non-transpiring tree can raise 2 m air temperature by
  up to 1.6-2.1 °C in some hours; reduced roughness can raise daytime air temperature [meili2021-tree-effects-partition].
- Evapotranspiration cooling acts mainly within the urban canopy layer where people are
  [gunawardena2017-green-blue-uhi].
- Transpiration adds water vapour. Lower urban humidity partly offsets urban air warming in heat-index terms, daytime
  urban-rural heat-index differences were weak, surface temperature was a poor proxy for intra-urban heat index, and
  vegetation's association with heat index was about one-sixth of its association with surface temperature
  [chakraborty2022-urban-humidity].
- Modelled cool and green roofs both increased urban humidity via advection and reduced surface UHI much more than 2 m air
  UHI [li2014-cool-green-roofs]; the same direction of concern applies to greening, but that extension is inference.

## The two competing VPD readings

| Reading | Claim | Source |
|---|---|---|
| Dry-climate advantage | Daytime LST cooling efficiency is higher in hot, dry cities, explained by VPD | [yang2022-global-tree-cooling-efficiency] |
| Humid-climate advantage | Highest daytime LST cooling efficiency in humid regions, explained by denser canopies | [yu2025-tree-cooling-229-cities] |

Both are LST-based, so neither answers the heat-index question directly. Different samples, periods and models could
explain the difference (`urban-ecology.md`, "Live disagreements").

## What exists for humid tropical or subtropical places

- One Singapore park study (tropical, not subtropical): humidity was voted the most uncomfortable variable; canopy
  characteristics that change wind and sun exposure mattered for comfort [chow2016-tropical-urban-forest-comfort].
- Tropical and arid zones are under-represented in the tree-cooling literature [alonzo2025-trees-cooling-review].
- Nothing in the bibliography measures canopy effects on heat index, WBGT or UTCI in Miami-Dade, Broward or Palm Beach.

## Practical consequences for claims

1. A greening number in the app must name its metric. If it is LST or air temperature, add: "heat-index effect in humid
   South Florida not measured".
2. Never convert an air-temperature drop into a heat-index drop by holding humidity constant: the mechanism (added vapour)
   is exactly what that would hide. Heat-index computation belongs to the heat-stress scientist (heat-stress-metrics skill).
3. Shade (radiant load) and transpiration (air temperature, humidity) are different pathways. Shade's benefit to radiant
   load at street level is better supported than transpiration's benefit to heat index in humid air; keep them on separate
   card rows.

## Limitations

- European crowdsourced stations in a single heatwave [chakraborty2022-urban-humidity] may not represent subtropical
  summers with persistently high dewpoints.
- The mechanism study is a model with an idealised canyon and a well-watered assumption [meili2021-tree-effects-partition].

## How this applies to the Observatory

- The local test spec (`methods/02-local-canopy-threshold-test-spec.md`) must estimate canopy associations with air
  temperature **and** dewpoint/heat index side by side, from the same sensors and hours.
- Until such data exist, every greening card carries the heat-index row graded very low (see the example card).
