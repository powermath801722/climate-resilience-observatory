---
title: Time-series regression and case-crossover designs for heat and health
agent: environmental-epidemiologist
sources:
  - id: bhaskaran2013-timeseries
  - id: lu2006-casecrossover
  - id: tobias2024-casecrossover
  - id: gronlund2014-hospital
  - id: jung2021-florida-ssn-heat
  - id: samano2021-miami-hiv-heat
  - id: armas2026-south-florida-heat-hospitalizations
summary: Both designs compare a population (or stratum) with itself over time, so slowly varying confounders cancel; with a shared exposure like ambient temperature, case-crossover is a special case of time-series log-linear regression. Choose by data shape and the effect-modification question; control season, trend, day of week, holidays and air pollution.
related: [docs/02-dlnm-mmt-attributable-burden.md, methods/01-dlnm-template-spec.md, examples/poisson_lag_irls_synthetic.py]
---

# Time-series and case-crossover designs

## 1. Time-series regression

Daily counts Y_t in one population are modelled as Poisson (or quasi-Poisson for overdispersion) with log link:
log E[Y_t] = α + s(time) + day-of-week + holidays + f(temperature, lags) + pollutants [bhaskaran2013-timeseries].

- **What it controls by design:** anything that changes slowly relative to the time smooth (age structure, income,
  smoking, AC prevalence within a season), because each day is compared with nearby days of the same population.
- **What it must model:** seasonality and long-term trend (splines of time, typically several degrees of freedom per year,
  or Fourier terms as in our example), day of week, holidays, and time-varying confounders: ozone and PM2.5
  [gronlund2014-hospital] [bhaskaran2013-timeseries].
- **Checks:** overdispersion (Pearson φ), residual autocorrelation, sensitivity to df of the time smooth.
- **Our example** (`examples/poisson_lag_irls_synthetic.py`, SYNTHETIC): φ = 1.81, so Poisson CIs under-covered in
  200 replicates (84.5%, Monte Carlo SE 2.6 points; theory about 0.85 for mean φ 1.82) while quasi-Poisson CIs covered at
  93.5% (Monte Carlo SE 1.7 points). Coverage is optimistic because the model uses the true threshold and lag form, and the
  single printed draw's quasi-Poisson CI (1.042-1.073) misses the true RR 1.040. Always use quasi-Poisson (or negative
  binomial) SEs when φ > 1.

## 2. Case-crossover

Exposure on the event day is compared with referent days for the same person or stratum. With an exposure shared by
everyone in the area (ambient temperature), conditional logistic case-crossover is a special case of time-series
log-linear regression [lu2006-casecrossover].

- **Time-stratified referents** (same year, month and day of week) avoid overlap bias; for aggregated counts use
  conditional Poisson regression with strata of year × month × day-of-week; spatial units need strata combining time and
  space; effect modification is tested with interaction terms [tobias2024-casecrossover].
- **When it is the better choice:** individual records with person-level modifiers (e.g. the Florida study comparing
  patients with and without a social security number [jung2021-florida-ssn-heat]; Miami HIV visit study
  [samano2021-miami-hiv-heat]); several small areas pooled by stratum; a reader audience used to it.
- **What it does not add:** it does not control time-varying confounders (pollution, holidays) any better; they still go
  into the model.

## 3. Choosing for the pilot

| Situation | Design |
|---|---|
| County daily ED or death counts under a DUA (most likely first dataset) | Time series with DLNM (methods/01) |
| Daily counts by county × age group × sex | Either; time series with interactions, or case-crossover with conditional Poisson strata |
| Individual records with modifiers | Time-stratified case-crossover |
| Tract daily counts | Usually too sparse; pool by stratum or use small-area models; check DUA cell rules first (docs/05) |

## 4. What weak designs look like (so you can grade them)

An unadjusted ecological regression of annual summer mean temperature (not monthly temperature) vs age-adjusted
heat-related hospitalisation rates across South Florida counties, 2005-2023, reported R² 0.356-0.615
[armas2026-south-florida-heat-hospitalizations]. It is a single uncontrolled ecological regression: it adjusts for no
confounder or trend and cannot separate heat from anything else that changed over those years. Under
research-governance.md section 2 it starts low and is downgraded for risk of bias: **very low**; never use it as an
effect estimate.

## Limitations

Findings for these methods papers come from abstracts. No tri-county study using either design was retrieved
(public-health.md, case study 5).

## How this applies to the Observatory

The local template (research-gaps.md Tier 1 gap 2) is a time-series DLNM with a case-crossover sensitivity analysis;
both report associations, labelled with exposure metric, data type, place, period and interval.
