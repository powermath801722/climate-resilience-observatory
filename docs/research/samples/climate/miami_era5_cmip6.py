#!/usr/bin/env python3
"""Illustrative pull: Miami (25.77, -80.19) daily temperatures from Open-Meteo.

1. ERA5 reanalysis (archive-api.open-meteo.com, models=era5, ~0.25 deg grid cell)
   for the 1991-2020 normals period and for 2024.
2. One CMIP6 HighResMIP model (MRI_AGCM3_2_S) from climate-api.open-meteo.com:
   its own 1991-2020 run and 2041-2050 (the API serves dates only up to
   2050-12-31; a 2041-2060 request returns "Invalid date").

Counts "hot nights" = days with daily minimum 2 m temperature >= 26.67 C (80 F).
These are GRID-CELL values (reanalysis / model), NOT station observations.
Standard library only. Usage: python3 -I miami_era5_cmip6.py [outdir] [cache_dir]
Note: Open-Meteo free tier has hourly request-weight limits; a 30-year pull is heavy.
"""
import json, sys, time, urllib.request, urllib.parse, urllib.error
from collections import defaultdict
from statistics import mean

UA = {"User-Agent": "climate-observatory-research/0.1"}
LAT, LON = 25.77, -80.19
THRESH_C = 26.67  # 80 F
OUT = sys.argv[1] if len(sys.argv) > 1 else "."
CACHE = sys.argv[2] if len(sys.argv) > 2 else None  # optional dir to cache full raw responses


def get(base, **params):
    url = base + "?" + urllib.parse.urlencode(params)
    import hashlib, os
    cpath = CACHE and os.path.join(CACHE, hashlib.sha1(url.encode()).hexdigest() + ".json")
    if cpath and os.path.exists(cpath):
        return url, json.load(open(cpath))
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(4):  # retry transient connection resets
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                data = json.load(r)
            break
        except urllib.error.HTTPError as e:  # API errors (e.g. invalid date) come back as HTTP 400 JSON
            data = json.load(e)
            break
        except (urllib.error.URLError, ConnectionError):
            if attempt == 3:
                raise
            time.sleep(5 * (attempt + 1))
    time.sleep(0.3)
    if cpath and not data.get("error"):
        json.dump(data, open(cpath, "w"))
    if data.get("error"):
        raise RuntimeError(f"{url}: {data.get('reason')}")
    return url, data


def by_year(daily, var):
    d = defaultdict(list)
    for t, v in zip(daily["time"], daily[var]):
        if v is not None:
            d[int(t[:4])].append(v)
    return d


def hot_nights(daily):
    return {y: sum(v >= THRESH_C for v in vals) for y, vals in by_year(daily, "temperature_2m_min").items()}


def summarise(label, url, data, vars_):
    daily = data["daily"]
    hn = hot_nights(daily)
    years = sorted(hn)
    out = {"label": label, "url": url, "grid_lat": data["latitude"], "grid_lon": data["longitude"],
           "grid_elevation_m": data.get("elevation"), "years": f"{years[0]}-{years[-1]}",
           "n_days": len(daily["time"]),
           "missing_tmin": sum(v is None for v in daily["temperature_2m_min"]),
           "hot_nights_per_year": hn,
           "hot_nights_mean_per_year": round(mean(hn.values()), 1),
           "hot_nights_min_max": [min(hn.values()), max(hn.values())]}
    for v in vars_:
        allv = [x for x in daily[v] if x is not None]
        out[f"mean_{v}_C"] = round(mean(allv), 2)
        jja = [x for t, x in zip(daily["time"], daily[v]) if x is not None and t[5:7] in ("06", "07", "08")]
        out[f"JJA_mean_{v}_C"] = round(mean(jja), 2)
    return out


def trim(data, n=10):
    d = dict(data)
    d["daily"] = {k: v[:n] for k, v in data["daily"].items()}
    d["_note"] = f"trimmed to first {n} days by miami_era5_cmip6.py"
    return d


ARCH = "https://archive-api.open-meteo.com/v1/archive"
CLIM = "https://climate-api.open-meteo.com/v1/climate"
VARS = ["temperature_2m_max", "temperature_2m_min", "apparent_temperature_max", "apparent_temperature_min"]
common = dict(latitude=LAT, longitude=LON, daily=",".join(VARS), timezone="America/New_York", models="era5")

results = []
u, base = get(ARCH, start_date="1991-01-01", end_date="2020-12-31", **common)
results.append(summarise("ERA5 1991-2020", u, base, VARS))
json.dump(trim(base), open(f"{OUT}/sample_era5_1991_2020_trimmed.json", "w"), indent=1)

u, y24 = get(ARCH, start_date="2024-01-01", end_date="2024-12-31", **common)
results.append(summarise("ERA5 2024", u, y24, VARS))
json.dump(trim(y24), open(f"{OUT}/sample_era5_2024_trimmed.json", "w"), indent=1)

CV = ["temperature_2m_max", "temperature_2m_min"]
cc = dict(latitude=LAT, longitude=LON, models="MRI_AGCM3_2_S", daily=",".join(CV))
u, mh = get(CLIM, start_date="1991-01-01", end_date="2020-12-31", **cc)
results.append(summarise("CMIP6 MRI_AGCM3_2_S 1991-2020 (model historical)", u, mh, CV))
try:
    get(CLIM, start_date="2041-01-01", end_date="2060-12-31", **cc)
except Exception as e:  # documents the API limit
    results.append({"label": "CMIP6 2041-2060 request", "error": str(e)})
u, mf = get(CLIM, start_date="2041-01-01", end_date="2050-12-31", **cc)
results.append(summarise("CMIP6 MRI_AGCM3_2_S 2041-2050 (model future)", u, mf, CV))
json.dump(trim(mf), open(f"{OUT}/sample_cmip6_mri_2041_2050_trimmed.json", "w"), indent=1)

# Decadal breakdown and simple OLS trend of the ERA5 baseline hot-night counts
hn = results[0]["hot_nights_per_year"]
dec = {f"{d}-{d+9}": round(mean(hn[y] for y in range(d, d + 10)), 1) for d in (1991, 2001, 2011)}
ys = sorted(hn); xm = mean(ys); vm = mean(hn[y] for y in ys)
slope = sum((y - xm) * (hn[y] - vm) for y in ys) / sum((y - xm) ** 2 for y in ys)
results[0]["hot_nights_decadal_means"] = dec
results[0]["hot_nights_ols_trend_per_decade"] = round(10 * slope, 1)
results[1]["rank_vs_1991_2020"] = f"2024 count {hn_2024} vs 1991-2020 max {max(hn.values())}" if (hn_2024 := results[1]["hot_nights_per_year"][2024]) else None
json.dump(results, open(f"{OUT}/miami_results.json", "w"), indent=1)
for r in results:
    print("==", r["label"])
    for k, v in r.items():
        if k not in ("label", "hot_nights_per_year"):
            print(f"   {k}: {v}")
    if "hot_nights_per_year" in r:
        print("   hot_nights_per_year:", " ".join(f"{y}:{n}" for y, n in sorted(r["hot_nights_per_year"].items())))
