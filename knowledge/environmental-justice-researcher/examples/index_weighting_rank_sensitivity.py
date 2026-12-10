#!/usr/bin/env python3
"""Index weighting changes the top-10: a worked example on SYNTHETIC tracts.

ALL DATA HERE ARE SYNTHETIC. No real tract, county or person is described.
Tract ids are fake ("SYN-001" ...). Do not quote any number from this script
as a finding about Miami-Dade, Broward or Palm Beach.

What it shows
1. An SVI-style index: percentile-rank each indicator, sum within themes,
   percentile-rank the theme sums, sum the themes, percentile-rank again
   (the general approach in [flanagan2011-svi] [atsdr2024-svi]; this script
   is an illustration, not the CDC/ATSDR code).
2. Two reasonable weightings of the SAME indicators:
     A  "equal themes": each theme counts equally (SVI-style).
     B  "heat-sensitivity": themes weighted 0.15 / 0.45 / 0.15 / 0.25,
        putting more weight on age and isolation, which heat-health studies
        emphasise [bouchama2007-prognostic] (weights chosen for illustration).
3. How the top-10 changes between A and B (overlap, rank moves, Spearman rho).
4. ACS-style sampling error: synthetic MOEs (90% level), SE = MOE/1.645,
   CV = SE/estimate*100 (U.S. Census Bureau ACS General Handbook 2020, ch. 7-8,
   retrieved 2026-12-10), the project's CV>40% suppression flag
   (docs/research/data-quality-and-provenance.md section 5), and a Monte Carlo
   giving each tract's top-10 membership stability under weighting A
   (resampling around the observed estimates, independent errors assumed).
   Zero estimates still carry sampling error: they get a non-zero synthetic
   MOE (the indicator's median MOE), are flagged "CV undefined" and are counted
   as suppressed. Draws are clipped to the natural limits [0, 100].
5. The index rebuilt with suppressed cells handled: suppressed cells are set
   to missing, each indicator is percentile-ranked among tracts with a usable
   value, and a theme score is the mean of the tract's available indicator
   ranks (identical to the SVI-style sum when nothing is missing).

Run:  python3 index_weighting_rank_sensitivity.py
Needs: Python 3, numpy, pandas. No network. Fixed seed.
"""

import numpy as np
import pandas as pd

SEED = 20261210
N_TRACTS = 60
TOP_K = 10
N_SIM = 2000

rng = np.random.default_rng(SEED)

# ---------------------------------------------------------------- synthetic data
# Indicators (percent of tract population/households), grouped in 4 themes.
THEMES = {
    "socioeconomic": ["pct_poverty", "pct_no_hs_diploma"],
    "age_isolation": ["pct_age65plus", "pct_living_alone_65plus"],
    "language_minority": ["pct_limited_english"],
    "housing_transport": ["pct_mobile_home", "pct_no_vehicle", "pct_renter"],
}
INDICATORS = [v for vs in THEMES.values() for v in vs]

# A latent "deprivation" factor makes indicators correlated, as real ones are;
# age is generated partly independently so the two weightings disagree.
latent = rng.normal(0, 1, N_TRACTS)
age_factor = rng.normal(0, 1, N_TRACTS)


def bounded(mean, sd, load_dep, load_age, lo=0.5, hi=95.0):
    x = mean + sd * (load_dep * latent + load_age * age_factor
                     + np.sqrt(max(1e-9, 1 - load_dep**2 - load_age**2))
                     * rng.normal(0, 1, N_TRACTS))
    return np.clip(x, lo, hi)


est = pd.DataFrame({
    "tract": [f"SYN-{i:03d}" for i in range(1, N_TRACTS + 1)],
    "pct_poverty": bounded(16, 8, 0.8, -0.1),
    "pct_no_hs_diploma": bounded(14, 7, 0.75, 0.0),
    "pct_age65plus": bounded(18, 8, -0.1, 0.85),
    "pct_living_alone_65plus": bounded(8, 4, 0.2, 0.75),
    "pct_limited_english": bounded(15, 9, 0.6, -0.2),
    "pct_mobile_home": bounded(3, 3, 0.4, 0.3, lo=0.0),
    "pct_no_vehicle": bounded(9, 6, 0.7, 0.1),
    "pct_renter": bounded(45, 15, 0.6, -0.3, lo=5.0),
}).set_index("tract")

# Synthetic 90% MOEs. Small subgroups (living alone 65+, mobile homes) get
# relatively larger MOEs, as small ACS cells do.
rel_moe = {
    "pct_poverty": 0.35, "pct_no_hs_diploma": 0.40, "pct_age65plus": 0.25,
    "pct_living_alone_65plus": 0.70, "pct_limited_english": 0.45,
    "pct_mobile_home": 1.10, "pct_no_vehicle": 0.60, "pct_renter": 0.20,
}
moe = pd.DataFrame({v: est[v] * rel_moe[v] * rng.uniform(0.7, 1.3, N_TRACTS)
                    for v in INDICATORS}, index=est.index)

# ---------------------------------------------------------------- index builder
WEIGHTS_A = {"socioeconomic": 0.25, "age_isolation": 0.25,
             "language_minority": 0.25, "housing_transport": 0.25}
WEIGHTS_B = {"socioeconomic": 0.15, "age_isolation": 0.45,
             "language_minority": 0.15, "housing_transport": 0.25}


def pct_rank(s: pd.Series) -> pd.Series:
    """Percentile rank in [0, 1], SVI-style: (rank - 1) / (n - 1).
    Missing values stay missing; n counts only non-missing values."""
    return (s.rank(method="min") - 1) / (s.notna().sum() - 1)


def build_index(values: pd.DataFrame, theme_weights: dict) -> pd.Series:
    """Theme score = percentile rank of the mean of available indicator ranks
    (same ordering as the SVI-style sum when no cell is missing)."""
    theme_scores = {}
    for theme, vars_ in THEMES.items():
        ranks = pd.concat([pct_rank(values[v]) for v in vars_], axis=1)
        theme_scores[theme] = pct_rank(ranks.mean(axis=1, skipna=True))
    overall = sum(theme_weights[t] * theme_scores[t] for t in THEMES)
    return pct_rank(overall)


idx_a = build_index(est, WEIGHTS_A)
idx_b = build_index(est, WEIGHTS_B)

rank_a = idx_a.rank(ascending=False, method="min").astype(int)
rank_b = idx_b.rank(ascending=False, method="min").astype(int)
top_a = set(rank_a[rank_a <= TOP_K].index)
top_b = set(rank_b[rank_b <= TOP_K].index)


def spearman(x: pd.Series, y: pd.Series) -> float:
    rx, ry = x.rank(), y.rank()
    return float(np.corrcoef(rx, ry)[0, 1])


# ---------------------------------------------------------------- ACS error
# A zero estimate is not error-free. Give it a non-zero synthetic MOE (the
# indicator's median MOE across tracts with a non-zero estimate).
zero = est == 0
for v in INDICATORS:
    if zero[v].any():
        moe.loc[zero[v], v] = moe.loc[~zero[v], v].median()
se = moe / 1.645
cv = (se / est * 100.0).where(~zero)          # CV undefined where estimate is 0
cv_undefined = zero
cv_flag_over40 = (cv > 40)
cv_flag_30to40 = ((cv > 30) & (cv <= 40))
suppressed = cv_flag_over40 | cv_undefined     # both are suppressed

# Monte Carlo: redraw each estimate from Normal(est, SE), clipped to the
# natural limits [0, 100] of a percentage, rebuild index A, count how often
# each tract lands in the top 10.
# (Independence between indicators is assumed: a simplification; the Census
# handbook notes approximation formulas ignore covariance too.)
in_top = pd.Series(0, index=est.index, dtype=int)
for _ in range(N_SIM):
    draw = pd.DataFrame(np.clip(rng.normal(est.values, se.values), 0, 100),
                        index=est.index, columns=est.columns)
    r = build_index(draw, WEIGHTS_A).rank(ascending=False, method="min")
    in_top += (r <= TOP_K).astype(int)
p_top = in_top / N_SIM

# Index A rebuilt with suppressed cells set to missing.
idx_a_supp = build_index(est.mask(suppressed), WEIGHTS_A)
rank_a_supp = idx_a_supp.rank(ascending=False, method="min").astype(int)
top_a_supp = set(rank_a_supp[rank_a_supp <= TOP_K].index)

# ---------------------------------------------------------------- report
pd.set_option("display.width", 120)
print("SYNTHETIC DATA - illustrative only; no real tracts.")
print(f"seed={SEED}  tracts={N_TRACTS}  top_k={TOP_K}  monte_carlo_draws={N_SIM}")
print()
print("Theme weights A (equal themes):     ", WEIGHTS_A)
print("Theme weights B (heat-sensitivity): ", WEIGHTS_B)
print()

table = pd.DataFrame({
    "rank_A": rank_a, "rank_B": rank_b,
    "move_A_to_B": rank_a - rank_b,
    "rank_A_supp": rank_a_supp,
    "stab_A": p_top.round(3),
})
union = sorted(top_a | top_b | top_a_supp, key=lambda t: (rank_a[t], rank_b[t]))
print("Tracts in the top 10 under A, B or A with suppressed cells handled.")
print("rank_A_supp = rank under A after suppressed cells (CV > 40% or CV undefined) are set")
print("missing; stab_A = top-10 membership stability (share of draws in the top 10 under A;")
print("resampling around observed estimates, independent errors assumed):")
print(table.loc[union].to_string())
print()
print(f"Top-10 overlap A vs B: {len(top_a & top_b)} of {TOP_K}")
print(f"Only in A: {sorted(top_a - top_b)}")
print(f"Only in B: {sorted(top_b - top_a)}")
print(f"Spearman rho between full rankings A and B: {spearman(idx_a, idx_b):.3f}")
moves = (rank_a - rank_b).abs()
print(f"Median absolute rank move A->B: {moves.median():.1f}; max: {moves.max()} "
      f"({moves.idxmax()})")
print()
print("ACS-style sampling error (synthetic MOEs at 90%):")
print(f"  cells with CV > 40% (project rule: suppress): {int(cv_flag_over40.values.sum())} of {est.size}")
print(f"  cells with estimate 0, 'CV undefined' (suppressed): {int(cv_undefined.values.sum())}")
print(f"  total suppressed cells: {int(suppressed.values.sum())} of {est.size}")
print(f"  cells with 30% < CV <= 40% (show with warning): {int(cv_flag_30to40.values.sum())}")
print("  suppressed cells by indicator:")
print(suppressed.sum().to_string())
stable = p_top[p_top >= 0.9]
print()
print(f"Tracts with top-10 membership stability >= 0.900 under A: {len(stable)} -> {sorted(stable.index)}")
print(f"Tracts with stability between 0.100 and 0.900 (membership uncertain): "
      f"{int(((p_top > 0.1) & (p_top < 0.9)).sum())}")
print()
print(f"Top-10 overlap A (all cells) vs A (suppressed cells handled): {len(top_a & top_a_supp)} of {TOP_K}")
print(f"Only in A (all cells): {sorted(top_a - top_a_supp)}")
print(f"Only in A (suppressed handled): {sorted(top_a_supp - top_a)}")
print(f"Spearman rho, A vs A (suppressed handled): {spearman(idx_a, idx_a_supp):.3f}")
print()
print("Reading: both weightings are defensible, yet they disagree on part of the top 10,")
print("and ACS sampling error alone makes several top-10 memberships uncertain.")
print("Suppression policy changes the list too (here every mobile-home cell is suppressed,")
print("so that indicator drops out). Show both rankings and the membership stability;")
print("never present one list as 'the most vulnerable tracts'.")
