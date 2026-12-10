---
title: DLNM, minimum mortality temperature and attributable burden
agent: environmental-epidemiologist
sources:
  - id: gasparrini2010-dlnm
  - id: gasparrini2014-attributable
  - id: gasparrini2015-multicountry
  - id: gasparrini2015-temporal
  - id: hajat2009-heterogeneity
  - id: weinberger2020-uscounties
  - id: harduarmorano2016-florida
  - id: vicedocabrera2021-attribution
summary: A DLNM cross-basis models exposure-response and lag-response jointly; the MMT is locally adapted (about 60th percentile in tropical places to 80th-90th in temperate ones in MCC); AF/AN are model-based counterfactuals with forward or backward definitions, an order of magnitude above coded heat deaths. Global fractions are never local figures.
related: [methods/01-dlnm-template-spec.md, docs/01-time-series-and-case-crossover.md, examples/poisson_lag_irls_synthetic.py]
---

# DLNM, MMT and attributable burden

## 1. Distributed lag non-linear model

The cross-basis is the tensor product of two basis functions: one for the exposure-response f(x) (e.g. a natural or
B-spline in temperature) and one for the lag-response w(ℓ) over lags 0..L [gasparrini2010-dlnm]. The model estimates a
surface RR(x, ℓ); summing over lags gives the cumulative exposure-response curve.

Why it matters for heat: heat effects are acute (lags 0-3 days) while cold effects extend for weeks [gasparrini2010-dlnm]
(public-health.md). The simplest special case is our example: a linear-threshold term in a lag 0-2 moving average,
`examples/poisson_lag_irls_synthetic.py`. A DLNM replaces the fixed threshold with a curve and the equal lag weights with
an estimated lag shape.

**Choices to state and test:**

| Choice | Typical setting in the literature (to check against the spec) | Risk |
|---|---|---|
| Max lag L | 21 days in MCC [gasparrini2015-multicountry] | Short L can overstate net heat burden (harvesting); long L can absorb unrelated seasonal effects |
| Exposure basis | Spline with knots at temperature percentiles | Too flexible tails are unstable |
| Lag basis | Spline on log-lag scale | |
| Time smooth df | Several per year | Too few leaves seasonal confounding; too many removes signal |
| Exposure metric | Mean temperature; HI/WBGT/Tmin as sensitivity | No consensus on the best metric in humid climates (public-health.md) |

## 2. Minimum mortality (or morbidity) temperature (MMT)

The temperature where the cumulative curve is lowest; it is the reference for "heat" and "cold". Across 384 locations it
ranged from about the 60th percentile of local temperature in tropical areas to the 80th-90th in temperate ones
[gasparrini2015-multicountry]; heat thresholds are higher nearer the equator [hajat2009-heterogeneity]. So the MMT must be
estimated locally, with a CI (e.g. by bootstrap or simulation), and never imported. For ED outcomes the curve may have no
clear minimum: report that rather than forcing one.

## 3. Attributable fraction and number

AF/AN are the share or count of events attributable to temperatures above (heat) or below (cold) the MMT, computed from
the fitted curve [gasparrini2014-attributable]:

- **Backward perspective:** burden today attributable to exposures over the past L days.
- **Forward perspective:** future burden attributable to today's exposure.
- Report which, the reference, the split (heat vs cold; extreme vs moderate, e.g. above the 97.5th percentile), and
  empirical CIs (Monte Carlo from the coefficient distribution).

These are **model-based counterfactuals**, conditional on a causal reading of the association and on the MMT
[gasparrini2014-attributable]. They are not certified deaths. US counties: about 5,608 heat-attributable deaths per year
across 297 counties (1997-2006), substantially above death-certificate counts [weinberger2020-uscounties]; Florida
ICD-coded heat-related illness counts capture far fewer [harduarmorano2016-florida]. The Miami-Dade "~34 heat-related
deaths" (coded) vs "~600 excess deaths" (method not published) contrast is this distinction (public-policy.md).

Climate-change attribution (37% of warm-season heat deaths across 732 locations [vicedocabrera2021-attribution]) adds a
modelled counterfactual climate on top; never present it as a local figure.

## 4. Change over time

US relative heat risk declined over recent decades but excess risk persists at the most extreme temperatures
[gasparrini2015-temporal]. A local template should allow a time-varying curve (interaction with period) as a sensitivity.

## Limitations

Abstract-level reading for most sources. No harvesting study for Florida was found (public-health.md).

## How this applies to the Observatory

Every local result shows: metric, station or grid, period, lag window, MMT with CI, RR at named percentiles with CIs, AF/AN
with perspective and CIs, and the label "model-based estimate". The 0.42% MCC heat AF is never shown as a pilot figure.
