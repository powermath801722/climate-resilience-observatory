---
title: DLNM template specification (for the statistician to implement under analysis/)
agent: environmental-epidemiologist
sources:
  - id: gasparrini2010-dlnm
  - id: gasparrini2014-attributable
  - id: gasparrini2015-multicountry
  - id: bhaskaran2013-timeseries
  - id: tobias2024-casecrossover
  - id: lu2006-casecrossover
  - id: mcallister2022-florida
summary: "The spec the epidemiologist owns and the statistician implements and runs: inputs and data contract, model, defaults to be justified, sensitivity grid, outputs and labels, governance gates, and acceptance tests on SYNTHETIC data with known truth."
related: [docs/01-time-series-and-case-crossover.md, docs/02-dlnm-mmt-attributable-burden.md, docs/05-health-data-governance.md, examples/poisson_lag_irls_synthetic.py]
---

# DLNM template spec (v0.1, draft for statistician review)

Status: draft spec. Defaults marked **[justify]** are starting points to be justified or changed by the statistician and
recorded; they are not settled values.

## 1. Estimand

For county c and outcome o: the cumulative relative risk of daily o over lags 0..L at temperature percentile p versus
the MMT, and the heat-attributable fraction/number (backward perspective by default) over the study period, with 95% CIs.
Association, not effect, in all labels.

## 2. Inputs (data contract)

| Table | Fields | Rules |
|---|---|---|
| `outcome_daily` | date (local, America/New_York), county_fips, stratum (age/sex, optional), cause_group, count | Aggregate only; DUA-governed location; no record ids |
| `exposure_daily` | date, county_fips, metric (tmean/tmax/tmin/hi_max/wbgt_max), value, unit (degC), source (station id or grid: station / ERA5 / ERA5-Land, named), `algorithm` (heat-index algorithm; WBGT estimation method; `none` for plain temperature), `inputs` (e.g. hourly air temperature with hourly dew point or RH), `temporal_resolution` (resolution of the inputs, e.g. hourly), `sun_shade` (sun or shade assumption for WBGT; `n/a` otherwise), completeness | Air temperature or derived index, never LST; station or gridded, named. Daily maxima of derived indices (hi_max, wbgt_max) are computed from **hourly paired** inputs (temperature and humidity from the same hour), then the daily maximum is taken; never from daily max temperature combined with daily mean humidity |
| `confounders_daily` | date, county_fips, o3_max8h, pm25_mean, holiday flag | Missing pollution handled and reported |

Checks: one row per date × county × stratum; no gaps longer than [justify] days in exposure; day definitions consistent
(data-quality-and-provenance.md section 4).

## 3. Model

Quasi-Poisson GLM (or negative binomial) per county and outcome [bhaskaran2013-timeseries]:

log E[Y_t] = α + cb(temp; L) + ns(time, df_time) + DOW + holiday + ns(o3) + ns(pm25)

- cb: DLNM cross-basis [gasparrini2010-dlnm]. Exposure basis: natural spline, knots at the 10th, 75th, 90th percentiles of
  county temperature **[justify]**. Lag basis: natural spline with knots equally spaced on the log-lag scale **[justify]**.
- L: 21 days for mortality (as MCC [gasparrini2015-multicountry]) **[justify]**; for ED/heat illness a shorter primary L
  (e.g. 7-10) **[justify]**, with 21 as sensitivity.
- df_time: 7-8 per year **[justify]**; sensitivity 4-10.
- Exposure metric primary: daily mean air temperature; secondary: daily max heat index and daily minimum temperature
  (night-time heat is the documented Florida trend [mcallister2022-florida]).
- Pooling across the three counties (multivariate meta-analysis of county curves) only if each county fit is stable;
  report county curves first.

## 4. Outputs

1. Cumulative exposure-response curve with 95% CI, x-axis in degC and local percentiles; MMT with CI (bootstrap or
   simulation) or "no identifiable minimum".
2. RR (95% CI) at the 90th, 95th, 97.5th, 99th percentiles vs MMT; lag-response at the 97.5th percentile.
3. Heat AF and AN (backward) with empirical 95% CIs; split extreme (> 97.5th) vs moderate heat [gasparrini2014-attributable].
4. Diagnostics: φ, residual ACF/PACF, residual vs time plot, df and L sensitivity table.
5. A `provenance.json` per run (inputs hashes, code commit, seed, package versions).
6. Every output labelled: metric, data type, place, period, uncertainty, "model-based estimate; association".

## 5. Sensitivity grid (report all, highlight none post hoc)

L ∈ {primary, 21}; df_time ∈ {4, 7, 10}; metric ∈ {tmean, hi_max, tmin}; exposure source ∈ {station, ERA5,
ERA5-Land} (in a 7-day July 2024 sample ERA5 daily maxima ran about 2 °C below the MIA station; dataset-inventory.md);
with and without pollutants; time-stratified
case-crossover with conditional Poisson (strata year × month × DOW) as design check [tobias2024-casecrossover]
[lu2006-casecrossover]; period split (first vs second half) for temporal change.

## 6. Governance gates

DUA in place and recorded (docs/05); runs only where the DUA permits; published tables pass the steward's small-cell rule
with complementary suppression; methodology-auditor reviews all health claims; security-engineer reviews storage.

## 7. Acceptance tests (statistician)

- Recover known truth on SYNTHETIC data: (a) linear-threshold truth as in `examples/poisson_lag_irls_synthetic.py`
  (true RR 1.04 per degC above 27 degC, lag 0-2); (b) a curved truth with a lag shape; report bias and 95% CI coverage over
  ≥200 replicates (the example achieved 93.5% quasi-Poisson coverage for (a), Monte Carlo SE 1.7 points, optimistic because
  it fits the true threshold and lag form).
- Null test: synthetic data with no temperature effect gives AF CIs including 0.
- Fixed seed, saved outputs beside the code (reproducible-research skill).

## 8. Open items for the statistician

Spline knots and df; MMT CI method; how to pool counties; handling of missing pollutant days; whether negative binomial or
quasi-Poisson is the primary.
