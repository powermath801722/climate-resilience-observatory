"""Stdlib+numpy geometry: map projections, approximate pixel-polygon coverage fractions, weighted zonal statistics.

Projections are implemented here (no pyproj in this environment). `to_utm17n` follows the Kruger series
(Karney 2011); `to_conus_albers` follows Snyder (1987) ellipsoidal Albers with the EPSG:5070 parameters.
Datum shift NAD83 -> WGS 84 is NOT applied (metre scale, not measured); it is recorded in processing_steps.
When pyproj is installed, tests compare against it; otherwise only property tests run (see tests).
"""
import dataclasses, math
import numpy as np

# ---------------------------------------------------------------- projections


def to_utm17n(lon, lat):
    a, f, k0, e0, lon0 = 6378137.0, 1 / 298.257223563, 0.9996, 500000.0, -81.0
    n = f / (2 - f)
    A = a / (1 + n) * (1 + n ** 2 / 4 + n ** 4 / 64)
    al = (n / 2 - 2 * n ** 2 / 3 + 5 * n ** 3 / 16, 13 * n ** 2 / 48 - 3 * n ** 3 / 5, 61 * n ** 3 / 240)
    phi, dl = math.radians(lat), math.radians(lon - lon0)
    c = 2 * math.sqrt(n) / (1 + n)
    t = math.sinh(math.atanh(math.sin(phi)) - c * math.atanh(c * math.sin(phi)))
    xi = math.atan2(t, math.cos(dl))
    eta = math.atanh(math.sin(dl) / math.sqrt(1 + t * t))
    E = e0 + k0 * A * (eta + sum(al[j - 1] * math.cos(2 * j * xi) * math.sinh(2 * j * eta) for j in (1, 2, 3)))
    N = k0 * A * (xi + sum(al[j - 1] * math.sin(2 * j * xi) * math.cosh(2 * j * eta) for j in (1, 2, 3)))
    return E, N


def to_conus_albers(lon, lat):
    a, f = 6378137.0, 1 / 298.257222101
    e2 = f * (2 - f)
    e = math.sqrt(e2)
    lat1, lat2, lat0, lon0 = map(math.radians, (29.5, 45.5, 23.0, -96.0))

    def m(p): return math.cos(p) / math.sqrt(1 - e2 * math.sin(p) ** 2)

    def q(p):
        s = math.sin(p)
        return (1 - e2) * (s / (1 - e2 * s * s) - (1 / (2 * e)) * math.log((1 - e * s) / (1 + e * s)))

    n = (m(lat1) ** 2 - m(lat2) ** 2) / (q(lat2) - q(lat1))
    C = m(lat1) ** 2 + n * q(lat1)
    rho0 = a * math.sqrt(C - n * q(lat0)) / n
    rho = a * math.sqrt(C - n * q(math.radians(lat))) / n
    th = n * (math.radians(lon) - lon0)
    return rho * math.sin(th), rho0 - rho * math.cos(th)


PROJECTIONS = {"EPSG:32617": to_utm17n, "EPSG:5070": to_conus_albers}


def project_rings(rings, epsg):
    fn = PROJECTIONS[epsg]
    return [[fn(x, y) for x, y in r] for r in rings]


def geojson_polygons(geom):
    """Yield polygons as list-of-rings from Polygon/MultiPolygon geometry (rings are lists of (x, y))."""
    if geom["type"] == "Polygon":
        yield [[(c[0], c[1]) for c in r] for r in geom["coordinates"]]
    elif geom["type"] == "MultiPolygon":
        for poly in geom["coordinates"]:
            yield [[(c[0], c[1]) for c in r] for r in poly]
    else:
        raise ValueError(f"unsupported geometry {geom['type']}")


def ring_area(ring):
    s = 0.0
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        s += x1 * y2 - x2 * y1
    return s / 2.0


def polygon_area(rings):
    """Unsigned area: exterior minus holes."""
    return abs(ring_area(rings[0])) - sum(abs(ring_area(r)) for r in rings[1:])

# ---------------------------------------------------------------- grid and coverage


@dataclasses.dataclass(frozen=True)
class Grid:
    x0: float  # x of the upper-left corner
    y0: float  # y of the upper-left corner
    dx: float  # pixel width (>0)
    dy: float  # pixel height (>0); rows run downward (y decreases)
    nrows: int
    ncols: int

    def same_as(self, o):
        return (self.x0, self.y0, self.dx, self.dy, self.nrows, self.ncols) == (o.x0, o.y0, o.dx, o.dy, o.nrows, o.ncols)


def _clip(poly, edge, keep):
    """One Sutherland-Hodgman pass. edge = ('x'|'y', value); keep = lambda c >= / <=."""
    ax, v = edge
    out = []
    if not poly:
        return out
    prev = poly[-1]
    for cur in poly:
        pi, ci = keep(prev[ax == "y"], v), keep(cur[ax == "y"], v)
        if ci != pi:
            t = (v - prev[ax == "y"]) / (cur[ax == "y"] - prev[ax == "y"])
            pt = (v, prev[1] + t * (cur[1] - prev[1])) if ax == "x" else (prev[0] + t * (cur[0] - prev[0]), v)
            out.append(pt)
        if ci:
            out.append(cur)
        prev = cur
    return out


def clipped_area(ring, xmin, xmax, ymin, ymax):
    p = list(ring)
    for edge, keep in ((("x", xmin), lambda c, v: c >= v), (("x", xmax), lambda c, v: c <= v),
                       (("y", ymin), lambda c, v: c >= v), (("y", ymax), lambda c, v: c <= v)):
        p = _clip(p, edge, keep)
        if len(p) < 3:
            return 0.0
    return abs(ring_area(p))


def _inside_centres(rings, grid, r0, r1, c0, c1):
    """Even-odd fill by scanline at pixel-centre rows, for the sub-window [r0,r1) x [c0,c1)."""
    h, w = r1 - r0, c1 - c0
    mask = np.zeros((h, w), bool)
    xc = grid.x0 + (np.arange(c0, c1) + 0.5) * grid.dx
    edges = []
    for ring in rings:
        pts = ring if ring[0] != ring[-1] else ring[:-1]
        for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
            if y1 != y2:
                edges.append((x1, y1, x2, y2))
    if not edges:
        return mask
    E = np.array(edges)
    lo, hi = np.minimum(E[:, 1], E[:, 3]), np.maximum(E[:, 1], E[:, 3])
    for i in range(h):
        yc = grid.y0 - (r0 + i + 0.5) * grid.dy
        sel = (yc >= lo) & (yc < hi)
        if not sel.any():
            continue
        e = E[sel]
        xs = np.sort(e[:, 0] + (yc - e[:, 1]) * (e[:, 2] - e[:, 0]) / (e[:, 3] - e[:, 1]))
        for a, b in zip(xs[0::2], xs[1::2]):
            mask[i, (xc > a) & (xc < b)] = True
    return mask


def _edge_pixels(rings, grid, r0, r1, c0, c1):
    """Pixels touched by any polygon edge, found by sampling each edge at 1/4-pixel steps."""
    touched = np.zeros((r1 - r0, c1 - c0), bool)
    step = 0.25 * min(grid.dx, grid.dy)
    for ring in rings:
        pts = ring if ring[0] != ring[-1] else ring[:-1]
        for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
            n = max(2, int(math.hypot(x2 - x1, y2 - y1) / step) + 2)
            t = np.linspace(0.0, 1.0, n)
            cx = np.floor((x1 + t * (x2 - x1) - grid.x0) / grid.dx).astype(int) - c0
            ry = np.floor((grid.y0 - (y1 + t * (y2 - y1))) / grid.dy).astype(int) - r0
            ok = (cx >= 0) & (cx < c1 - c0) & (ry >= 0) & (ry < r1 - r0)
            touched[ry[ok], cx[ok]] = True
    return touched


def coverage_fractions(rings, grid):
    """Approximate fraction of each pixel covered by the polygon (exterior minus holes).

    Returns (r0, c0, array) for the polygon's bounding window clipped to the grid, or (0, 0, empty array).
    Pixels crossed by an edge get a Sutherland-Hodgman clip (exact for those pixels); the rest are 0 or 1 by pixel-centre fill.
    Known limit: an edge crossing a pixel by less than ~1/32 of its width can be missed (area error < 3% of one pixel; to be compared with exactextract).
    """
    xs = [p[0] for r in rings for p in r]
    ys = [p[1] for r in rings for p in r]
    c0 = max(0, int(math.floor((min(xs) - grid.x0) / grid.dx)))
    c1 = min(grid.ncols, int(math.ceil((max(xs) - grid.x0) / grid.dx)))
    r0 = max(0, int(math.floor((grid.y0 - max(ys)) / grid.dy)))
    r1 = min(grid.nrows, int(math.ceil((grid.y0 - min(ys)) / grid.dy)))
    if c1 <= c0 or r1 <= r0:
        return 0, 0, np.zeros((0, 0))
    cov = _inside_centres(rings, grid, r0, r1, c0, c1).astype(float)
    edge = _edge_pixels(rings, grid, r0, r1, c0, c1)
    pa = grid.dx * grid.dy
    for i, j in zip(*np.nonzero(edge)):
        xmin, xmax = grid.x0 + (c0 + j) * grid.dx, grid.x0 + (c0 + j + 1) * grid.dx
        ymax, ymin = grid.y0 - (r0 + i) * grid.dy, grid.y0 - (r0 + i + 1) * grid.dy
        a = clipped_area(rings[0], xmin, xmax, ymin, ymax) - sum(clipped_area(h, xmin, xmax, ymin, ymax) for h in rings[1:])
        cov[i, j] = min(1.0, max(0.0, a / pa))
    return r0, c0, cov

# ---------------------------------------------------------------- weighted statistics


def weighted_quantile(v, w, q):
    o = np.argsort(v, kind="mergesort")
    v, w = v[o], w[o]
    cw = np.cumsum(w) - 0.5 * w
    return float(np.interp(q * w.sum(), cw, v))


def weighted_stats(v, w):
    """Coverage-weighted mean, median, P90 and SD (population form, 'pixel spread, not uncertainty')."""
    w = np.asarray(w, float)
    v = np.asarray(v, float)
    sw = w.sum()
    m = float((v * w).sum() / sw)
    return {"mean": m, "median": weighted_quantile(v, w, 0.5), "p90": weighted_quantile(v, w, 0.9),
            "sd": float(math.sqrt(((v - m) ** 2 * w).sum() / sw))}
