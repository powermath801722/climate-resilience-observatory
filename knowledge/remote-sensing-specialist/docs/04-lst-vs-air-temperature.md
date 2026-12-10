---
title: LST versus air temperature - what remote sensing can and cannot say about heat exposure
agent: remote-sensing-specialist
sources:
  - {id: "muse2024-miami-lst-sat"}
  - {id: "venter2021-crowdsourced-cuhi"}
  - {id: "chakraborty2022-urban-humidity"}
  - {id: "naserikia2023-lst-air-temp"}
  - {id: "schwaab2021-urban-trees-lst"}
  - {id: "hsu2021-suhi-exposure"}
  - {id: "benz2021-heat-disparities"}
  - {id: "schinasi2018-microclimate-meta"}
  - {id: "kwan2012-ugcop"}
  - {id: "fotheringham1991-maup"}
summary: LST is radiometric skin temperature; in Miami-Dade summer it is not significantly related to air temperature. LST can rank surface heat and radiant load, and national LST disparities can be cited as LST disparities; it cannot be converted to air temperature or heat stress without a validated model.
related: [knowledge/urban-climatologist/docs/04-day-night-and-miami-decoupling.md, docs/research/remote-sensing-gis.md, docs/research/scientific-uncertainty.md]
---

# LST vs air temperature

| Evidence | Finding | Source |
|---|---|---|
| Miami-Dade 2013-2022 | LST-air R = 0.91 winter; not significant in summer; LST peaks May/June, air in August | [muse2024-miami-lst-sat] |
| Europe 2019 | SUHI ~6x canopy UHI | [venter2021-crowdsourced-cuhi] |
| Global cities | LST poor proxy for intra-urban heat index | [chakraborty2022-urban-humidity] |
| Sydney | Dense areas: insignificant or negative summer LST-air relationships | [naserikia2023-lst-air-temp] |
| European trees | Tree LST 0-12 K below urban fabric (leaf surface, not air) | [schwaab2021-urban-trees-lst] |

**Reconciliation used by the project** (remote-sensing-gis.md): LST may index built-environment hazard and radiant load well
while indexing air temperature poorly; which matters depends on the outcome. Pooled studies find hotter (LST or modelled air)
and less-vegetated intra-urban areas carry ~5-6% higher heat-health risk [schinasi2018-microclimate-meta]; tract LST disparities
by race and income are widespread [hsu2021-suhi-exposure] [benz2021-heat-disparities]; these are LST disparities.

## Aggregation caveats

- MAUP: results change with unit scale and zoning [fotheringham1991-maup]; UGCoP: residence tracts are not where people are
  exposed [kwan2012-ugcop]. Label tract results "residential-area surface temperature".

## You never decide

Claims about air temperature or health from LST (agent card). Any LST-to-air model is built with the urban climatologist and
validated against ground data with error reported; health claims go to the environmental epidemiologist.
