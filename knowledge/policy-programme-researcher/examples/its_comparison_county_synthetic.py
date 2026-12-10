#!/usr/bin/env python3
"""Comparative interrupted time series (ITS) on SYNTHETIC monthly series.

ALL DATA HERE ARE SYNTHETIC. "Treated" and "comparison" are simulated
counties standing in for the design of research gap 5 (Miami-Dade with the
lowered NWS heat-alert criteria vs Palm Beach with the older ones;
docs/research/research-gaps.md, [nws-mfl2024-heat-criteria]). No real
ED-visit, death or alert data are used. The intervention month and the
simulated effect are invented. Do not quote any number below as evidence
about any real programme.

Design ([bernal2016-its-tutorial]; comparison series strengthens ITS):
  outcome: monthly heat-related ED visit rate per 100,000 (SYNTHETIC),
           May-Oct only (the heat season), 2016-2026.
  model (OLS on the log-rate DIFFERENCE, treated minus comparison):
     d_t = a + b1*time + b2*post + b3*time_since + month-of-season effects + e_t
  b2 = level change, b3 = slope change in the treated-minus-comparison gap.
  Shared shocks (a hot summer, a coding change affecting both) cancel in d_t.
  SEs: Newey-West HAC (lag 3) for residual autocorrelation.
  Placebo: the same model with a fake intervention 3 seasons earlier,
  fitted on pre-period data only; it should show no level change.

The simulated truth: a 10% drop in the treated rate from the intervention
season onward (level change log(0.90) = -0.105), no slope change.

Run:  python3 its_comparison_county_synthetic.py
Needs: Python 3, numpy. No network. Fixed seed.
"""

import numpy as np

SEED = 20261210
rng = np.random.default_rng(SEED)
YEARS = np.arange(2016, 2027)          # 11 heat seasons
MONTHS = np.arange(5, 11)              # May..Oct
INTERVENTION_YEAR = 2023               # SYNTHETIC "first season with lower criteria"
TRUE_LEVEL = np.log(0.90)

yy, mm = np.meshgrid(YEARS, MONTHS, indexing="ij")
yy, mm = yy.ravel(), mm.ravel()
n = len(yy)
time = np.arange(n, dtype=float)
post = (yy >= INTERVENTION_YEAR).astype(float)
first_post = np.argmax(post)
time_since = np.where(post == 1, time - first_post, 0.0)

# shared regional signal: seasonal shape + hot/cool summers + slow rise
season_shape = {5: -0.30, 6: 0.0, 7: 0.20, 8: 0.25, 9: 0.05, 10: -0.35}
summer_anom = dict(zip(YEARS, rng.normal(0, 0.12, len(YEARS))))
shared = (np.array([season_shape[m] for m in mm])
          + np.array([summer_anom[y] for y in yy])
          + 0.015 * (yy - YEARS[0]))

pop_t, pop_c = 2_700_000, 1_500_000          # round SYNTHETIC populations
log_rate_t = np.log(6.0) + shared + TRUE_LEVEL * post
log_rate_c = np.log(4.5) + shared + 0.005 * (yy - YEARS[0])  # small differential trend
cnt_t = rng.poisson(np.exp(log_rate_t) * pop_t / 1e5)
cnt_c = rng.poisson(np.exp(log_rate_c) * pop_c / 1e5)
rate_t = cnt_t / pop_t * 1e5
rate_c = cnt_c / pop_c * 1e5
d = np.log(rate_t) - np.log(rate_c)


def design(time, post, time_since, mm):
    cols = [np.ones(len(time)), time, post, time_since]
    names = ["intercept", "time", "level_change", "slope_change"]
    for m in MONTHS[1:]:
        cols.append((mm == m).astype(float)); names.append(f"month{m}")
    return np.column_stack(cols), names


def ols_hac(X, y, lag=3):
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    e = y - X @ beta
    XtX_inv = np.linalg.inv(X.T @ X)
    S = (X * e[:, None]).T @ (X * e[:, None])
    for L in range(1, lag + 1):
        w = 1 - L / (lag + 1)
        G = (X[L:] * e[L:, None]).T @ (X[:-L] * e[:-L, None])
        S += w * (G + G.T)
    cov = XtX_inv @ S @ XtX_inv
    return beta, np.sqrt(np.diag(cov)), e


X, names = design(time, post, time_since, mm)
beta, se, resid = ols_hac(X, d)
z = 1.959964
acf1 = float(np.corrcoef(resid[:-1], resid[1:])[0, 1])

# placebo on pre-period only
pre = post == 0
fake_year = INTERVENTION_YEAR - 3
p_post = (yy[pre] >= fake_year).astype(float)
p_first = np.argmax(p_post)
p_since = np.where(p_post == 1, time[pre] - p_first, 0.0)
Xp, _ = design(time[pre], p_post, p_since, mm[pre])
bp, sep, _ = ols_hac(Xp, d[pre])

print("SYNTHETIC DATA - illustrative only; not real ED visits, deaths or alerts.")
print(f"seed={SEED}  heat-season months={n} ({YEARS[0]}-{YEARS[-1]}, May-Oct)  "
      f"intervention season={INTERVENTION_YEAR} (SYNTHETIC)")
print(f"pre-period months={int(pre.sum())}  post-period months={int(post.sum())}")
print(f"true simulated level change in treated: {np.exp(TRUE_LEVEL) - 1:+.0%}; slope change: none")
print()
print("Comparative ITS on log(rate_treated) - log(rate_comparison), OLS + Newey-West(3):")
for k in ("level_change", "slope_change", "time"):
    j = names.index(k)
    lo, hi = beta[j] - z * se[j], beta[j] + z * se[j]
    if k == "level_change":
        print(f"  {k:<13} ratio {np.exp(beta[j]):.3f} (95% CI {np.exp(lo):.3f} to {np.exp(hi):.3f})"
              f"  = {np.exp(beta[j]) - 1:+.1%}")
    else:
        print(f"  {k:<13} {beta[j]:+.4f} per month index (95% CI {lo:+.4f} to {hi:+.4f})")
print(f"  lag-1 autocorrelation of residuals: {acf1:.3f}")
print()
j = 2
print(f"Placebo (fake intervention {fake_year}, pre-period only): level ratio "
      f"{np.exp(bp[j]):.3f} (95% CI {np.exp(bp[j] - z * sep[j]):.3f} to {np.exp(bp[j] + z * sep[j]):.3f})")
print()
print("Reading: with a comparison series and a clean placebo, a level change of this size")
print("is detectable in SYNTHETIC data. Real data add what this toy omits: co-interventions")
print("in the treated county (e.g. Heat Season outreach), Broward's later switch (exclude it")
print("as a comparison), the 2025 renaming of NWS heat products, coding changes, small counts.")
print("Even a clean real result would support 'associated with', graded at most moderate.")
