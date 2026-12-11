"""NLCD impervious surface and tree canopy cover per tract, in the rasters' native CONUS Albers (EPSG:5070).

Zonal means use exact pixel-polygon coverage weights; open water (NLCD class 11) is excluded from the denominator.
Each product keeps its own year (`period_start`/`period_end`) so a temporal mismatch against ACS/LST can be flagged.
Raster reading is rasterio_io (untested here). Nodata is a parameter, never guessed.
"""
import numpy as np
from ..geo import coverage_fractions

WATER_CLASS = 11


def tract_mean(polygons, grid, values, land_cover, nodata, product):
    """Return rows for one tract: <product>_mean_pct, n_px_valid, n_px_water_excluded. `values` 0-100 (%)."""
    sw = sv = 0.0
    n_valid = n_water = 0
    for rings in polygons:
        r0, c0, cov = coverage_fractions(rings, grid)
        if cov.size == 0:
            continue
        sl = (slice(r0, r0 + cov.shape[0]), slice(c0, c0 + cov.shape[1]))
        v, lc = values[sl].astype(float), land_cover[sl]
        water = (lc == WATER_CLASS) & (cov > 0)
        ok = (cov > 0) & ~water & (v != nodata) & np.isfinite(v)
        n_water += int(water.sum()); n_valid += int(ok.sum())
        sw += float(cov[ok].sum()); sv += float((cov[ok] * v[ok]).sum())
    return sw, sv, n_valid, n_water


def tract_rows(geoid, polygons, grid, values, land_cover, nodata, product, period):
    sw, sv, n_valid, n_water = tract_mean(polygons, grid, values, land_cover, nodata, product)
    fl = [f"period_{period[0]}_{period[1]}"]
    if sw == 0:
        return [{"geoid": geoid, "metric": f"{product}_mean_pct", "value": None, "flags": fl + ["no_valid_land_pixels"], "n_obs": 0}]
    return [{"geoid": geoid, "metric": f"{product}_mean_pct", "value": round(sv / sw, 3), "flags": fl, "n_obs": n_valid},
            {"geoid": geoid, "metric": f"{product}_n_px_water_excluded", "value": n_water, "flags": fl}]
