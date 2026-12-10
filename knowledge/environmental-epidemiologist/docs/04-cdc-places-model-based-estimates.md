---
title: CDC PLACES model-based estimates and CDC's own cautions
agent: environmental-epidemiologist
sources:
  - {url: "https://www.cdc.gov/places/methodology/index.html", retrieved: "2026-12-10", institution: "CDC (PLACES Methodology; page published 20 Nov 2024, updated 8 Dec 2025)"}
  - {url: "https://www.cdc.gov/places/faqs/index.html", retrieved: "2026-12-10", institution: "CDC (PLACES Frequently Asked Questions; page updated 12 Dec 2025)"}
  - id: cdc-places-2025-tract
  - id: cdc-places-methodology
  - id: zhang2014-mrp
  - id: zhang2015-validation
  - id: wang2018-sae
summary: Verified on cdc.gov this session. PLACES uses multilevel regression and poststratification of BRFSS onto census block populations; 40 measures in the 2025 release; CIs from 1,000 Monte Carlo draws. CDC says the estimates should not be used to evaluate local programmes or policies, cannot track local change over time, and should not be used to rank overall health; it advises caution when adjusting for demographics already in the model.
related: [methods/02-places-display-protocol.md, examples/places-tract-card.md, docs/research/samples/health/places_tract_miami-dade_sample.json]
---

# CDC PLACES

The bibliography record `cdc-places-methodology` is marked unverified because cdc.gov was blocked during the research
phase. On 2026-12-10 the methodology and FAQ pages were read via Firecrawl (WebFetch still could not resolve cdc.gov).
The evidence librarian should update that record (open-questions.md).

## 1. Method (CDC methodology page, paraphrased)

- Small-area estimation by **multilevel regression and poststratification (MRP)** for adults ≥18, at county, place,
  tract and ZCTA levels [zhang2014-mrp].
- A multilevel logistic model per measure, with some or all of: individual age, sex, race/ethnicity and education (BRFSS);
  county share of adults below 150% of the federal poverty level (ACS 5-year); state and county random effects.
- Predicted probabilities are applied to **decennial 2020 census block populations** (2010 for releases 2023 and before)
  and aggregated to tracts; county estimates use annual county population estimates.
- 95% CIs are the 2.5th and 97.5th percentiles of 1,000 Monte Carlo draws.
- 2025 release: 40 measures (12 health outcomes, 7 prevention, 4 risk behaviours, 7 disability, 3 health status, 7
  health-related social needs for 39 states and DC). The non-medical ACS measures are derived directly from ACS and are
  not modelled. The dataset metadata say most measures use BRFSS 2023 (35) or 2022 (5) [cdc-places-2025-tract].
- Validation (CDC's statement): internal and external validation showed strong to moderate correlations with direct
  survey estimates at **state, county and place** levels. Not tract. Peer-reviewed validation: county correlations 0.28
  (obesity) to 0.69 (COPD) against an independent survey [zhang2015-validation]; city-level estimates within direct CIs in
  Boston [wang2018-sae].

## 2. CDC's own cautions (FAQ, paraphrased with short quotes)

1. **Programme and policy evaluation: "No."** Local intervention effects cannot be in the model; model-based estimates
   "should not be used to evaluate the effect of local public health programs, policies, or interventions". A real local
   effect would be underestimated.
2. **Change over time:** the current procedure does not support tracking local change; tract estimates assume the 2020
   population structure; county estimates do not include time as a variable.
3. **Ranking:** because they are modelled, the data "should not be used for ranking the overall health" of an area.
   Comparisons on individual measures are allowed with care: compare CIs, not point estimates; small areas have broad CIs;
   consider population composition differences.
4. **Regression with PLACES as outcome:** use caution when adjusting for age, race/ethnicity, sex, education or poverty,
   because the model already uses them (FAQ cites Kong and Zhang 2020, AJPH; not in our bibliography).
5. **Environment:** exposures are not explicitly modelled; their effects enter only through county and state effects.
   So PLACES cannot show tract-level heat effects on prevalence.
6. **No race/ethnicity stratification** is published.

## 3. What this means in practice

- Tract PLACES values largely restate demographic composition; correlating them with ACS, SVI or CEJST is partly circular
  (public-health.md; data-quality-and-provenance.md section 6).
- Sample row: tract 12086000107, coronary heart disease crude prevalence 6.5% (95% CI 5.7-7.3), BRFSS 2023, 2025 release
  (`docs/research/samples/health/places_tract_miami-dade_sample.json`). It is a modelled expectation for a tract with that
  composition, not a measurement.

## Limitations

FAQ and methodology pages can change; the dates above are the page dates seen on 2026-12-10. Tract-level validation was
not found.

## How this applies to the Observatory

PLACES appears only as "modelled prevalence (CDC PLACES 2025 release, BRFSS 2023), 95% CI", as vulnerability context; never
as an outcome for evaluating Miami-Dade programmes (scientific-uncertainty.md section 4), never as a time trend, never in
an overall-health ranking, never multiplied by temperature to estimate tract heat deaths.
