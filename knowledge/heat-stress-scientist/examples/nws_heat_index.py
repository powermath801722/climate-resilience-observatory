#!/usr/bin/env python3
"""NWS heat index (Rothfusz regression with adjustments), implemented from the NWS/WPC page:
   https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml
   (read via Firecrawl on 2026-12-10; page "last modified 12-May-2022"; coefficients copied verbatim)

Inputs: air temperature T in deg F, relative humidity RH in percent (same time step; never a daily-mean RH).
Output: heat index in deg F (an apparent temperature for a reference adult in SHADE).
Reference-person caveat: not an indoor, older-adult, no-AC exposure measure (atmospheric-science.md).

Known limits carried as flags, not silently fixed:
  * The page states the regression "is not valid for extreme temperature and relative humidity conditions
    beyond the range of data considered by Steadman". It gives no numeric bound, so this script only FLAGS
    inputs with RH >= 80% and T > 88 F, an INDICATIVE rule built from the one example lu2022-extended-heat-index
    gives (at 80% RH Steadman's model is defined only for 59-88 F); the true boundary varies with RH. romps2022-heatwaves-underestimated: polynomial can
    underestimate by up to ~10 C (20 F) in severe heat. Use the extended heat index for those cases.
  * Branch rule wording is ambiguous ("the simple formula is computed first and the result averaged with
    the temperature. If this heat index value is 80 degrees F or higher, the full regression ... is applied").
    Reading A (default here): test 0.5*(simple + T) >= 80. Reading B: test simple >= 80.
    Both are computed; cases where they disagree are printed. Resolution is an open question.
Usage: python3 -I nws_heat_index.py
"""
import math

def simple_hi(t, rh):
    return 0.5 * (t + 61.0 + (t - 68.0) * 1.2 + rh * 0.094)

def rothfusz(t, rh):
    return (-42.379 + 2.04901523 * t + 10.14333127 * rh - .22475541 * t * rh - .00683783 * t * t
            - .05481717 * rh * rh + .00122874 * t * t * rh + .00085282 * t * rh * rh
            - .00000199 * t * t * rh * rh)

def adjustment(t, rh):
    if rh < 13 and 80 <= t <= 112:
        return -((13 - rh) / 4) * math.sqrt((17 - abs(t - 95.0)) / 17), "low-RH (subtracted)"
    if rh > 85 and 80 <= t <= 87:
        return ((rh - 85) / 10) * ((87 - t) / 5), "high-RH (added)"
    return 0.0, ""

def heat_index_f(t, rh, reading="A"):
    """Return (HI degF, branch, flags)."""
    s = simple_hi(t, rh)
    test = 0.5 * (s + t) if reading == "A" else s
    flags = []
    if rh >= 80 and t > 88:
        flags.append("beyond Steadman range at high RH (lu2022): use extended heat index")
    if test < 80:
        return s, "simple", flags
    adj, kind = adjustment(t, rh)
    return rothfusz(t, rh) + adj, "rothfusz" + (f"+{kind}" if kind else ""), flags

def f_to_c(f):
    return (f - 32) * 5 / 9

if __name__ == "__main__":
    # Test table. Expected values are recomputed here by hand-expanded arithmetic for selected rows
    # (independent of the function's branching), and branch labels are asserted.
    cases = [  # T degF, RH %, expected branch
        (70, 50, "simple"),
        (80, 40, "simple"),            # simple=79.58, 0.5*(79.58+80)=79.79 < 80
        (85, 90, "rothfusz+high-RH (added)"),
        (90, 70, "rothfusz"),
        (95, 5, "rothfusz+low-RH (subtracted)"),
        (79, 80, "simple"),            # reading A keeps simple (80.4 F); reading B would use the regression
        (92, 75, "rothfusz"),
        (100, 40, "rothfusz"),
        (96, 85, "rothfusz"),
    ]
    print("NWS heat index (Rothfusz + adjustments), source: wpc.ncep.noaa.gov/html/heatindex_equation.shtml")
    print(f"{'T_F':>5} {'RH%':>4} {'HI_F':>7} {'HI_C':>6}  branch / flags")
    fails = 0
    for t, rh, exp_branch in cases:
        hi, br, fl = heat_index_f(t, rh)
        ok = br == exp_branch
        fails += not ok
        print(f"{t:5.0f} {rh:4.0f} {hi:7.1f} {f_to_c(hi):6.1f}  {br}{' FAIL expected ' + exp_branch if not ok else ''}"
              f"{'  [' + '; '.join(fl) + ']' if fl else ''}")

    # Independent arithmetic checks
    s = 0.5 * (70 + 61.0 + (70 - 68.0) * 1.2 + 50 * 0.094)          # = 69.05
    assert abs(heat_index_f(70, 50)[0] - s) < 1e-9 and abs(s - 69.05) < 1e-9
    base = rothfusz(85, 90); adj = ((90 - 85) / 10) * ((87 - 85) / 5)   # = +0.2
    assert abs(heat_index_f(85, 90)[0] - (base + 0.2)) < 1e-9 and abs(adj - 0.2) < 1e-12
    base = rothfusz(95, 5); adj = ((13 - 5) / 4) * math.sqrt((17 - 0) / 17)  # = 2.0 subtracted
    assert abs(heat_index_f(95, 5)[0] - (base - 2.0)) < 1e-9
    print("arithmetic checks: simple branch 69.05 F, high-RH adj +0.20 F, low-RH adj -2.00 F: OK")

    print("\nReading A vs B of the branch rule (cases where they disagree, T 76-84 F, RH 0-100 step 5):")
    diff = []
    for t in range(76, 85):
        for rh in range(0, 101, 5):
            a, b = heat_index_f(t, rh, "A"), heat_index_f(t, rh, "B")
            if a[1] != b[1]:
                diff.append((t, rh, a[0], b[0]))
    print(f"  {len(diff)} disagreeing (T,RH) pairs; largest |A-B| = "
          f"{max(abs(x[2]-x[3]) for x in diff):.2f} F" if diff else "  none")
    for t, rh, a, b in diff[:5]:
        print(f"  T={t} RH={rh}: A={a:.1f} F, B={b:.1f} F")

    print("\nNWS Miami criteria context (weather.gov/mfl/HeatCriteriaChangeBroward2024, read 2026-12-10):")
    print("  Miami-Dade (since 2023) and Broward (from 1 Jul 2024): advisory HI >= 105 F for >= 2 h, warning >= 110 F")
    print("  Palm Beach and other WFO Miami zones: 108 F / 113 F. Experimental; post-2024 status unverified.")
    for t, rh in [(90, 60), (92, 60), (94, 55), (93, 65)]:
        hi = heat_index_f(t, rh)[0]
        tag = ">=110" if hi >= 110 else ">=105" if hi >= 105 else "<105"
        print(f"  T={t} F RH={rh}% -> HI {hi:.1f} F ({tag}; one time step only, criteria need >= 2 h)")
    print("\nRESULT:", "ALL BRANCH TESTS PASSED" if fails == 0 else f"{fails} BRANCH TESTS FAILED")
