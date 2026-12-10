#!/usr/bin/env python3
"""Step 10 interview (Round A), climatologist: hot-night counts for Miami from cached Open-Meteo responses.

Data type: REAL cached API responses (no synthetic data, no network access in this script).
  - era5_miami_1991_2020.json, era5_miami_2025.json : ERA5 reanalysis grid cell (Open-Meteo archive API)
  - cmip6_mri_miami_1991_2020.json, cmip6_mri_miami_2041_2050.json : ONE CMIP6 HighResMIP model (MRI_AGCM3_2_S),
    one realisation, via the Open-Meteo Climate API. The forcing scenario is NOT confirmed (see sidecars).
  - cmip6_mri_miami_2051_2060_attempt.json : HTTP 400 "Invalid date"; no data.
Metric: count of local calendar days per year with daily minimum 2 m air temperature >= 80 F (26.67 C).
Uses only the Python standard library.

Run (from the repository root):
    python3 -I docs/research/interviews/round-a/climatologist/hot_nights_step10.py \
        data/raw/open-meteo/step10 > docs/research/interviews/round-a/climatologist/hot_nights_step10_output.txt

May be used for: an illustration of the method and of the size of the reanalysis/model difference at one grid cell.
May NOT be used for: a station statement, a neighbourhood statement, a forecast, a projection range, or attribution.
Checks SHA-256 of every body against its provenance sidecar before computing.
"""
import hashlib
import json
import os
import sys
from collections import defaultdict

DATA = sys.argv[1] if len(sys.argv) > 1 else "data/raw/open-meteo/step10"
THRESH_C = (80.0 - 32.0) * 5.0 / 9.0  # 26.666...; data are reported to 0.1 C, so >= 26.67 and >= 80 F agree
THRESHOLDS = [26.0, 26.67, 27.0]       # headline is 26.67 (80 F); the others are the sensitivity test
T_CRIT_95_DF28 = 2.048                 # two-sided 95% Student t, 28 df (30 annual values, OLS with 2 params)


def load(name):
    with open(os.path.join(DATA, name + ".json"), "rb") as fh:
        raw = fh.read()
    with open(os.path.join(DATA, name + ".meta.json")) as fh:
        meta = json.load(fh)
    ok = hashlib.sha256(raw).hexdigest() == meta["sha256_body"]
    return json.loads(raw), meta, ok


def mean(xs):
    return sum(xs) / len(xs)


def sd(xs):
    m = mean(xs)
    return (sum((x - m) ** 2 for x in xs) / (len(xs) - 1)) ** 0.5


def median(xs):
    s = sorted(xs)
    n = len(s)
    return s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2


def per_year(d, var, thr):
    """Return {year: (count_days_ge_thr, n_days_present, n_days_in_file)}."""
    out = defaultdict(lambda: [0, 0, 0])
    for t, v in zip(d["daily"]["time"], d["daily"][var]):
        y = int(t[:4])
        out[y][2] += 1
        if v is not None:
            out[y][1] += 1
            if v >= thr - 1e-9:
                out[y][0] += 1
    return out


def season_mean(d, var, months):
    xs = [v for t, v in zip(d["daily"]["time"], d["daily"][var]) if v is not None and int(t[5:7]) in months]
    return mean(xs), len(xs)


def ols_slope_per_decade(years, counts):
    xm, ym = mean(years), mean(counts)
    sxx = sum((x - xm) ** 2 for x in years)
    b = sum((x - xm) * (y - ym) for x, y in zip(years, counts)) / sxx
    a = ym - b * xm
    res = [y - (a + b * x) for x, y in zip(years, counts)]
    s2 = sum(r * r for r in res) / (len(years) - 2)
    se = (s2 / sxx) ** 0.5
    r0 = sum(r * r for r in res)
    lag1 = sum(res[i] * res[i + 1] for i in range(len(res) - 1)) / r0
    return b * 10, se * 10, lag1


def rank_desc(value, others):
    return 1 + sum(1 for o in others if o > value)


def main():
    files = ["era5_miami_1991_2020", "era5_miami_2025", "cmip6_mri_miami_1991_2020", "cmip6_mri_miami_2041_2050"]
    D = {}
    print("SCRIPT hot_nights_step10.py  data=%s  python-stdlib-only" % DATA)
    print("Metric: days per year with daily Tmin (2 m air temperature) >= 80 F = %.2f C (headline); local calendar days" % 26.67)
    print()
    print("== 1. Provenance and integrity")
    for n in files:
        d, m, ok = load(n)
        D[n] = d
        print("%-30s sha256_matches_sidecar=%s  http=%s  retrieved=%s" % (n, ok, m["http_status"], m["retrieved_at_utc"]))
        print("   url: %s" % m["request_url"])
        print("   requested=(%s,%s)  served=(%s,%s)  elev=%s m  tz=%s  units=%s" % (
            m["requested_latitude"], m["requested_longitude"], m["returned_latitude"], m["returned_longitude"],
            m["returned_elevation_m"], m["timezone_returned"], d["daily_units"]["temperature_2m_min"]))
        if not ok:
            print("   !! CHECKSUM MISMATCH: stop"); sys.exit(1)
    a, am, _ = None, None, None
    raw = open(os.path.join(DATA, "cmip6_mri_miami_2051_2060_attempt.json")).read()
    am = json.load(open(os.path.join(DATA, "cmip6_mri_miami_2051_2060_attempt.meta.json")))
    print("%-30s http=%s body=%s" % ("cmip6_mri_miami_2051_2060_attempt", am["http_status"], raw.strip()))
    print("   url: %s" % am["request_url"])
    print("   => no 2051-2060 data exist in this analysis. Only 2041-2050 is available from this API.")

    E, E25 = D["era5_miami_1991_2020"], D["era5_miami_2025"]
    M0, M1 = D["cmip6_mri_miami_1991_2020"], D["cmip6_mri_miami_2041_2050"]

    print()
    print("== 2. Completeness (days present in Tmin / days in file)")
    for n in files:
        d = D[n]
        miss = sum(1 for v in d["daily"]["temperature_2m_min"] if v is None)
        print("%-30s days=%d  missing_tmin=%d  first=%s last=%s" % (n, len(d["daily"]["time"]), miss, d["daily"]["time"][0], d["daily"]["time"][-1]))
    miss25_am = sum(1 for v in E25["daily"]["apparent_temperature_min"] if v is None)
    print("ERA5 2025 missing apparent_temperature_min: %d" % miss25_am)

    print()
    print("== 3. Hot nights (Tmin >= 80 F / 26.67 C) per year")
    series = {}
    for label, d in [("ERA5 1991-2020", E), ("ERA5 2025", E25), ("MRI model 1991-2020", M0), ("MRI model 2041-2050", M1)]:
        py = per_year(d, "temperature_2m_min", 26.67)
        series[label] = {y: v[0] for y, v in sorted(py.items())}
        print("%-22s %s" % (label, " ".join("%d:%d" % (y, c[0]) for y, c in sorted(py.items()))))
        bad = [y for y, c in py.items() if c[1] < 0.9 * c[2]]
        print("   years below 90%% completeness: %s" % (bad if bad else "none"))

    def summ(vals):
        v = list(vals)
        return "n_years=%d mean=%.1f median=%.1f sd=%.1f min=%d max=%d" % (len(v), mean(v), median(v), sd(v) if len(v) > 1 else float("nan"), min(v), max(v))

    e = series["ERA5 1991-2020"]
    m0 = series["MRI model 1991-2020"]
    m1 = series["MRI model 2041-2050"]
    e25 = series["ERA5 2025"][2025]
    print()
    print("== 4. Summary (annual counts; years are the sample)")
    print("ERA5 grid cell 1991-2020      : " + summ(e.values()))
    for lo, hi in [(1991, 2000), (2001, 2010), (2011, 2020)]:
        print("   ERA5 %d-%d mean            : %.1f" % (lo, hi, mean([e[y] for y in range(lo, hi + 1)])))
    print("ERA5 grid cell 2025           : %d  (rank %d of 31 incl. 1991-2020; 1991-2020 max = %d; 2011-2020 mean = %.1f)" % (
        e25, rank_desc(e25, e.values()) , max(e.values()), mean([e[y] for y in range(2011, 2021)])))
    print("   (the 2024 value 83 is from the earlier sample docs/research/samples/climate/miami_era5_cmip6_output.txt, not re-derived here)")
    print("MRI model 1991-2020 (history) : " + summ(m0.values()))
    for lo, hi in [(1991, 2000), (2001, 2010), (2011, 2020)]:
        print("   MRI %d-%d mean             : %.1f" % (lo, hi, mean([m0[y] for y in range(lo, hi + 1)])))
    print("MRI model 2041-2050 (future)  : " + summ(m1.values()))
    print()
    print("Within-record OLS trend of annual counts, 1991-2020 (descriptive; naive interval ignores count distribution; statistician to approve method)")
    for lab, s in [("ERA5", e), ("MRI model history", m0)]:
        ys = sorted(s)
        b, se, lag1 = ols_slope_per_decade(ys, [s[y] for y in ys])
        print("   %-18s slope=%+.1f days/decade  naive 95%% interval %+.1f to %+.1f  residual lag-1 autocorr=%.2f" % (lab, b, b - T_CRIT_95_DF28 * se, b + T_CRIT_95_DF28 * se, lag1))

    print()
    print("== 5. Like-for-like model comparison (same model, same grid cell, same threshold)")
    d_all = mean(m1.values()) - mean(m0.values())
    d_dec = mean(m1.values()) - mean([m0[y] for y in range(2011, 2021)])
    print("MRI 2041-2050 mean minus MRI 1991-2020 mean : %+.1f days/yr  (%.1f -> %.1f)" % (d_all, mean(m0.values()), mean(m1.values())))
    print("MRI 2041-2050 mean minus MRI 2011-2020 mean : %+.1f days/yr  (%.1f -> %.1f)" % (d_dec, mean([m0[y] for y in range(2011, 2021)]), mean(m1.values())))
    print("MRI 2041-2050 lowest year %d vs MRI 1991-2020 highest year %d" % (min(m1.values()), max(m0.values())))
    print("Model-minus-reanalysis, 1991-2020 mean count : %+.1f days/yr (MRI %.1f vs ERA5 %.1f): model bias at this cell, NOT a climate change signal" % (
        mean(m0.values()) - mean(e.values()), mean(m0.values()), mean(e.values())))
    print("WRONG comparison shown only as a warning: MRI 2041-2050 minus ERA5 1991-2020 = %+.1f days/yr (mixes model bias with change)" % (mean(m1.values()) - mean(e.values())))

    print()
    print("== 6. Threshold sensitivity (mean days/year; same cells)")
    print("%-24s %8s %8s %8s" % ("series", "26.0 C", "26.67 C", "27.0 C"))
    for lab, d, ys in [("ERA5 1991-2020", E, None), ("ERA5 2025", E25, None), ("MRI 1991-2020", M0, None), ("MRI 2041-2050", M1, None)]:
        row = []
        for t in THRESHOLDS:
            py = per_year(d, "temperature_2m_min", t)
            row.append(mean([c[0] for c in py.values()]))
        print("%-24s %8.1f %8.1f %8.1f" % (lab, *row))

    print()
    print("== 7. Other temperature summaries (C; mean over all days / June-Aug)")
    for lab, d, vars_ in [("ERA5 1991-2020", E, ["temperature_2m_max", "temperature_2m_min", "apparent_temperature_max", "apparent_temperature_min"]),
                          ("ERA5 2025", E25, ["temperature_2m_max", "temperature_2m_min", "apparent_temperature_max", "apparent_temperature_min"]),
                          ("MRI 1991-2020", M0, ["temperature_2m_max", "temperature_2m_min"]),
                          ("MRI 2041-2050", M1, ["temperature_2m_max", "temperature_2m_min"])]:
        for v in vars_:
            allm, n1 = season_mean(d, v, set(range(1, 13)))
            jja, n2 = season_mean(d, v, {6, 7, 8})
            print("%-16s %-26s all-days %.2f (n=%d)  JJA %.2f (n=%d)" % (lab, v, allm, n1, jja, n2))
    print("Open-Meteo apparent_temperature: formula NOT confirmed in this project; it is not the NWS heat index. Not thresholded here.")

    print()
    print("== 8. ERA5 2025 by month (hot nights; late-2025 may be preliminary ERA5T per sidecar, not verified)")
    mc = defaultdict(int)
    for t, v in zip(E25["daily"]["time"], E25["daily"]["temperature_2m_min"]):
        if v is not None and v >= 26.67 - 1e-9:
            mc[int(t[5:7])] += 1
    print("   " + " ".join("%02d:%d" % (m, mc[m]) for m in range(1, 13)))
    print("   Oct-Dec 2025 hot nights: %d of %d" % (sum(mc[m] for m in (10, 11, 12)), e25))


if __name__ == "__main__":
    main()
