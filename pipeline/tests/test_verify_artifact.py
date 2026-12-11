import importlib.util, io, json, os, pathlib, shutil, tarfile, tempfile, unittest
import conftest  # noqa: F401
from test_qa_release import good_layer, REC
from observatory_pipeline.release import build_release

spec = importlib.util.spec_from_file_location("verify_artifact", conftest.ROOT / "pipeline" / "publish" / "verify_artifact.py")
va = importlib.util.module_from_spec(spec); spec.loader.exec_module(va)
spec2 = importlib.util.spec_from_file_location("safe_extract", conftest.ROOT / "pipeline" / "publish" / "safe_extract.py")
se = importlib.util.module_from_spec(spec2); spec2.loader.exec_module(se)


class TestVerifyArtifact(unittest.TestCase):
    def setUp(self):
        self.d = pathlib.Path(tempfile.mkdtemp())
        build_release(self.d / "out", "2026.12.1", [good_layer()], fetch_records=[REC], pipeline_commit="abc")
        self.rel = self.d / "out" / "releases" / "2026.12.1"
        self.arc = self.d / "a.tgz"
        with tarfile.open(self.arc, "w:gz") as t:
            t.add(self.d / "out", arcname="out")
        self.ash, self.msh = va.sha(self.arc), va.sha(self.rel / "manifest.json")

    def tearDown(self):
        shutil.rmtree(self.d)

    def check(self):
        return va.verify(self.arc, self.ash, self.msh, self.rel, "2026.12.1", self.d / "out" / "proposed_CURRENT.json")

    def test_mock_clean_artifact_verifies(self):
        self.assertEqual(self.check(), [])

    def test_one_tampered_byte_in_layer_fails(self):
        p = self.rel / "layers" / "mock_layer.json"
        b = bytearray(p.read_bytes()); b[10] ^= 1; p.write_bytes(bytes(b))
        self.assertTrue(any("differs from manifest" in e for e in self.check()))

    def test_archive_tamper_fails_against_separate_channel_hash(self):
        b = bytearray(self.arc.read_bytes()); b[20] ^= 1; self.arc.write_bytes(bytes(b))
        self.assertEqual(self.check(), ["archive sha256 differs from the build job output"])

    def test_artifact_and_manifest_tampered_together_fail(self):
        p = self.rel / "layers" / "mock_layer.json"
        p.write_bytes(p.read_bytes().replace(b"1.0", b"9.0"))
        man = json.loads((self.rel / "manifest.json").read_text())
        for o in man["outputs"]:
            if o["path"] == "layers/mock_layer.json":
                o["sha256"] = va.sha(p); o["bytes"] = p.stat().st_size
        (self.rel / "manifest.json").write_text(json.dumps(man))
        self.assertEqual(self.check(), ["manifest.json sha256 differs from the build job output"])

    def test_extra_file_and_traversal_rejected(self):
        (self.rel / "layers" / "extra.json").write_text("{}")
        self.assertTrue(any("not in manifest" in e for e in self.check()))
        (self.rel / "layers" / "extra.json").unlink()
        man = json.loads((self.rel / "manifest.json").read_text()); man["outputs"][0]["path"] = "../x.json"
        (self.rel / "manifest.json").write_text(json.dumps(man)); self.msh = va.sha(self.rel / "manifest.json")
        (self.d / "out" / "proposed_CURRENT.json").write_text(json.dumps({"version": "2026.12.1", "manifest_sha256": self.msh}))
        self.assertTrue(any("unsafe" in e for e in self.check()))

    # ---- security P2: links
    def test_symlink_to_outside_file_rejected_even_if_manifest_lists_target_hash(self):
        outside = self.d / "secret.json"; outside.write_text('{"a":1}')
        link = self.rel / "layers" / "evil.json"; os.symlink(outside, link)
        man = json.loads((self.rel / "manifest.json").read_text())
        man["outputs"].append({"path": "layers/evil.json", "sha256": va.sha(outside), "bytes": outside.stat().st_size})
        (self.rel / "manifest.json").write_text(json.dumps(man)); self.msh = va.sha(self.rel / "manifest.json")
        e = self.check()
        self.assertTrue(e and any("symlink" in x or "link" in x for x in e), e)

    def test_symlinked_directory_and_hardlink_rejected(self):
        os.symlink(self.d, self.rel / "layers" / "dirlink")
        self.assertTrue(any("symlink" in x for x in self.check()))
        os.unlink(self.rel / "layers" / "dirlink")
        os.link(self.rel / "layers" / "mock_layer.json", self.d / "hl.json")
        self.assertTrue(any("hard link" in x for x in self.check()))

    # ---- security P3: proposed_CURRENT.json
    def test_proposed_current_mismatches_rejected(self):
        pc = self.d / "out" / "proposed_CURRENT.json"
        good = json.loads(pc.read_text())
        for bad in ({"version": "2026.12.2", "manifest_sha256": good["manifest_sha256"]}, {"version": "2026.12.1", "manifest_sha256": "0" * 64},
                    {"version": "latest", "manifest_sha256": good["manifest_sha256"]}, dict(good, extra="x"), {"version": "2026.12.1"}):
            pc.write_text(json.dumps(bad))
            self.assertTrue(self.check(), bad)
        pc.write_text(json.dumps(good)); self.assertEqual(self.check(), [])
        pc.write_text("not json"); self.assertTrue(self.check())
        pc.unlink(); self.assertTrue(self.check())


def tar_with(path, build):
    with tarfile.open(path, "w:gz") as t:
        build(t)


class TestSafeExtract(unittest.TestCase):
    def setUp(self):
        self.d = pathlib.Path(tempfile.mkdtemp()); self.arc = self.d / "a.tgz"

    def tearDown(self):
        shutil.rmtree(self.d)

    def refuse(self, build):
        tar_with(self.arc, build)
        with self.assertRaises(ValueError):
            se.safe_extract(self.arc, self.d / "x")
        self.assertFalse(list((self.d / "x").glob("*")) if (self.d / "x").exists() else [])   # nothing extracted

    def file(self, t, name, data=b"{}"):
        ti = tarfile.TarInfo(name); ti.size = len(data); t.addfile(ti, io.BytesIO(data))

    def test_clean_archive_extracts(self):
        tar_with(self.arc, lambda t: self.file(t, "releases/v/manifest.json"))
        self.assertTrue((se.safe_extract(self.arc, self.d / "x") / "releases/v/manifest.json").is_file())

    def test_symlink_hardlink_dotdot_absolute_device_all_refused(self):
        def sym(t):
            ti = tarfile.TarInfo("l"); ti.type = tarfile.SYMTYPE; ti.linkname = "/etc/passwd"; t.addfile(ti)
        def hard(t):
            self.file(t, "a"); ti = tarfile.TarInfo("h"); ti.type = tarfile.LNKTYPE; ti.linkname = "a"; t.addfile(ti)
        def dotdot(t): self.file(t, "../escape.json")
        def absolute(t): self.file(t, "/tmp/abs.json")
        def dev(t):
            ti = tarfile.TarInfo("d"); ti.type = tarfile.CHRTYPE; t.addfile(ti)
        for b in (sym, hard, dotdot, absolute, dev):
            self.refuse(b)
        self.assertFalse((self.d / "escape.json").exists())


if __name__ == "__main__":
    unittest.main()
