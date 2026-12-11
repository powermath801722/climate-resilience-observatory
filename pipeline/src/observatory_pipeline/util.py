"""Hashing, canonical JSON, UTC time, URL redaction. No network."""
import hashlib, json, re, datetime, pathlib, urllib.parse

SECRET_PARAMS = {"key", "api_key", "apikey", "token", "sig", "sv", "se", "sp", "sr", "skoid", "sktid", "skt", "ske",
                 "sks", "skv", "spr", "st", "access_token"}


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def sha256_file(path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def canonical_json(obj) -> bytes:
    """Deterministic, compact JSON (sorted keys, UTF-8, no NaN). Same input gives the same bytes."""
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False).encode("utf-8")


def write_json(path, obj) -> str:
    p = pathlib.Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    data = canonical_json(obj)
    p.write_bytes(data + b"\n")
    return sha256_bytes(data + b"\n")


def utc_now() -> str:
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def redact_url(url: str) -> str:
    """Replace the value of every secret-like query parameter with REDACTED (keys, SAS parameters)."""
    parts = urllib.parse.urlsplit(url)
    if not parts.query:
        return url
    out = []
    for pair in parts.query.split("&"):
        name, sep, val = pair.partition("=")
        if urllib.parse.unquote(name).lower() in SECRET_PARAMS:
            out.append(f"{name}=REDACTED")
        else:
            out.append(pair)
    return urllib.parse.urlunsplit((parts.scheme, parts.netloc, parts.path, "&".join(out), ""))


def strip_query(url: str) -> str:
    p = urllib.parse.urlsplit(url)
    return urllib.parse.urlunsplit((p.scheme, p.netloc, p.path, "", ""))


def to_float(x):
    """Parse a string number; '', None, 'NA' -> None. Never invents a value."""
    if x is None:
        return None
    if isinstance(x, (int, float)):
        return float(x)
    s = str(x).strip()
    if s in ("", "NA", "N/A", "null", "None", "NaN", "nan"):
        return None
    try:
        return float(s)
    except ValueError:
        return None


GEOID_RE = re.compile(r"^\d{11}$")
