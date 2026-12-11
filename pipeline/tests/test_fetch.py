"""Fetch client tests. All network I/O is a fake opener (labelled mock); nothing here touches the network."""
import json, pathlib, tempfile, unittest, urllib.error
import conftest  # noqa: F401
from observatory_pipeline.fetch import Client, FetchError, pixel_read_record
from observatory_pipeline.util import redact_url

FAKE_KEY = "FAKEKEY1234567890abcdef"


def seq_opener(responses, seen=None):
    it = iter(responses)

    def op(req, timeout):
        if seen is not None:
            seen.append(req)
        r = next(it)
        if isinstance(r, Exception):
            raise r
        return r
    return op


class TestFetch(unittest.TestCase):
    def client(self, responses, source="cdc_places", **kw):
        self.sleeps, self.seen = [], []
        return Client(source, kw.pop("raw_dir", None), opener=seq_opener(responses, self.seen), sleep=self.sleeps.append,
                      rng=lambda: 0.5, env=kw.pop("env", {}), **kw)

    def test_mock_retries_429_then_ok_honours_retry_after(self):
        c = self.client([(429, {"Retry-After": "7"}, b""), (503, {}, b""), (200, {"X-SODA2-Truth-Last-Modified": "Fri, 12 Dec 2025"}, b"[]")])
        raw, rec = c.get("https://data.cdc.gov/resource/x.json")
        self.assertEqual((raw, rec.attempts, rec.status), (b"[]", 3, 200))
        self.assertEqual(self.sleeps[0], 7.0)           # Retry-After beats the 1 s backoff
        self.assertEqual(self.sleeps[1], 2.0)           # 1 * 2**1 * jitter(0.5+0.5)
        self.assertEqual(rec.source_last_modified, "Fri, 12 Dec 2025")

    def test_mock_404_and_400_not_retried(self):
        for code in (400, 404, 403):
            c = self.client([(code, {}, b"nope")])
            with self.assertRaises(FetchError) as cm:
                c.get("https://data.cdc.gov/x")
            self.assertTrue(cm.exception.permanent)
            self.assertEqual(len(self.seen), 1)

    def test_mock_redirect_is_permanent_not_followed(self):
        c = self.client([(302, {"Location": "https://api.census.gov/missing_key.html"}, b"")], source="census_acs", env={"CENSUS_API_KEY": FAKE_KEY})
        with self.assertRaises(FetchError) as cm:
            c.get("https://api.census.gov/data/2024/acs/acs5?get=NAME")
        self.assertIn("redirect", str(cm.exception))
        self.assertNotIn(FAKE_KEY, str(cm.exception))

    def test_mock_gives_up_after_max_attempts(self):
        c = self.client([(500, {}, b"")] * 3, max_attempts=3)
        with self.assertRaises(FetchError) as cm:
            c.get("https://data.cdc.gov/x")
        self.assertFalse(cm.exception.permanent)
        self.assertEqual(len(self.sleeps), 2)

    def test_mock_network_error_retried(self):
        c = self.client([urllib.error.URLError("boom"), (200, {}, b"ok")])
        self.assertEqual(c.get("https://data.cdc.gov/x")[0], b"ok")

    def test_host_binding_refuses_other_hosts_and_http(self):
        c = self.client([(200, {}, b"")])
        for u in ("https://evil.example.com/x", "http://data.cdc.gov/x", "https://api.census.gov/data"):
            with self.assertRaises(FetchError):
                c.get(u)
        self.assertEqual(self.seen, [])

    def test_mock_census_key_only_on_census_and_never_recorded(self):
        with tempfile.TemporaryDirectory() as d:
            c = self.client([(200, {}, b"[]")], source="census_acs", env={"CENSUS_API_KEY": FAKE_KEY}, raw_dir=d)
            _, rec = c.get("https://api.census.gov/data/2024/acs/acs5?get=NAME")
            self.assertIn("key=" + FAKE_KEY, self.seen[0].full_url)       # the key IS sent
            self.assertEqual(self.seen[0].headers["User-agent"].split("/")[0], "climate-observatory-research")
            blob = json.dumps(rec.as_dict()) + "".join(p.read_text() for p in pathlib.Path(d).glob("*.json"))
            self.assertNotIn(FAKE_KEY, blob)
            self.assertIn("key=REDACTED", rec.final_url)
        c2 = self.client([(200, {}, b"[]")], source="cdc_places", env={"CENSUS_API_KEY": FAKE_KEY})
        c2.get("https://data.cdc.gov/x")
        self.assertNotIn(FAKE_KEY, self.seen[0].full_url)                  # other sources never get it

    def test_missing_key_fails_before_any_request(self):
        c = self.client([(200, {}, b"")], source="census_acs", env={})
        with self.assertRaises(FetchError):
            c.get("https://api.census.gov/data/2024/acs/acs5?get=NAME")
        self.assertEqual(self.seen, [])

    def test_redact_sas_and_key(self):
        u = redact_url("https://h.blob.core.windows.net/a.TIF?sv=2021&se=2026&sp=r&sig=ABC%2F&x=1")
        self.assertNotIn("ABC", u); self.assertIn("sig=REDACTED", u); self.assertIn("x=1", u)
        self.assertEqual(redact_url("https://a/b?key=SECRET&get=NAME"), "https://a/b?key=REDACTED&get=NAME")

    def test_pixel_read_record_not_stored_and_token_free(self):
        r = pixel_read_record("pc_blob", "https://landsateuwest.blob.core.windows.net/x/a.TIF?sig=SECRET", "LC09_X", None)
        self.assertEqual((r.checksum_scope, r.raw_sha256), ("not_stored", "not_stored"))
        self.assertNotIn("SECRET", json.dumps(r.as_dict()))
        self.assertEqual(r.headers["etag"], "absent")


if __name__ == "__main__":
    unittest.main()
