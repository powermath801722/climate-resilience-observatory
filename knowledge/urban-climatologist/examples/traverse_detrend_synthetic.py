#!/usr/bin/env python3
"""SYNTHETIC mobile-traverse detrending demonstration.

STATUS: PROPOSED METHOD, STATISTICIAN TO APPROVE (in-situ-sensing skill step 5). Not approved for use.
ALL DATA ARE SYNTHETIC (fixed seed). No place, sensor or date here is real.

Problem: a car or bicycle traverse samples different places at different times, so the evening cooling
of the whole region (time) is confounded with real differences between places (space). If you map raw
readings, the start of the route looks hot and the end looks cool even if they are identical.

Approaches compared:
  0. Raw readings (no correction)                                      - wrong, shown for contrast
  1. Fixed-reference detrending: T_adj(x) = T_obs(x,t) - [T_ref(t) - T_ref(t0)], t0 = common reference time,
     using a fixed station sampled every minute
  2. Loop-closure linear detrending: route starts and ends at the same point; assume the background changed
     linearly between the two visits and remove that line (no fixed station needed)
Truth is known here because the data are synthetic, so we can score each approach (RMSE vs truth).
Usage: python3 -I traverse_detrend_synthetic.py
"""
import numpy as np

rng = np.random.default_rng(42)
N = 61                                  # one reading per minute, 60-minute traverse
t = np.arange(N)                        # minutes after start (t0 = 0)
# synthetic background regional cooling after sunset: non-linear (faster early), about -1.6 C over the hour
background = 30.0 - 1.6 * (1 - np.exp(-t / 35.0)) / (1 - np.exp(-60 / 35.0))
# synthetic "true" spatial anomaly along the route (C): segments imitating different urban forms
true_anom = np.zeros(N)
true_anom[5:15] = 1.2     # dense, low-canopy segment (synthetic)
true_anom[20:30] = -0.8   # park / high-canopy segment (synthetic)
true_anom[38:48] = 0.6    # parking lots (synthetic)
true_anom[55:] = 0.0      # back at start point (loop closes)
sensor_noise = rng.normal(0, 0.15, N)
obs = background + true_anom + sensor_noise
# fixed reference station: same background + its own small noise, no spatial anomaly (it does not move)
ref = background + rng.normal(0, 0.05, N)

def score(name, est):
    a = est - est.mean()                # compare anomalies (relative pattern), since absolute level differs
    b = true_anom - true_anom.mean()
    rmse = float(np.sqrt(np.mean((a - b) ** 2)))
    r = float(np.corrcoef(a, b)[0, 1])
    print(f"  {name:38s} RMSE vs true anomaly {rmse:5.2f} C   correlation {r:5.2f}")
    return rmse

print("SYNTHETIC traverse - PROPOSED METHOD, STATISTICIAN TO APPROVE\n")
print(f"Background change over traverse (synthetic): {background[-1] - background[0]:+.2f} C in {N-1} min")
print(f"True anomaly range: {true_anom.min():+.1f} to {true_anom.max():+.1f} C; sensor noise sd 0.15 C\n")

adj_fixed = obs - (ref - ref[0])                                     # approach 1
slope = (obs[-1] - obs[0]) / (t[-1] - t[0])                          # approach 2 (loop closure)
adj_loop = obs - slope * t

r0 = score("0 raw (no detrending)", obs)
r1 = score("1 fixed-reference detrending", adj_fixed)
r2 = score("2 loop-closure linear detrending", adj_loop)

print("\nSegment means (C, anomaly relative to route mean):")
segs = {"dense (5-14)": slice(5, 15), "park (20-29)": slice(20, 30), "lots (38-47)": slice(38, 48)}
print(f"  {'segment':14s} {'truth':>6s} {'raw':>6s} {'fixed':>6s} {'loop':>6s}")
for k, sl in segs.items():
    vals = [v[sl].mean() - v.mean() for v in (true_anom, obs, adj_fixed, adj_loop)]
    print(f"  {k:14s} " + " ".join(f"{x:6.2f}" for x in vals))

print("\nReading the result:")
print("  - Raw readings mix the evening cooling into the map; the fixed-reference method removes it best here")
print("    because the synthetic background is non-linear and the reference sees it minute by minute.")
print("  - Loop closure assumes linear change; its error grows when cooling is non-linear (as simulated).")
print("  - Both assume the reference/background is spatially uniform; a sea-breeze front crossing the route")
print("    mid-traverse would violate that (not simulated). Reference siting must be named and justified.")
print("  - Result describes ONE synthetic evening; real campaigns sample few, clear, calm days.")
