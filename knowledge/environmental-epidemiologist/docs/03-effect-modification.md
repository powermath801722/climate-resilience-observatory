---
title: "Effect modifiers of heat-health associations: individual vs ecological evidence"
agent: environmental-epidemiologist
sources:
  - id: bouchama2007-prognostic
  - id: sera2019-urban
  - id: sera2020-airconditioning
  - id: bobb2014-adaptation
  - id: hajat2009-heterogeneity
  - id: sun2021-ed
  - id: liu2021-mentalhealth
  - id: mcallister2022-florida
  - id: harduarmorano2016-florida
  - id: jung2021-florida-ssn-heat
  - id: greenland1989-ecological
  - id: tobias2024-casecrossover
summary: Individual-level risk factors (bed-bound, not leaving home, psychiatric illness; protective home AC and social contact) come from case-control studies; city-level modifiers (AC, green space, density, GDP) are between-city associations that do not predict tract intervention effects. Lower relative risk per degree in humid subtropics does not mean lower burden.
related: [docs/02-dlnm-mmt-attributable-burden.md, docs/04-cdc-places-model-based-estimates.md, knowledge/environmental-justice-researcher/docs/01-composite-index-construction.md]
---

# Effect modification

## 1. Three levels of evidence (do not mix them)

| Level | Example | What it supports |
|---|---|---|
| Individual (case-control, case-crossover with person modifiers) | Meta-analysis of heat-wave deaths: confined to bed OR 6.44, not leaving home daily OR 3.35, psychiatric illness OR 3.61; working home AC OR 0.23, visiting cool places OR 0.34, social contact OR 0.40 [bouchama2007-prognostic] | Who is at higher risk, given exposure |
| Within-population strata (time series by age, sex, cause) | Florida HRI: males, minorities, rural residents at highest relative risk [harduarmorano2016-florida] (an age group with the highest ED rates is not in the bibliography record: unverified); higher odds for some outcomes in patients without an SSN [jung2021-florida-ssn-heat] | Subgroup differences in the same population |
| Between-city (meta-regression) | Density, PM2.5, GDP and Gini linked to larger heat effects, green space to smaller [sera2019-urban]; AC explains about 14-20% of the decline in heat mortality [sera2020-airconditioning]; heat slopes steeper in denser, poorer, older cities [hajat2009-heterogeneity] | Context only; ecological |

Between-city associations are vulnerable to ecological bias, which can arise from effect modification even without
confounding and is not removed by standardisation [greenland1989-ecological]. They cannot be read as "installing AC in
tract X will reduce deaths by Y". Bobb et al. found no significant evidence that cities with larger AC increases saw
larger declines [bobb2014-adaptation].

## 2. Humid subtropics: relative vs absolute

Extreme-heat ED associations were stronger in north-eastern and continental US counties [sun2021-ed], while mental-health
reviews report more vulnerability in (sub)tropical zones [liu2021-mentalhealth]. In Florida, night-time heat index and
WBGT rose at all 8 stations 1950-2020 [mcallister2022-florida]; a long exposure season can produce a large absolute
burden from a modest RR per degree. Report both RR and AN; never infer "Florida is less affected" from RR alone.

## 3. Modifiers to test in a local template

Age (<65, 65-74, 75+), sex, cause groups (renal, fluid/electrolyte, heat illness, mental health, cardiovascular), and,
if the DUA allows a coarse area attribute, county or within-county strata defined by area variables, labelled as
ecological modification. Use interaction terms within the time-series or case-crossover model [tobias2024-casecrossover]
and test heterogeneity formally; multiple modifiers need multiplicity control (statistical-analysis skill).

## How this applies to the Observatory

Vulnerability layers (SVI, PLACES, canopy) are shown as context beside, not multiplied into, exposure-response results.
Individual-level risk factors can inform outreach text ("people who are bed-bound or isolated are at higher risk in
studies") without implying anything about a tract's residents.
