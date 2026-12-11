"""Landsat C2 L2 summer land surface temperature per tract (ADR-0014 item 8; Priya's method).

Pure numpy core (tested on synthetic arrays). Network (STAC search, SAS token) goes through the shared Client;
pixel reads go through rasterio_io (untested here, rasterio not installable in this environment).
LST is skin temperature from the thermal band, never air temperature.
"""
import dataclasses, datetime, json, math, warnings
import numpy as np

from ..geo import Grid, coverage_fractions, polygon_area, weighted_stats
from ..thresholds import THRESHOLDS as T
from ..util import canonical_json, sha256_bytes

TARGET_EPSG = 32617
# Defaults come from the STAC raster:bands metadata saved on 2026-12-10 (lwir11 scale 0.00341802, offset 149, nodata 0;
# qa scale 0.01, nodata -9999). The build job should override them from each item's asset metadata.
DEFAULT_PARAMS = {
    "summer_months": [6, 7, 8],
    "qa_pixel_bits_masked": [0, 1, 2, 3, 4, 5, 7],  # fill, dilated cloud, cirrus, cloud, shadow, snow, water
    "min_clear_obs_per_pixel": T["lst_min_clear_dates_per_pixel"],  # method owner: Priya; Theo approves the value
    "min_valid_land_frac": T["lst_min_valid_land_frac_suppress"],  # project convention
    "caution_valid_land_frac": T["lst_min_valid_land_frac_normal"],  # 0.50 to <0.75: use with caution (statistician)
    "composite": "median",                          # per-pixel statistic across unique dates (method: Priya to confirm)
    "lst_scale": 0.00341802, "lst_offset": 149.0, "lst_nodata_dn": 0,
    "st_qa_scale": 0.01, "st_qa_nodata": -9999,
    "st_qa_max_K": None,                            # ST_QA cut-off: open proposal, not applied
    "max_scene_cloud_pct": 20,                      # scene pre-filter, as in the saved STAC query
    "platforms": ["landsat-8", "landsat-9"],
    "collection_category": "T1",                    # Tier 2 excluded by default; count recorded
    "coverage_method": "approximate pixel-polygon coverage: Sutherland-Hodgman clip on edge-crossed pixels, centre fill elsewhere; misses slivers under ~1/32 pixel; to be compared with exactextract",
    "resampling": "none",
    "local_time_zone": "America/New_York",
}
ATMOSPHERIC_BREAK = datetime.date(2024, 1, 1)  # FP-IT to GEOS-IT change (ADR-0014 item 8; Priya M4)


class LayerError(Exception):
    pass


@dataclasses.dataclass
class Scene:
    id: str
    datetime: str          # ISO UTC from STAC
    platform: str
    collection_category: str
    updated: str           # STAC properties.updated or "absent"
    epsg: int
    grid: Grid
    lwir_dn: np.ndarray    # uint16
    qa_pixel: np.ndarray   # uint16
    st_qa: np.ndarray = None  # int16 (scale 0.01 K) or None

    @property
    def date(self):
        return self.datetime[:10]


def item_epsg(props):
    """STAC projection extension: `proj:epsg` (ext <=1.1) or `proj:code` ('EPSG:32617', ext >=1.2). Saved samples have the latter."""
    v = props.get("proj:epsg", props.get("proj:code"))
    if isinstance(v, str) and v.upper().startswith("EPSG:"):
        v = v[5:]
    try:
        return int(v)
    except (TypeError, ValueError):
        return None


def select_items(features, params=DEFAULT_PARAMS):
    """Filter STAC items. Returns (kept, report). Tier 2 and out-of-season items are excluded and counted."""
    kept, rep = [], {"n_in": len(features), "excluded_tier": 0, "excluded_season": 0, "excluded_platform": 0,
                     "excluded_cloud": 0, "excluded_epsg": []}
    for f in features:
        p = f["properties"] if "properties" in f else f
        if int(p["datetime"][5:7]) not in params["summer_months"]:
            rep["excluded_season"] += 1
        elif p.get("landsat:collection_category") != params["collection_category"]:
            rep["excluded_tier"] += 1
        elif p.get("platform") not in params["platforms"]:
            rep["excluded_platform"] += 1
        elif p.get("eo:cloud_cover") is None or p["eo:cloud_cover"] >= params["max_scene_cloud_pct"]:
            rep["excluded_cloud"] += 1
        else:
            kept.append(f)
    return sorted(kept, key=lambda f: f["id"]), rep


def stac_search_body(bbox, start, end, params=DEFAULT_PARAMS, limit=100):
    return {"collections": ["landsat-c2-l2"], "bbox": bbox, "datetime": f"{start}T00:00:00Z/{end}T23:59:59Z",
            "query": {"eo:cloud_cover": {"lt": params["max_scene_cloud_pct"]}}, "limit": limit,
            "sortby": [{"field": "datetime", "direction": "asc"}]}


def search_all(client, url, body):
    """Page a STAC search through the shared client. Returns (features, [fetch_record])."""
    feats, recs, cur = [], [], body
    while True:
        raw, rec = client.get(url, body=cur, method="POST")
        recs.append(rec)
        page = json.loads(raw)
        feats += page.get("features", [])
        nxt = [l for l in page.get("links", []) if l.get("rel") == "next"]
        if not nxt or not page.get("features"):
            return feats, recs
        cur = nxt[0].get("body", cur)  # POST paging; merge flag semantics left to the live contract test


def composite_cache_key(items, params, code_commit, region_hash):
    """ADR-0014 M3: sorted item ids + per-item updated/ETag or 'absent' + parameter block + code commit + region hash."""
    it = sorted((i["id"], i.get("properties", i).get("updated") or "absent") for i in items)
    return sha256_bytes(canonical_json({"items": it, "params": params, "code": code_commit, "region": region_hash}))


def check_scenes(scenes):
    """Fail the layer (not warn) when CRS or grid differ (ADR-0014 m1)."""
    if not scenes:
        raise LayerError("no scenes")
    for s in scenes:
        if s.epsg != TARGET_EPSG:
            raise LayerError(f"scene {s.id} is EPSG:{s.epsg}, expected {TARGET_EPSG}; refusing to resample")
        if not s.grid.same_as(scenes[0].grid):
            raise LayerError(f"scene {s.id} is not on the shared pixel grid; refusing to resample")


def scene_lst_K(s, params):
    dn = s.lwir_dn.astype(np.float64)
    ok = s.lwir_dn != params["lst_nodata_dn"]
    for b in params["qa_pixel_bits_masked"]:
        ok &= ((s.qa_pixel >> b) & 1) == 0
    lst = np.where(ok, dn * params["lst_scale"] + params["lst_offset"], np.nan)
    unc = np.full(lst.shape, np.nan)
    if s.st_qa is not None:
        u = np.where(s.st_qa == params["st_qa_nodata"], np.nan, s.st_qa.astype(np.float64) * params["st_qa_scale"])
        if params["st_qa_max_K"] is not None:
            lst = np.where(u > params["st_qa_max_K"], np.nan, lst)
        unc = np.where(np.isfinite(lst), u, np.nan)
    return lst, unc


def composite(scenes, params=DEFAULT_PARAMS):
    """Per-pixel composite across ALL scenes in the window. Same-date scenes (adjacent path/rows) are one observation."""
    check_scenes(scenes)
    by_date = {}
    for s in scenes:
        by_date.setdefault(s.date, []).append(s)
    lst_d, unc_d = [], []
    for d in sorted(by_date):
        ls, us = zip(*(scene_lst_K(s, params) for s in by_date[d]))
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", RuntimeWarning)  # all-NaN slices are expected: they stay NaN (missing)
            lst_d.append(np.nanmean(np.stack(ls), axis=0))
            unc_d.append(np.nanmean(np.stack(us), axis=0))
    L, U = np.stack(lst_d), np.stack(unc_d)
    n_obs = np.isfinite(L).sum(axis=0)
    enough = n_obs >= params["min_clear_obs_per_pixel"]
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", RuntimeWarning)
        stat = np.nanmedian(L, axis=0) if params["composite"] == "median" else np.nanmean(L, axis=0)
        unc = np.nanmean(np.where(np.isfinite(L), U, np.nan), axis=0)
    dates = sorted(by_date)
    n_by_year = {y: np.isfinite(L[[i for i, d in enumerate(dates) if d[:4] == y]]).sum(axis=0) for y in sorted({d[:4] for d in dates})}
    return {"lst_K": np.where(enough, stat, np.nan), "st_unc_K": np.where(enough, unc, np.nan), "n_obs": n_obs,
            "n_obs_by_year": n_by_year, "dates": dates, "grid": scenes[0].grid}


def tract_rows(geoid, polygons, comp, land_mask, params=DEFAULT_PARAMS):
    """Long-format rows for one tract. `polygons` = list of polygons, each a list of rings in EPSG:32617 metres.

    Suppressed tracts (< min_valid_land_frac valid land pixels) get no lst_* row, only n_land_px, n_valid_px,
    clear_frac carrying the flag. Tracts without land pixels get a single `no_land` flag row. Never interpolates.
    """
    g = comp["grid"]
    vals, wts, uncs, nobs, n_land, n_valid = [], [], [], [], 0, 0
    poly_area = sum(polygon_area(r) for r in polygons)
    cov_area = w_land = w_valid = 0.0
    for rings in polygons:
        r0, c0, cov = coverage_fractions(rings, g)
        if cov.size == 0:
            continue
        cov_area += float(cov.sum()) * g.dx * g.dy
        sl = (slice(r0, r0 + cov.shape[0]), slice(c0, c0 + cov.shape[1]))
        land = land_mask[sl] & (cov > 0)
        lst = comp["lst_K"][sl]
        valid = land & np.isfinite(lst)
        n_land += int(land.sum())
        n_valid += int(valid.sum())
        w_land += float(cov[land].sum()); w_valid += float(cov[valid].sum())
        vals.append(lst[valid] - 273.15); wts.append(cov[valid]); uncs.append(comp["st_unc_K"][sl][valid])
        nobs.append(comp["n_obs"][sl][valid])
    if n_land == 0:
        return [{"geoid": geoid, "metric": "n_land_px", "value": 0, "flags": ["no_land"]}]
    cf = n_valid / n_land
    partial = poly_area > 0 and (poly_area - cov_area) / poly_area > T["lst_partial_coverage_tolerance"]
    base = [{"geoid": geoid, "metric": "n_land_px", "value": n_land}, {"geoid": geoid, "metric": "n_valid_px", "value": n_valid},
            {"geoid": geoid, "metric": "clear_frac", "value": round(cf, 4)},
            {"geoid": geoid, "metric": "clear_frac_weighted", "value": round(w_valid / w_land, 4) if w_land else None,
             **({} if w_land else {"flags": ["no_valid_land_pixels"]})}]
    if partial:  # tract extends past the read window: clear_frac is not trustworthy
        for r in base:
            r["flags"] = sorted(set(r.get("flags", [])) | {"partial_raster_coverage"})
    if cf < params["min_valid_land_frac"] or n_valid == 0:
        for r in base:
            r["flags"] = sorted(set(r.get("flags", [])) | {"suppressed_insufficient_data"})
        return base
    v, w, u, n = (np.concatenate(a) for a in (vals, wts, uncs, nobs))
    st = weighted_stats(v, w)
    um = float(np.nansum(u * w) / w[np.isfinite(u)].sum()) if np.isfinite(u).any() else None
    nmed, nmin = int(np.median(n)), int(n.min())
    rows = base + [
        {"geoid": geoid, "metric": "lst_mean_degC", "value": round(st["mean"], 3)},
        {"geoid": geoid, "metric": "lst_median_degC", "value": round(st["median"], 3)},
        {"geoid": geoid, "metric": "lst_p90_degC", "value": round(st["p90"], 3)},
        {"geoid": geoid, "metric": "lst_sd_degC", "value": round(st["sd"], 3), "flags": ["pixel_spread_not_uncertainty"]},
        {"geoid": geoid, "metric": "st_unc_mean_K", "value": None if um is None else round(um, 3),
         **({} if um is not None else {"flags": ["st_qa_absent"]})},
        {"geoid": geoid, "metric": "n_obs_median_per_px", "value": nmed},
        {"geoid": geoid, "metric": "n_obs_min_per_px", "value": nmin}]
    extra = []
    if cf < params["caution_valid_land_frac"]:
        extra.append("use_with_caution")
    if partial:
        extra.append("partial_raster_coverage")
    for r in rows:
        r["n_obs"] = nmed
        if extra and r["metric"].startswith("lst_"):
            r["flags"] = sorted(set(r.get("flags", [])) | set(extra))
    for r in base:
        if "use_with_caution" in extra:
            r["flags"] = sorted(set(r.get("flags", [])) | {"use_with_caution"})
    return rows


def overpass_local_range(kept_items, tz="America/New_York"):
    from zoneinfo import ZoneInfo
    mins = []
    for i in kept_items:  # the items actually used (kept), not every item returned by the search
        p = i.get("properties", i)
        dt = datetime.datetime.fromisoformat(p["datetime"].replace("Z", "+00:00")).astimezone(ZoneInfo(tz))
        mins.append(dt.hour * 60 + dt.minute)
    f = lambda m: f"{m // 60:02d}:{m % 60:02d}"
    return f(min(mins)), f(max(mins))


def layer_flags(dates):
    """single_season_snapshot / atmospheric_input_break from the unique dates actually used."""
    years = sorted({d[:4] for d in dates})
    flags = []
    if len(years) == 1:
        flags.append("single_season_snapshot")
    ds = [datetime.date.fromisoformat(d) for d in dates]
    if ds and min(ds) < ATMOSPHERIC_BREAK <= max(ds):
        flags.append("atmospheric_input_break")
    return years, flags


# ---------------------------------------------------------------- shared grid, land mask, diagnostics


def snap_grid(bbox, ref):
    """Shared window grid for every scene: `bbox` (xmin, ymin, xmax, ymax in EPSG:32617) snapped OUTWARD to the pixel lattice
    of a reference grid (Landsat scenes in one UTM zone share one lattice; `pad_to_grid` verifies that per scene)."""
    import math
    c0 = math.floor((bbox[0] - ref.x0) / ref.dx); c1 = math.ceil((bbox[2] - ref.x0) / ref.dx)
    r0 = math.floor((ref.y0 - bbox[3]) / ref.dy); r1 = math.ceil((ref.y0 - bbox[1]) / ref.dy)
    return Grid(ref.x0 + c0 * ref.dx, ref.y0 - r0 * ref.dy, ref.dx, ref.dy, r1 - r0, c1 - c0)


def pad_to_grid(arr, src, dst, fill):
    """Place a scene window onto the shared grid, padding with `fill` (DN 0 / fill bit). Refuses a different pixel size or a
    sub-pixel lattice offset (that would need resampling, which this pipeline never does)."""
    if (src.dx, src.dy) != (dst.dx, dst.dy):
        raise LayerError("pixel size differs from the shared grid; refusing to resample")
    fc, fr = (src.x0 - dst.x0) / dst.dx, (dst.y0 - src.y0) / dst.dy
    if abs(fc - round(fc)) > 1e-6 or abs(fr - round(fr)) > 1e-6:
        raise LayerError("scene is offset by a fraction of a pixel from the shared grid; refusing to resample")
    fc, fr = int(round(fc)), int(round(fr))
    out = np.full((dst.nrows, dst.ncols), fill, dtype=arr.dtype)
    r0, c0 = max(fr, 0), max(fc, 0)
    r1, c1 = min(fr + arr.shape[0], dst.nrows), min(fc + arr.shape[1], dst.ncols)
    if r1 > r0 and c1 > c0:
        out[r0:r1, c0:c1] = arr[r0 - fr:r1 - fr, c0 - fc:c1 - fc]
    return out


def check_band_alignment(ref_grid, ref_epsg, others):
    """qa_pixel and qa (ST_QA) must share CRS and grid with lwir11. others: [(name, grid, epsg)]."""
    for name, g, e in others:
        if e != ref_epsg or not g.same_as(ref_grid):
            raise LayerError(f"{name} CRS/grid differs from lwir11; refusing to pair bands")


WATER_CLASS = 11


@dataclasses.dataclass
class LandMask:
    mask: np.ndarray       # True = land (static; NOT the per-scene QA water bit)
    grid: Grid
    source: str
    epoch: int             # NLCD year of the class raster used
    water_class: int = WATER_CLASS

    def describe(self):
        return {"source": self.source, "epoch": self.epoch, "water_class": self.water_class,
                "method": "nearest neighbour of NLCD land cover onto the Landsat grid; class 11 = water, everything else = land",
                "n_land_px": int(self.mask.sum()), "n_px": int(self.mask.size)}


def land_mask_from_nlcd(lc, lc_grid, target, xy_to_nlcd, epoch, source="Annual NLCD land cover", nodata=0):
    """Static land mask on the Landsat grid. `xy_to_nlcd(x, y)` maps arrays of EPSG:32617 coordinates to the NLCD CRS
    (EPSG:5070); the build job passes a pyproj Transformer.transform (UNTESTED here), tests pass a synthetic mapper.
    Pixels outside the NLCD raster or with nodata are NOT land (they stay missing, never assumed land)."""
    cols = target.x0 + (np.arange(target.ncols) + 0.5) * target.dx
    rows = target.y0 - (np.arange(target.nrows) + 0.5) * target.dy
    X, Y = np.meshgrid(cols, rows)
    nx, ny = xy_to_nlcd(X, Y)
    ci = np.floor((nx - lc_grid.x0) / lc_grid.dx).astype(int)
    ri = np.floor((lc_grid.y0 - ny) / lc_grid.dy).astype(int)
    inside = (ci >= 0) & (ci < lc_grid.ncols) & (ri >= 0) & (ri < lc_grid.nrows)
    cls = np.zeros(X.shape, lc.dtype)
    cls[inside] = lc[ri[inside], ci[inside]]
    return LandMask((cls != WATER_CLASS) & (cls != nodata) & inside, target, source, epoch)


def year_clear_summary(comp, land, min_obs=None):
    """Per-year clear-date diagnostics over land pixels (N is counted on pooled dates; this shows year-to-year balance)."""
    out = {}
    for y, n in comp["n_obs_by_year"].items():
        v = n[land]
        out[y] = {"median_clear_dates_per_land_px": float(np.median(v)) if v.size else None,
                  "frac_land_px_with_zero_clear_dates": float((v == 0).mean()) if v.size else None}
    return out


def st_qa_sensitivity(scenes, params=DEFAULT_PARAMS, cutoffs=None):
    """Diagnostics only (never applied): recompute the composite with an ST_QA cut-off of 2 K and 3 K and report how many
    pixels and how much of the mean change."""
    base = composite(scenes, params)
    out = {}
    for c in cutoffs or T["st_qa_sensitivity_cutoffs_K"]:
        alt = composite(scenes, dict(params, st_qa_max_K=c))
        both = np.isfinite(base["lst_K"]) & np.isfinite(alt["lst_K"])
        out[f"{c:g}K"] = {"valid_px_base": int(np.isfinite(base["lst_K"]).sum()), "valid_px_with_cutoff": int(np.isfinite(alt["lst_K"]).sum()),
                          "mean_change_K": float(np.mean(alt["lst_K"][both] - base["lst_K"][both])) if both.any() else None,
                          "applied": False}
    return out


def lst_layer_extras(kept_items, comp, land_mask, params, code_commit, region_hash, diagnostics=None):
    """Sidecar fields for an LST layer. Overpass range from the KEPT items; summers and flags from the dates used."""
    years, flags = layer_flags(comp["dates"])
    lo, hi = overpass_local_range(kept_items, params["local_time_zone"])
    return {"n_seasons_in_composite": len(years), "n_summers": len(years), "summers": years, "dates_used": comp["dates"],
            "status_flags_computed": flags, "overpass_local_min": lo, "overpass_local_max": hi,
            "composite_cache_key": composite_cache_key(kept_items, params, code_commit, region_hash),
            "scene_ids": sorted(i["id"] for i in kept_items), "land_mask": land_mask.describe(),
            "clear_obs_per_year": year_clear_summary(comp, land_mask.mask), "parameters": params,
            "count_semantics": "n_land_px and n_valid_px count a pixel as 1 when coverage > 0; clear_frac = n_valid_px / n_land_px per ADR-0014; clear_frac_weighted uses polygon coverage weights",
            "temporal_coverage": f"{comp['dates'][0]}/{comp['dates'][-1]} (JJA of {', '.join(years)})",
            "diagnostics": {"st_qa_sensitivity_not_applied": diagnostics} if diagnostics else {}}
