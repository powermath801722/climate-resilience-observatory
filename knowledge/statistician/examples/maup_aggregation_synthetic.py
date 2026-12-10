#!/usr/bin/env python3
"""
MAUP sensitivity on a SYNTHETIC lattice - extends docs/research/samples/methods/morans_i_permutation_synthetic.py.

!!! SYNTHETIC DATA ONLY. A 32 x 32 lattice of simulated cells stands in for block-level units. Nothing here describes
!!! Miami-Dade, Broward, Palm Beach or any real place. Do not quote outputs as findings.

Re-uses morans_i() and permutation_test() from the repo sample (imported, not copied) and adds:
  - aggregation of a fine lattice to coarser units (scale effect) and to equal-count units of different shape
    (zoning effect), the two faces of the MAUP [fotheringham1991-maup];
  - for each configuration: global Moran's I with 999 permutations, the Pearson correlation and OLS slope between two
    synthetic variables ("canopy" x and "temperature" y), so the analyst can see how much a reported association moves.

Data-generating process (synthetic): x ~ SAR(rho = 0.7) on the fine lattice; y = 30 - 0.5 x + u, u ~ SAR(0.5).
Aggregation is the unweighted mean of member cells (equal "population" per cell, a simplification).

Run: python3 maup_aggregation_synthetic.py   (numpy only; no network; ~10-30 s)
"""
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "..", "..", "..", "docs", "research", "samples", "methods")))
from morans_i_permutation_synthetic import morans_i, permutation_test, row_standardise  # noqa: E402

SEED = 20261210
N = 32
PERMS = 999


def rook_rect(nr, nc):
    """Binary rook contiguity for an nr x nc grid (the sample's rook_weights() handles square grids only)."""
    n = nr * nc
    W = np.zeros((n, n))
    for r in range(nr):
        for c in range(nc):
            i = r * nc + c
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                rr, cc = r + dr, c + dc
                if 0 <= rr < nr and 0 <= cc < nc:
                    W[i, rr * nc + cc] = 1.0
    return W


def sar(rng, W, rho):
    n = W.shape[0]
    return np.linalg.solve(np.eye(n) - rho * W, rng.normal(0, 1, n))


def aggregate(field, bh, bw):
    """Mean over non-overlapping bh x bw blocks of an N x N field -> (N/bh) x (N/bw) grid."""
    g = field.reshape(N // bh, bh, N // bw, bw).mean(axis=(1, 3))
    return g


def t_quantile_975(df):
    """Two-sided 95% Student t critical value, numpy only: bisection on the CDF from a trapezoid integral of the pdf.
    Gives 2.145 for df = 14 and tends to 1.960 as df grows."""
    logc = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)

    def upper_tail(t):
        grid = np.linspace(t, t + 200.0, 400001)
        pdf = np.exp(logc - (df + 1) / 2 * np.log1p(grid ** 2 / df))
        return float(np.sum((pdf[1:] + pdf[:-1]) / 2 * np.diff(grid)))

    lo, hi = 1.0, 20.0
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if upper_tail(mid) > 0.025 else (lo, mid)
    return (lo + hi) / 2


def describe(xg, yg, rng):
    nr, nc = xg.shape
    W = row_standardise(rook_rect(nr, nc))
    x, y = xg.ravel(), yg.ravel()
    I, _, p, _ = permutation_test(y, W, PERMS, rng)
    r = np.corrcoef(x, y)[0, 1]
    X = np.column_stack([np.ones_like(x), x])
    b, *_ = np.linalg.lstsq(X, y, rcond=None)
    resid = y - X @ b
    s2 = resid @ resid / (len(y) - 2)
    se = np.sqrt(s2 * np.linalg.inv(X.T @ X)[1, 1])
    Ir = morans_i(resid, W)
    return len(y), I, p, r, b[1], se, Ir


def main():
    rng = np.random.default_rng(SEED)
    W_fine = row_standardise(rook_rect(N, N))
    x = sar(rng, W_fine, 0.7)
    y = 30.0 - 0.5 * x + sar(rng, W_fine, 0.5)
    X2, Y2 = x.reshape(N, N), y.reshape(N, N)

    configs = [
        ("fine cells 1x1", 1, 1, "scale"),
        ("2x2 blocks", 2, 2, "scale"),
        ("4x4 blocks", 4, 4, "scale"),
        ("8x8 blocks", 8, 8, "scale"),
        ("1x4 strips (E-W)", 1, 4, "zoning"),
        ("4x1 strips (N-S)", 4, 1, "zoning"),
    ]
    print("SYNTHETIC DATA ONLY - simulated 32x32 lattice, not real places")
    print(f"seed={SEED}  DGP: x ~ SAR(0.7); y = 30 - 0.5x + SAR(0.5) noise; weights=rook, row-standardised; "
          f"perms={PERMS}")
    print("Note: units of 2x2 blocks, 1x4 strips and 4x1 strips all hold 4 cells (256 units): same scale, different zoning.")
    print("'naive 95% CI' = OLS slope +/- t quantile (df = units - 2) x OLS SE; 'naive' because it ignores the residual")
    print("spatial autocorrelation shown in 'resid I', so it is too narrow when resid I is clearly non-zero.\n")
    hdr = f"{'configuration':<20}{'MAUP face':<10}{'units':>6}{'I(y)':>8}{'p':>7}{'r(x,y)':>8}{'slope':>8}{'naive 95% CI':>20}{'resid I':>9}{'df':>6}{'t.975':>7}"
    print(hdr)
    print("-" * len(hdr))
    for name, bh, bw, face in configs:
        xg, yg = aggregate(X2, bh, bw), aggregate(Y2, bh, bw)
        n, I, p, r, b, se, Ir = describe(xg, yg, rng)
        tq = t_quantile_975(n - 2)  # OLS with intercept and one slope: df = units - 2
        ci = f"[{b - tq * se:.3f}, {b + tq * se:.3f}]"
        print(f"{name:<20}{face:<10}{n:>6}{I:8.3f}{p:7.3f}{r:8.3f}{b:8.3f}{ci:>20}{Ir:9.3f}{n - 2:>6}{tq:7.3f}")
    print("\nHow to read this run (seed above; synthetic): |r(x,y)| grows steadily with aggregation (averaging removes")
    print("cell-level noise), so a correlation reported at a coarse scale looks stronger than at a fine one. Moran's I")
    print("of y does NOT move monotonically: it falls from fine cells to 4x4 blocks and its permutation test loses power")
    print("as units drop to 64 and 16. The slope stays near the true -0.5 down to 64 units, then shifts at 16 units, and")
    print("residual Moran's I changes sign. Blocks vs strips with the same 256 units (zoning) move I, r and the slope a")
    print("little. Report every scale and zoning used; never pick the configuration with the 'best' result.")

if __name__ == "__main__":
    main()
