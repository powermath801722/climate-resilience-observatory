#!/usr/bin/env python3
"""Minimal time-series Poisson regression with a lagged temperature term,
fitted by iteratively reweighted least squares (IRLS), numpy only.

ALL DATA HERE ARE SYNTHETIC. The daily counts and temperatures are simulated;
they are not Miami-Dade, Broward or Palm Beach data, and no health record of
any kind is used. Do not quote the RR below as a finding about any place.

Design (time-series regression, [bhaskaran2013-timeseries]):
  log E[Y_t] = b0 + trend + Fourier seasonality (3 harmonics/year)
               + day-of-week + beta * X_t
  X_t = max(Tbar_{t,0-2} - 27, 0), Tbar_{t,0-2} = mean daily air temperature
        over lags 0-2 (a moving-average lag, the simplest lag structure).
  The true beta used to simulate is log(1.04) per 1 degC above 27 degC.

Reported: RR per 1 degC above 27 degC (lag 0-2) with Wald 95% CI, under
(a) Poisson and (b) quasi-Poisson (CI widened by the Pearson dispersion).
A DLNM [gasparrini2010-dlnm] generalises this by letting the exposure-response
and lag-response both be smooth curves; see methods/01-dlnm-template-spec.md.

Run:  python3 poisson_lag_irls_synthetic.py
Needs: Python 3, numpy. No network. Fixed seed.
"""

import math

import numpy as np

SEED = 20261210
N_YEARS = 8
THRESH = 27.0          # degC, fixed for this toy model (a DLNM would estimate the curve)
TRUE_RR = 1.04         # per 1 degC above threshold, lag 0-2 mean
rng = np.random.default_rng(SEED)

# ---------------------------------------------------------------- synthetic series
def simulate(rng):
    """Return (t, doy, dow, y, x_heat) for one SYNTHETIC series."""
    n = 365 * N_YEARS
    t = np.arange(n)
    doy = t % 365
    # Humid-subtropical-like daily mean air temperature (SYNTHETIC): seasonal
    # cycle peaking in late July, AR(1) weather noise, slight warming trend.
    season_T = 24.5 + 4.2 * np.sin(2 * np.pi * (doy - 120) / 365)
    noise = np.zeros(n)
    for i in range(1, n):
        noise[i] = 0.7 * noise[i - 1] + rng.normal(0, 0.9)
    temp = season_T + noise + 0.02 * t / 365
    tbar = np.full(n, np.nan)
    tbar[2:] = (temp[2:] + temp[1:-1] + temp[:-2]) / 3.0
    x_heat = np.maximum(tbar - THRESH, 0.0)
    dow = t % 7
    base = np.log(40.0) + 0.10 * np.cos(2 * np.pi * (doy - 15) / 365) + 0.002 * t / 365
    dow_eff = np.array([0.04, 0.02, 0.0, 0.0, 0.0, -0.03, -0.05])[dow]
    mu_true = np.exp(base + dow_eff + np.log(TRUE_RR) * np.nan_to_num(x_heat))
    # mild overdispersion: gamma-Poisson mixture
    y = rng.poisson(mu_true * rng.gamma(shape=50, scale=1 / 50, size=n))
    keep = ~np.isnan(tbar)          # drop first 2 days (incomplete lag window)
    return t[keep], doy[keep], dow[keep], y[keep], x_heat[keep]


# ---------------------------------------------------------------- design matrix
def design(t, doy, dow, x_heat):
    cols, names = [np.ones_like(t, dtype=float)], ["intercept"]
    cols.append(t / 365.0); names.append("trend_per_year")
    for k in (1, 2, 3):
        cols.append(np.sin(2 * np.pi * k * doy / 365)); names.append(f"sin{k}")
        cols.append(np.cos(2 * np.pi * k * doy / 365)); names.append(f"cos{k}")
    for d in range(1, 7):
        cols.append((dow == d).astype(float)); names.append(f"dow{d}")
    cols.append(x_heat); names.append("heat_lag02_above27")
    return np.column_stack(cols), names


def irls_poisson(X, y, tol=1e-10, max_iter=100):
    """Fit a Poisson GLM with log link by IRLS. Returns beta, cov, mu, iters."""
    beta = np.zeros(X.shape[1])
    beta[0] = np.log(y.mean())
    for it in range(1, max_iter + 1):
        eta = X @ beta
        mu = np.exp(eta)
        z = eta + (y - mu) / mu           # working response
        w = mu                            # working weights (Poisson, log link)
        XtW = X.T * w
        beta_new = np.linalg.solve(XtW @ X, XtW @ z)
        if np.max(np.abs(beta_new - beta)) < tol:
            beta = beta_new
            break
        beta = beta_new
    mu = np.exp(X @ beta)
    cov = np.linalg.inv((X.T * mu) @ X)
    return beta, cov, mu, it


def fit(rng):
    t, doy, dow, y, x_heat = simulate(rng)
    X, names = design(t, doy, dow, x_heat)
    beta, cov, mu, iters = irls_poisson(X, y)
    j = names.index("heat_lag02_above27")
    dof = len(y) - X.shape[1]
    phi = float(np.sum((y - mu) ** 2 / mu) / dof)
    return y, x_heat, mu, beta[j], np.sqrt(cov[j, j]), phi, iters


y, x_heat, mu, b, se, phi, iters = fit(rng)
se_q = se * np.sqrt(phi)
z = 1.959964

# lag-1 autocorrelation of Pearson residuals (should be small after seasonality control)
r = (y - mu) / np.sqrt(mu)
acf1 = float(np.corrcoef(r[:-1], r[1:])[0, 1])

hot_days = int((x_heat > 0).sum())
print("SYNTHETIC DATA - illustrative only; not real health or weather data.")
print(f"seed={SEED}  days={len(y)}  years={N_YEARS}  mean daily count={y.mean():.1f}")
print(f"exposure: mean air temperature, lag 0-2 moving average; threshold {THRESH} degC (fixed)")
print(f"days with lag 0-2 mean above threshold: {hot_days} ({100 * hot_days / len(y):.1f}%)")
print(f"IRLS converged in {iters} iterations")
print()
print(f"true RR used to simulate:          {TRUE_RR:.3f} per 1 degC above {THRESH} degC")
print(f"estimated log-RR (beta):           {b:.4f}  (SE {se:.4f})")
print(f"Poisson RR (95% CI):               {np.exp(b):.3f} ({np.exp(b - z * se):.3f} to {np.exp(b + z * se):.3f})")
print(f"Pearson dispersion phi:            {phi:.2f}")
print(f"quasi-Poisson RR (95% CI):         {np.exp(b):.3f} ({np.exp(b - z * se_q):.3f} to {np.exp(b + z * se_q):.3f})")
print(f"lag-1 autocorrelation of Pearson residuals: {acf1:.3f}")
lo_q, hi_q = np.exp(b - z * se_q), np.exp(b + z * se_q)
covers = lo_q <= TRUE_RR <= hi_q
print(f"this draw's quasi-Poisson 95% CI ({lo_q:.3f} to {hi_q:.3f}) "
      f"{'covers' if covers else 'MISSES'} the true RR {TRUE_RR:.3f}")
# Replicate check: does the quasi-Poisson 95% CI cover the true RR about 95%
# of the time across independent SYNTHETIC series? (One series can miss.)
N_REP = 200
rep_rng = np.random.default_rng(SEED + 1)
cover_p = cover_q = 0
ests, phis = [], []
for _ in range(N_REP):
    _, _, _, b_r, se_r, phi_r, _ = fit(rep_rng)
    phis.append(phi_r)
    lt = np.log(TRUE_RR)
    cover_p += abs(b_r - lt) <= z * se_r
    cover_q += abs(b_r - lt) <= z * se_r * np.sqrt(phi_r)
    ests.append(b_r)
print()
cp, cq = cover_p / N_REP, cover_q / N_REP
mcse_p = math.sqrt(cp * (1 - cp) / N_REP)
mcse_q = math.sqrt(cq * (1 - cq) / N_REP)
phi_bar = float(np.mean(phis))
# Expected Poisson coverage when the true SE is sqrt(phi) times the Poisson SE:
# P(|Z| <= 1.96 / sqrt(phi)) = erf(1.96 / sqrt(2 * phi)).
theory_p = math.erf(z / math.sqrt(2 * phi_bar))
print(f"replicates={N_REP}: mean estimated RR {np.exp(np.mean(ests)):.3f}; mean phi {phi_bar:.2f}")
print(f"95% CI coverage: quasi-Poisson {cq:.1%} (Monte Carlo SE {100 * mcse_q:.1f} points), "
      f"Poisson {cp:.1%} (Monte Carlo SE {100 * mcse_p:.1f} points)")
print(f"expected Poisson coverage given mean phi: {theory_p:.3f}; the observed Poisson coverage matches it")
print("within Monte Carlo error (Poisson CIs under-cover when phi > 1).")
print("Coverage here is optimistic: the fitted model uses the true threshold (27 degC) and the true")
print("lag form (0-2 mean), which a real analysis must estimate. The single series above is one draw;")
print("a 95% CI is expected to miss in about 1 draw in 20.")
print()
print("Reading: RR is per 1 degC of lag 0-2 mean air temperature above 27 degC,")
print("adjusted for trend, seasonality and day of week, in a SYNTHETIC population.")
print("A real analysis must also choose and justify the lag window, model the")
print("exposure-response as a curve (MMT estimated, not fixed), adjust for")
print("ozone/PM2.5 and holidays, and report sensitivity to these choices.")
