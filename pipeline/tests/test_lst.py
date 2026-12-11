import json, unittest
import numpy as np
import conftest  # noqa: F401
from conftest import SAMPLES
from observatory_pipeline.geo import Grid
from observatory_pipeline.sources import landsat_lst as L

G = Grid(500000.0, 2850000.0, 30.0, 30.0, 10, 10)
P = dict(L.DEFAULT_PARAMS)
DN = 30000  # 30000 * 0.00341802 + 149 = 251.5406 K


def scene(id_, date, dn=DN, qa=0, epsg=32617, grid=G, st_qa=None, cat="T1"):
    shape = (grid.nrows, grid.ncols)
    return L.Scene(id_, f"{date}T15:50:00Z", "landsat-9", cat, "absent", epsg, grid, np.full(shape, dn, np.uint16),
                   np.full(shape, qa, np.uint16), None if st_qa is None else np.full(shape, st_qa, np.int16))


class TestComposite(unittest.TestCase):
    def test_mock_scale_and_offset(self):
        lst, _ = L.scene_lst_K(scene("a", "2024-06-05"), P)
        self.assertAlmostEqual(lst[0, 0], 30000 * 0.00341802 + 149.0, 9)

    def test_mock_dn0_and_each_masked_bit_become_nan(self):
        s = scene("a", "2024-06-05"); s.lwir_dn[0, 0] = 0
        s.qa_pixel[0, 1] = 1 << 3          # cloud
        s.qa_pixel[0, 2] = 1 << 5          # snow
        s.qa_pixel[0, 3] = 1 << 7          # water
        s.qa_pixel[0, 4] = 1 << 6          # clear-confidence bit: NOT masked
        lst, _ = L.scene_lst_K(s, P)
        self.assertTrue(np.isnan(lst[0, :4]).all()); self.assertTrue(np.isfinite(lst[0, 4]))
        for b in P["qa_pixel_bits_masked"]:
            s2 = scene("b", "2024-06-05", qa=1 << b)
            self.assertTrue(np.isnan(L.scene_lst_K(s2, P)[0]).all(), b)

    def test_mock_same_date_scenes_count_as_one_observation(self):
        sc = [scene("a", "2024-06-05"), scene("b", "2024-06-05"), scene("c", "2024-06-21")]
        c = L.composite(sc, P)
        self.assertEqual(int(c["n_obs"][0, 0]), 2)
        self.assertTrue(np.isnan(c["lst_K"]).all())        # N=3 not met: missing stays missing

    def test_mock_min_obs_and_median(self):
        sc = [scene(f"s{i}", f"2024-06-{5+i:02d}", dn=dn) for i, dn in enumerate((29000, 30000, 31000))]
        c = L.composite(sc, P)
        self.assertAlmostEqual(c["lst_K"][3, 3], 30000 * 0.00341802 + 149.0, 6)   # median
        self.assertEqual(int(c["n_obs"][3, 3]), 3)
        c2 = L.composite(sc, dict(P, composite="mean"))
        self.assertAlmostEqual(c2["lst_K"][3, 3], 30000 * 0.00341802 + 149.0, 6)

    def test_mock_cloudy_pixel_drops_below_n(self):
        sc = [scene(f"s{i}", f"2024-06-{5+i:02d}") for i in range(3)]
        sc[0].qa_pixel[2, 2] = 1 << 3
        c = L.composite(sc, P)
        self.assertTrue(np.isnan(c["lst_K"][2, 2])); self.assertTrue(np.isfinite(c["lst_K"][2, 3]))

    def test_mock_st_unc_scaled_and_cutoff_off_by_default(self):
        sc = [scene(f"s{i}", f"2024-06-{5+i:02d}", st_qa=250) for i in range(3)]
        c = L.composite(sc, P)
        self.assertAlmostEqual(c["st_unc_K"][0, 0], 2.5)

    def test_mock_wrong_epsg_or_grid_fails_layer(self):
        with self.assertRaisesRegex(L.LayerError, "EPSG:32618"):
            L.composite([scene("a", "2024-06-05"), scene("b", "2024-06-06", epsg=32618)], P)
        g2 = Grid(500030.0, 2850000.0, 30.0, 30.0, 10, 10)
        with self.assertRaisesRegex(L.LayerError, "grid"):
            L.composite([scene("a", "2024-06-05"), scene("b", "2024-06-06", grid=g2)], P)

    def test_item_epsg_both_spellings(self):
        self.assertEqual(L.item_epsg({"proj:epsg": 32617}), 32617)
        self.assertEqual(L.item_epsg({"proj:code": "EPSG:32617"}), 32617)
        self.assertIsNone(L.item_epsg({}))


class TestTractRows(unittest.TestCase):
    SQ = [[[(500030.0, 2849970.0), (500180.0, 2849970.0), (500180.0, 2849800.0), (500030.0, 2849800.0)]]]

    def comp(self, nan_frac_cols=()):
        sc = [scene(f"s{i}", f"2024-06-{5+i:02d}") for i in range(3)]
        for s in sc:
            for c in nan_frac_cols:
                s.qa_pixel[:, c] = 1 << 3
        return L.composite(sc, P)

    def test_mock_rows_complete_and_values(self):
        land = np.ones((10, 10), bool)
        rows = L.tract_rows("12086000100", self.SQ, self.comp(), land, P)
        m = {r["metric"]: r for r in rows}
        self.assertEqual(m["clear_frac"]["value"], 1.0)
        self.assertAlmostEqual(m["lst_mean_degC"]["value"], round(30000 * 0.00341802 + 149.0 - 273.15, 3), 3)
        self.assertEqual(m["lst_sd_degC"]["value"], 0.0)
        self.assertEqual(m["n_valid_px"]["value"], m["n_land_px"]["value"])
        self.assertIsNone(m["st_unc_mean_K"]["value"]); self.assertIn("st_qa_absent", m["st_unc_mean_K"]["flags"])
        self.assertTrue(all("n_obs" in r for r in rows if r["metric"].startswith("lst_")))

    def test_mock_suppressed_when_under_half_valid(self):
        land = np.ones((10, 10), bool)
        rows = L.tract_rows("g", self.SQ, self.comp(nan_frac_cols=(1, 2, 3, 4)), land, P)   # tract spans cols 1..5
        self.assertFalse(any(r["metric"].startswith("lst_") for r in rows))
        self.assertTrue(all("suppressed_insufficient_data" in r["flags"] for r in rows))
        self.assertEqual({r["metric"] for r in rows}, {"n_land_px", "n_valid_px", "clear_frac", "clear_frac_weighted"})

    def test_mock_no_land_tract(self):
        rows = L.tract_rows("g", self.SQ, self.comp(), np.zeros((10, 10), bool), P)
        self.assertEqual(len(rows), 1); self.assertEqual(rows[0]["flags"], ["no_land"])

    def test_mock_static_land_mask_is_denominator_not_qa_water(self):
        land = np.ones((10, 10), bool); land[:, 4:6] = False          # water columns excluded by the STATIC mask
        rows = {r["metric"]: r for r in L.tract_rows("g", self.SQ, self.comp(), land, P)}
        self.assertEqual(rows["clear_frac"]["value"], 1.0)
        self.assertLess(rows["n_land_px"]["value"], 25)


class TestReviewFixes(unittest.TestCase):
    SQ = TestTractRows.SQ

    def test_mock_caution_band_50_to_75_percent_valid(self):
        land = np.ones((10, 10), bool)
        rows = L.tract_rows("g", self.SQ, TestTractRows().comp(nan_frac_cols=(1, 2)), land, P)   # 2 of 5 cols cloudy: 60% valid
        m = {r["metric"]: r for r in rows}
        self.assertTrue(0.5 <= m["clear_frac"]["value"] < 0.75)
        self.assertIn("use_with_caution", m["lst_mean_degC"]["flags"]); self.assertIn("lst_mean_degC", m)
        full = {r["metric"]: r for r in L.tract_rows("g", self.SQ, TestTractRows().comp(), land, P)}
        self.assertNotIn("use_with_caution", full["lst_mean_degC"].get("flags", []))

    def test_mock_partial_raster_coverage_flag(self):
        land = np.ones((10, 10), bool)
        big = [[[(500030.0, 2849970.0), (500600.0, 2849970.0), (500600.0, 2849800.0), (500030.0, 2849800.0)]]]  # runs off the grid
        rows = L.tract_rows("g", big, TestTractRows().comp(), land, P)
        self.assertTrue(all("partial_raster_coverage" in r["flags"] for r in rows if r["metric"] in ("clear_frac", "lst_mean_degC")))
        ok = L.tract_rows("g", self.SQ, TestTractRows().comp(), land, P)
        self.assertFalse(any("partial_raster_coverage" in r.get("flags", []) for r in ok))

    def test_mock_weighted_clear_frac_reported_beside_count_based(self):
        land = np.ones((10, 10), bool)
        m = {r["metric"]: r["value"] for r in L.tract_rows("g", self.SQ, TestTractRows().comp(), land, P)}
        self.assertEqual(m["clear_frac_weighted"], 1.0)

    def test_shared_grid_padding_and_refusals(self):
        ref = Grid(500000.0, 2850000.0, 30.0, 30.0, 100, 100)
        shared = L.snap_grid((500095.0, 2849000.0, 500400.0, 2849500.0), ref)
        self.assertLessEqual(shared.x0, 500095.0); self.assertGreaterEqual(shared.x0 + shared.ncols * 30, 500400.0)
        src = Grid(shared.x0 + 60, shared.y0 - 30, 30.0, 30.0, 3, 4)       # a smaller scene window, lattice aligned
        arr = np.full((3, 4), 7, np.uint16)
        out = L.pad_to_grid(arr, src, shared, 0)
        self.assertEqual(out.shape, (shared.nrows, shared.ncols)); self.assertEqual(int(out.sum()), 7 * 12); self.assertEqual(out[1, 2], 7)
        with self.assertRaisesRegex(L.LayerError, "fraction of a pixel"):
            L.pad_to_grid(arr, Grid(shared.x0 + 10, shared.y0, 30.0, 30.0, 3, 4), shared, 0)
        with self.assertRaisesRegex(L.LayerError, "pixel size"):
            L.pad_to_grid(arr, Grid(shared.x0, shared.y0, 15.0, 15.0, 3, 4), shared, 0)
        # scenes of different shapes become equal-shaped, so check_scenes no longer raises on real path/row mosaics
        a = L.pad_to_grid(arr, src, shared, 0); b = L.pad_to_grid(np.ones((5, 5), np.uint16), Grid(shared.x0, shared.y0, 30.0, 30.0, 5, 5), shared, 0)
        self.assertEqual(a.shape, b.shape)

    def test_band_alignment_checked(self):
        g2 = Grid(500030.0, 2850000.0, 30.0, 30.0, 10, 10)
        L.check_band_alignment(G, 32617, [("qa_pixel", G, 32617)])
        with self.assertRaisesRegex(L.LayerError, "qa_pixel"):
            L.check_band_alignment(G, 32617, [("qa_pixel", g2, 32617)])
        with self.assertRaisesRegex(L.LayerError, "qa"):
            L.check_band_alignment(G, 32617, [("qa", G, 32618)])

    def test_mock_land_mask_from_nlcd_class11_with_epoch(self):
        lc = np.full((4, 4), 21, np.uint8); lc[:, 2:] = 11
        lcg = Grid(0.0, 120.0, 30.0, 30.0, 4, 4)
        target = Grid(0.0, 120.0, 30.0, 30.0, 4, 4)
        lm = L.land_mask_from_nlcd(lc, lcg, target, lambda x, y: (x, y), 2021)
        self.assertEqual(lm.mask[:, :2].all(), True); self.assertFalse(lm.mask[:, 2:].any())
        d = lm.describe(); self.assertEqual((d["epoch"], d["water_class"], d["n_land_px"]), (2021, 11, 8))
        shifted = L.land_mask_from_nlcd(lc, lcg, target, lambda x, y: (x + 1000, y), 2021)    # outside the raster: NOT land
        self.assertFalse(shifted.mask.any())

    def test_mock_year_summary_and_st_qa_sensitivity_not_applied(self):
        sc = [scene(f"s{i}", d, st_qa=250 if i else 400) for i, d in enumerate(("2023-06-05", "2023-06-21", "2024-06-07", "2024-06-23"))]
        c = L.composite(sc, P)
        ys = L.year_clear_summary(c, np.ones((10, 10), bool))
        self.assertEqual(set(ys), {"2023", "2024"}); self.assertEqual(ys["2023"]["median_clear_dates_per_land_px"], 2.0)
        diag = L.st_qa_sensitivity(sc, P)
        self.assertEqual(set(diag), {"2K", "3K"}); self.assertFalse(diag["2K"]["applied"])
        self.assertIsNone(P["st_qa_max_K"])

    def test_extras_use_kept_items_and_record_summers(self):
        items = json.load(open(SAMPLES / "remote-sensing" / "landsat_c2l2_southflorida_summer2024.json"))["items"]
        kept, _ = L.select_items(items, P)
        sc = [scene(f"s{i}", d) for i, d in enumerate(("2023-06-05", "2023-06-21", "2024-06-07"))]
        ex = L.lst_layer_extras(kept, L.composite(sc, P), L.LandMask(np.ones((10, 10), bool), G, "NLCD", 2021), P, "c", "r")
        self.assertEqual((ex["n_summers"], ex["summers"]), (2, ["2023", "2024"]))
        self.assertEqual(ex["status_flags_computed"], ["atmospheric_input_break"])
        self.assertEqual(ex["scene_ids"], sorted(i["id"] for i in kept)); self.assertEqual(ex["land_mask"]["epoch"], 2021)
        self.assertIn("coverage_method", ex["parameters"]); self.assertIn("approximate", ex["parameters"]["coverage_method"])


class TestSelectionAndFlags(unittest.TestCase):
    items = json.load(open(SAMPLES / "remote-sensing" / "landsat_c2l2_southflorida_summer2024.json"))["items"]

    def test_real_sample_tier2_excluded_and_counted(self):
        kept, rep = L.select_items(self.items, P)
        n_t2 = sum(1 for i in self.items if i["landsat:collection_category"] != "T1")
        self.assertGreater(n_t2, 0)
        self.assertEqual(rep["excluded_tier"], n_t2)
        self.assertEqual(len(kept) + rep["excluded_tier"] + rep["excluded_season"] + rep["excluded_platform"] + rep["excluded_cloud"], len(self.items))
        self.assertTrue(all(i["landsat:collection_category"] == "T1" for i in kept))

    def test_real_sample_overpass_in_local_time(self):
        lo, hi = L.overpass_local_range(self.items)
        self.assertTrue("09:00" < lo <= hi < "13:00", (lo, hi))   # derived from the items, not asserted generically
        kept, _ = L.select_items(self.items, P)
        klo, khi = L.overpass_local_range(kept)
        self.assertTrue(lo <= klo <= khi <= hi)               # kept items only (Tier 2 and others excluded)

    def test_flags_single_season_and_break(self):
        y, f = L.layer_flags(["2024-06-05", "2024-07-01"]); self.assertEqual((y, f), (["2024"], ["single_season_snapshot"]))
        y, f = L.layer_flags(["2023-07-01", "2024-07-01"]); self.assertEqual(f, ["atmospheric_input_break"])
        y, f = L.layer_flags(["2024-07-01", "2025-07-01"]); self.assertEqual(f, [])

    def test_cache_key_changes_with_each_input(self):
        it = [{"id": "A", "properties": {"updated": "u1"}}, {"id": "B", "properties": {}}]
        k = L.composite_cache_key(it, P, "c1", "r1")
        self.assertEqual(k, L.composite_cache_key(list(reversed(it)), P, "c1", "r1"))
        self.assertNotEqual(k, L.composite_cache_key(it, dict(P, min_clear_obs_per_pixel=4), "c1", "r1"))
        self.assertNotEqual(k, L.composite_cache_key(it, dict(P, qa_pixel_bits_masked=[0, 1, 2, 3, 4, 5]), "c1", "r1"))
        self.assertNotEqual(k, L.composite_cache_key(it, P, "c2", "r1"))
        self.assertNotEqual(k, L.composite_cache_key(it, P, "c1", "r2"))
        it2 = [{"id": "A", "properties": {"updated": "u2"}}, it[1]]
        self.assertNotEqual(k, L.composite_cache_key(it2, P, "c1", "r1"))

    def test_search_body(self):
        b = L.stac_search_body([-80.9, 25.1, -80.0, 26.98], "2024-06-01", "2024-08-31")
        self.assertEqual(b["collections"], ["landsat-c2-l2"]); self.assertEqual(b["query"]["eo:cloud_cover"]["lt"], 20)


if __name__ == "__main__":
    unittest.main()
