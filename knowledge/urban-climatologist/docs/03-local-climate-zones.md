---
title: Local Climate Zones (LCZ) as descriptors of urban form
agent: urban-climatologist
sources:
  - {id: "stewart2012-lcz"}
  - {id: "chang2021-ecostress-lcz"}
  - {id: "ziter2019-canopy-impervious"}
summary: The LCZ scheme defines 17 zone types at 10^2-10^4 m by structure, cover and activity, replacing the urban/rural dichotomy. Use LCZ classes to describe and stratify sites; do not treat class labels as temperatures.
related: [docs/research/urban-climatology.md, knowledge/urban-climatologist/methods/01-air-temperature-layer-campaign-design.md]
---

# Local Climate Zones

- 17 standard zone types at the local scale (10^2 to 10^4 m), each defined by surface structure, cover and human activity; meant
  to replace the vague urban/rural split in UHI reporting [stewart2012-lcz]. The paper is a classification standard, not an
  empirical test; mapping real cities adds classification error.
- Individual class definitions and their numeric property ranges are not quoted here (not read this session; unverified). Read
  the paper's tables before assigning classes.
- ECOSTRESS LST in Xi'an: day-time differences between LCZs were large; night-time differences insignificant
  [chang2021-ecostress-lcz] (semi-arid; surface, not air).
- Air temperature responds to canopy at the 60-90 m block scale [ziter2019-canopy-impervious]; an LCZ polygon may be larger than
  the scale at which canopy acts.

## Uses in this project

1. **Stratifying sensor and traverse sites** so each common urban form in the pilot is sampled (methods/01).
2. **Describing** atlas areas ("compact low-rise", "open low-rise", etc.) in interpretation text, as form, not as temperature.
3. **Choosing references**: a reference site should be described by its LCZ and its coastal/inland position.

## Limits

- WUDAPT and global LCZ map URLs and versions were not verified (urban-climatology.md "Relevant datasets").
- No LCZ map of the pilot has been checked against ground truth.
- LCZ, canopy, impervious cover, coastal distance and income co-vary; LCZ differences in temperature are associations.
