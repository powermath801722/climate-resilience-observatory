import json, os, pathlib, tempfile, unittest
import conftest  # noqa: F401
from conftest import FIX, SAMPLES
from observatory_pipeline import layers as L, qa, stages
from observatory_pipeline.provenance import validate_sidecar
from observatory_pipeline.release import ReleaseError, build_release
from observatory_pipeline.util import sha256_file

REC = {"fetch_id": "mock-1", "url_redacted": "https://data.cdc.gov/x?key=REDACTED", "raw_sha256": "a" * 64, "raw_bytes": 3,
       "retrieved_at": "2026-12-11T00:00:00Z", "source_last_modified": "absent", "checksum_scope": "full"}


def good_layer(key="places", lid="mock_layer", rows=None):
    rows = rows or [{"geoid": "12086000100", "metric": "x_pct", "value": 1.0, "flags": []}]
    sc = L.make_sidecar(key, lid, "t", "d", rows, fetch_records=[REC], geography_vintage="v", pipeline_commit="abc",
                        processing_steps=[{"step": "s"}], status_flags=["mock_fixture"])
    return {"layer_id": lid, "layer": {"geography_vintage": "v", "metrics": rows}, "sidecar": sc}


def lst_layer(rows, flags=(), summers=("2024", "2025", "2026", "2027"), land_mask=True, extra=None):
    sc = L.make_sidecar("lst", "mock_lst", "t", "d", rows, fetch_records=[REC], geography_vintage="v", pipeline_commit="abc",
                        processing_steps=[{"step": "s"}], status_flags=list(flags),
                        extra=dict({"n_seasons_in_composite": len(summers), "n_summers": len(summers), "overpass_local_min": "10:50",
                                   "overpass_local_max": "11:00", "composite_cache_key": "k", "temporal_coverage": "x",
                                   "dates_used": [f"{y}-07-01" for y in sorted(summers)]},
                                   **({"land_mask": {"source": "NLCD", "epoch": 2021, "water_class": 11}} if land_mask else {}), **(extra or {})))
    return {"layer_id": "mock_lst", "layer": {"metrics": rows}, "sidecar": sc}


def lr(g, **m):
    return [{"geoid": g, "metric": k, "value": v, "flags": [] if v is not None else ["missing_upstream"]} for k, v in m.items()]


class TestSecretScan(unittest.TestCase):
    def scan(self, text, secret=()):
        with tempfile.TemporaryDirectory() as d:
            (pathlib.Path(d) / "m.json").write_text(text)
            return qa.scan_secrets(d, secret)

    def test_mock_planted_forms_each_fail(self):
        fake = "FAKEKEY1234567890abcdef"
        cases = ['{"u":"https://api.census.gov/x?get=A&key=%s"}' % fake, '{"u":"https://b.blob/x?sv=2021&sig=abcdef"}',
                 '{"h":"Authorization: Bearer abc"}', '{"t":"token=abcdefghijklmnop12"}', '{"k":"sb_secret_abc"}',
                 '{"k":"sk-ant-api03-abc"}', '{"k":"github_pat_11ABC"}', '{"k":"ghp_abcDEF123"}',
                 '{"j":"eyJhbGciOiJIUzI1.eyJzdWIiOiIxMjM0.sig"}', '{"enc":"%s"}' % fake,
                 '{"enc":"a%2Fb"}']
        for i, c in enumerate(cases):
            self.assertTrue(self.scan(c, [fake] if i < 10 else ["a/b"]), c)

    def test_clean_redacted_passes_and_never_returns_the_match(self):
        self.assertEqual(self.scan('{"u":"https://x/?key=REDACTED&sig=REDACTED","note":"no token here"}'), [])
        hits = self.scan('{"k":"sb_secret_SUPERSECRET"}')
        self.assertNotIn("SUPERSECRET", json.dumps(hits))


class TestLayerChecks(unittest.TestCase):
    def errs(self, layer):
        return qa.check_tract_layer(layer["layer"], layer["sidecar"])[0]

    def test_good_layer_passes(self):
        self.assertEqual(self.errs(good_layer()), [])

    def test_lst_missing_clear_frac_or_n_valid_fails(self):
        self.assertEqual(self.errs(lst_layer(lr("12086000100", lst_mean_degC=30.0, clear_frac=0.9, n_valid_px=10))), [])
        for rows in (lr("12086000100", lst_mean_degC=30.0, n_valid_px=10), lr("12086000100", lst_mean_degC=30.0, clear_frac=0.9)):
            self.assertTrue(any("without clear_frac" in e for e in self.errs(lst_layer(rows))))

    def test_suppressed_tract_with_lst_rows_fails(self):
        rows = lr("12086000100", lst_mean_degC=30.0, clear_frac=0.2, n_valid_px=3)
        rows[1]["flags"] = ["suppressed_insufficient_data"]
        self.assertTrue(any("suppressed tract" in e for e in self.errs(lst_layer(rows))))

    def test_single_season_rank_rejected_but_snapshot_values_ok(self):
        ok = lr("12086000100", lst_mean_degC=30.0, clear_frac=0.9, n_valid_px=10)
        snap = dict(summers=("2024",), flags=["single_season_snapshot"])
        self.assertEqual(self.errs(lst_layer(ok, **snap)), [])
        bad = ok + lr("12086000100", lst_rank=3)
        self.assertTrue(any("single_season_snapshot" in e for e in self.errs(lst_layer(bad, **snap))))
        self.assertEqual(self.errs(lst_layer(bad)), [])   # 4 summers, no break: a rank-type metric is allowed

    def test_sidecar_vocabulary_and_required_fields(self):
        l = good_layer()
        l["sidecar"]["variable_kind"] = "observation (modelled)"
        self.assertTrue(any("controlled vocabulary" in e for e in self.errs(l)))
        l = good_layer(); del l["sidecar"]["uncertainty_text"]
        self.assertTrue(any("uncertainty_text" in e for e in self.errs(l)))
        l = good_layer(); l["sidecar"]["units"] = " "
        self.assertTrue(self.errs(l))
        l = good_layer(); l["sidecar"]["geography_vintage"] = ""
        self.assertTrue(any("geography_vintage" in e for e in self.errs(l)))
        l = lst_layer(lr("12086000100", clear_frac=1.0, n_valid_px=1)); del l["sidecar"]["overpass_local_min"]
        self.assertTrue(any("overpass_local_min" in e for e in self.errs(l)))

    def test_null_without_flag_bad_geoid_and_sentinel_leak(self):
        for rows in ([{"geoid": "12086000100", "metric": "m", "value": None, "flags": []}],
                     [{"geoid": "1208600", "metric": "m", "value": 1.0, "flags": []}],
                     [{"geoid": "12086000100", "metric": "m", "value": -666666666, "flags": []}]):
            self.assertTrue(self.errs(good_layer(rows=rows)))

    def test_geoid_set_rules(self):
        e, w = qa.check_geoid_sets({"a", "b"}, {"acs": {"a"}, "places": {"a", "b"}})
        self.assertTrue(e)                                     # ACS must equal the geometry set
        e, w = qa.check_geoid_sets({"a", "b"}, {"acs": {"a", "b"}, "places": {"a"}}, places_expected=1477)
        self.assertEqual(e, []); self.assertEqual(len(w), 2)   # missing and count mismatch only warn
        e, _ = qa.check_geoid_sets({"a"}, {"acs": {"a"}, "svi": {"a", "z"}})
        self.assertTrue(e)

    def test_geometry_sidecar_kind(self):
        l = good_layer(); l["sidecar"]["layer_type"] = "geometry"
        self.assertTrue(any("reference_geometry" in e for e in validate_sidecar(l["sidecar"])))


class TestReviewGates(unittest.TestCase):
    OK = lr("12086000100", lst_mean_degC=30.0, clear_frac=0.9, n_valid_px=10)

    def errs(self, layer):
        return qa.check_tract_layer(layer["layer"], layer["sidecar"])[0]

    def test_rank_blocked_under_four_summers_and_on_break_and_new_words(self):
        for word in ("lst_rank", "lst_quintile", "lst_tercile", "hot_band", "lst_decile"):
            rows = self.OK + lr("12086000100", **{word: 2})
            self.assertTrue(any("not allowed" in e and "3 summers" in e for e in self.errs(lst_layer(rows, summers=("2023", "2024", "2025")))), word)
            self.assertEqual(self.errs(lst_layer(rows)), [], word)
        rows = self.OK + lr("12086000100", lst_rank=1)
        e = self.errs(lst_layer(rows, flags=["atmospheric_input_break"], extra={"dates_used": ["2023-07-01", "2024-07-01", "2025-07-01", "2022-07-01"]}))
        self.assertTrue(any("atmospheric_input_break" in x for x in e))

    def test_flags_recomputed_from_dates_used(self):
        e = self.errs(lst_layer(self.OK, extra={"dates_used": ["2023-07-01", "2024-07-01"], "n_summers": 2}))
        self.assertTrue(any("atmospheric_input_break required" in x for x in e))
        self.assertTrue(any("single_season_snapshot required" in x for x in self.errs(lst_layer(self.OK, summers=("2024",)))))

    def test_missing_land_mask_blocks_publication(self):
        self.assertTrue(any("land mask" in e for e in self.errs(lst_layer(self.OK, land_mask=False))))

    def test_degC_range_check(self):
        for v in (303.15, -5.0):
            self.assertTrue(any("plausible degC" in e for e in self.errs(lst_layer(lr("12086000100", lst_mean_degC=v, clear_frac=0.9, n_valid_px=1)))))

    def test_closed_reason_list_and_state_counts(self):
        rows = [{"geoid": "12086000100", "metric": "a", "value": 1.0, "flags": []},
                {"geoid": "12086000100", "metric": "b", "value": 1.0, "flags": ["warn_cv_30_40"]},
                {"geoid": "12086000100", "metric": "c", "value": None, "flags": ["suppressed_cv_gt_40"]},
                {"geoid": "12086000100", "metric": "d", "value": None, "flags": ["missing_upstream"]},
                {"geoid": "12086000100", "metric": "e", "value": 2.0, "flags": ["period_2021_2021"]}]
        c = qa.state_counts(rows)
        self.assertEqual(c["states"], {"normal": 2, "caution": 1, "suppressed": 1, "missing": 1})
        self.assertEqual(c["reasons"], {"missing_upstream": 1, "suppressed_cv_gt_40": 1, "warn_cv_30_40": 1})
        self.assertTrue(any("closed reason list" in e for e in self.errs(good_layer(rows=[dict(rows[0], flags=["made_up"])]))))
        self.assertTrue(any("without a closed-list reason" in e for e in self.errs(good_layer(rows=[dict(rows[2], flags=["model_based"])]))))

    def test_sentinels_in_moe_and_ci_rejected_incl_all_acs_codes(self):
        for k in ("moe", "ci_low", "ci_high"):
            self.assertTrue(any("sentinel leaked" in e for e in self.errs(good_layer(rows=[{"geoid": "12086000100", "metric": "m", "value": 1.0, "flags": [], k: -555555555}]))), k)
        for code in (-222222222, -333333333, -888888888):
            self.assertTrue(self.errs(good_layer(rows=[{"geoid": "12086000100", "metric": "m", "value": float(code), "flags": []}])))

    def test_places_ci_missing_or_inconsistent_must_be_flagged(self):
        base = {"geoid": "12086000100", "metric": "m_pct", "value": 5.0, "flags": ["model_based"]}
        self.assertEqual(self.errs(good_layer(rows=[dict(base, ci_low=4.0, ci_high=6.0)])), [])
        self.assertTrue(any("CI missing" in e for e in self.errs(good_layer(rows=[dict(base, ci_low=None, ci_high=None)]))))
        self.assertTrue(any("CI missing" in e for e in self.errs(good_layer(rows=[dict(base, ci_low=6.0, ci_high=7.0)]))))
        self.assertEqual(self.errs(good_layer(rows=[dict(base, ci_low=6.0, ci_high=7.0, flags=["model_based", "ci_inconsistent"])])), [])

    def test_thresholds_and_state_counts_in_manifest_and_qa_report(self):
        with tempfile.TemporaryDirectory() as d:
            m = build_release(d, "2026.12.1", [good_layer()], fetch_records=[REC], pipeline_commit="abc")
            man = json.loads((pathlib.Path(d) / "releases/2026.12.1/manifest.json").read_text())
            self.assertEqual(man["thresholds"]["acs_cv_suppress_above"], 0.4); self.assertEqual(man["thresholds"]["lst_min_valid_land_frac_normal"], 0.75)
            qr = json.loads((pathlib.Path(d) / "releases/2026.12.1/qa_report.json").read_text())
            self.assertEqual(qr["data_states_per_layer"]["mock_layer"]["states"]["normal"], 1); self.assertIn("missing_upstream", qr["closed_reason_list"])


class TestCli(unittest.TestCase):

    def test_mock_geoid_set_check_called_and_fails_on_difference(self):
        from unittest import mock
        from observatory_pipeline import cli
        l = good_layer(lid="acs5_2020_2024_tract", rows=[{"geoid": "12086000100", "metric": "x", "value": 1.0, "flags": []}])
        l2 = good_layer(lid="places_2025_tract")
        clim = {"layer_id": "climate", "layer": {}, "sidecar": dict(good_layer(lid="climate")["sidecar"], layer_type="series")}
        cfgp = str(conftest.ROOT / "data" / "regions" / "south-florida.json")
        for geoids, expect_err in ((["12086000100"], False), (["12086000100", "12086000200"], True), (None, False)):
            with tempfile.TemporaryDirectory() as d:
                args = ["build", "--config", cfgp, "--out", d + "/o", "--raw", d + "/r", "--version", "2026.12.1", "--lockfile", cfgp]
                if geoids is not None:
                    (pathlib.Path(d) / "g.json").write_text(json.dumps(geoids)); args += ["--geoids-file", d + "/g.json"]
                with mock.patch.object(cli.stages, "stage_acs", lambda *a, **k: (l, [REC])), mock.patch.object(cli.stages, "stage_places", lambda *a, **k: (l2, [])), \
                     mock.patch.object(cli.stages, "stage_climate", lambda *a, **k: (clim, [])):
                    if expect_err:
                        with self.assertRaisesRegex(ReleaseError, "GEOID sets differ"):
                            cli.main(args)
                    else:
                        cli.main(args)
                        qr = json.loads(next(pathlib.Path(d, "o", "releases").glob("*/qa_report.json")).read_text())
                        self.assertEqual(qr["geoid_check_run"], geoids is not None)
                        if geoids is None:
                            self.assertTrue(any("geoid_set_check_not_run" in w for w in qr["warnings"]))


class TestClimateReviewFixes(unittest.TestCase):
    def test_mock_hot_day_product_unpublished_and_threshold(self):
        from observatory_pipeline.sources import climate
        self.assertEqual(climate.HEAT_THRESHOLD_C, 32.2222)
        raw = (SAMPLES / "climate" / "sample_era5_2024_trimmed.json").read_bytes()
        cfg = {"climate": {"era5_range": ["2024-01-01", "2024-12-31"], "models": ["MRI_AGCM3_2_S", "EC_Earth3P_HR"]}}
        with tempfile.TemporaryDirectory() as d:
            l, recs = stages.stage_climate(cfg, d, "abc", lambda req, t: (200, {}, raw), {})
        self.assertIn("unpublished_candidate", l["sidecar"]["status_flags"])
        hp = l["layer"]["hot_day_product"]
        self.assertIn("project convention, not a health threshold", hp["label"]); self.assertIn("unpublished", hp["status"])
        self.assertFalse(any("days" in json.dumps(v) for k, v in l["layer"]["cmip6"].items() if k != "dropped"))   # days only under hot_day_product
        self.assertEqual(l["sidecar"]["variable_kind"], "projection")


class TestRelease(unittest.TestCase):
    def build(self, d, version="2026.12.1", **kw):
        return build_release(d, version, [good_layer()], fetch_records=[REC], pipeline_commit="abc", published_metric_layers=["mock_layer"], **kw)

    def test_manifest_hashes_match_files_and_current_untouched(self):
        with tempfile.TemporaryDirectory() as d:
            m = self.build(d)
            rel = pathlib.Path(d) / "releases" / "2026.12.1"
            man = json.loads((rel / "manifest.json").read_text())
            self.assertEqual(len(man["outputs"]), 4)    # layer, provenance, README, qa_report
            for o in man["outputs"]:
                self.assertEqual(sha256_file(rel / o["path"]), o["sha256"]); self.assertEqual((rel / o["path"]).stat().st_size, o["bytes"])
            self.assertEqual(man["inputs"][0]["fetch_id"], "mock-1")
            self.assertFalse((pathlib.Path(d) / "CURRENT").exists()); self.assertFalse((pathlib.Path(d) / "releases" / "CURRENT").exists())
            prop = json.loads((pathlib.Path(d) / "proposed_CURRENT.json").read_text())
            self.assertEqual(prop, {"version": "2026.12.1", "manifest_sha256": sha256_file(rel / "manifest.json")})
            self.assertEqual(prop["manifest_sha256"], m["_manifest_sha256"])
            qr = json.loads((rel / "qa_report.json").read_text())
            self.assertEqual(qr["mock_fixture_layers"], ["mock_layer"])

    def test_deterministic_bytes_for_same_inputs(self):
        with tempfile.TemporaryDirectory() as a, tempfile.TemporaryDirectory() as b:
            self.build(a); self.build(b)
            for rel in ("layers/mock_layer.json", "layers/mock_layer.provenance.json"):
                p = "releases/2026.12.1/" + rel
                # sidecar carries generated_at (UTC seconds); layer body must be byte-identical
                if rel.endswith("mock_layer.json"):
                    self.assertEqual((pathlib.Path(a) / p).read_bytes(), (pathlib.Path(b) / p).read_bytes())

    def test_append_only_and_bad_version(self):
        with tempfile.TemporaryDirectory() as d:
            self.build(d)
            with self.assertRaisesRegex(ReleaseError, "append-only"):
                self.build(d)
            for v in ("2026.13.1", "2026-12-1", "latest"):
                with self.assertRaises(ReleaseError):
                    self.build(d, version=v)

    def test_qa_failure_leaves_no_release_folder(self):
        with tempfile.TemporaryDirectory() as d:
            bad = good_layer(); bad["sidecar"]["variable_kind"] = "bogus"
            with self.assertRaises(ReleaseError):
                build_release(d, "2026.12.2", [bad], fetch_records=[REC])
            self.assertFalse((pathlib.Path(d) / "releases").exists())

    def test_secret_in_layer_blocks_release(self):
        with tempfile.TemporaryDirectory() as d:
            l = good_layer(); l["sidecar"]["request_urls"] = ["https://api.census.gov/x?key=FAKEKEY1234567890"]
            with self.assertRaisesRegex(ReleaseError, "secret-like"):
                build_release(d, "2026.12.3", [l], fetch_records=[REC])
            l = good_layer()
            with self.assertRaises(ReleaseError):
                build_release(d, "2026.12.4", [l], fetch_records=[REC], secret_values=["mock_layer"])

    def test_oversize_file_blocks_release(self):
        with tempfile.TemporaryDirectory() as d:
            rows = [{"geoid": "12086%06d" % i, "metric": "m" * 40, "value": 1.2345678, "flags": ["model_based"]} for i in range(60000)]
            with self.assertRaisesRegex(ReleaseError, "per-file"):
                build_release(d, "2026.12.5", [good_layer(rows=rows)], fetch_records=[REC])

    def test_db_estimate_reported(self):
        with tempfile.TemporaryDirectory() as d:
            self.build(d)
            qr = json.loads((pathlib.Path(d) / "releases" / "2026.12.1" / "qa_report.json").read_text())
            self.assertEqual(qr["db_estimate"]["rows"], 1); self.assertIn("ESTIMATE", qr["db_estimate"]["basis"])


class TestStagesWithFakeOpener(unittest.TestCase):
    """[mock] end to end: parse -> layer -> sidecar -> QA -> release, using saved sample / mock fixtures as 'responses'."""
    def test_mock_acs_and_places_to_release(self):
        acs_raw = (FIX / "mock_acs_response.json").read_bytes()
        pl_raw = (SAMPLES / "health" / "places_tract_miami-dade_sample.json").read_bytes()
        calls = []

        def opener(req, timeout):
            calls.append(req.full_url)
            return (200, {"X-SODA2-Truth-Last-Modified": "Fri, 12 Dec 2025 17:27:31 GMT"}, acs_raw if "census.gov" in req.full_url else pl_raw)
        cfg = json.load(open(conftest.ROOT / "data" / "regions" / "south-florida.json"))
        FAKE = "FAKEKEY1234567890abcdef"
        with tempfile.TemporaryDirectory() as d:
            la, ra = stages.stage_acs(cfg, d + "/raw", "abc", opener, {"CENSUS_API_KEY": FAKE})
            lp, rp = stages.stage_places(cfg, d + "/raw", "abc", opener, {})
            for l in (la, lp):
                l["sidecar"]["status_flags"].append("mock_fixture")
            self.assertTrue(any("key=" + FAKE in c for c in calls))
            m = build_release(d + "/out", "2026.12.9", [la, lp], fetch_records=ra + rp, pipeline_commit="abc",
                              published_metric_layers=["acs5_2020_2024_tract", "places_2025_tract"], secret_values=[FAKE])
            raw_files = list(pathlib.Path(d, "raw").glob("*"))
            self.assertTrue(raw_files and not any(FAKE in p.read_text(errors="ignore") for p in raw_files if p.suffix == ".json"))
            self.assertEqual(sorted(l["layer_id"] for l in (la, lp)), ["acs5_2020_2024_tract", "places_2025_tract"])
            self.assertEqual(la["sidecar"]["variable_kind"], "survey_estimate"); self.assertEqual(lp["sidecar"]["variable_kind"], "model_based_estimate")
            self.assertIn("model-based", lp["sidecar"]["status_flags"])
            self.assertEqual(len(m["inputs"]), 2)


if __name__ == "__main__":
    unittest.main()
