---
title: Missing data and multiple imputation for tract analyses
agent: statistician
sources:
  - id: rubin1976-missing-data
  - id: sterne2009-multiple-imputation
  - id: vanbuuren2011-mice
  - id: hernan2004-selection-bias
  - id: muse2024-miami-lst-sat
summary: Diagnose the missing-data mechanism, justify MAR before relying on it, impute with the analysis variables including the outcome, pool with Rubin's rules, and keep ACS margins of error (measurement uncertainty) separate from missingness.
related: [05-effect-sizes-sensitivity-evalue.md, ../../../docs/research/statistical-methods.md, ../../../.claude/skills/census-survey-data/SKILL.md]
---

# Missing data and multiple imputation

## Mechanisms [rubin1976-missing-data]

- MCAR, MAR, MNAR. Ignoring the missing-data mechanism is appropriate for sampling-distribution inference when data are
  missing at random and observed at random; for likelihood or Bayesian inference, MAR plus distinct parameters suffice.
- MAR is an assumption about unobserved values; it cannot be tested from the observed data alone. State the argument for it.

## Where missingness arises in this project (from repo docs)

| Source | Form | Mechanism concern |
|---|---|---|
| Landsat LST tract summaries | cloud-masked pixels; tracts with few valid pixels | cloud-free scenes bias toward drier conditions [muse2024-miami-lst-sat]: plausibly MNAR for "typical summer" |
| ACS small tracts | suppressed or high-CV estimates (census-survey-data skill) | related to population size, often MAR given size |
| CDC PLACES | model-based, rarely missing but not independent data (`statistical-methods.md`) | circularity, not missingness |
| Sensor networks | gaps from outages, battery, QC flags | outages co-occur with storms and heat: MNAR risk |
| Health counts | small-cell suppression (health-data-governance skill) | suppression depends on the value itself: MNAR by design |

Restricting to complete cases can also be selection on a common effect [hernan2004-selection-bias].

## Procedure (how we do it)

1. Tabulate missingness by variable and by county; map it (missingness is often spatially clustered).
2. Argue the mechanism per variable; flag MNAR candidates for sensitivity analysis (e.g. delta adjustment).
3. Multiple imputation with the analysis variables, **including the outcome**, in the imputation model
   (`statistical-methods.md`, item 7; [sterne2009-multiple-imputation], one-line record only); chained equations as
   implemented in mice [vanbuuren2011-mice] or an equivalent.
4. Include spatial structure in the imputation model if the analysis model is spatial (e.g. county indicators or spatially
   lagged covariates), otherwise imputations ignore the autocorrelation the analysis assumes.
5. Pool estimates across m imputations with Rubin's rules: pooled estimate = mean of the m estimates; total variance =
   mean within-imputation variance + (1 + 1/m) x between-imputation variance. (Standard MI combining rules; their primary
   source is not in the bibliography - see open-questions.)
6. Report: m, variables in the imputation model, mechanism argument, complete-case result alongside.

## Not missingness

ACS margins of error are measurement uncertainty, not missing data; propagate or display them (`statistical-methods.md`,
item 7; uncertainty-reporting skill). Suppressed health cells are governance-driven; never impute them back to a value that
could re-identify (health-data-governance skill).

## Limitations

- [sterne2009-multiple-imputation] was available only as a one-line summary; detailed reporting recommendations not reviewed.
- No numpy MI implementation exists in the repo; R is not available, so `mice` cannot be run here. A Python implementation
  would need review against a reference before use.

## How this applies to the Observatory

- Every analysis plan has a missing-data section; every published estimate states complete-case vs MI and m.
