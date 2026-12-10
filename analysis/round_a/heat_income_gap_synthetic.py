#!/usr/bin/env python3
"""
Heat-by-income disparity workflow on a SYNTHETIC lattice -- Round A design interview (statistician, 2026-12-10).

!!! SYNTHETIC DATA ONLY. A 24 x 24 lattice of simulated pseudo-"tracts" with invented income, population, canopy,
!!! impervious cover and a surface-temperature-like variable. Nothing here describes Miami-Dade, Broward, Palm Beach
!!! or any real place. No tract data have been downloaded. Do not quote any output as a finding.

Purpose: show, before real data exist, how the proposed primary analysis behaves and why each guard-rail is there:
  A. the descriptive estimand: population-weighted mean "LST" by tract-income quintile and the Q1 - Q5 gap, plus the
     population-weighted slope of "LST" per doubling of tract median income;
  B. residual spatial autocorrelation (global Moran's I, rook W, row-standardised, 999 permutations; re-uses the repo
     sample docs/research/samples/methods/morans_i_permutation_synthetic.py, imported not copied);
  C. interval width: classical WLS SE vs iid tract bootstrap vs spatial block bootstrap;
  D. coverage of those 95% intervals over 400 replications of the generating process (superpopulation reading);
  E. "adjusting" for canopy and impervious cover (mediators in this DGP) changes the question, not the bias;
  F. ACS-style margin-of-error propagation into the quintile gap by Monte Carlo (finite-population reading).

Data-generating process (all invented):
  coast_dist in [0, 1] rises from east (0) to west (1)           -- a shared cause of income and temperature
  log income = log(60000) + 0.35 * SAR(0.7) - 0.25 * coast_dist   -- richer near the "coast"
  canopy %   = clip(20 + 8 z(log income) + 4 SAR(0.5), 1, 80)
  impervious = clip(55 - 8 z(log income) + 6 SAR(0.5), 5, 95)
  LST        = 38 + 0.06 impervious - 0.08 canopy + 3.0 coast_dist + 1.2 SAR(0.6)
  population ~ lognormal (independent of everything else)
Income has NO direct arrow to LST: its whole association runs through canopy, impervious cover and coast_dist.

Run:  python3 -B analysis/round_a/heat_income_gap_synthetic.py   (numpy only; no network; about 1-2 minutes)
Output saved beside this file as heat_income_gap_synthetic_output.txt.
May be used for: explaining method choices. May NOT be used for: any statement about South Florida.
"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "..", "..", "docs", "research", "samples", "methods")))
from morans_i_permutation_synthetic import morans_i, permutation_test, rook_weights, row_standardise  # noqa: E402

SEED = 20261210
N_SIDE = 24                    # 576 synthetic units
PERMS = 999                    # Moran's I permutations
B_BOOT = 199                   # bootstrap draws per interval in the coverage study
B_BOOT_DEMO = 999              # bootstrap draws for the single demonstration realisation
R_COVERAGE = 400               # replications for coverage
R_TRUTH = 4000                 # replications to approximate the superpopulation slope
MC_MOE = 1000                  # Monte Carlo draws for MOE propagation
BLOCK_SIDES = (3, 6)           # block bootstrap: 3x3 cells (64 blocks) and 6x6 cells (16 blocks)

n = N_SIDE * N_SIDE
W_bin = rook_weights(N_SIDE)
W = row_standardise(W_bin)
I_n = np.eye(n)
SAR_INV = {rho: np.linalg.inv(I_n - rho * W) for rho in (0.5, 0.6, 0.7)}
rows, cols = np.divmod(np.arange(n), N_SIDE)
coast_dist = cols / (N_SIDE - 1)


def sar(rho, rng):
    f = SAR_INV[rho] @ rng.standard_normal(n)
    return (f - f.mean()) / f.std()


def z(v):
    return (v - v.mean()) / v.std()


def simulate(rng):
    log_inc = np.log(60000) + 0.35 * sar(0.7, rng) - 0.25 * coast_dist
    canopy = np.clip(20 + 8 * z(log_inc) + 4 * sar(0.5, rng), 1, 80)
    imperv = np.clip(55 - 8 * z(log_inc) + 6 * sar(0.5, rng), 5, 95)
    lst = 38 + 0.06 * imperv - 0.08 * canopy + 3.0 * coast_dist + 1.2 * sar(0.6, rng)
    pop = np.round(np.exp(rng.normal(np.log(4000), 0.4, n)))
    return dict(income=np.exp(log_inc), canopy=canopy, imperv=imperv, lst=lst, pop=pop)


def wls(y, X, w):
    """Weighted least squares; returns coefficients, classical SEs and residuals."""
    sw = np.sqrt(w / w.mean())
    Xw, yw = X * sw[:, None], y * sw
    beta, *_ = np.linalg.lstsq(Xw, yw, rcond=None)
    resid_w = yw - Xw @ beta
    dof = len(y) - X.shape[1]
    sigma2 = resid_w @ resid_w / dof
    cov = sigma2 * np.linalg.inv(Xw.T @ Xw)
    return beta, np.sqrt(np.diag(cov)), y - X @ beta


def design(d, adjust=False):
    cols_ = [np.ones(n), np.log2(d["income"])]
    if adjust:
        cols_ += [d["canopy"], d["imperv"]]
    return np.column_stack(cols_)


def slope(d, idx=None, adjust=False):
    X = design(d, adjust)
    y, w = d["lst"], d["pop"]
    if idx is not None:
        X, y, w = X[idx], y[idx], w[idx]
    return wls(y, X, w)[0][1]


def quintile_gap(income, lst, pop):
    """Population-weighted mean LST in bottom minus top quintile of tracts ranked by income (tract cut-points)."""
    q = np.quantile(income, [0.2, 0.8])
    lo, hi = income <= q[0], income > q[1]
    m_lo = np.average(lst[lo], weights=pop[lo])
    m_hi = np.average(lst[hi], weights=pop[hi])
    return m_lo - m_hi


def quintile_means(income, lst, pop):
    cuts = np.quantile(income, [0.2, 0.4, 0.6, 0.8])
    k = np.searchsorted(cuts, income, side="left")   # 0..4; same <= / > convention as quintile_gap
    return [(int((k == j).sum()), np.average(lst[k == j], weights=pop[k == j])) for j in range(5)]


BLOCK_IDS = {b: (rows // b) * (N_SIDE // b) + (cols // b) for b in BLOCK_SIDES}


def block_bootstrap_se(d, b, B, rng, adjust=False):
    ids = BLOCK_IDS[b]
    blocks = [np.flatnonzero(ids == k) for k in range(ids.max() + 1)]
    est = []
    for _ in range(B):
        pick = rng.integers(0, len(blocks), len(blocks))
        idx = np.concatenate([blocks[k] for k in pick])
        est.append(slope(d, idx, adjust))
    return np.std(est, ddof=1)


def iid_bootstrap_se(d, B, rng, adjust=False):
    return np.std([slope(d, rng.integers(0, n, n), adjust) for _ in range(B)], ddof=1)


def main():
    rng = np.random.default_rng(SEED)
    print("=" * 100)
    print("SYNTHETIC DATA ONLY - invented 24 x 24 lattice; not Miami-Dade, Broward, Palm Beach or any real place.")
    print("=" * 100)
    print(f"SEED = {SEED}; n units = {n}; W = rook contiguity, row-standardised; Moran permutations = {PERMS}")
    print(f"numpy {np.__version__}; Python {sys.version.split()[0]}")

    # ---------------- A. one demonstration realisation ----------------
    d = simulate(rng)
    print("\nA. Descriptive estimand on one realisation (population-weighted; 'LST' is a synthetic variable)")
    for j, (cnt, m) in enumerate(quintile_means(d["income"], d["lst"], d["pop"])):
        print(f"   income quintile Q{j + 1} (1 = lowest): units {cnt:3d}, pop-weighted mean LST {m:6.2f}")
    gap = quintile_gap(d["income"], d["lst"], d["pop"])
    unw = quintile_gap(d["income"], d["lst"], np.ones(n))
    print(f"   Q1 - Q5 gap, population-weighted (people): {gap:5.2f} K;  unweighted (places): {unw:5.2f} K")
    beta, se, resid = wls(d["lst"], design(d), d["pop"])
    print(f"   WLS slope of LST per doubling of income: {beta[1]:6.3f} K (classical SE {se[1]:.3f})")

    # ---------------- B. spatial autocorrelation ----------------
    print("\nB. Global Moran's I (rook, row-standardised, 999 permutations; E[I] = {:.4f})".format(-1 / (n - 1)))
    for name, v in (("LST", d["lst"]), ("log income", np.log(d["income"])), ("WLS residuals", resid)):
        I, _, p, zs = permutation_test(v, W, PERMS, rng)
        print(f"   {name:14s} I = {I:6.3f}  pseudo-p = {p:.3f}  z_sim = {zs:6.2f}")
    print("   (Residual permutation p is approximate: residuals are not exchangeable.)")

    # ---------------- C. interval widths on the same realisation ----------------
    print(f"\nC. 95% intervals for the slope on this realisation (normal intervals from SEs; bootstrap B = {B_BOOT_DEMO})")
    se_iid = iid_bootstrap_se(d, B_BOOT_DEMO, rng)
    out = [("classical WLS SE", se[1]), ("iid tract bootstrap", se_iid)]
    for b in BLOCK_SIDES:
        nb = (N_SIDE // b) ** 2
        out.append((f"block bootstrap {b}x{b} ({nb} blocks)", block_bootstrap_se(d, b, B_BOOT_DEMO, rng)))
    for name, s in out:
        print(f"   {name:34s} SE {s:.3f}  CI {beta[1] - 1.96 * s:6.3f} to {beta[1] + 1.96 * s:6.3f}  "
              f"width ratio vs classical {s / se[1]:.2f}")

    # ---------------- D/E. coverage and mediator adjustment over replications ----------------
    rng_truth = np.random.default_rng(SEED + 1)
    truth_total, truth_adj = [], []
    for _ in range(R_TRUTH):
        dd = simulate(rng_truth)
        truth_total.append(slope(dd))
        truth_adj.append(slope(dd, adjust=True))
    t_total, t_adj = np.mean(truth_total), np.mean(truth_adj)
    print(f"\nD. Coverage over {R_COVERAGE} replications (bootstrap B = {B_BOOT} each)")
    print(f"   superpopulation slope approximated by mean over {R_TRUTH} replications: {t_total:.4f} K per doubling")
    print(f"   SD of the slope across replications (the true sampling SD): {np.std(truth_total, ddof=1):.4f}")
    rng_cov = np.random.default_rng(SEED + 2)
    hits = {"classical": 0, "iid bootstrap": 0}
    hits.update({f"block {b}x{b}": 0 for b in BLOCK_SIDES})
    ses = {k: [] for k in hits}
    for _ in range(R_COVERAGE):
        dd = simulate(rng_cov)
        bta, s_cl, _ = wls(dd["lst"], design(dd), dd["pop"])
        cand = {"classical": s_cl[1], "iid bootstrap": iid_bootstrap_se(dd, B_BOOT, rng_cov)}
        for b in BLOCK_SIDES:
            cand[f"block {b}x{b}"] = block_bootstrap_se(dd, b, B_BOOT, rng_cov)
        for k, s in cand.items():
            ses[k].append(s)
            hits[k] += abs(bta[1] - t_total) <= 1.96 * s
    for k in hits:
        print(f"   {k:16s} mean SE {np.mean(ses[k]):.4f}  coverage of nominal 95% CI: {hits[k] / R_COVERAGE:.3f}")
    print("   Monte Carlo SE of a coverage of 0.95 with 400 replications is about 0.011.")

    print("\nE. Adjusting for canopy and impervious cover (mediators of income -> LST in this DGP)")
    print(f"   mean total slope        {t_total:7.4f} K per doubling of income")
    print(f"   mean adjusted slope     {t_adj:7.4f} K per doubling (canopy + impervious in the model)")
    print("   The adjusted slope is not a 'less biased' disparity; it answers a different question (the gap not")
    print("   accounted for by land cover). What remains here is coast_dist, a shared cause, not a direct income effect.")

    # ---------------- F. MOE propagation into the quintile gap ----------------
    print(f"\nF. ACS-style sampling error in income propagated into the Q1 - Q5 gap ({MC_MOE} Monte Carlo draws)")
    cv = rng.uniform(0.05, 0.35, n)              # invented tract CVs; real ones come from _M columns (MOE/1.645)
    draws = []
    for _ in range(MC_MOE):
        inc_draw = np.maximum(d["income"] * (1 + cv * rng.standard_normal(n)), 1.0)
        draws.append(quintile_gap(inc_draw, d["lst"], d["pop"]))
    draws = np.array(draws)
    print(f"   point gap (published estimates as if exact): {gap:.2f} K")
    print(f"   MC median {np.median(draws):.2f} K; 2.5-97.5 percentile {np.percentile(draws, 2.5):.2f} to "
          f"{np.percentile(draws, 97.5):.2f} K")
    print("   Re-ranking under sampling error misclassifies tracts between quintiles and pulls the gap toward 0;")
    print("   the MC interval shows that sensitivity. It is not a correction for the attenuation.")
    print("\nSYNTHETIC DATA ONLY - none of these numbers describe a real place.")


if __name__ == "__main__":
    main()
