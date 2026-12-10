---
name: heat-health-epidemiology
description: "Design, run and interpret heat-health analyses - time-series, case-crossover and DLNM models, attributable burden, small-area estimates such as CDC PLACES - without ecological fallacy. Apply to any health claim, health page or local exposure-response work."
---

# Heat-health epidemiology

## Purpose
Say what heat does to health in ways the evidence supports, and build the local exposure-response analysis the pilot lacks
(no tri-county DLNM study was retrieved; research-gaps.md Tier 1 gap 2). Grounded in docs/research/public-health.md and
docs/research/statistical-methods.md.

## When to use
- Writing health pages or summaries of mortality, ED or hospitalisation evidence.
- Specifying the reproducible DLNM / case-crossover template for authorised users. The epidemiologist writes the spec;
  the statistician implements and runs it under `analysis/` (the epidemiologist has no shell).
- Using CDC PLACES tract estimates as vulnerability context.
- Reviewing any claim linking LST, canopy or tract vulnerability to health outcomes.

## Inputs
- For local analysis: aggregate daily outcome counts under a DUA (health-data-governance skill) and a daily exposure series
  (station or gridded air temperature, heat index or WBGT, with metric named; not LST).
- Time-varying confounders: ozone, PM2.5, holidays.
- For PLACES: dataset `cwsq-ngmh` (2025 release, mostly BRFSS 2023) with 95% CIs; sample in docs/research/samples/health/.

## Procedure
1. Design: time-series regression of daily counts [bhaskaran2013-timeseries] or time-stratified case-crossover with conditional
   Poisson for aggregated data ([tobias2024-casecrossover]; equivalence in [lu2006-casecrossover]). Both control slowly varying confounders by design.
2. Model exposure-response and lag together with a DLNM cross-basis [gasparrini2010-dlnm]; control seasonality and long-term
   trend; adjust for air pollution and holidays. Choose and justify lag length (short lags can overstate net burden via
   harvesting; long lags can absorb seasonal effects).
3. Report the MMT locally; do not import a national threshold (MMT is locally adapted; [gasparrini2015-multicountry]).
4. Burden: attributable fraction and number with intervals, stating forward or backward definition [gasparrini2014-attributable]. These
   are model-based counterfactuals, not certified heat deaths.
5. Effect modification by age, sex or area characteristics: within the time-series/case-crossover framework or a proper
   multilevel design; between-area modification is ecological.
6. PLACES: show as modelled prevalence with CIs for sensitivity context only. It is MRP from BRFSS and ACS, largely
   restates demographics, is circular against ACS/SVI, and CDC cautions against programme or policy evaluation with it.
7. Small-area rates: smooth (empirical Bayes or BYM2) with population offsets; raw small-tract rates are unstable.
8. Write claims with pooled estimates and CIs from public-health.md, labelled with design, place and grade.

## Quality bar
- Exposure metric, data type and spatial support named; LST never used as personal or air-temperature exposure.
- Relative risks and AF/AN with intervals; MMT and lag choices stated.
- Area-level results never turned into individual or tract-level predictions of deaths or ED visits.
- Global AFs (e.g. 0.42% heat in MCC) never shown as Miami-Dade figures; cold-dominant global ratios not borrowed.

## Common failure modes
- PLACES prevalence multiplied by temperature to "estimate" tract heat deaths (ecological fallacy plus modelled inputs).
- Claiming hotter-LST tracts have higher heat mortality without a local outcome analysis.
- Using PLACES changes to judge a local programme.
- Between-city AC or green-space modifiers read as tract intervention effects.
- Lower relative risk per degree in humid subtropics read as lower absolute burden (public-health.md).
- Unverified CDC Heat & Health Tracker figures shown.

## Validate
- (Statistician) template script runs end to end on synthetic or permitted data with fixed seed and saved output (reproducible-research skill).
- Residual autocorrelation and overdispersion checked; sensitivity to lag length and degrees of freedom reported.
- Statistician review; heat-stress-scientist as domain peer; methodology-auditor audits all health claims in full.

## Knowledge
- docs/research/public-health.md
- docs/research/statistical-methods.md (small-area rates, temporal analyses)
- docs/research/research-methodology.md (ecological bias, measurement error)
- docs/research/samples/health/places_tract_miami-dade_sample.json and .meta.json
- docs/research/scientific-uncertainty.md
- knowledge/environmental-epidemiologist/ (step 8)
