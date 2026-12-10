---
title: Methods note - implementing the DLNM template without R or scipy (specification only)
agent: statistician
sources:
  - id: gasparrini2010-dlnm
  - id: bhaskaran2013-timeseries
  - id: gasparrini2015-multicountry
  - id: zeger2000-exposure-measurement-error
summary: Specification for a numpy-only distributed lag non-linear model (cross-basis, quasi-Poisson GLM by IRLS, seasonality and trend control, cumulative exposure-response with intervals, attributable fraction by Monte Carlo) for daily heat-health counts in the pilot, with validation steps against R dlnm before any result is used. Nothing has been implemented or run.
related: [05-effect-sizes-sensitivity-evalue.md, ../../../.claude/skills/heat-health-epidemiology/SKILL.md, ../../../.claude/skills/health-data-governance/SKILL.md, ../../../docs/research/public-health.md]
---

# DLNM implementation spec (numpy only)

**Status: specification. No code written, nothing run.** R (`dlnm`) and scipy are not available in this environment; the
pipeline must implement the pieces below in numpy, then be validated against R `dlnm` output run elsewhere (e.g. a GitHub
Actions job with R) before any estimate is quoted. The environmental epidemiologist owns the scientific specification
(heat-health-epidemiology skill: "The epidemiologist writes the spec"); this note is the statistician's implementation
plan for that spec. Health data rules: aggregate daily counts only, small-cell suppression, no PHI
(health-data-governance skill).

## 1. Model (what the literature fixes)

- DLNM: a cross-basis jointly models a non-linear exposure-response and delayed (lagged) effects; illustrated with
  temperature-mortality [gasparrini2010-dlnm]. Results depend on basis functions, knots and lag length, which need
  sensitivity analysis (record limitation).
- Time-series regression for short-term exposures: control seasonality and long-term trend, time-varying confounders,
  lagged associations, model checking and sensitivity analysis [bhaskaran2013-timeseries].
- Multi-country precedent: two-stage time series with DLNM and a 21-day lag; minimum-mortality temperature percentile
  ranged from ~60th (tropical) to ~80-90th (temperate) [gasparrini2015-multicountry]. Thresholds are local.

## 2. Model (our proposed defaults - to be agreed with the epidemiologist; not literature facts)

    log E[Y_t] = alpha + cb(T_t, ..., T_{t-L}) + ns(time, df_time per year) + DOW_t + holiday_t (+ pollutant terms)

| Component | Proposed default | Sensitivity range |
|---|---|---|
| Exposure T | daily mean air temperature (station/ERA5; label data type) and, separately, daily max heat index | Tmax, Tmin (night) |
| Exposure basis | natural cubic spline, internal knots at the 10th, 75th, 90th percentiles of T | 2-4 knots, alternative placements |
| Lag basis | natural spline on log-spaced knots, L = 21 days (following [gasparrini2015-multicountry]) | L = 10, 14, 28 |
| Seasonality / trend | natural spline of time, 7 df per year | 4-10 df per year |
| Family | quasi-Poisson (dispersion estimated) | negative binomial check |
| Reference | minimum-risk temperature, searched on a fine grid | fixed percentile |

## 3. Numpy building blocks

1. **Natural cubic spline basis** (truncated power form with linearity constraints beyond boundary knots); unit-test that
   the basis reproduces linear functions exactly outside the boundary knots.
2. **Lag matrix**: Q[t, l] = T_{t-l}, l = 0..L; drop the first L days.
3. **Cross-basis**: for exposure basis columns B_e (on Q) and lag basis columns C (on 0..L), column (j, k) = sum over l of
   B_e[j](Q[t, l]) x C[l, k]. Shape: n x (v_e x v_l).
4. **GLM by IRLS** with log link: iterate weights mu, working response z = eta + (y - mu)/mu; solve weighted least squares
   with numpy.linalg.lstsq; converge on relative deviance change < 1e-8.
5. **Quasi-Poisson dispersion**: phi = Pearson chi-square / (n - p); scale the covariance by phi.
6. **Predictions**: cumulative log-RR over lags at temperature x vs reference: (b_e(x) - b_e(ref)) applied to the summed lag
   basis; variance via the delta method with the cross-basis coefficient covariance; 95% CI on the log scale.
7. **Attributable number/fraction**: sum, over days with T > MMT only, of (1 - exp(-cumulative log-RR)) x deaths, where
   the cumulative log-RR is for that day's temperature versus the MMT (days at or below the MMT contribute nothing to
   heat-attributable burden; forward or backward perspective must be stated); intervals by Monte Carlo from a
   multivariate normal on the coefficients (e.g. 5,000 draws, fixed seed).

## 4. Validation before use

- Simulate data from a known cross-basis and recover it (bias and coverage over 500 replicates).
- Compare to R `dlnm` on a public example dataset outside the pilot: coefficients, cumulative RR curve and AF must match to
  stated tolerances. Until that comparison has been run and saved, the implementation is unvalidated.
- Residual checks: autocorrelation of deviance residuals (partial ACF), overdispersion, influential days (hurricanes,
  outages: flag known storm days).

## 5. Threats specific to the pilot

- Fixed-monitor exposure mixes Berkson and classical error [zeger2000-exposure-measurement-error].
- Hurricane and outage days are both heat and non-heat shocks; sensitivity with storm days excluded.
- Small daily counts at county level, especially Palm Beach and Broward by cause; pooling or a two-stage meta-analysis may
  be required (as in [gasparrini2015-multicountry]).
- No peer-reviewed tri-county heat-mortality or ED study exists (`literature-review.md`, point 5), so there is nothing local
  to compare against.

## 6. Outputs and labels

Cumulative RR curve with 95% CI, MMT and its percentile, AF/AN with Monte Carlo CI, all labelled: metric, data type, county,
period, "association; time-series design". Not an intervention effect.
