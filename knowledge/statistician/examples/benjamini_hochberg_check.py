#!/usr/bin/env python3
"""
Benjamini-Hochberg (BH) false discovery rate procedure [benjamini1995-fdr], checked against hand-worked tables.

SYNTHETIC p-values: the two sets below were made up for teaching; they come from no analysis of any place.

What is checked:
  1. our step-up implementation reproduces the hand-worked table in
     knowledge/statistician/docs/01-morans-lisa-fdr.md (set A: rejections, BH-adjusted p-values);
  2. set B shows why BH is a STEP-UP procedure: a p-value that fails its own threshold is still rejected when a larger
     p-value further down passes;
  3. our implementation agrees with the one already in the repository sample
     docs/research/samples/methods/morans_i_permutation_synthetic.py (re-used, not copied) on sets A, B and
     2,000 random sets;
  4. Bonferroni counts for comparison.

Run: python3 benjamini_hochberg_check.py   (numpy only; no network)
"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SAMPLE_DIR = os.path.abspath(os.path.join(HERE, "..", "..", "..", "docs", "research", "samples", "methods"))
sys.path.insert(0, SAMPLE_DIR)
from morans_i_permutation_synthetic import benjamini_hochberg as sample_bh  # noqa: E402  (repo sample, re-used)


def bh_reject(p, q=0.05):
    """Step-up BH: find the largest k with p_(k) <= k q / m; reject the k smallest."""
    p = np.asarray(p, float)
    m = len(p)
    order = np.argsort(p, kind="mergesort")
    ok = p[order] <= q * np.arange(1, m + 1) / m
    k = (np.nonzero(ok)[0].max() + 1) if ok.any() else 0
    mask = np.zeros(m, bool)
    mask[order[:k]] = True
    return mask, k


def bh_adjusted(p):
    """BH-adjusted p-values: p_adj_(i) = min_{j>=i} min(1, m p_(j) / j), returned in input order."""
    p = np.asarray(p, float)
    m = len(p)
    order = np.argsort(p, kind="mergesort")
    raw = p[order] * m / np.arange(1, m + 1)
    adj_sorted = np.minimum.accumulate(raw[::-1])[::-1]
    adj = np.empty(m)
    adj[order] = np.minimum(adj_sorted, 1.0)
    return adj


# Set A (sorted for readability; the procedure does not need sorted input). Hand-worked in docs/01, table 3.
SET_A = [0.001, 0.008, 0.039, 0.041, 0.042, 0.060, 0.074, 0.205, 0.212, 0.216]
HAND_A_K = 2
HAND_A_ADJ = [0.0100, 0.0400, 0.0840, 0.0840, 0.0840, 0.1000, 0.1057, 0.2160, 0.2160, 0.2160]
HAND_A_BONF = 1

# Set B: step-up example. Hand: thresholds .01 .02 .03 .04 .05; p(2)=0.030 fails .02, p(3)=0.031 fails .03,
# p(4)=0.032 passes .04 -> k = 4, so p(2) and p(3) are rejected too.
SET_B = [0.006, 0.030, 0.031, 0.032, 0.900]
HAND_B_K = 4


def main():
    q = 0.05
    fails = 0
    print("SYNTHETIC p-values; BH at q = 0.05\n")

    mask, k = bh_reject(SET_A, q)
    adj = bh_adjusted(SET_A)
    m = len(SET_A)
    print(f"Set A (m = {m})")
    print(f"{'rank':>4} {'p':>7} {'k*q/m':>7} {'p<=thr':>7} {'m*p/k':>8} {'BH adj':>8} {'hand':>8} {'reject':>7}")
    for i, pv in enumerate(SET_A, 1):
        thr = i * q / m
        print(f"{i:>4} {pv:7.3f} {thr:7.3f} {str(pv <= thr):>7} {pv * m / i:8.4f} {adj[i-1]:8.4f} "
              f"{HAND_A_ADJ[i-1]:8.4f} {str(bool(mask[i-1])):>7}")
    ok = (k == HAND_A_K) and np.allclose(adj, HAND_A_ADJ, atol=5e-5)
    ok_adj_rule = int((adj <= q).sum()) == k
    bonf = int((np.asarray(SET_A) <= q / m).sum())
    print(f"rejections k = {k} (hand {HAND_A_K}); adjusted p match hand table: {np.allclose(adj, HAND_A_ADJ, atol=5e-5)}")
    print(f"count of BH-adjusted p <= q equals k: {ok_adj_rule};  Bonferroni (p <= {q/m:.4f}) rejects {bonf} (hand {HAND_A_BONF})")
    fails += not (ok and ok_adj_rule and bonf == HAND_A_BONF)

    mask_b, k_b = bh_reject(SET_B, q)
    m_b = len(SET_B)
    print(f"\nSet B (m = {m_b}) - step-up behaviour")
    for i, pv in enumerate(SET_B, 1):
        thr = i * q / m_b
        print(f"{i:>4} {pv:7.3f} {thr:7.3f} {str(pv <= thr):>7}   reject={bool(mask_b[i-1])}")
    print(f"rejections k = {k_b} (hand {HAND_B_K}). Ranks 2 and 3 fail their own thresholds but are rejected because")
    print("rank 4 passes (step-up). A step-DOWN reading would have stopped at rank 2 and rejected only 1.")
    fails += k_b != HAND_B_K

    rng = np.random.default_rng(20261210)
    agree = all(np.array_equal(bh_reject(s, q)[0], sample_bh(np.asarray(s), q)) for s in (SET_A, SET_B))
    for _ in range(2000):
        m_r = int(rng.integers(1, 300))
        p_r = np.where(rng.random(m_r) < 0.3, rng.beta(0.3, 6, m_r), rng.random(m_r))
        agree &= np.array_equal(bh_reject(p_r, q)[0], sample_bh(p_r, q))
    print(f"\nAgreement with repo sample benjamini_hochberg() on sets A, B and 2,000 random sets: {agree}")
    fails += not agree

    print("\nCaveat: BH's original guarantee assumes independent tests [benjamini1995-fdr]; local spatial statistics")
    print("are dependent. See docs/01 for how we report the family, q, and the dependence caveat.")
    print(f"\n{'ALL CHECKS PASS' if fails == 0 else str(fails) + ' FAILURES'}")
    raise SystemExit(1 if fails else 0)


if __name__ == "__main__":
    main()
