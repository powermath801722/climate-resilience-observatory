import math, unittest
import numpy as np
import conftest  # noqa: F401
from observatory_pipeline import geo
from observatory_pipeline.geo import Grid, coverage_fractions, weighted_stats


class TestProjection(unittest.TestCase):
    def test_utm17n_properties(self):
        e, n = geo.to_utm17n(-81.0, 0.0)
        self.assertAlmostEqual(e, 500000.0, 4); self.assertAlmostEqual(n, 0.0, 4)
        e, n = geo.to_utm17n(-80.0, 0.0)           # 1 degree east of the central meridian at the equator
        self.assertAlmostEqual(e - 500000, 111319.49 * 0.9996, delta=15)  # spherical-ish check, not a pyproj comparison
        e1, n1 = geo.to_utm17n(-80.1918, 25.7617)  # Miami: plausible UTM 17N window; NOT compared to pyproj (absent)
        self.assertTrue(550000 < e1 < 600000 and 2800000 < n1 < 2900000)

    def test_albers_origin_and_symmetry(self):
        x, y = geo.to_conus_albers(-96.0, 23.0)
        self.assertAlmostEqual(x, 0, 3); self.assertAlmostEqual(y, 0, 3)
        xe, _ = geo.to_conus_albers(-90.0, 40.0); xw, _ = geo.to_conus_albers(-102.0, 40.0)
        self.assertAlmostEqual(xe, -xw, 3)

    def test_pyproj_agreement_if_available(self):
        try:
            import pyproj
        except ImportError:
            self.skipTest("pyproj not installed in this environment (agreement NOT verified)")
        t = pyproj.Transformer.from_crs(4326, 32617, always_xy=True)
        x, y = t.transform(-80.1918, 25.7617)
        e, n = geo.to_utm17n(-80.1918, 25.7617)
        self.assertLess(math.hypot(x - e, y - n), 0.05)


class TestCoverage(unittest.TestCase):
    G = Grid(0.0, 10.0, 1.0, 1.0, 10, 10)

    def total(self, rings):
        r0, c0, cov = coverage_fractions(rings, self.G)
        return cov.sum() * self.G.dx * self.G.dy, cov

    def test_aligned_square_is_exactly_one_or_zero(self):
        tot, cov = self.total([[(2, 8), (5, 8), (5, 5), (2, 5)]])
        self.assertAlmostEqual(tot, 9.0, 9); self.assertTrue(set(np.unique(cov)) <= {0.0, 1.0})

    def test_offset_rectangle_fractions_sum_to_area(self):
        tot, cov = self.total([[(2.25, 7.5), (5.5, 7.5), (5.5, 4.1), (2.25, 4.1)]])
        self.assertAlmostEqual(tot, 3.25 * 3.4, 6)
        self.assertAlmostEqual(cov.max(), 1.0)

    def test_triangle_and_concave_area_exact(self):
        tri = [[(1.3, 1.3), (8.7, 2.1), (4.4, 8.8)]]
        self.assertAlmostEqual(self.total(tri)[0], abs(geo.ring_area(tri[0])), delta=1e-4)  # documented sliver limit
        conc = [[(1, 1), (9, 1), (9, 9), (5, 4), (1, 9)]]
        self.assertAlmostEqual(self.total(conc)[0], abs(geo.ring_area(conc[0])), delta=1e-4)

    def test_hole_subtracted(self):
        ext = [(1, 9), (9, 9), (9, 1), (1, 1)]; hole = [(3.5, 6.5), (6.5, 6.5), (6.5, 3.5), (3.5, 3.5)]
        self.assertAlmostEqual(self.total([ext, hole])[0], 64 - 9, 6)

    def test_polygon_partly_outside_grid_is_clipped(self):
        tot, _ = self.total([[(-3, 5), (3, 5), (3, 2), (-3, 2)]])
        self.assertAlmostEqual(tot, 9.0, 6)

    def test_fully_outside_gives_empty(self):
        self.assertEqual(coverage_fractions([[(20, 20), (21, 20), (21, 21)]], self.G)[2].size, 0)

    def test_weighted_stats(self):
        s = weighted_stats(np.array([10., 20., 30.]), np.array([1., 1., 2.]))
        self.assertAlmostEqual(s["mean"], 22.5)
        self.assertAlmostEqual(s["sd"], math.sqrt(((10-22.5)**2 + (20-22.5)**2 + 2*(30-22.5)**2) / 4))
        self.assertTrue(10 <= s["p90"] <= 30)


if __name__ == "__main__":
    unittest.main()
