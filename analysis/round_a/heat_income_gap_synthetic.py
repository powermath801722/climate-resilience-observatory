#!/usr/bin/env python3
"""
Heat-by-income disparity workflow on a SYNTHETIC lattice -- Round A design interview (statistician, 2026-12-10).

!!! SYNTHETIC DATA ONLY. A 24 x 24 lattice of simulated pseudo-"tracts" with invented income, population, canopy,
!!! impervious cover and a surface-temperature-like variable. Nothing here describes Miami-Dade, Broward, Palm Beach
!!! or any real place. No tract data have been downloaded. Do not quote any output as a finding.

Purpose: illustrate, under ASSUMED generating processes and before real data exist, how the proposed analysis behaves.
This is a simplified version of the plan, not the plan itself: one invented region, no counties (so neither
within-county fifths nor county fixed effects are exercised), a regular lattice, population independent of exposure.
  A. the descriptive estimand: mean "LST" by income fifth and the Q1 - Q5 gap. Fifths are population-weighted (each
     holds about 20% of people) for the people version and tract-count fifths for the places version; plus the
     population-weighted slope of "LST" per doubling of tract median income;
  B. residual spatial autocorrelation (global Moran's I, rook W, row-standardised, 999 permutations; re-uses the repo
     sample docs/research/samples/methods/morans_i_permutation_synthetic.py, imported not copied);
  C. interval width: classical WLS SE vs iid tract bootstrap vs spatial block bootstrap;
  D. coverage of those 95% intervals over 400 replications of the generating process (superpopulation reading);
  E. adding canopy and impervious cover to the model in DGP-1, where by construction the whole income-LST association
     runs through canopy, impervious cover and a shared cause (coast_dist). The contrast is true by construction;
  F. published vs true income (revision B2): E1 on published estimates, E1 on true income, and why a Monte Carlo
     re-draw of income around the published estimates is an interval for neither;
  G. DGP-2 with sorting (latent past amenity A0 -> income and canopy), latent history H (-> income, impervious cover
     and surface temperature) and a direct income -> LST arrow (revision B1): the adjusted slope cannot be read as the
     direct link or as "the part explained by land cover";
  H. conditions for "ACS error attenuates, does not reverse, the fifth gap" (design-review AS-15).

Data-generating process 1 (DGP-1, all invented; sections A-F, H):
  coast_dist in [0, 1] rises from east (0) to west (1)           -- a shared cause of income and temperature
  log income = log(60000) + 0.35 * SAR(0.7) - 0.25 * coast_dist   -- richer near the "coast"
  canopy %   = clip(20 + 8 s z(log income) + 4 SAR(0.5), 1, 80)
  impervious = clip(55 - 8 s z(log income) + 6 SAR(0.5), 5, 95)
  LST        = 38 + 0.06 impervious - 0.08 canopy + 3.0 s coast_dist + 1.2 SAR(0.6)
  population ~ lognormal (independent of everything else); s = 1 except the "weak gradient" scenario in H (s = 0.1)
In DGP-1 the whole income-LST association runs through canopy, impervious cover and a shared cause (coast_dist).
That is an assumption of the simulation, not a claim about any real place.

Data-generating process 2 (DGP-2, section G): see simulate_sorting().

Section F is SYNTHETIC: the simulated income plays "true" income and a noisy copy plays the "published" ACS estimate.

Run:  python3 -B analysis/round_a/heat_income_gap_synthetic.py   (numpy only; no network; about 1-2 minutes)
Output saved beside this file as heat_income_gap_synthetic_output.txt.
May be used for: explaining method choices under the stated assumptions. May NOT be used for: any statement about
South Florida, or as evidence that land cover is a mediator (or a confounder) anywhere real.
Revised 2026-12-10 (author revision round D20): sections E-H and population-weighted fifths.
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
MC_MOE = 1000                  # Monte Carlo draws for the naive re-draw in section F
R_SORT = 300                   # replications per parameter set in section G
R_ERR = 500                    # replications per error scenario in section H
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


def simulate(rng, s=1.0):
    """DGP-1. s scales every income-linked path (s = 1 is the main DGP; s = 0.1 the weak-gradient scenario)."""
    log_inc = np.log(60000) + 0.35 * sar(0.7, rng) - 0.25 * coast_dist
    canopy = np.clip(20 + 8 * s * z(log_inc) + 4 * sar(0.5, rng), 1, 80)
    imperv = np.clip(55 - 8 * s * z(log_inc) + 6 * sar(0.5, rng), 5, 95)
    lst = 38 + 0.06 * imperv - 0.08 * canopy + 3.0 * s * coast_dist + 1.2 * sar(0.6, rng)
    pop = np.round(np.exp(rng.normal(np.log(4000), 0.4, n)))
    return dict(income=np.exp(log_inc), canopy=canopy, imperv=imperv, lst=lst, pop=pop)


def simulate_sorting(rng, d_direct, h):
    """DGP-2 (invented): sorting and latent history, with an optional direct income -> LST arrow.
    A0 (past amenity, latent) -> income, canopy; H (history, latent) -> income, impervious, LST; coast_dist measured.
    Coefficients were set after a 60-replication pilot (2026-12-10) so that the latent H path is not negligible; the
    row h = 0.35 was chosen in that pilot so that a world with no direct link gives about the same adjusted slope as
    d = -0.5. This is a deliberate illustration of non-identifiability, not an estimate of anything."""
    a0, hist = sar(0.7, rng), sar(0.7, rng)
    log_inc = np.log(60000) + 0.20 * sar(0.7, rng) + 0.10 * a0 - 0.30 * hist - 0.25 * coast_dist
    zi = z(log_inc)
    canopy = np.clip(20 + 5 * zi + 5 * a0 + 3 * sar(0.5, rng), 1, 80)
    imperv = np.clip(55 - 5 * zi + 3 * hist + 6 * sar(0.5, rng), 5, 95)
    lst = (38 + 0.06 * imperv - 0.08 * canopy + 3.0 * coast_dist + d_direct * (log_inc - np.log(60000)) / np.log(2)
           + h * hist + 1.2 * sar(0.6, rng))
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


def fifths(income, w):
    """Fifth (0 = lowest income .. 4) of each unit, with cut-points on the cumulative share of weight w.
    w = population gives people-weighted fifths (each holds about 20% of residents, as E1 specifies);
    w = ones gives tract-count fifths (places). A unit is placed by the cumulative share at its midpoint."""
    order = np.argsort(income, kind="stable")
    ws = w[order] / w.sum()
    mid = np.cumsum(ws) - ws / 2
    g = np.empty(len(income), dtype=int)
    g[order] = np.minimum((mid * 5).astype(int), 4)
    return g


def quintile_gap(income, lst, w):
    """w-weighted mean LST in the lowest minus the highest w-weighted income fifth."""
    g = fifths(income, w)
    return np.average(lst[g == 0], weights=w[g == 0]) - np.average(lst[g == 4], weights=w[g == 4])


def quintile_means(income, lst, w):
    g = fifths(income, w)
    return [(int((g == j).sum()), w[g == j].sum() / w.sum(), np.average(lst[g == j], weights=w[g == j]))
            for j in range(5)]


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
    print("\nA. Descriptive estimand on one realisation (population-weighted fifths; 'LST' is a synthetic variable)")
    for j, (cnt, share, m) in enumerate(quintile_means(d["income"], d["lst"], d["pop"])):
        print(f"   income fifth Q{j + 1} (1 = lowest): units {cnt:3d}, population share {share:.3f}, "
              f"pop-weighted mean LST {m:6.2f}")
    gap = quintile_gap(d["income"], d["lst"], d["pop"])
    unw = quintile_gap(d["income"], d["lst"], np.ones(n))
    print(f"   Q1 - Q5 gap, population-weighted fifths (people): {gap:5.2f} K;  tract-count fifths, unweighted "
          f"(places): {unw:5.2f} K")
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

    print("\nE. Adding canopy and impervious cover to the model (DGP-1; true by construction)")
    print(f"   mean total slope        {t_total:7.4f} K per doubling of income")
    print(f"   mean adjusted slope     {t_adj:7.4f} K per doubling (canopy + impervious in the model)")
    print("   In DGP-1 the whole income-LST association runs through canopy, impervious cover and a shared cause")
    print("   (coast_dist), so this contrast holds by construction. It illustrates what adding these variables does")
    print("   under an assumed DGP; it does not show that land cover is a mediator anywhere real (see G).")

    # ---------------- F. published vs true income (B2) ----------------
    rng_f = np.random.default_rng(SEED + 3)
    cv = rng_f.uniform(0.05, 0.35, n)            # invented tract CVs; real ones come from _M columns (MOE/1.645)
    inc_true = d["income"]
    inc_pub = np.maximum(inc_true * (1 + cv * rng_f.standard_normal(n)), 1.0)
    gap_true = quintile_gap(inc_true, d["lst"], d["pop"])
    gap_pub = quintile_gap(inc_pub, d["lst"], d["pop"])
    draws = []
    for _ in range(MC_MOE):
        inc_draw = np.maximum(inc_pub * (1 + cv * rng_f.standard_normal(n)), 1.0)
        draws.append(quintile_gap(inc_draw, d["lst"], d["pop"]))
    draws = np.array(draws)
    print(f"\nF. Published vs true income (same realisation as A; invented CVs 5-35%; seed {SEED + 3})")
    print(f"   E1 option (a), fifths of PUBLISHED income: gap {gap_pub:.2f} K. ACS error adds no uncertainty to this")
    print("      quantity; its interval comes from the LST side (composite and scene choice).")
    print(f"   E1 option (b), fifths of TRUE income (known only inside a simulation): gap {gap_true:.2f} K")
    print(f"   Naive Monte Carlo re-draw around the published estimates ({MC_MOE} draws): median {np.median(draws):.2f} K;"
          f" 2.5-97.5 percentile {np.percentile(draws, 2.5):.2f} to {np.percentile(draws, 97.5):.2f} K")
    print("   The re-draw adds a second round of error to estimates that already carry one. It is centred away from")
    print("   (a) and further still from (b), so it is an interval for neither. It may be shown only as a labelled")
    print("   misclassification-sensitivity row for (a).")

    # ---------------- G. sorting DGP (B1) ----------------
    rng_g = np.random.default_rng(SEED + 4)
    print(f"\nG. DGP-2: sorting and latent history ({R_SORT} replications per row; seed {SEED + 4})")
    print("   A0 (latent past amenity) -> income and canopy; H (latent history) -> income, impervious cover and LST;")
    print("   d = direct income -> LST arrow (K per doubling); h = H -> LST (K per SD of H).")
    print("   Adjusted model: log2 income + canopy + impervious + coast_dist (every MEASURED covariate).")
    print("     d      h    mean total slope   mean adjusted slope   'share explained' (1 - adj/total)")
    for d_dir, h in ((0.0, 0.0), (-0.5, 0.0), (0.0, 0.35), (0.0, 1.0), (-0.5, 1.0)):
        tot, adj = [], []
        for _ in range(R_SORT):
            dd = simulate_sorting(rng_g, d_dir, h)
            Xt = np.column_stack([np.ones(n), np.log2(dd["income"])])
            Xa = np.column_stack([Xt, dd["canopy"], dd["imperv"], coast_dist])
            tot.append(wls(dd["lst"], Xt, dd["pop"])[0][1])
            adj.append(wls(dd["lst"], Xa, dd["pop"])[0][1])
        mt, ma = np.mean(tot), np.mean(adj)
        print(f"   {d_dir:5.2f}  {h:4.2f}  {mt:8.3f}           {ma:8.3f}              {1 - ma / mt:6.3f}")
    print("   Read across rows: the adjusted slope is close to d only when h = 0. With h > 0 it mixes d with the latent")
    print("   H path (impervious cover, a common effect of income and H, is in the model). Rows (d = -0.5, h = 0) and")
    print("   (d = 0, h = 0.35; h set in a pilot run) give similar adjusted slopes from different direct links: the")
    print("   analyst, who sees only the adjusted slope, cannot separate them. E4 is a description, not an")
    print("   interpretable split.")

    # ---------------- H. conditions for attenuation (AS-15) ----------------
    rng_h = np.random.default_rng(SEED + 5)
    print(f"\nH. Does ACS-type error attenuate, not reverse, the people-weighted fifth gap? ({R_ERR} replications per"
          f" row; seed {SEED + 5})")
    print("   gap_true = fifths of true income; gap_pub = fifths of published income; same LST and population.")
    print("   scenario                                   mean gap_true  mean gap_pub  share |pub|<|true|  share sign flipped")
    scenarios = (
        ("1 classical, non-differential, CV 5-35%", 1.0, "classical"),
        ("2 CV rises with LST (variance differential)", 1.0, "cv_tracks_lst"),
        ("3 hotter tracts read poorer (bias diff.)", 1.0, "bias"),
        ("4 classical, weak gradient (s = 0.1)", 0.1, "classical"),
    )
    for label, s_, kind in scenarios:
        gt_all, gp_all = [], []
        for _ in range(R_ERR):
            dd = simulate(rng_h, s_)
            e = rng_h.standard_normal(n)
            if kind == "cv_tracks_lst":
                cv_h = 0.05 + 0.30 * np.argsort(np.argsort(dd["lst"])) / (n - 1)
                shift = 0.0
            else:
                cv_h = rng_h.uniform(0.05, 0.35, n)
                shift = -0.10 * z(dd["lst"]) if kind == "bias" else 0.0
            inc_p = np.maximum(dd["income"] * (1 + shift + cv_h * e), 1.0)
            gt_all.append(quintile_gap(dd["income"], dd["lst"], dd["pop"]))
            gp_all.append(quintile_gap(inc_p, dd["lst"], dd["pop"]))
        gt_all, gp_all = np.array(gt_all), np.array(gp_all)
        att = np.mean(np.abs(gp_all) < np.abs(gt_all))
        flip = np.mean(np.sign(gp_all) != np.sign(gt_all))
        print(f"   {label:44s} {gt_all.mean():8.3f}      {gp_all.mean():8.3f}      {att:6.3f}             {flip:6.3f}")
    print("   Monte Carlo SE of a share near 0.5 with 500 replications is about 0.022.")
    print("\nSYNTHETIC DATA ONLY - none of these numbers describe a real place.")


if __name__ == "__main__":
    main()
