#!/usr/bin/env python3
"""Landsat C2 L2 ST: DN -> Kelvin -> Celsius, with QA_PIXEL and ST_QA masking, on SYNTHETIC pixel values.

ALL PIXEL VALUES ARE SYNTHETIC (chosen by hand to exercise each rule). No real scene is read.
Constants (confirmed 2026-12-10):
  ST(K) = DN * 0.00341802 + 149.0          USGS Landsat C2 ST page (usgs-landsat-c2-st-page), also the
                                            saved STAC asset metadata: lwir11 scale 0.00341802, offset 149,
                                            unit kelvin, nodata 0, uint16, 30 m grid
  ST_QA (STAC asset 'qa'): kelvin, scale 0.01, nodata -9999, int16 (saved STAC metadata)
  QA_PIXEL bits (Landsat 8-9): 0 fill, 1 dilated cloud, 2 cirrus (high conf), 3 cloud, 4 cloud shadow,
                               5 snow, 6 clear, 7 water, 8-9 cloud confidence, 10-11 shadow conf,
                               12-13 snow/ice conf, 14-15 cirrus conf
                               (https://www.usgs.gov/landsat-missions/landsat-collection-2-quality-assessment-bands)
Project rules applied (remote-sensing skill steps 5-6): mask fill, dilated cloud, cirrus, cloud, shadow, snow, water;
DN 0 -> null; exclude high ST uncertainty. The uncertainty cut-off used here (2.0 K) is a PLACEHOLDER for the
demonstration, not an approved project threshold (open question).
Usage: python3 -I dn_to_celsius_synthetic.py
"""
import numpy as np

SCALE, OFFSET = 0.00341802, 149.0
QA_SCALE, QA_NODATA = 0.01, -9999
UNCERT_MAX_K = 2.0  # PLACEHOLDER, not approved
BITS = {0: "fill", 1: "dilated_cloud", 2: "cirrus", 3: "cloud", 4: "cloud_shadow", 5: "snow", 6: "clear", 7: "water"}
MASK_BITS = [0, 1, 2, 3, 4, 5, 7]

def dn_to_kelvin(dn):
    dn = np.asarray(dn, dtype=np.float64)
    k = dn * SCALE + OFFSET
    return np.where(dn == 0, np.nan, k)          # DN 0 is nodata, never 149 K

def decode(q):
    return [name for b, name in BITS.items() if (int(q) >> b) & 1]

def build_qa(*bits):
    return sum(1 << b for b in bits)

# SYNTHETIC pixels: (label, ST DN, QA_PIXEL value, ST_QA raw)
clear_land = build_qa(6)                          # bit 6 clear only
pixels = [
    ("roof-like hot pixel",        48000, clear_land,             120),
    ("park-like cooler pixel",     44500, clear_land,              95),
    ("road-like pixel",            46800, clear_land,             150),
    ("fill (DN 0)",                    0, build_qa(0),       QA_NODATA),
    ("cloud",                      41000, build_qa(3, 1),          480),
    ("cloud shadow",               43800, build_qa(4),             260),
    ("water (canal)",              44100, build_qa(6, 7),          110),
    ("clear but high uncertainty", 47200, clear_land,             310),
    ("cirrus",                     45500, build_qa(2),             220),
]

print("SYNTHETIC pixel values - demonstration of the conversion and masking rules only\n")
print("Endpoints of the encoding: DN 1 -> %.5f K; DN 65535 (uint16 max) -> %.2f K" % (dn_to_kelvin(1), dn_to_kelvin(65535)))
print(f"{'pixel':28s} {'DN':>6s} {'K':>8s} {'C':>7s} {'ST_QA K':>7s}  QA_PIXEL flags -> decision")
kept = []
for label, dn, qa, stqa in pixels:
    k = float(dn_to_kelvin(dn))
    c = k - 273.15
    unc = np.nan if stqa == QA_NODATA else stqa * QA_SCALE
    flags = decode(qa)
    masked_by = [BITS[b] for b in MASK_BITS if (qa >> b) & 1]
    if np.isnan(k):
        decision = "null (DN 0 nodata)"
    elif masked_by:
        decision = "masked: " + ",".join(masked_by)
    elif not np.isnan(unc) and unc > UNCERT_MAX_K:
        decision = f"masked: ST uncertainty {unc:.2f} K > {UNCERT_MAX_K} K (placeholder)"
    else:
        decision = "KEEP"
        kept.append((label, c, unc))
    ks = "nan" if np.isnan(k) else f"{k:8.2f}"
    cs = "nan" if np.isnan(c) else f"{c:7.2f}"
    us = "nan" if np.isnan(unc) else f"{unc:7.2f}"
    print(f"{label:28s} {dn:6d} {ks:>8s} {cs:>7s} {us:>7s}  {flags} -> {decision}")

# hand check of one conversion
assert abs(float(dn_to_kelvin(48000)) - (48000 * 0.00341802 + 149.0)) < 1e-9
assert abs(48000 * 0.00341802 + 149.0 - 313.06496) < 1e-6
print("\nhand check: DN 48000 -> 48000*0.00341802 + 149.0 = 313.06496 K = 39.91 C  OK")

print(f"\nKept {len(kept)} of {len(pixels)} synthetic pixels (clear-sky land, uncertainty <= {UNCERT_MAX_K} K):")
for label, c, u in kept:
    print(f"  {label:28s} LST {c:6.2f} C, ST_QA uncertainty {u:.2f} K (USGS does not state the confidence level on the page read)")
cs = np.array([c for _, c, _ in kept])
print(f"  mean of kept = {cs.mean():.2f} C (a pixel-count of {len(kept)}; report n and clear fraction with any mean)")
print(f"  clear-pixel fraction of non-fill land pixels = {len(kept)}/{sum(1 for p in pixels if p[1] and not (p[2]>>7)&1)}")
print("\nLabels: Land surface temperature (NOT air temperature); satellite retrieval; synthetic pixels; "
      "uncertainty = per-pixel ST_QA; real accuracy: RMSE about 2.2-2.3 K at non-urban land validation sites "
      "(Landsat 5/7) [malakar2018-landsat-lst]; 0.6-0.7 K only over water; urban and humid error not quantified.")
