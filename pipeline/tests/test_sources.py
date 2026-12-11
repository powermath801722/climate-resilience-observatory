import json, unittest
import conftest  # noqa: F401
from conftest import FIX, SAMPLES
import numpy as np
from observatory_pipeline.geo import Grid
from observatory_pipeline.sources import acs, climate, geometry, nlcd, nri, places, svi
from observatory_pipeline.config import validate_region_config


class TestACS(unittest.TestCase):
    raw = (FIX / "mock_acs_response.json").read_bytes()

    def rows(self):
        return {(r["geoid"], r["metric"]): r for r in acs.tract_rows(acs.parse_acs(self.raw))}

    def test_mock_geoid_and_moe_kept(self):
        r = self.rows()
        x = r[("12086000100", "total_population")]
        self.assertEqual((x["value"], x["moe"]), (4000.0, 100.0))

    def test_mock_sentinels_become_null_with_flag_never_values(self):
        r = self.rows()[("12086000200", "median_household_income_usd")]
        self.assertIsNone(r["value"]); self.assertIsNone(r["moe"]); self.assertIn("annotation_sentinel_estimate", r["flags"])
        for row in self.rows().values():
            self.assertNotIn(row["value"], acs.SENTINELS)

    def test_mock_cv_rules(self):
        r = self.rows()
        hi = r[("12011000300", "median_household_income_usd")]      # CV about 0.81 -> suppressed
        self.assertIsNone(hi["value"]); self.assertIn("suppressed_cv_gt_40", hi["flags"])
        self.assertAlmostEqual(acs.cv(55000, 6000), 6000 / 1.645 / 55000)
        self.assertIsNone(acs.cv(0, 10)); self.assertIsNone(acs.cv(None, 10))

    def test_mock_cv_warning_band(self):
        est = 1000.0; moe = 0.35 * 1.645 * est
        recs = [{"geoid": "12086000100", "name": "x", "vars": {"B01003_001": (est, moe, [])}}]
        self.assertIn("warn_cv_30_40", acs.tract_rows(recs)[0]["flags"])

    def test_derived_moe_formulas_against_hand_values(self):
        self.assertAlmostEqual(acs.sum_moe([3, 4]), 5.0)
        self.assertIsNone(acs.sum_moe([3, None]))
        # proportion p = 20/100 = 0.2 ; sqrt(10^2 - 0.04*20^2)/100 = sqrt(100-16)/100
        self.assertAlmostEqual(acs.ratio_moe(20, 10, 100, 20), (84 ** 0.5) / 100)
        # negative radicand falls back to the ratio formula
        self.assertAlmostEqual(acs.ratio_moe(90, 1, 100, 50), ((1 + 0.81 * 2500) ** 0.5) / 100)
        self.assertIsNone(acs.ratio_moe(1, 1, 0, 1))

    def test_mock_derived_pct_carries_moe(self):
        r = self.rows()[("12086000100", "pct_below_poverty")]
        self.assertAlmostEqual(r["value"], 100 * 800 / 3900); self.assertGreater(r["moe"], 0)
        p65 = self.rows()[("12086000100", "pct_age_65_plus")]
        self.assertAlmostEqual(p65["value"], 100 * 12 * 40 / 4000)

    def test_missing_key_html_is_an_error_not_empty(self):
        with self.assertRaises(ValueError):
            acs.parse_acs((FIX / "mock_acs_missing_key.html").read_bytes())

    def test_url_has_moe_vars_and_no_key(self):
        u = acs.acs_url(2024)
        self.assertIn("B19013_001M", u); self.assertNotIn("key=", u); self.assertLessEqual(len(acs.all_vars()) * 2 + 1, 50)
        self.assertIn("/data/2024/acs/acs5", u)


class TestPlaces(unittest.TestCase):
    def test_real_saved_sample_parses(self):
        raw = (SAMPLES / "health" / "places_tract_miami-dade_sample.json").read_bytes()
        rows = places.parse_places(raw)
        r = rows[0]
        self.assertEqual((r["geoid"], r["metric"], r["value"], r["ci_low"], r["ci_high"]), ("12086000107", "chd_crude_pct", 6.5, 5.7, 7.3))
        self.assertIn("model_based", r["flags"]); self.assertEqual(r["data_year"], "2023")

    def test_mock_missing_value_stays_null_and_flagged_unknown_type_skipped(self):
        base = json.loads((SAMPLES / "health" / "places_tract_miami-dade_sample.json").read_text())[0]
        miss = dict(base); del miss["data_value"]
        other = dict(base, data_value_type="Something else")
        rows = places.parse_places(json.dumps([miss, other]).encode())
        self.assertEqual(len(rows), 1); self.assertIsNone(rows[0]["value"]); self.assertIn("missing_upstream", rows[0]["flags"])

    def test_error_body_raises(self):
        with self.assertRaises(ValueError):
            places.parse_places(b'{"error":true,"message":"x"}')

    def test_url_pages_and_orders(self):
        u = places.places_urls(offset=50000)
        self.assertIn("%24offset=50000", u.replace("$", "%24")); self.assertIn("order", u)


class TestSviNri(unittest.TestCase):
    def test_mock_svi_sentinel_and_county_filter(self):
        rows = svi.parse_svi((FIX / "mock_svi.csv").read_bytes())
        self.assertFalse(any(r["geoid"].startswith("13") for r in rows))
        s = [r for r in rows if r["geoid"] == "12086000200" and r["metric"] == "svi_overall_pctile"][0]
        self.assertIsNone(s["value"]); self.assertEqual(s["flags"], ["sentinel_-999"])

    def test_svi_missing_column_fails_loudly(self):
        with self.assertRaises(ValueError):
            svi.parse_svi(b"FIPS,SOMETHING\n12086000100,1\n")

    def test_mock_nri_context_only_and_missing_flagged(self):
        rows = nri.parse_nri((FIX / "mock_nri.csv").read_bytes())
        self.assertTrue(all("context_only" in r["flags"] for r in rows))
        m = [r for r in rows if r["geoid"] == "12086000200" and r["metric"] == "nri_hwav_risk_score"][0]
        self.assertIsNone(m["value"]); self.assertIn("missing_upstream", m["flags"])


class TestClimate(unittest.TestCase):
    def test_real_sample_summary_and_no_fill(self):
        d = json.load(open(SAMPLES / "climate" / "sample_era5_2024_trimmed.json"))
        s = climate.summarise(d, threshold=30.0)
        self.assertEqual(s["n_years"], 1); self.assertEqual(s["units"], "°C"); self.assertLessEqual(s["completeness"], 1.0)
        d2 = json.loads(json.dumps(d)); d2["daily"]["temperature_2m_max"][0] = None
        s2 = climate.summarise(d2, threshold=30.0)
        self.assertLess(s2["completeness"], s["completeness"])             # the gap is reported, not filled

    def test_each_model_uses_own_baseline_and_drops_are_reported(self):
        S = lambda m, d: {"mean_C": m, "mean_annual_days_ge_threshold": d}
        out = climate.ensemble({
            "A": {"baseline": S(30, 10), "windows": {"w": S(32, 30)}},
            "B": {"baseline": S(28, 5), "windows": {"w": S(29, 8)}},
            "C": {"baseline": None, "windows": {"w": S(40, 99)}},
            "D": {"baseline": S(30, 10), "windows": {"w": None}}})
        self.assertEqual(out["per_model"]["A"]["w"]["delta_mean_C"], 2); self.assertEqual(out["per_model"]["B"]["w"]["delta_mean_C"], 1)
        self.assertEqual(set(out["dropped"]), {"C", "D"})
        r = out["range"]["w:delta_mean_C"]; self.assertEqual((r["min"], r["max"], r["n_models"]), (1, 2, 2))
        self.assertNotIn("mean", r)                                       # range only

    def test_urls_pin_models(self):
        self.assertIn("models=era5", climate.era5_url("2020-01-01", "2020-12-31"))
        self.assertIn("models=MRI_AGCM3_2_S", climate.cmip6_url("MRI_AGCM3_2_S", "1991-01-01", "2020-12-31"))
        self.assertEqual(len(climate.CMIP6_MODELS), 7)

    def test_error_body_raises(self):
        with self.assertRaises(ValueError):
            climate.parse_series(b'{"error":true,"reason":"Daily API request limit exceeded"}')


class TestNlcdAndGeometry(unittest.TestCase):
    G = Grid(0.0, 10.0, 1.0, 1.0, 10, 10)
    POLY = [[[(1.0, 9.0), (5.0, 9.0), (5.0, 5.0), (1.0, 5.0)]]]

    def test_water_excluded_from_denominator_and_nodata_ignored(self):
        vals = np.full((10, 10), 40.0); lc = np.full((10, 10), 21)
        lc[1:3, 1:3] = 11; vals[3:5, 1:3] = 255
        rows = nlcd.tract_rows("12086000100", self.POLY, self.G, vals, lc, 255, "impervious", (2024, 2024))
        self.assertEqual(rows[0]["value"], 40.0); self.assertEqual(rows[1]["value"], 4)
        self.assertEqual(rows[0]["n_obs"], 16 - 4 - 4)

    def test_all_water_gives_null_flagged(self):
        rows = nlcd.tract_rows("g", self.POLY, self.G, np.full((10, 10), 5.0), np.full((10, 10), 11), 255, "tcc", (2023, 2023))
        self.assertIsNone(rows[0]["value"]); self.assertIn("no_valid_land_pixels", rows[0]["flags"])

    def test_geometry_filter_and_set_equality(self):
        f = lambda g: {"properties": {"STATEFP": g[:2], "COUNTYFP": g[2:5], "GEOID": g}, "geometry": {"type": "Polygon", "coordinates": [[[0.123456789, 1.0], [1, 1], [1, 0]]]}}
        fs = geometry.filter_pilot([f("12086000100"), f("12011000300"), f("13121000100"), f("12001000100")])
        self.assertEqual([x["properties"]["GEOID"] for x in fs], ["12011000300", "12086000100"])
        self.assertEqual(geometry.geoid_sets_equal(["a", "b"], ["b", "c"]), (False, ["a"], ["c"]))
        disp = geometry.display_geojson(fs)
        self.assertEqual(disp["features"][0]["geometry"]["coordinates"][0][0][0], 0.12346)
        with self.assertRaises(ValueError):
            geometry.filter_pilot([{"properties": {"STATEFP": "12", "COUNTYFP": "086", "GEOID": "12086"}, "geometry": {}}])

    def test_display_geometry_is_immutable_and_hashed(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            c = {"type": "FeatureCollection", "features": []}
            p, sha, n = geometry.write_display(c, d, "tiger2025")
            self.assertIn(sha[:8], p.name)
            p.write_bytes(b"tampered")
            with self.assertRaises(RuntimeError):
                geometry.write_display(c, d, "tiger2025")


class TestConfig(unittest.TestCase):
    def test_shipped_region_config_is_valid(self):
        validate_region_config(json.load(open(conftest.ROOT / "data" / "regions" / "south-florida.json")))

    def test_url_host_and_key_fields_rejected(self):
        base = json.load(open(conftest.ROOT / "data" / "regions" / "south-florida.json"))
        for bad in ({"url": "x"}, {"host": "x"}, {"note": "see https://evil.test/x"}, {"census_api_key": "x"}, {"note": "data.evil.com"}):
            with self.assertRaises(ValueError, msg=bad):
                validate_region_config(dict(base, **bad))


if __name__ == "__main__":
    unittest.main()
