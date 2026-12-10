---
title: Spatial lag vs spatial error models - choosing and reporting
agent: statistician
sources:
  - id: anselin1996-lm-diagnostics
  - id: anselin2010-thirty-years-spatial-econometrics
  - id: dormann2007-spatial-autocorrelation-methods
  - id: hodges2010-spatial-confounding
  - id: khan2020-restricted-spatial-regression
  - id: schwarz2015-trees-grow-on-money
  - id: fotheringham2017-mgwr
  - id: reich2021-spatial-causal-inference-review
summary: Lag models encode spillover in the outcome and need impacts (direct, indirect, total) for interpretation; error models encode autocorrelated omitted factors and mainly fix standard errors; neither fixes confounding, and the choice should come from substantive reasoning checked by robust LM diagnostics.
related: [01-morans-lisa-fdr.md, 03-maup.md, ../../../docs/research/statistical-methods.md, ../../../docs/research/research-methodology.md]
---

# Spatial lag vs spatial error

## The two models (`statistical-methods.md`)

- **Lag (SAR):** y = rho W y + X b + e. Outcome in one unit depends on neighbours' outcomes (substantive spillover, e.g.
  heat advected across a tract boundary).
- **Error (SEM):** y = X b + u, u = lambda W u + e. Autocorrelation sits in unobserved factors shared by neighbours.

## Interpreting a lag model: impacts, not b

Solving the lag model gives y = (I - rho W)^-1 (X b + e), so a change in x_k in one unit changes y everywhere. The
partial-derivative matrix for covariate k is S_k = (I - rho W)^-1 b_k. Summaries (derived here, standard algebra):

- average direct impact = b_k x mean of the diagonal of (I - rho W)^-1;
- average total impact = b_k x (1/n) 1'(I - rho W)^-1 1. For row-standardised W, W1 = 1, so (I - rho W)^-1 1 = 1/(1 - rho),
  and the average total impact is b_k / (1 - rho);
- average indirect (spillover) impact = total - direct.

Example: b = -0.30 per 10 pp canopy and rho = 0.5 give an average total impact of -0.60, twice the coefficient. Reporting b
alone understates it; `statistical-methods.md` requires direct, indirect and total impacts.

## Choosing (workflow from `statistical-methods.md`, item 5)

1. OLS with DAG-chosen covariates.
2. Residual Moran's I (permutation, stated W).
3. Robust Lagrange multiplier diagnostics for lag vs error [anselin1996-lm-diagnostics] (content not reviewed; standard
   attribution). The broader field: [anselin2010-thirty-years-spatial-econometrics].
4. Decide with theory first: is there a mechanism for outcome spillover? For tract LST or air temperature, advection makes
   lag plausible; for tract health rates, shared unmeasured context makes error plausible. Diagnostics inform, not decide.
5. Report both models when theory is ambiguous and the estimates differ.

## What spatial models do not do

- Residual autocorrelation inflates type I error and can bias estimates [dormann2007-spatial-autocorrelation-methods];
  spatial models fix inference, not confounding.
- Adding spatial random effects can change fixed effects without reducing bias [hodges2010-spatial-confounding];
  restricted spatial regression typically performs worse for inference on coefficients
  [khan2020-restricted-spatial-regression]. Design-based approaches are the alternative
  [reich2021-spatial-causal-inference-review].
- An applied precedent: canopy-income relations in seven US cities, where SAR fit better than OLS
  [schwarz2015-trees-grow-on-money].

## GWR / MGWR

Local coefficients with covariate-specific bandwidths [fotheringham2017-mgwr]: exploratory only, prone to
over-interpretation (`statistical-methods.md`, "Live disagreements"); label maps exploratory.

## Limitations

- [anselin1996-lm-diagnostics] was not reviewed; the robust LM statistic formulas are not reproduced here and must be
  taken from a maintained library (PySAL spreg [rey2021-pysal-ecosystem]) and cross-checked.
- No numpy implementation of ML estimation for lag/error models exists in the repo yet.

## How this applies to the Observatory

- Every spatial regression output lists: W, residual I before and after, model chosen and why, impacts (lag) or lambda
  (error), 95% intervals, and "area-level association".
