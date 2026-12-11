"""Raster and shapefile I/O wrappers. UNTESTED in the design environment: rasterio, pyshp and a network are absent.
Everything here is thin; the logic worth testing lives in geo.py and sources/*.py and is tested on synthetic arrays.
Signed Planetary Computer hrefs are used in memory only; they are never written to any record (token stripped).
"""
import numpy as np
from .geo import Grid


def read_window(href, bbox, band=1):
    """Read a COG window clipped to bbox=(xmin, ymin, xmax, ymax) in the raster CRS, without resampling."""
    import rasterio
    from rasterio.windows import from_bounds
    with rasterio.open(href) as ds:
        win = from_bounds(*bbox, transform=ds.transform).round_offsets().round_lengths()
        arr = ds.read(band, window=win, boundless=False)
        t = ds.window_transform(win)
        if t.b or t.d:
            raise ValueError("rotated raster not supported")
        grid = Grid(t.c, t.f, t.a, -t.e, arr.shape[0], arr.shape[1])
        return arr, grid, ds.crs.to_epsg(), ds.nodata


def read_tiger_shapefile(path):
    """Yield GeoJSON-like features from a TIGER zip (pyshp). Coordinates stay in NAD83 (EPSG:4269)."""
    import shapefile  # pyshp
    r = shapefile.Reader(path)
    names = [f[0] for f in r.fields[1:]]
    for sr in r.iterShapeRecords():
        yield {"type": "Feature", "properties": dict(zip(names, sr.record)), "geometry": sr.shape.__geo_interface__}


def read_on_grid(href, shared, expected_epsg=32617, fill=0):
    """Read a band onto the SHARED window grid (every scene the same shape; padded with `fill` where the scene does not reach).
    UNTESTED (rasterio). Returns (array, native_window_grid, epsg); the caller checks bands against lwir11 with
    landsat_lst.check_band_alignment. No resampling: a lattice offset raises in pad_to_grid."""
    from .sources.landsat_lst import pad_to_grid
    bbox = (shared.x0, shared.y0 - shared.nrows * shared.dy, shared.x0 + shared.ncols * shared.dx, shared.y0)
    arr, g, epsg, _ = read_window(href, bbox)
    if epsg != expected_epsg:
        raise ValueError(f"raster is EPSG:{epsg}, expected {expected_epsg}")
    return pad_to_grid(arr, g, shared, fill), g, epsg
