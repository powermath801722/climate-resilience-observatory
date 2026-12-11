"""Pipeline stages: fetch -> parse -> layer. Tabular stages are tested with a fake opener on mock_ fixtures.
Raster stages (LST, NLCD/TCC) need rasterio and the network and are UNTESTED in the design environment."""
import json, urllib.parse

from . import layers as L
from .fetch import Client, pixel_read_record
from .geo import geojson_polygons, project_rings, Grid
from .sources import acs, climate, landsat_lst, nlcd, nri, places, svi
from .util import canonical_json, sha256_bytes

TIGER_URL = "https://www2.census.gov/geo/tiger/TIGER2025/TRACT/tl_2025_12_tract.zip"  # from api-inventory section 9
PC_SEARCH = "https://planetarycomputer.microsoft.com/api/stac/v1/search"
PC_TOKEN = "https://planetarycomputer.microsoft.com/api/sas/v1/token/landsat-c2-l2"
GEO_VINTAGE = "TIGER/Line 2025 tracts (2020 tract vintage)"


def tract_layer(layer_id, rows, vintage=GEO_VINTAGE):
    return {"geography_vintage": vintage, "metrics": sorted(rows, key=lambda r: (r["geoid"], r["metric"]))}


def stage_acs(cfg, raw_dir, commit, opener=None, env=None):
    c = Client("census_acs", raw_dir, opener=opener, env=env)
    raw, rec = c.get(acs.acs_url(cfg["acs"]["vintage"]))
    rows = acs.tract_rows(acs.parse_acs(raw))
    sc = L.make_sidecar("acs", "acs5_2020_2024_tract", "ACS 5-year tract estimates", "Selected ACS 2020-2024 estimates with margins of error.",
                        rows, fetch_records=[rec.as_dict()], geography_vintage=GEO_VINTAGE, pipeline_commit=commit,
                        processing_steps=[{"step": "parse", "note": "strings to numbers; annotation sentinels to null"},
                                          {"step": "derive", "note": "percentages with Census approximation MOE"},
                                          {"step": "cv_rule", "note": "suppress CV>40%, flag 30-40%"}])
    return {"layer_id": sc["layer_id"], "layer": tract_layer(sc["layer_id"], rows), "sidecar": sc}, [rec.as_dict()]


def stage_places(cfg, raw_dir, commit, opener=None, env=None):
    c, rows, recs, off = Client("cdc_places", raw_dir, opener=opener, env=env), [], [], 0
    while True:
        raw, rec = c.get(places.places_urls(cfg["places"]["measures"], offset=off))
        recs.append(rec.as_dict())
        page = places.parse_places(raw)
        n_raw = len(json.loads(raw))
        rows += page
        if n_raw < 50000:
            break
        off += 50000
    sc = L.make_sidecar("places", "places_2025_tract", "CDC PLACES tract estimates", "Modelled prevalence of selected conditions with 95% CI.",
                        rows, fetch_records=recs, geography_vintage=GEO_VINTAGE, pipeline_commit=commit,
                        processing_steps=[{"step": "parse", "note": "strings to numbers; crude and age-adjusted kept separate"}])
    return {"layer_id": sc["layer_id"], "layer": tract_layer(sc["layer_id"], rows), "sidecar": sc}, recs


def stage_bulk_csv(kind, url, cfg, raw_dir, commit, opener=None, env=None):
    src, parser, lid, title = {"svi": ("cdc_svi", svi.parse_svi, "svi_2022_tract", "CDC/ATSDR SVI"),
                               "nri": ("fema_nri", nri.parse_nri, "nri_heat_wave_tract", "FEMA NRI heat wave (context only)")}[kind]
    c = Client(src, raw_dir, opener=opener, env=env)
    raw, rec = c.get(url)
    rows = parser(raw)
    sc = L.make_sidecar(kind, lid, title, title + " (tract).", rows, fetch_records=[rec.as_dict()], geography_vintage=GEO_VINTAGE,
                        pipeline_commit=commit, processing_steps=[{"step": "parse", "note": "CSV; sentinels to null"}])
    return {"layer_id": lid, "layer": tract_layer(lid, rows), "sidecar": sc}, [rec.as_dict()]


def stage_climate(cfg, raw_dir, commit, opener=None, env=None):
    """ERA5 Miami series and CMIP6 ensemble range. Coarse regional covariate, not a tract layer."""
    ca, cc, recs = Client("open_meteo_archive", raw_dir, opener=opener, env=env), Client("open_meteo_climate", raw_dir, opener=opener, env=env), []
    raw, rec = ca.get(climate.era5_url(*cfg["climate"]["era5_range"]))
    recs.append(rec.as_dict())
    era = climate.parse_series(raw)
    models, errors = {}, {}
    for m in cfg["climate"]["models"]:
        try:
            raw, rec = cc.get(climate.cmip6_url(m, *climate.BASELINE)); recs.append(rec.as_dict())
            base = climate.summarise(climate.parse_series(raw))
            wins = {}
            for a, b in climate.FUTURE_WINDOWS:
                raw, rec = cc.get(climate.cmip6_url(m, a, b)); recs.append(rec.as_dict())
                wins[f"{a[:4]}-{b[:4]}"] = climate.summarise(climate.parse_series(raw))
            models[m] = {"baseline": base, "windows": wins}
        except Exception as e:  # dropped and recorded; never substituted
            errors[m] = f"{type(e).__name__}: {e}"
    ens = climate.ensemble(models)
    ens["dropped"].update(errors)
    hot = {"status": "unpublished candidate (not in the first release)", "label": climate.HOT_DAY_LABEL,
           "threshold_C": climate.HEAT_THRESHOLD_C, "metric": "mean annual days tmax >= threshold",
           "per_model_delta_days": {m: {w: v["delta_days_ge_threshold"] for w, v in d.items()} for m, d in ens["per_model"].items()},
           "range_delta_days": {k: v for k, v in ens["range"].items() if k.endswith("delta_days_ge_threshold")}}
    ens = {"per_model": {m: {w: {"delta_mean_C": v["delta_mean_C"]} for w, v in d.items()} for m, d in ens["per_model"].items()},
           "dropped": ens["dropped"], "range": {k: v for k, v in ens["range"].items() if k.endswith("delta_mean_C")}}
    layer = {"era5": {"requested": climate.REQUESTED, "returned": [era["latitude"], era["longitude"]], "daily": era["daily"], "units": era.get("daily_units")},
             "cmip6": ens, "ensemble_size": len(ens["per_model"]), "hot_day_product": hot}
    sc = L.make_sidecar("acs", "climate_miami_era5_cmip6", "Miami ERA5 series and CMIP6 model range",
                        "ERA5 reanalysis daily series (pinned model era5) and per-model CMIP6 deltas against each model's own 1991-2020 baseline; range only.",
                        [], fetch_records=recs, geography_vintage="not applicable (point)", pipeline_commit=commit,
                        processing_steps=[{"step": "per_model_delta", "note": "each model vs own baseline; no ensemble mean published"}])
    sc.update(source_ids=["open-meteo"], source_version="Open-Meteo Archive (ERA5) and Climate API (CMIP6 HighResMIP)", variable="temperature_2m_max etc.",
              quantity_kind="air_temperature_2m", units="degC", variable_kind="projection", layer_type="series", spatial_unit="point (grid cell)",
              spatial_support="coarse", crs="EPSG:4326", licence="CC BY 4.0", attribution="Weather data by Open-Meteo.com",
              requested_coordinates=list(climate.REQUESTED), returned_coordinates=[era["latitude"], era["longitude"]],
              temporal_coverage=f"ERA5 {cfg['climate']['era5_range'][0]}/{cfg['climate']['era5_range'][1]}; CMIP6 baseline 1991-2020, windows 2041-2050, 2051-2060",
              temporal_aggregation="daily; per-window annual means", uncertainty=f"model spread across {len(ens['per_model'])} models (range only)",
              uncertainty_text="Projections are ranges across models, not forecasts; ERA5 is reanalysis, not observation. Dropped models: " + (", ".join(sorted(ens["dropped"])) or "none"),
              status_flags=["projection_range_only", "unpublished_candidate"], hot_day_product_status="unpublished candidate", hot_day_definition=climate.HOT_DAY_LABEL, known_limits=["coarse grid cell centre", "not disaggregated to tracts"],
              time_zone="America/New_York (ERA5) / UTC (CMIP6)", missing_data={"dropped_models": ens["dropped"]})
    sc["spatial_unit"] = "point (grid cell centre)"
    return {"layer_id": sc["layer_id"], "layer": layer, "sidecar": sc}, recs


def stage_geometry(raw_dir, opener=None, env=None):
    """Download the TIGER zip (analysis geometry). Conversion to features is rasterio_io.read_tiger_shapefile (untested)."""
    c = Client("tiger", raw_dir, opener=opener, env=env)
    raw, rec = c.get(TIGER_URL)
    return raw, rec.as_dict()


def stage_land_mask(nlcd_lc_path, epoch, shared_grid, commit):
    """UNTESTED (needs rasterio, pyproj, the NLCD raster). Static land mask from NLCD class 11 on the shared Landsat grid.
    Publication of any LST layer is blocked without it (qa: LST sidecar needs `land_mask`)."""
    from . import rasterio_io as rio
    import pyproj
    t = pyproj.Transformer.from_crs(32617, 5070, always_xy=True)
    xmin, ymax = shared_grid.x0, shared_grid.y0
    xs, ys = [xmin, xmin + shared_grid.ncols * shared_grid.dx], [ymax, ymax - shared_grid.nrows * shared_grid.dy]
    ax, ay = t.transform([xs[0], xs[1], xs[0], xs[1]], [ys[0], ys[0], ys[1], ys[1]])
    lc, lcg, epsg, nodata = rio.read_window(nlcd_lc_path, (min(ax) - 300, min(ay) - 300, max(ax) + 300, max(ay) + 300))
    assert epsg == 5070
    return landsat_lst.land_mask_from_nlcd(lc, lcg, shared_grid, lambda x, y: t.transform(x, y), epoch, nodata=int(nodata or 0))


def stage_lst_county(cfg, raw_dir, commit, county_polys, bbox, utm_bbox, land_mask, region_hash, opener=None, env=None):
    """UNTESTED (needs network + rasterio). One county window: search summers, filter, sign, read every scene onto ONE shared
    bbox grid, check band alignment, composite, tract rows. county_polys: {geoid: [polygon rings in EPSG:32617]};
    `land_mask` is a landsat_lst.LandMask on the shared grid (required)."""
    from . import rasterio_io as rio
    if not isinstance(land_mask, landsat_lst.LandMask):
        raise landsat_lst.LayerError("static land mask is required before any LST layer is built")
    params = dict(landsat_lst.DEFAULT_PARAMS)
    pc = Client("pc_stac", raw_dir, opener=opener, env=env)
    feats, recs = [], []
    for y in cfg["lst"]["summers"]:
        f, r = landsat_lst.search_all(pc, PC_SEARCH, landsat_lst.stac_search_body(bbox, f"{y}-06-01", f"{y}-08-31", params))
        feats += f; recs += [x.as_dict() for x in r]
    kept, rep = landsat_lst.select_items(feats, params)
    raw, rec = pc.get(PC_TOKEN, store=False, strip_final=True)
    token = json.loads(raw)["token"]  # in memory only
    shared, scenes = land_mask.grid, []
    for it in kept:
        p = it["properties"]
        got = {}
        for asset, fill in (("lwir11", 0), ("qa_pixel", 1), ("qa", -9999)):  # padding = nodata / fill bit
            href = it["assets"][asset]["href"]
            got[asset] = rio.read_on_grid(href + "?" + token, shared, fill=fill)
            recs.append(pixel_read_record("pc_blob", href, it["id"], it["assets"][asset].get("file:checksum")).as_dict())
        landsat_lst.check_band_alignment(got["lwir11"][1], got["lwir11"][2], [(a, got[a][1], got[a][2]) for a in ("qa_pixel", "qa")])
        scenes.append(landsat_lst.Scene(it["id"], p["datetime"], p["platform"], p["landsat:collection_category"], p.get("updated") or "absent",
                                        got["lwir11"][2], shared, got["lwir11"][0], got["qa_pixel"][0], got["qa"][0]))
    comp = landsat_lst.composite(scenes, params)
    rows = []
    for geoid, polys in county_polys.items():
        rows += landsat_lst.tract_rows(geoid, polys, comp, land_mask.mask, params)
    extras = landsat_lst.lst_layer_extras(kept, comp, land_mask, params, commit, region_hash, landsat_lst.st_qa_sensitivity(scenes, params))
    extras["item_selection_report"] = rep
    return rows, recs, extras
