"""Open-Meteo ERA5 Miami series and CMIP6 multi-model (range only, each model against its OWN historical baseline).

Coarse regional covariates (spatial_support = coarse), never disaggregated onto tracts. The returned grid-cell centre
is stored beside the requested point. Models are pinned (no best_match). A model that lacks data or errors is dropped
and listed; the ensemble size is reported; no value is substituted and no ensemble mean is published as a headline.
"""
import json, urllib.parse
import numpy as np

REQUESTED = (25.7617, -80.1918)
# From docs/research/dataset-inventory.md (seven HighResMIP models on the Open-Meteo Climate API). "All available":
# the build job tries each; failures are dropped and recorded, never replaced.
CMIP6_MODELS = ["CMCC_CM2_VHR4", "FGOALS_f3_H", "HiRAM_SIT_HR", "MRI_AGCM3_2_S", "EC_Earth3P_HR", "MPI_ESM1_2_XR", "NICAM16_8S"]
BASELINE = ("1991-01-01", "2020-12-31")
FUTURE_WINDOWS = [("2041-01-01", "2050-12-31"), ("2051-01-01", "2060-12-31")]
HEAT_THRESHOLD_C = 32.2222  # 90 F
HOT_DAY_LABEL = ("Days with daily maximum 2 m air temperature >= 90 F (32.22 C); project convention, not a health threshold; "
                 "no source-id. Unpublished candidate: needs neighbouring thresholds and an owner decision; ERA5 daily maxima ran "
                 "about 2 C below Miami airport, so absolute counts are biased.")


def _q(base, **p):
    return base + "?" + urllib.parse.urlencode(p, safe=",")


def era5_url(start, end, lat=REQUESTED[0], lon=REQUESTED[1]):
    return _q("https://archive-api.open-meteo.com/v1/archive", latitude=lat, longitude=lon, start_date=start, end_date=end,
              daily="temperature_2m_max,temperature_2m_min,apparent_temperature_max", models="era5", timezone="America/New_York")


def cmip6_url(model, start, end, lat=REQUESTED[0], lon=REQUESTED[1]):
    return _q("https://climate-api.open-meteo.com/v1/climate", latitude=lat, longitude=lon, start_date=start, end_date=end,
              models=model, daily="temperature_2m_max,temperature_2m_min")


def parse_series(raw: bytes):
    d = json.loads(raw)
    if d.get("error"):
        raise ValueError(f"Open-Meteo error: {d.get('reason')}")
    return d


def summarise(d, var="temperature_2m_max", threshold=HEAT_THRESHOLD_C):
    """Annual mean of daily values and mean annual count of days >= threshold. Missing (null) days are not filled;
    completeness is reported. Returns None if the variable is absent or all null."""
    t, v = d["daily"]["time"], d["daily"].get(var)
    if v is None:
        return None
    arr = np.array([np.nan if x is None else x for x in v], float)
    if not np.isfinite(arr).any():
        return None
    years = sorted({s[:4] for s in t})
    yrs = np.array([s[:4] for s in t])
    per_year = [(y, int(np.sum(arr[yrs == y] >= threshold)), float(np.isfinite(arr[yrs == y]).mean())) for y in years]
    return {"mean_C": float(np.nanmean(arr)), "mean_annual_days_ge_threshold": float(np.mean([p[1] for p in per_year])),
            "threshold_C": threshold, "completeness": float(np.isfinite(arr).mean()), "n_years": len(years),
            "units": d.get("daily_units", {}).get(var)}


def ensemble(models):
    """models: {name: {"baseline": summary|None, "windows": {label: summary|None}}}. Each model's delta uses its own
    baseline. Returns per-model deltas, dropped models with reasons, and RANGE (min, max, n) across kept models."""
    per, dropped = {}, {}
    labels = sorted({w for m in models.values() for w in m["windows"]})
    for name, m in sorted(models.items()):
        if m["baseline"] is None:
            dropped[name] = "no baseline data"
            continue
        per[name] = {}
        for w in labels:
            s = m["windows"].get(w)
            if s is None:
                dropped.setdefault(name, f"no data for window {w}")
                continue
            per[name][w] = {"delta_mean_C": s["mean_C"] - m["baseline"]["mean_C"],
                            "delta_days_ge_threshold": s["mean_annual_days_ge_threshold"] - m["baseline"]["mean_annual_days_ge_threshold"]}
    rng = {}
    for w in labels:
        for k in ("delta_mean_C", "delta_days_ge_threshold"):
            vals = [per[n][w][k] for n in per if w in per[n]]
            rng[f"{w}:{k}"] = {"min": min(vals), "max": max(vals), "n_models": len(vals)} if vals else None
    return {"per_model": per, "dropped": dropped, "range": rng}
