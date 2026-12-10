#!/usr/bin/env python3
"""Present value of a SYNTHETIC tree-planting programme across discount rates.

ALL NUMBERS HERE ARE SYNTHETIC. They are not costs or benefits of any real
programme in Miami-Dade, Broward or Palm Beach, and no Florida dollar cost of
heat exists to calibrate them (docs/research/scientific-uncertainty.md s.4).
The shape (costs up front, benefits rising as canopy matures) is the point:
it is why long-lived canopy results can change sign across plausible discount
rates (docs/research/environmental-economics.md, "Discount rate").

Programme (SYNTHETIC, constant price-year dollars, real terms):
  - 1,000 trees planted in year 0 at $400 each (purchase + planting).
  - Establishment care $60/tree/yr in years 1-3; routine care $25/tree/yr after.
  - Annual survival 97% (losses include storms; South Florida hurricane
    risk to canopy is not captured by published tree-value studies
    [mcdonald2024-tree-inequality]).
  - Monetised benefit per SURVIVING tree rises logistically from ~$0 to
    $95/yr at maturity (midpoint year 12). This single line stands in for
    cooling, energy and health co-benefits; a real panel would itemise them
    and state any VSL used.
  - Horizon 40 years; no residual value.
  - Price year: constant SYNTHETIC "year-0 dollars" (no real price year; a
    real panel states "[year] dollars, real, deflated with [index]").
  - The benefit line is a SYNTHETIC lump with NO VSL basis: no avoided deaths
    are modelled, so no VSL axis is run here (methods/01 asks for one).

Timing convention: year-0 flows (planting) are undiscounted; every later flow
is an end-of-year flow discounted by (1 + r) ** t for year t.

Reports NPV at 1%..7% real, the internal rate of return (the rate where the
sign changes), the share of PV benefits arriving after year 20, benefits
+/-30% at every rate, and annual survival 95% / 97% / 99% at 2%.

Run:  python3 tree_programme_pv_discount_sensitivity.py
Needs: Python 3, numpy. No network. Deterministic.
"""

import numpy as np

N_TREES = 1000
PLANT_COST = 400.0
EST_CARE, EST_YEARS = 60.0, 3
ROUTINE_CARE = 25.0
SURVIVAL = 0.97
BENEFIT_MATURE = 95.0
MIDPOINT, STEEPNESS = 12.0, 0.35
HORIZON = 40

years = np.arange(HORIZON + 1)
alive = N_TREES * SURVIVAL ** years
per_tree_benefit = BENEFIT_MATURE / (1 + np.exp(-STEEPNESS * (years - MIDPOINT)))
per_tree_benefit[0] = 0.0

costs = np.zeros(HORIZON + 1)
costs[0] = N_TREES * PLANT_COST
care = np.where(years <= EST_YEARS, EST_CARE, ROUTINE_CARE)
costs[1:] += alive[1:] * care[1:]
benefits = alive * per_tree_benefit
net = benefits - costs


def flows_for_survival(surv):
    a = N_TREES * surv ** years
    c = np.zeros(HORIZON + 1)
    c[0] = N_TREES * PLANT_COST
    c[1:] += a[1:] * care[1:]
    return c, a * per_tree_benefit


def pv(flows, r):
    return float(np.sum(flows / (1 + r) ** years))


def irr(flows, lo=-0.5, hi=0.5, tol=1e-10):
    f = lambda r: pv(flows, r)
    if f(lo) * f(hi) > 0:
        return float("nan")
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(lo) * f(mid) <= 0:
            hi = mid
        else:
            lo = mid
        if hi - lo < tol:
            break
    return (lo + hi) / 2


print("SYNTHETIC PROGRAMME - illustrative only; not a cost estimate for any real place.")
print(f"trees={N_TREES}  horizon={HORIZON} yr  survival={SURVIVAL:.0%}/yr  "
      f"undiscounted costs=${costs.sum():,.0f}  undiscounted benefits=${benefits.sum():,.0f}")
print("dollars: constant SYNTHETIC year-0 dollars, real (no real price year)")
print("timing: year-0 flows undiscounted; later flows end-of-year, discounted by (1+r)^t")
print("benefits: one SYNTHETIC lump per tree; no VSL basis, so no VSL sensitivity is run")
print()
print(f"{'rate':>5} {'PV costs':>12} {'PV benefits':>12} {'NPV':>12} {'B/C':>6} {'PVben yr>20':>12}")
for pct in range(1, 8):
    r = pct / 100
    pc, pb = pv(costs, r), pv(benefits, r)
    late = float(np.sum((benefits / (1 + r) ** years)[years > 20])) / pb
    sign = "+" if pb - pc >= 0 else "-"
    print(f"{pct:>4}% {pc:>12,.0f} {pb:>12,.0f} {pb - pc:>12,.0f} {pb / pc:>6.2f} {late:>11.0%}  {sign}")

r_star = irr(net)
print()
print(f"internal rate of return (NPV = 0): {r_star:.2%}")
print("NPV is positive below that rate and negative above it.")
print()
# One-way sensitivity on the benefit line at the 2% central rate
# (2%: median risk-free SDR found broadly acceptable by experts [drupp2018-discounting-disentangled]).
for mult in (0.7, 1.0, 1.3):
    print(f"at 2%, benefits x{mult:.1f}: NPV = ${pv(benefits * mult, 0.02) - pv(costs, 0.02):,.0f}")
print()
print("Benefits +/-30% at every rate (NPV, $):")
print(f"{'rate':>5} {'x0.7':>12} {'x1.0':>12} {'x1.3':>12}")
for pct in range(1, 8):
    r = pct / 100
    row = [pv(benefits * m, r) - pv(costs, r) for m in (0.7, 1.0, 1.3)]
    print(f"{pct:>4}% " + " ".join(f"{v:>12,.0f}" for v in row))
print()
for surv in (0.95, 0.97, 0.99):
    c_s, b_s = flows_for_survival(surv)
    print(f"at 2%, annual survival {surv:.0%}: NPV = ${pv(b_s, 0.02) - pv(c_s, 0.02):,.0f}; "
          f"IRR {irr(b_s - c_s):.2%}")
print()
print("Reading: the same SYNTHETIC programme passes at low rates and fails at high ones,")
print("because costs come first and benefits arrive as canopy matures. Always show the rate,")
print("the sensitivity range and the sign change; never a single NPV.")
