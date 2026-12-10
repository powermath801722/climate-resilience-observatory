#!/usr/bin/env python3
"""Re-derive the ERA5 hot-night summary for Miami from the SAVED sample files (no network).

Inputs (all under docs/research/samples/climate/, produced by miami_era5_cmip6.py on 2026-12-10):
  - sample_era5_1991_2020_trimmed.json, sample_era5_2024_trimmed.json : the first 10 days of each
    ERA5 response (Open-Meteo Historical API, models=era5, local days America/New_York)
  - sample_cmip6_mri_2041_2050_trimmed.json : first 10 days of the CMIP6 MRI_AGCM3_2_S response (GMT days)
  - miami_results.json : per-year hot-night counts and the summaries the original script printed

What this script can and cannot do:
  * The full 30-year daily series is NOT in the repo (only 10-day trims; the full cache stayed in the
    original session). So daily -> annual counts can only be re-run on the 10 saved days.
  * Annual -> decadal means, 1991-2020 mean/min/max, OLS trend and the 2024 rank ARE re-derived here from
    the per-year counts and compared with the stored values.
Data type: ERA5 REANALYSIS GRID-CELL values (served cell 25.75 N, 80.25 W), not station observations.
Hot night: calendar day with daily minimum 2 m air temperature >= 26.67 C (80 F); counts days, not night hours.
Usage: python3 -I hot_nights_decadal_check.py
"""
import json
import math
import pathlib
from statistics import mean

HERE = pathlib.Path(__file__).resolve()
SAMPLES = HERE.parents[3] / "docs" / "research" / "samples" / "climate"
THRESH_C = 26.67
TOL = 0.051  # stored values were rounded to 1 decimal

def load(name):
    return json.loads((SAMPLES / name).read_text())

def hot_nights_by_year(daily):
    out = {}
    for t, v in zip(daily["time"], daily["temperature_2m_min"]):
        if v is None:
            continue
        out.setdefault(int(t[:4]), 0)
        out[int(t[:4])] += v >= THRESH_C
    return out

def check(label, got, stored, tol=TOL):
    ok = abs(got - stored) <= tol
    print(f"  {'OK  ' if ok else 'FAIL'} {label}: recomputed {got} vs stored {stored}")
    return ok

results = load("miami_results.json")
era5, y24 = results[0], results[1]
model_hist, model_fut = results[2], results[4]
all_ok = True

print("1. Daily -> count on the saved 10-day trims (the only daily data in the repo)")
for fname in ("sample_era5_1991_2020_trimmed.json", "sample_era5_2024_trimmed.json",
              "sample_cmip6_mri_2041_2050_trimmed.json"):
    s = load(fname)
    d = s["daily"]
    tmin = [v for v in d["temperature_2m_min"] if v is not None]
    print(f"  {fname}: {len(d['time'])} days {d['time'][0]}..{d['time'][-1]}, tz={s['timezone']}, "
          f"cell=({s['latitude']}, {s['longitude']}), Tmin range {min(tmin)}-{max(tmin)} C, "
          f"hot nights in trim={sum(hot_nights_by_year(d).values())}")
s91 = load("sample_era5_1991_2020_trimmed.json")
all_ok &= check("served ERA5 cell latitude matches miami_results.json", s91["latitude"], era5["grid_lat"], 1e-9)
all_ok &= check("served ERA5 cell longitude matches miami_results.json", s91["longitude"], era5["grid_lon"], 1e-9)
cm = load("sample_cmip6_mri_2041_2050_trimmed.json")
if cm["timezone"] != s91["timezone"]:
    print(f"  NOTE day definitions differ: ERA5 uses {s91['timezone']} days, CMIP6 sample uses {cm['timezone']} days;"
          " counts are not day-for-day comparable (skill climate-data-analysis step 8).")

print("\n2. Annual -> decadal and baseline statistics (ERA5 1991-2020, from stored per-year counts)")
hn = {int(y): n for y, n in era5["hot_nights_per_year"].items()}
years = sorted(hn)
assert years == list(range(1991, 2021)), years
for dec, stored in era5["hot_nights_decadal_means"].items():
    a, b = (int(x) for x in dec.split("-"))
    got = round(mean(hn[y] for y in range(a, b + 1)), 1)
    all_ok &= check(f"decadal mean {dec}", got, stored)
all_ok &= check("1991-2020 mean per year", round(mean(hn.values()), 1), era5["hot_nights_mean_per_year"])
all_ok &= check("1991-2020 minimum", min(hn.values()), era5["hot_nights_min_max"][0], 0)
all_ok &= check("1991-2020 maximum", max(hn.values()), era5["hot_nights_min_max"][1], 0)

xm, ym = mean(years), mean(hn.values())
sxx = sum((y - xm) ** 2 for y in years)
slope = sum((y - xm) * (hn[y] - ym) for y in years) / sxx
all_ok &= check("OLS trend, days per decade", round(10 * slope, 1), era5["hot_nights_ols_trend_per_decade"])
resid = [hn[y] - (ym + slope * (y - xm)) for y in years]
se = math.sqrt(sum(r * r for r in resid) / (len(years) - 2) / sxx)
t_crit = 2.048  # two-sided 95%, df = 28 (standard t table)
r1 = sum(resid[i] * resid[i + 1] for i in range(len(resid) - 1)) / sum(r * r for r in resid)
print(f"  naive 95% interval for trend: {10*(slope - t_crit*se):.1f} to {10*(slope + t_crit*se):.1f} days/decade "
      f"(OLS, assumes independent residuals; lag-1 residual autocorrelation = {r1:.2f}; statistician to review)")

print("\n3. 2024 versus the baseline")
c24 = y24["hot_nights_per_year"]["2024"]
rank = 1 + sum(v > c24 for v in hn.values())
print(f"  2024 count = {c24}; baseline max = {max(hn.values())} ({max(hn, key=hn.get)}); 2024 would rank {rank} of 31")
print(f"  2024 minus 1991-2020 mean = {c24 - mean(hn.values()):.1f}; 2024 minus 2011-2020 mean = "
      f"{c24 - mean(hn[y] for y in range(2011, 2021)):.1f} (the within-baseline trend explains part of the excess)")

print("\n4. Same decadal summary for the single CMIP6 model (model vs its OWN historical run only)")
mh = {int(y): n for y, n in model_hist["hot_nights_per_year"].items()}
mf = {int(y): n for y, n in model_fut["hot_nights_per_year"].items()}
for a in (1991, 2001, 2011):
    print(f"  MRI_AGCM3_2_S {a}-{a+9}: {mean(mh[y] for y in range(a, a + 10)):.1f}")
all_ok &= check("model 2041-2050 mean", round(mean(mf.values()), 1), model_fut["hot_nights_mean_per_year"])
print(f"  model change 2041-2050 minus model 1991-2020 = {mean(mf.values()) - mean(mh.values()):.1f} nights/yr "
      "(ONE model, one run, scenario unconfirmed: illustration only, not a projection)")

print("\nLabels: metric = count of days with Tmin >= 26.67 C; data type = ERA5 reanalysis (sections 1-3), "
      "CMIP6 model (section 4); place = one ~0.25 deg grid cell near Miami; time = local calendar days 1991-2020 "
      "and 2024; uncertainty = naive OLS interval above, threshold sensitivity NOT quantifiable without full daily data.")
print("ALL CHECKS PASSED" if all_ok else "SOME CHECKS FAILED")
