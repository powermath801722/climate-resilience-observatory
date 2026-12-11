"""Tract geometry: TIGER/Line 2020-vintage tracts (analysis, never simplified) and cartographic boundary tracts (display).

Inputs are GeoJSON-like features (the build job converts the shapefile zips with rasterio_io.read_tiger_shapefile).
Display geometry is content-hashed: data/geometry/<vintage>/tracts.display.<sha8>.geojson (ADR-0014 item 2).
"""
import json
from ..geo import geojson_polygons, polygon_area, project_rings
from ..util import GEOID_RE, canonical_json, sha256_bytes

PILOT_COUNTIES = {"086": "Miami-Dade", "011": "Broward", "099": "Palm Beach"}


def filter_pilot(features, state="12"):
    out = [f for f in features if f["properties"].get("STATEFP") == state and f["properties"].get("COUNTYFP") in PILOT_COUNTIES]
    for f in out:
        g = f["properties"].get("GEOID")
        if not g or not GEOID_RE.match(g):
            raise ValueError(f"bad GEOID {g!r}")
    return sorted(out, key=lambda f: f["properties"]["GEOID"])


def geoid_sets_equal(a, b):
    """Hard check (ADR-0014 m4): analysis vs display vs ACS GEOID sets. Returns (equal, only_a, only_b)."""
    a, b = set(a), set(b)
    return a == b, sorted(a - b), sorted(b - a)


def land_area_check(features, tol=0.02):
    """Compare projected polygon area (EPSG:5070, includes water for TIGER) with ALAND+AWATER. Returns list of outliers.
    Cartographic boundary files are shoreline-clipped, so compare against ALAND instead via field='ALAND'."""
    bad = []
    for f in features:
        p = f["properties"]
        area = sum(polygon_area(project_rings(r, "EPSG:5070")) for r in geojson_polygons(f["geometry"]))
        ref = float(p["ALAND"]) + float(p.get("AWATER", 0))
        if ref and abs(area - ref) / ref > tol:
            bad.append((p["GEOID"], area, ref))
    return bad


def _round_coords(c, nd):
    return [_round_coords(x, nd) for x in c] if isinstance(c[0], list) else [round(c[0], nd), round(c[1], nd)]


def display_geojson(features, ndigits=5):
    """Compact display collection: GEOID + coordinates rounded to 5 decimals (about 1 m). Real simplification (topology
    preserving) is a shapely step in the build job and is UNTESTED here; this function only rounds."""
    fs = [{"type": "Feature", "properties": {"GEOID": f["properties"]["GEOID"]},
           "geometry": {"type": f["geometry"]["type"], "coordinates": _round_coords(f["geometry"]["coordinates"], ndigits)}}
          for f in features]
    return {"type": "FeatureCollection", "features": fs}


def write_display(collection, out_dir, vintage):
    import pathlib
    data = canonical_json(collection) + b"\n"
    sha = sha256_bytes(data)
    p = pathlib.Path(out_dir) / vintage / f"tracts.display.{sha[:8]}.geojson"
    if p.exists() and p.read_bytes() != data:
        raise RuntimeError(f"{p} exists with different bytes; geometry is immutable")
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(data)
    return p, sha, len(data)
