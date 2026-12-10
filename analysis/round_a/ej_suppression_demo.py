#!/usr/bin/env python3
"""
Which tracts does a CV > 40% suppression rule remove? A SYNTHETIC demonstration (statistician, 2026-12-10).

!!! SYNTHETIC DATA ONLY. 600 invented tracts with invented shares, denominators and sampling error. Nothing here
!!! describes Miami-Dade, Broward, Palm Beach or any real ACS table. Do not quote any output as a finding.

Why this exists: the environmental-justice demo
knowledge/environmental-justice-researcher/examples/index_weighting_rank_sensitivity.py sets every synthetic MOE
proportional to its estimate (moe = est * rel_moe * U(0.7, 1.3)). Each indicator's CV is then independent of the
tract's value and of its denominator, so CV > 40% suppression falls at random within an indicator (auditor finding
EJ-M1; handed to the statistician in the EJ revision record). That file is outside the statistician's paths and is
not edited. This script shows the alternative.

Error model used here (an approximation, stated, not the ACS replicate-weight method):
  true share p in (0, 1); denominator D (housing units, households, or persons, as the indicator defines);
  sampling SE of the share   se(p) = sqrt(DEFF * p * (1 - p) / (F * D))
  published estimate         p_hat = clip(p + se(p) * N(0, 1), 0, 1)
  published SE               se_hat = sqrt(DEFF * p_hat * (1 - p_hat) / (F * D))   (from the estimate, as published)
  CV = se_hat / p_hat; suppress if CV > 0.40 or p_hat = 0 ("CV undefined"), as in the project rule
  (data-quality-and-provenance.md section 5) and in the EJ demo.
F (effective sampling fraction) and DEFF (design effect) are INVENTED constants, not ACS values. Under this model
CV = sqrt(DEFF * (1 - p) / (p * F * D)): it falls as the share p rises and as the denominator D rises. Whether real
ACS tract CVs behave this way is a hypothesis to test on real tracts at V11 (design-review), not a finding.

Shown for four invented indicators, two of them heat-relevant small groups (mobile-home share of housing units;
share of households that are one person aged 65+ living alone) and two larger ones (renter share; poverty share):
  1. suppressed share by indicator, under this model and under the EJ demo's proportional model;
  2. suppression by fifth of the TRUE share, and by third of the denominator;
  3. for the small-group indicators: how many tracts with a high true share are suppressed, and what share of the
     subgroup (people or units) lives in suppressed tracts.

Run:  python3 -B analysis/round_a/ej_suppression_demo.py   (numpy only; no network; seconds)
Output saved beside this file as ej_suppression_demo_output.txt.
May be used for: showing that suppression under a share-dependent error model is not random with respect to level
or denominator. May NOT be used for: any statement about South Florida tracts or real ACS error rates.
"""
import sys

import numpy as np

SEED = 20261210
N = 600
F = 0.08        # invented effective sampling fraction
DEFF = 1.5      # invented design effect
CV_MAX = 0.40
# rel_moe constants copied from the EJ demo (lines 84-88 on 2026-12-10) for the matching indicators; under that model
# CV = rel_moe * U(0.7, 1.3) / 1.645 whatever the estimate. "alone_65plus" uses pct_living_alone_65plus.
EJ_REL_MOE = {"mobile_home": 1.10, "alone_65plus": 0.70, "renter": 0.20, "poverty": 0.35}
HIGH = {"mobile_home": 0.10, "alone_65plus": 0.15}   # invented "high share" cut-offs for item 3


def main():
    rng = np.random.default_rng(SEED)
    print("=" * 100)
    print("SYNTHETIC DATA ONLY - 600 invented tracts; not Miami-Dade, Broward, Palm Beach or any real ACS table.")
    print("=" * 100)
    print(f"SEED = {SEED}; tracts = {N}; F (invented sampling fraction) = {F}; DEFF (invented) = {DEFF}; "
          f"suppress if CV > {CV_MAX:.0%} or estimate = 0")
    print(f"numpy {np.__version__}; Python {sys.version.split()[0]}")

    housing_units = np.round(np.exp(rng.normal(np.log(1600), 0.45, N)))
    households = np.round(housing_units * rng.uniform(0.80, 0.95, N))
    persons = np.round(households * rng.uniform(2.2, 3.0, N))
    # invented true shares: two skewed small groups, two larger ones
    true = {
        "mobile_home": np.clip(rng.lognormal(np.log(0.01), 1.3, N), 0.0005, 0.85),
        "alone_65plus": np.clip(rng.lognormal(np.log(0.09), 0.5, N), 0.005, 0.5),
        "renter": np.clip(rng.beta(3, 4, N), 0.02, 0.98),
        "poverty": np.clip(rng.beta(2, 9, N), 0.01, 0.9),
    }
    denom = {"mobile_home": housing_units, "alone_65plus": households, "renter": households, "poverty": persons}
    denom_name = {"mobile_home": "housing units", "alone_65plus": "households", "renter": "households",
                  "poverty": "persons"}

    res = {}
    for k, p in true.items():
        D = denom[k]
        se = np.sqrt(DEFF * p * (1 - p) / (F * D))
        p_hat = np.clip(p + se * rng.standard_normal(N), 0.0, 1.0)
        se_hat = np.sqrt(DEFF * p_hat * (1 - p_hat) / (F * D))
        with np.errstate(divide="ignore", invalid="ignore"):
            cv = np.where(p_hat > 0, se_hat / p_hat, np.inf)
        supp = cv > CV_MAX
        # EJ demo model: MOE proportional to the estimate -> CV independent of level and denominator
        cv_prop = EJ_REL_MOE[k] / 1.645 * rng.uniform(0.7, 1.3, N)   # the EJ demo's rel_moe, converted to CV
        supp_prop = (cv_prop > CV_MAX) | (p_hat == 0)
        res[k] = dict(p=p, D=D, p_hat=p_hat, cv=cv, supp=supp, supp_prop=supp_prop)

    print("\n1. Share of tracts suppressed, by indicator")
    print("   indicator      denominator     share-dependent SE (this script)   MOE proportional to estimate (EJ demo)")
    for k, r in res.items():
        print(f"   {k:13s}  {denom_name[k]:14s}  {r['supp'].mean():8.3f}                           "
              f"{r['supp_prop'].mean():8.3f}")
    print("   (Proportional model: the EJ demo's rel_moe per indicator, CV = rel_moe x U(0.7, 1.3) / 1.645.)")

    print("\n2a. Share suppressed by fifth of the TRUE share (1 = lowest true share)")
    print("   indicator      model            Q1     Q2     Q3     Q4     Q5")
    for k, r in res.items():
        g = np.minimum((np.argsort(np.argsort(r["p"])) * 5) // N, 4)
        for lab, s in (("share-dependent", r["supp"]), ("proportional", r["supp_prop"])):
            row = "  ".join(f"{s[g == j].mean():5.3f}" for j in range(5))
            print(f"   {k:13s}  {lab:15s}  {row}")

    print("\n2b. Share suppressed by third of the denominator (1 = smallest), share-dependent model")
    print("   indicator      T1     T2     T3")
    for k, r in res.items():
        t = np.minimum((np.argsort(np.argsort(r["D"])) * 3) // N, 2)
        print(f"   {k:13s}  " + "  ".join(f"{r['supp'][t == j].mean():5.3f}" for j in range(3)))

    print("\n3. Small-group indicators: what suppression removes (share-dependent model)")
    for k in ("mobile_home", "alone_65plus"):
        r = res[k]
        units = r["p"] * r["D"]
        hi = r["p"] >= HIGH[k]
        print(f"   {k}: tracts suppressed {int(r['supp'].sum())} of {N}; mean TRUE share suppressed "
              f"{r['p'][r['supp']].mean():.3f} vs kept {r['p'][~r['supp']].mean():.3f}")
        print(f"      tracts with true share >= {HIGH[k]:.2f} (invented cut-off): {int(hi.sum())}; of these suppressed "
              f"{int((hi & r['supp']).sum())}")
        print(f"      share of the subgroup ({denom_name[k]} counted) living in suppressed tracts: "
              f"{units[r['supp']].sum() / units.sum():.3f}")
    print("\n   Reading: under a share-dependent error model, suppression is concentrated in the small-group indicators,")
    print("   in low-share tracts and in small-denominator tracts; under the proportional model it is flat across")
    print("   share fifths. A tract dropped for CV is therefore not a random tract, and an index rebuilt without it")
    print("   is not an unbiased version of the full index. Real ACS behaviour must be checked at V11.")
    print("\nSYNTHETIC DATA ONLY - none of these numbers describe a real place.")


if __name__ == "__main__":
    main()
