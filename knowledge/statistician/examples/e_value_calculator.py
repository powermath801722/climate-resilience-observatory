#!/usr/bin/env python3
"""
E-value calculator (VanderWeele & Ding 2017, [vanderweele2017-e-value]) with test cases.

The E-value is the minimum strength of association, on the risk-ratio scale, that an unmeasured confounder would need
with BOTH the exposure and the outcome, conditional on measured covariates, to fully explain away an observed association.
It is computed for the point estimate and for the confidence-interval limit closest to the null.

    For RR >= 1:   E = RR + sqrt(RR * (RR - 1))
    For RR <  1:   take RR* = 1 / RR, then apply the same formula
    For the CI:    use the limit closest to 1; if the CI includes 1, E(CI) = 1

What this script does NOT do (and why):
  - It does not convert odds ratios for common outcomes, hazard ratios for common outcomes, or standardised mean
    differences. Those approximations are in the paper's full text, which was not reviewed in this session; they are left
    out rather than coded from memory. Ratios below are treated as risk ratios ONLY under a rare-outcome assumption,
    stated per case.
  - It does not address measurement error or selection bias (record limitation of [vanderweele2017-e-value]).

Run: python3 e_value_calculator.py   (standard library only; no network)
"""
import math


def e_value_point(rr):
    if rr <= 0:
        raise ValueError("risk ratio must be positive")
    r = rr if rr >= 1 else 1.0 / rr
    return r + math.sqrt(r * (r - 1.0))


def e_value_ci(rr, lo, hi):
    """E-value for the CI limit closest to the null (1). Returns 1.0 if the interval includes 1."""
    if not (lo <= rr <= hi):
        raise ValueError("estimate must lie inside its interval")
    if lo <= 1.0 <= hi:
        return 1.0
    closest = lo if rr > 1 else hi
    return e_value_point(closest)


# (label, estimate, lower, upper, expected E point, expected E CI, note)
# Expected values were worked by hand (see knowledge/statistician/docs/05-effect-sizes-sensitivity-evalue.md, table 2).
# The first run (2026-12-10) caught two slips in the hand table (T3 CI, A2); both were re-worked by hand and corrected.
CASES = [
    ("T1 textbook arithmetic, RR 3.9 (no CI)", 3.9, None, None, 7.2630, None,
     "3.9 + sqrt(3.9*2.9) = 3.9 + 3.3630"),
    ("T2 null, RR 1.0", 1.0, 0.8, 1.25, 1.0000, 1.0000, "RR = 1 gives E = 1"),
    ("T3 protective, RR 0.5 (0.4-0.625)", 0.5, 0.4, 0.625, 3.4142, 2.5798,
     "1/0.5 = 2 -> 2 + sqrt(2); CI limit 0.625 -> 1.6 -> 1.6 + sqrt(0.96) = 1.6 + 0.9798"),
    ("T4 CI crosses 1, RR 1.30 (0.95-1.78)", 1.30, 0.95, 1.78, 1.9245, 1.0000,
     "1.3 + sqrt(0.39); CI includes 1 -> 1"),
    ("A1 Irma power loss, 7-day mortality OR 1.25 (1.05-1.48) [skarha2021-irma-nursing-homes-power]",
     1.25, 1.05, 1.48, 1.8090, 1.2791,
     "OR treated as RR ONLY under a rare-outcome assumption (7-day death assumed rare); not verified"),
    ("A2 greenness and all-cause mortality HR 0.96 (0.94-0.97) per 0.1 NDVI [rojasrueda2019-greenspace-mortality-meta]",
     0.96, 0.94, 0.97, 1.2500, 1.2095,
     "HR treated as RR under a rare-outcome assumption; pooled estimate with I2 = 95%"),
]


def main():
    print("E-value calculator - test cases (T*) are arithmetic checks; applied cases (A*) use published estimates")
    print("from bibliography.json records and carry the stated rare-outcome assumption. Standard library only.\n")
    fails = 0
    for label, est, lo, hi, exp_pt, exp_ci, note in CASES:
        e_pt = e_value_point(est)
        ok_pt = abs(e_pt - exp_pt) < 5e-4
        line = f"{label}\n    E(point) = {e_pt:.4f}  expected {exp_pt:.4f}  {'PASS' if ok_pt else 'FAIL'}"
        if lo is not None:
            e_ci = e_value_ci(est, lo, hi)
            ok_ci = abs(e_ci - exp_ci) < 5e-4
            line += f"\n    E(CI)    = {e_ci:.4f}  expected {exp_ci:.4f}  {'PASS' if ok_ci else 'FAIL'}"
            fails += not ok_ci
        fails += not ok_pt
        print(line + f"\n    note: {note}\n")
    # property checks
    for rr in (0.2, 0.5, 0.9, 1.1, 2.0, 5.0):
        assert abs(e_value_point(rr) - e_value_point(1 / rr)) < 1e-12, "symmetry on the ratio scale failed"
        assert e_value_point(rr) >= max(rr, 1 / rr), "E-value must be >= the (inverted) ratio itself"
    print("property checks: E(RR) == E(1/RR); E >= max(RR, 1/RR)  PASS")
    print("\nReading A1: an unmeasured confounder associated with both power loss and 7-day death by a risk ratio of about")
    print("1.81 each (above measured covariates) could explain away the point estimate; about 1.28 each could move the")
    print("lower CI limit to 1. This is not evidence of causation or its absence, and ignores selection (evacuated")
    print("residents excluded) and exposure misclassification (facility-level power status).")
    print(f"\n{'ALL TESTS PASS' if fails == 0 else str(fails) + ' FAILURES'}")
    raise SystemExit(1 if fails else 0)


if __name__ == "__main__":
    main()
