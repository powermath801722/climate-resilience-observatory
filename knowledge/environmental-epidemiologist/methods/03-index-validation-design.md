---
title: "Index validation design (Tier 1 gap 4): what a local check of a vulnerability index can and cannot show"
agent: environmental-epidemiologist
sources:
  - {id: "niu2021-hvi-systematic-review"}
  - {id: "conlon2020-hvi-pca-critique"}
  - {id: "lehnert2020-svi-heat-georgia"}
  - {id: "manware2022-us-hvi-holc-cejst"}
  - {id: "greenland1989-ecological"}
  - {id: "cdc-places-methodology"}
summary: "Design for checking a heat vulnerability index against local health outcomes once data exist under a DUA: the primary question is ecological effect modification of the exposure-response by index strata, at a matched scale, with shared-ACS circularity handled and no supervised same-outcome 'validation'."
related: [methods/01-dlnm-template-spec.md, docs/03-effect-modification.md, docs/04-cdc-places-model-based-estimates.md, knowledge/environmental-justice-researcher/docs/01-composite-index-construction.md, knowledge/environmental-justice-researcher/methods/01-index-sensitivity-protocol.md, docs/research/research-gaps.md]
---

# Index validation design (Tier 1 gap 4)

Status: design note. No local outcome data are held (docs/05); nothing here has been run. Gap 4 in
`docs/research/research-gaps.md`: no vulnerability index has been validated against local health outcomes.

## 1. The question to ask

Not "does the index predict where outcomes are high?" but: **does the heat exposure-response differ between index
strata?** Fit the DLNM of methods/01 separately for areas grouped by index stratum (e.g. thirds of the index, fixed before
looking at outcomes), or with an interaction, and compare the cumulative RR at a stated percentile and the heat-attributable
rate. A useful index separates strata with steeper or higher-burden heat curves.

- This is **ecological effect modification**: it describes groups of areas, not residents. Ecological bias can arise from
  effect modification itself and is not removed by standardisation [greenland1989-ecological].
- Baseline outcome rates by stratum are secondary: they mix heat with everything else the index variables predict.

## 2. Scale matching

- The index and the outcome must be at the same unit, or the index must be aggregated to the outcome unit with population
  weights before stratifying. County-scale association does not establish tract validity [lehnert2020-svi-heat-georgia].
- With three counties, county-level strata are too few; tract or ZCTA groupings need outcome data at that scale under the
  DUA, and ZCTA-tract mismatch must be crosswalked (census-survey-data skill).
- Report at two scales where the data allow; a result that appears at only one scale is flagged (MAUP).

## 3. Shared-ACS circularity

- Index variables (poverty, age, race/ethnicity) also enter outcome denominators, age adjustment and model-based outcomes.
  PLACES values are modelled from demographics and county poverty [cdc-places-methodology], so PLACES as the "outcome" for an
  ACS-based index is circular; use observed ED or death counts.
- Agreement between indices that share ACS inputs (e.g. HVI vs HOLC grade and CEJST [manware2022-us-hvi-holc-cejst]) is
  convergence, not validation.

## 4. No supervised same-outcome "validation"

An index whose weights were fitted to an outcome cannot then be validated on that outcome [conlon2020-hvi-pca-critique].
If weights are learned, hold out years (fit on early seasons, test effect modification on later ones) and call the result
"out-of-period check", never "validated".

## 5. Reporting and grading

- Report stratum-specific RRs and attributable rates with 95% CIs, the interaction test, and the index's ACS
  top-k membership stability (environmental-justice-researcher methods/01) beside them.
- Prior expectation: the HVI-outcome relationship is usually weak [niu2021-hvi-systematic-review]; a null result is
  informative and is shown.
- Observational and ecological: starts **low** (research-governance.md section 2). Wording: "In [county], [period], the heat
  association with [outcome] was [larger / not detectably different] in areas in the top third of [index]."

## Limitations

Requires local outcome data under a DUA (open-questions 1). Small counts per stratum may force pooling across counties or
seasons. Findings for the cited studies come from abstracts.

## Hand-offs

Index construction and weights: environmental-justice-researcher. Model code and interaction tests: statistician. Claims:
methodology-auditor. All via the orchestrator.
