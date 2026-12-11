"""One fetch client for every upstream source (ADR-0014 item 9, api-integration skill).

- Each source is bound to fixed hosts in code. A URL whose host is not bound to the source is refused.
  Region config never supplies hosts or URLs.
- CENSUS_API_KEY is read from the environment and appended only for api.census.gov; the saved URL is redacted.
- Retries 429, 5xx and network errors with exponential backoff + jitter, honouring Retry-After. Other 4xx and any
  3xx are permanent (a Census 302 to missing_key.html must never be parsed as data).
- Every call writes a fetch_record (ADR-0014 item 6). Raw bytes are archived beside it; never in Postgres.
"""
import dataclasses, json, os, pathlib, random, time, urllib.error, urllib.parse, urllib.request

from . import USER_AGENT
from .util import redact_url, sha256_bytes, strip_query, utc_now, write_json

# Source -> allowed hosts. Fixed in code on purpose (security S11). Hosts marked unverified were not reachable
# from the design sessions; a 404 or DNS error there is a permanent failure with a clear message.
SOURCE_HOSTS = {
    "census_acs": {"api.census.gov"},
    "tiger": {"www2.census.gov"},
    "cdc_places": {"data.cdc.gov"},
    "cdc_svi": {"svi2.cdc.gov", "www.atsdr.cdc.gov"},
    "fema_nri": {"www.fema.gov", "hazards.fema.gov"},
    "nlcd": {"www.mrlc.gov", "www.sciencebase.gov", "s3-us-west-2.amazonaws.com"},
    "tcc": {"data.fs.usda.gov", "www.mrlc.gov"},
    "pc_stac": {"planetarycomputer.microsoft.com"},
    "pc_blob": {"landsateuwest.blob.core.windows.net"},
    "open_meteo_archive": {"archive-api.open-meteo.com"},
    "open_meteo_climate": {"climate-api.open-meteo.com"},
}
# Key name in the environment -> (source, query parameter). Keys are bound to a source, hence to its hosts.
SOURCE_KEYS = {"census_acs": ("CENSUS_API_KEY", "key")}
KEEP_HEADERS = ("content-type", "content-length", "last-modified", "etag", "x-soda2-truth-last-modified",
                "x-soda2-fields", "x-soda2-types", "retry-after", "date")
RETRYABLE = {429, 500, 502, 503, 504}


class FetchError(Exception):
    def __init__(self, msg, status=None, permanent=True):
        super().__init__(msg)
        self.status, self.permanent = status, permanent


@dataclasses.dataclass
class FetchRecord:
    fetch_id: str
    source: str
    url_redacted: str
    status: int
    attempts: int
    final_url: str
    retrieved_at: str
    source_last_modified: str
    headers: dict
    raw_sha256: str
    raw_bytes: int
    checksum_scope: str  # "full" | "not_stored"
    runner: dict

    def as_dict(self):
        return dataclasses.asdict(self)


def runner_info():
    return {"github_run_id": os.environ.get("GITHUB_RUN_ID"), "runner_os": os.environ.get("RUNNER_OS"),
            "runner_image": os.environ.get("ImageOS") or os.environ.get("ImageVersion"),
            "github_sha": os.environ.get("GITHUB_SHA")}


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def _default_opener(req, timeout):
    op = urllib.request.build_opener(_NoRedirect)
    try:
        r = op.open(req, timeout=timeout)
        return r.status, dict(r.headers.items()), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers.items()), e.read()


class Client:
    """opener(req, timeout) -> (status, headers, body) is injectable so tests never touch the network."""

    def __init__(self, source, raw_dir=None, *, opener=None, sleep=time.sleep, rng=random.random, env=None,
                 max_attempts=5, base_delay=1.0, max_delay=120.0, timeout=120, min_interval=0.0):
        if source not in SOURCE_HOSTS:
            raise ValueError(f"unknown source {source}")
        self.source, self.raw_dir = source, pathlib.Path(raw_dir) if raw_dir else None
        self.opener = opener or _default_opener
        self.sleep, self.rng = sleep, rng
        self.env = os.environ if env is None else env
        self.max_attempts, self.base_delay, self.max_delay = max_attempts, base_delay, max_delay
        self.timeout, self.min_interval = timeout, min_interval
        self.records = []

    def _check_host(self, url):
        u = urllib.parse.urlsplit(url)
        if u.scheme != "https" or u.hostname not in SOURCE_HOSTS[self.source]:
            raise FetchError(f"host {u.hostname!r} (scheme {u.scheme!r}) is not allowed for source {self.source}")

    def _with_key(self, url):
        spec = SOURCE_KEYS.get(self.source)
        if not spec:
            return url
        val = self.env.get(spec[0])
        if not val:
            raise FetchError(f"{spec[0]} is not set; the {self.source} data API needs it (secret, env only)")
        sep = "&" if "?" in url else "?"
        return f"{url}{sep}{spec[1]}={urllib.parse.quote(val)}"

    def delay(self, attempt, retry_after):
        d = min(self.max_delay, self.base_delay * 2 ** (attempt - 1))
        d = d * (0.5 + self.rng())  # jitter in [0.5, 1.5)
        if retry_after:
            try:
                d = max(d, min(float(retry_after), self.max_delay))
            except ValueError:
                pass
        return d

    def get(self, url, *, headers=None, body=None, method=None, store=True, scope="full", strip_final=False):
        """Return (raw_bytes, FetchRecord). Raises FetchError on permanent failure or exhausted retries."""
        self._check_host(url)
        real_url = self._with_key(url)
        h = {"User-Agent": USER_AGENT, "Accept": "application/json, */*;q=0.5"}
        h.update(headers or {})
        data = json.dumps(body).encode() if body is not None else None
        if data:
            h["Content-Type"] = "application/json"
        last = None
        for attempt in range(1, self.max_attempts + 1):
            if self.min_interval:
                self.sleep(self.min_interval)
            req = urllib.request.Request(real_url, data=data, headers=h, method=method or ("POST" if data else "GET"))
            try:
                status, rh, raw = self.opener(req, self.timeout)
            except (urllib.error.URLError, TimeoutError, ConnectionError, OSError) as e:
                last = f"network error: {type(e).__name__}"
                status, rh, raw = None, {}, b""
            rhl = {k.lower(): v for k, v in rh.items()}
            if status is not None and 200 <= status < 300:
                rec = self._record(url, real_url, status, attempt, rhl, raw, scope, strip_final)
                if store:
                    self._archive(rec, raw)
                self.records.append(rec)
                return raw, rec
            if status is not None and status not in RETRYABLE:
                kind = "redirect (not followed)" if 300 <= status < 400 else "client error"
                raise FetchError(f"{self.source}: HTTP {status} {kind} for {redact_url(url)}", status, True)
            last = last if status is None else f"HTTP {status}"
            if attempt == self.max_attempts:
                break
            self.sleep(self.delay(attempt, rhl.get("retry-after")))
        raise FetchError(f"{self.source}: gave up after {self.max_attempts} attempts ({last}) for {redact_url(url)}",
                         None, False)

    def _record(self, url, real_url, status, attempts, rh, raw, scope, strip_final):
        red = redact_url(url)
        raw_sha = sha256_bytes(raw)
        final = strip_query(real_url) if strip_final else redact_url(real_url)
        slm = rh.get("x-soda2-truth-last-modified") or rh.get("last-modified") or "absent"
        fid = f"{self.source}-{sha256_bytes(red.encode())[:8]}-{raw_sha[:8]}"
        return FetchRecord(fid, self.source, red, status, attempts, final, utc_now(), slm,
                           {k: v for k, v in rh.items() if k in KEEP_HEADERS}, raw_sha, len(raw), scope, runner_info())

    def _archive(self, rec, raw):
        if not self.raw_dir:
            return
        self.raw_dir.mkdir(parents=True, exist_ok=True)
        (self.raw_dir / f"{rec.fetch_id}.raw").write_bytes(raw)
        write_json(self.raw_dir / f"{rec.fetch_id}.fetch_record.json", rec.as_dict())


def pixel_read_record(source, href, item_id, etag=None):
    """fetch_record for a Landsat pixel read: scenes are never stored (checksum_scope 'not_stored'). Keeps the href pattern
    without the SAS query, the item id and the ETag where present."""
    base = strip_query(href)
    return FetchRecord(f"{source}-{sha256_bytes(base.encode())[:8]}-nostore", source, base, 200, 1, base, utc_now(),
                       etag or "absent", {"item_id": item_id, "etag": etag or "absent"}, "not_stored", 0, "not_stored", runner_info())
