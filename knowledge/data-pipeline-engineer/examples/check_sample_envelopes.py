#!/usr/bin/env python3
"""Check every saved API sample for the envelope contract and for leaked secrets.

Worked example for knowledge/data-pipeline-engineer (step 8). Standard library only, no network.

Contract checked (from docs/research/dataset-inventory.md "Saved responses" and api-inventory.md client rules):
  - each file in docs/research/samples/data-sources/ is JSON with keys
    source, request_url, http_status, retrieved, user_agent, sample
  - user_agent starts with "climate-observatory-research/" (api-inventory.md: send it on every request)
  - request_url carries no key, token or signature value (data-quality-and-provenance.md: key=REDACTED)
  - the file's SHA-256 is printed so a manifest can pin exactly these bytes

Run: python3 -I knowledge/data-pipeline-engineer/examples/check_sample_envelopes.py
"""
import hashlib
import json
import re
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
SAMPLES = REPO / "docs" / "research" / "samples" / "data-sources"
ENVELOPE = ["source", "request_url", "http_status", "retrieved", "user_agent", "sample"]
UA_PREFIX = "climate-observatory-research/"
SECRET = re.compile(r"(?:[?&](?:key|api_key|token|sig|API_KEY)=(?!REDACTED)[^&\s\"]+)|sb_secret_|eyJ[A-Za-z0-9_-]{20,}")


def main() -> None:
    files = sorted(SAMPLES.glob("*.json"))
    total_err = 0
    status_counts: dict[int, int] = {}
    print(f"{'file':42} {'status':>6}  {'sha256[:16]':16}  problems")
    for f in files:
        problems = []
        raw = f.read_bytes()
        digest = hashlib.sha256(raw).hexdigest()
        try:
            doc = json.loads(raw)
        except json.JSONDecodeError as exc:
            print(f"{f.name:42} {'-':>6}  {digest[:16]}  invalid JSON: {exc}")
            total_err += 1
            continue
        for k in ENVELOPE:
            if k not in doc:
                problems.append(f"missing {k}")
        ua = str(doc.get("user_agent", ""))
        if not ua.startswith(UA_PREFIX):
            problems.append(f"user_agent {ua!r} does not follow policy")
        if SECRET.search(json.dumps(doc)):
            problems.append("possible secret value")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}(T.*Z)?", str(doc.get("retrieved", ""))):
            problems.append("retrieved not ISO")
        st = doc.get("http_status")
        if isinstance(st, int):
            status_counts[st] = status_counts.get(st, 0) + 1
        total_err += len(problems)
        print(f"{f.name:42} {str(st):>6}  {digest[:16]}  {'; '.join(problems) or 'ok'}")
    print(f"\nfiles: {len(files)}; problems: {total_err}")
    print("http_status counts:", dict(sorted(status_counts.items())))
    print("note: non-200 samples (301, 302, 400, 403, 429) are deliberate records of failure behaviour, not defects.")
    print("note: 'retrieved' holds a date only in these samples; pipeline fetches must store a UTC instant.")


if __name__ == "__main__":
    main()
