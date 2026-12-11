"""Region config validation. Region files carry no hosts, URLs, keys or code (ADR-0014 item 9, security S11)."""
import re

URLISH = re.compile(r"(https?://|ftp://|\bwww\.|[a-z0-9-]+\.(com|gov|org|net|io|edu)\b|://)", re.I)
SECRETISH = re.compile(r"(key|token|secret|password|authorization)", re.I)


def _walk(o, path=""):
    if isinstance(o, dict):
        for k, v in o.items():
            yield path + "/" + str(k), str(k), None
            yield from _walk(v, path + "/" + str(k))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from _walk(v, f"{path}[{i}]")
    else:
        yield path, None, o


def validate_region_config(cfg):
    problems = []
    for path, key, val in _walk(cfg):
        if key and SECRETISH.search(key):
            problems.append(f"secret-like field name at {path}")
        if key and key.lower() in ("url", "urls", "host", "hosts", "endpoint", "href"):
            problems.append(f"URL/host field at {path}")
        if isinstance(val, str) and URLISH.search(val):
            problems.append(f"URL-like value at {path}")
    for need in ("region_id", "counties", "acs", "places", "climate"):
        if need not in cfg:
            problems.append(f"missing {need}")
    if problems:
        raise ValueError("region config rejected: " + "; ".join(problems))
    return True
