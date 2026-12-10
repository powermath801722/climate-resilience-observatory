#!/usr/bin/env python3
"""
Global and local Moran's I with permutation inference -- SYNTHETIC DATA ONLY.

!!! Every number produced by this script comes from SIMULATED data on an
!!! artificial 15 x 15 lattice of pseudo-"tracts". Nothing here describes
!!! Miami-Dade, Broward, Palm Beach or any real place. Do not quote outputs
!!! as findings.

Purpose: a dependency-light (numpy only) reference implementation for the
Observatory's statistical-methods division, showing:
  1. building a rook-contiguity spatial weights matrix and row-standardising it;
  2. global Moran's I (Moran 1950) with E[I] = -1/(n-1);
  3. a conditional-free (total) random permutation test (999 permutations),
     pseudo p-value = (extreme + 1) / (permutations + 1);
  4. the same test on a spatially random variable (should be ~null);
  5. Moran's I on OLS residuals (the diagnostic that motivates spatial lag /
     error models);
  6. local Moran's I_i (Anselin 1995) with conditional permutation and a
     Benjamini-Hochberg false discovery rate adjustment across all locations,
     at 999 and 9,999 permutations.

For production work use a maintained library (e.g. PySAL esda/libpysal)
and cross-check against it; this script is for teaching and testing.

Run:  python3 morans_i_permutation_synthetic.py
"""
import numpy as np

SEED = 20261210
N_SIDE = 15                 # 15 x 15 = 225 synthetic units
PERMS = 999
rng = np.random.default_rng(SEED)


def rook_weights(n_side):
    """Binary rook-contiguity matrix for an n_side x n_side lattice."""
    n = n_side * n_side
    W = np.zeros((n, n))
    for r in range(n_side):
        for c in range(n_side):
            i = r * n_side + c
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                rr, cc = r + dr, c + dc
                if 0 <= rr < n_side and 0 <= cc < n_side:
                    W[i, rr * n_side + cc] = 1.0
    return W


def row_standardise(W):
    rs = W.sum(axis=1, keepdims=True)
    return W / np.where(rs == 0, 1, rs)


def morans_i(y, W):
    """Global Moran's I = (n / S0) * (z' W z) / (z' z)."""
    z = y - y.mean()
    n, s0 = len(y), W.sum()
    return (n / s0) * (z @ W @ z) / (z @ z)


def permutation_test(y, W, perms, rng):
    obs = morans_i(y, W)
    sims = np.array([morans_i(rng.permutation(y), W) for _ in range(perms)])
    # one-sided in the direction of the observed deviation from the sim mean
    if obs >= sims.mean():
        extreme = np.sum(sims >= obs)
    else:
        extreme = np.sum(sims <= obs)
    p_sim = (extreme + 1) / (perms + 1)
    z_sim = (obs - sims.mean()) / sims.std(ddof=1)
    return obs, sims, p_sim, z_sim


def local_morans(y, W, perms, rng):
    """Local Moran I_i = z_i * sum_j w_ij z_j / m2 with conditional permutation."""
    n = len(y)
    z = y - y.mean()
    m2 = (z @ z) / n
    Ii = z * (W @ z) / m2
    p = np.empty(n)
    idx = np.arange(n)
    for i in range(n):
        others = np.delete(idx, i)
        nbr = np.nonzero(W[i])[0]
        k = len(nbr)
        w = W[i, nbr]
        # conditional permutation: hold z_i fixed, draw k neighbour values
        # without replacement from the other n-1 units (vectorised via
        # argpartition of random keys)
        keys = rng.random((perms, n - 1))
        pick = others[np.argpartition(keys, k, axis=1)[:, :k]]
        sims = z[i] * (z[pick] @ w) / m2
        if Ii[i] >= np.median(sims):
            extreme = np.sum(sims >= Ii[i])
        else:
            extreme = np.sum(sims <= Ii[i])
        p[i] = (extreme + 1) / (perms + 1)
    return Ii, p


def benjamini_hochberg(p, q=0.05):
    """Return boolean mask of discoveries at FDR level q."""
    m = len(p)
    order = np.argsort(p)
    thresh = q * (np.arange(1, m + 1) / m)
    passed = p[order] <= thresh
    k = np.max(np.nonzero(passed)[0]) + 1 if passed.any() else 0
    mask = np.zeros(m, dtype=bool)
    mask[order[:k]] = True
    return mask


def main():
    Wb = rook_weights(N_SIDE)
    W = row_standardise(Wb)
    n = W.shape[0]
    print("SYNTHETIC DATA ONLY - simulated lattice, not real tracts")
    print(f"seed={SEED}  units={n}  weights=rook, row-standardised  permutations={PERMS}")
    print(f"E[I] under no autocorrelation = -1/(n-1) = {-1/(n-1):.4f}\n")

    # A) spatially autocorrelated "heat index" via SAR process y = (I - rho W)^-1 e
    rho = 0.6
    e = rng.normal(0, 1, n)
    heat = 30 + 1.5 * np.linalg.solve(np.eye(n) - rho * W, e)
    obs, sims, p, zs = permutation_test(heat, W, PERMS, rng)
    print(f"[A] SAR-simulated variable (true rho={rho})")
    print(f"    Moran's I = {obs:.4f}  pseudo-p = {p:.4f}  z_sim = {zs:.2f}  "
          f"perm mean = {sims.mean():.4f}  perm sd = {sims.std(ddof=1):.4f}")

    # B) spatially random variable (independent draws)
    rnd = rng.normal(30, 1.5, n)
    obs, sims, p, zs = permutation_test(rnd, W, PERMS, rng)
    print("[B] independent random variable (no spatial structure by construction)")
    print(f"    Moran's I = {obs:.4f}  pseudo-p = {p:.4f}  z_sim = {zs:.2f}")

    # C) OLS with spatially autocorrelated errors -> residual Moran's I
    x = rng.normal(0, 1, n)                       # synthetic covariate, e.g. "canopy z-score"
    u = np.linalg.solve(np.eye(n) - 0.7 * W, rng.normal(0, 1, n))
    y = 2.0 - 0.5 * x + u                          # true slope -0.5 (synthetic)
    X = np.column_stack([np.ones(n), x])
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    resid = y - X @ beta
    sigma2 = resid @ resid / (n - 2)
    se = np.sqrt(np.diag(sigma2 * np.linalg.inv(X.T @ X)))
    obs, sims, p, zs = permutation_test(resid, W, PERMS, rng)
    print("[C] OLS y = b0 + b1*x with spatial-error DGP (true b1 = -0.5, error lambda = 0.7)")
    print(f"    b1 = {beta[1]:.3f}  naive OLS 95% CI = [{beta[1]-1.96*se[1]:.3f}, {beta[1]+1.96*se[1]:.3f}]")
    print(f"    residual Moran's I = {obs:.4f}  pseudo-p = {p:.4f}  -> iid-error assumption violated;")
    print("    naive SEs are not trustworthy; consider spatial error/lag models (diagnose with LM tests).")
    print("    Note: permutation p for regression residuals is approximate (residuals are not exchangeable).")

    # D) local Moran's I with conditional permutation + BH FDR
    Ii, pl = local_morans(heat, W, PERMS, rng)
    raw = int(np.sum(pl <= 0.05))
    bh = int(benjamini_hochberg(pl, 0.05).sum())
    bonf = int(np.sum(pl <= 0.05 / n))
    z = heat - heat.mean()
    lag = W @ z
    hh = int(np.sum(benjamini_hochberg(pl, 0.05) & (z > 0) & (lag > 0)))
    ll = int(np.sum(benjamini_hochberg(pl, 0.05) & (z < 0) & (lag < 0)))
    print("[D] local Moran's I on variable A (conditional permutation, 999 draws per unit)")
    print(f"    mean of I_i = {Ii.mean():.4f} (equals global I for row-standardised W: {morans_i(heat, W):.4f})")
    print(f"    units with p<=0.05 unadjusted: {raw} / {n}")
    print(f"    units significant after Benjamini-Hochberg FDR q=0.05: {bh}  (high-high {hh}, low-low {ll})")
    print(f"    units significant after Bonferroni (0.05/{n}): {bonf}")
    print("    Smallest attainable pseudo-p with 999 permutations = 0.001, so Bonferroni at")
    print(f"    {0.05/n:.5f} can never be met here: multiplicity control needs more permutations.")

    # E) same local analysis with 9999 permutations
    Ii2, pl2 = local_morans(heat, W, 9999, rng)
    bh2 = benjamini_hochberg(pl2, 0.05)
    print("[E] local Moran's I on variable A with 9,999 conditional permutations")
    print(f"    units with p<=0.05 unadjusted: {int(np.sum(pl2 <= 0.05))} / {n}")
    print(f"    units significant after BH FDR q=0.05: {int(bh2.sum())}  "
          f"(high-high {int(np.sum(bh2 & (z > 0) & (lag > 0)))}, low-low {int(np.sum(bh2 & (z < 0) & (lag < 0)))})")
    print(f"    units significant after Bonferroni: {int(np.sum(pl2 <= 0.05 / n))}")
    print(f"    Under a global null ~{0.05*n:.0f} of {n} units would pass p<=0.05 by chance alone.")
    print("    Lesson: the field truly is autocorrelated (case A), yet with <=4 rook neighbours")
    print("    per unit the local tests have little power. Unadjusted 'hot spot' maps mix real")
    print("    and chance flags; adjusted maps flag few. Report the adjustment and permutations.")
    print("    Also note Moran's I (0.31 here) is a descriptive statistic, not an estimate of rho.")


if __name__ == "__main__":
    main()
