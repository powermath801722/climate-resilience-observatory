#!/usr/bin/env python3
"""SYNTHETIC demonstration: how to present a multi-model, multi-scenario projection as a RANGE.

ALL NUMBERS BELOW ARE SYNTHETIC. They are generated with a fixed seed to show the presentation
method only. They are NOT projections for Miami and must never be quoted as such.
Model names "SYN-A".."SYN-H" are fictional. Scenario labels mimic SSP names only to show the layout.

Method shown (climate-data-analysis skill step 7; hawkins2009-uncertainty; deser2010-internal-variability):
  1. Change = model future minus the SAME model's historical run (never minus ERA5 / observations).
  2. Report, per scenario: ensemble size n, median, min-max and (if n >= 5) the 10th-90th percentile of change.
  3. Drop models missing a scenario and report the reduced n.
  3b. Keep scenarios side by side; never pool them into one envelope (SSPs carry no probabilities [riahi2017-ssps]).
  4. Show the wrong way (one model, future minus reanalysis baseline) to make the error visible.
Usage: python3 -I multimodel_range_synthetic.py
"""
import numpy as np

rng = np.random.default_rng(20261210)
models = [f"SYN-{c}" for c in "ABCDEFGH"]
scenarios = ["SSP1-2.6 (synthetic)", "SSP2-4.5 (synthetic)", "SSP5-8.5 (synthetic)"]
scen_shift = {scenarios[0]: 25.0, scenarios[1]: 40.0, scenarios[2]: 60.0}  # synthetic mean change
REANALYSIS_BASELINE = 31.1  # the ERA5 grid-cell 1991-2020 mean from miami_results.json (real), used ONLY in the
                            # "wrong way" demo below to show why model-future minus reanalysis is invalid

# synthetic model historical means: each model has its own bias relative to the reanalysis cell
hist = {m: float(np.round(REANALYSIS_BASELINE + rng.normal(0, 8), 1)) for m in models}
fut = {}
for s in scenarios:
    for m in models:
        if s == scenarios[0] and m in ("SYN-G", "SYN-H"):
            continue  # synthetic gap: two models did not run this scenario
        sens = rng.normal(1.0, 0.25)  # model-to-model response spread
        noise = rng.normal(0, 6)      # internal variability in a 10-year mean
        fut[(m, s)] = float(np.round(hist[m] + scen_shift[s] * sens + noise, 1))

print("SYNTHETIC DATA - presentation method only - not a projection for any place\n")
print("Per-model historical means (synthetic, days/yr):", ", ".join(f"{m} {v}" for m, v in hist.items()))
print()
print(f"{'Scenario':24s} {'n':>2s} {'median':>7s} {'min':>6s} {'max':>6s} {'P10':>6s} {'P90':>6s}   (change, days/yr)")
for s in scenarios:
    ch = np.array([fut[(m, s)] - hist[m] for m in models if (m, s) in fut])
    p10, p90 = (np.percentile(ch, [10, 90]) if ch.size >= 5 else (np.nan, np.nan))
    print(f"{s:24s} {ch.size:2d} {np.median(ch):7.1f} {ch.min():6.1f} {ch.max():6.1f} {p10:6.1f} {p90:6.1f}")
    if ch.size < len(models):
        print(f"{'':24s} note: reduced ensemble, {len(models) - ch.size} models lack this scenario")

# No pooled envelope across scenarios: scenarios are shown side by side, never pooled, because SSPs are not
# forecasts and carry no probabilities [riahi2017-ssps]. A min-max over all model-scenario pairs would imply they do.
print("\nScenarios are shown side by side and never pooled into one envelope (SSPs carry no probabilities).")

print("\nWrong way (do NOT do this): one model's future minus the reanalysis baseline")
m, s = "SYN-F", scenarios[1]  # SYN-F has the largest synthetic historical bias
wrong = fut[(m, s)] - REANALYSIS_BASELINE
right = fut[(m, s)] - hist[m]
print(f"  {m} {s}: future {fut[(m, s)]} - reanalysis {REANALYSIS_BASELINE} = {wrong:.1f}  (mixes model bias into 'change')")
print(f"  {m} {s}: future {fut[(m, s)]} - own historical {hist[m]} = {right:.1f}  (correct delta for this one model)")
print(f"  difference caused purely by model bias: {wrong - right:.1f} days/yr; and one model hides the spread shown above")

print("\nSuggested on-screen wording (for real data; values here are synthetic):")
print("  'Projected change in days with Tmin >= 80 F, 2041-2060 vs 1995-2014, grid cell near Miami: median X days/yr,")
print("   range Y to Z across N models (scenario S). Projection, statistically downscaled, not a forecast.'")
