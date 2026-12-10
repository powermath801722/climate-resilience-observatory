#!/usr/bin/env python3
"""Verify every citation in the bibliography against Crossref and OpenAlex.

For each source with a DOI:
  * resolve it on Crossref and OpenAlex (a DOI found on neither is "not_found")
  * compare our recorded title, first author and year with the registry metadata
  * flag retractions (OpenAlex is_retracted, Crossref updated-by/update-to of type retraction)
    and corrections or expressions of concern
For sources without a DOI the URL is fetched and its HTTP status recorded.
Every evidence-register claim must point at a source id that exists in the bibliography.

Usage: python3 scripts/verify_citations.py [--files PATH ...] [--strict]
Writes docs/research/citation-audit.md and citation-audit.json. Standard library only.
--strict exits 1 when any source is not_found, mismatched, retracted or unidentifiable, or any claim is
orphaned (used by CI). Unreachable URLs are reported as warnings; add --strict-urls to fail on them too.
"""
import argparse
import csv
import difflib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "docs", "research")
UA = "climate-observatory-citation-check/0.1 (research tool)"
PAUSE = 0.15


def get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if e.code in (429, 500, 502, 503, 504):
                wait = e.headers.get("Retry-After") if e.headers else None
                time.sleep(min(float(wait), 60) if wait and wait.replace(".", "", 1).isdigit() else 2 ** attempt)
                continue
            raise
        except (urllib.error.URLError, TimeoutError):
            time.sleep(2 ** attempt)
    raise RuntimeError(f"gave up on {url}")


def url_status(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA}, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception as e:  # noqa: BLE001 - record any network failure as text
        return f"error: {type(e).__name__}"


def clean(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    return re.sub(r"[^a-z0-9 ]", " ", s.lower()).split()


def sim(a, b):
    return difflib.SequenceMatcher(None, " ".join(clean(a)), " ".join(clean(b))).ratio()


def our_year(it):
    try:
        return int(it["issued"]["date-parts"][0][0])
    except (KeyError, IndexError, TypeError, ValueError):
        return None


def our_first_family(it):
    a = it.get("author")
    if isinstance(a, list) and a and isinstance(a[0], dict):
        return a[0].get("family") or a[0].get("literal") or ""
    return ""


def check_doi(it):
    doi = it["DOI"]
    q = urllib.parse.quote(doi, safe="/")
    cr = get_json(f"https://api.crossref.org/works/{q}")
    time.sleep(PAUSE)
    oa = get_json(f"https://api.openalex.org/works/doi:{q}")
    time.sleep(PAUSE)
    res = {"id": it["id"], "doi": doi, "status": "verified", "problems": [], "flags": []}
    if cr is None and oa is None:
        res["status"] = "not_found"
        res["problems"].append("DOI resolves on neither Crossref nor OpenAlex")
        return res
    titles, years, families = [], [], []
    if cr:
        m = cr.get("message", {})
        titles += m.get("title", [])[:1]
        for k in ("published-print", "published-online", "issued", "published"):
            dp = (m.get(k) or {}).get("date-parts")
            if dp and dp[0] and dp[0][0]:
                years.append(int(dp[0][0]))
        if m.get("author"):
            families.append(m["author"][0].get("family") or m["author"][0].get("name") or "")
        for u in (m.get("updated-by") or []) + (m.get("update-to") or []):
            t = (u.get("type") or "").lower()
            if "retract" in t:
                res["flags"].append("retraction notice (Crossref)")
            elif t in ("correction", "erratum", "expression_of_concern", "expression-of-concern"):
                res["flags"].append(f"{t} (Crossref)")
    if oa:
        titles.append(oa.get("title") or "")
        if oa.get("publication_year"):
            years.append(int(oa["publication_year"]))
        auth = oa.get("authorships") or []
        if auth:
            name = (auth[0].get("author") or {}).get("display_name") or ""
            families.append(name.split()[-1] if name else "")
        if oa.get("is_retracted"):
            res["flags"].append("retracted (OpenAlex)")
    t_score = max((sim(it.get("title", ""), t) for t in titles if t), default=0)
    res["title_similarity"] = round(t_score, 2)
    if t_score < 0.85:
        res["problems"].append(f"title differs (similarity {t_score:.2f}): registry says '{titles[0] if titles else ''}'")
    y = our_year(it)
    if y and years and min(abs(y - ry) for ry in years) > 1:
        res["problems"].append(f"year {y} vs registry {sorted(set(years))}")
    fam = our_first_family(it)
    if fam and families and not any(f and clean(fam) and clean(f) and clean(fam)[-1] == clean(f)[-1] for f in families):
        res["problems"].append(f"first author '{fam}' vs registry {families}")
    if any("retract" in f for f in res["flags"]):
        res["status"] = "retracted"
    elif res["problems"] and it.get("x-audit-note") and set(res["problems"]) <= set(it.get("x-audit-accepts") or []):
        # A reviewed exception covers only the exact problems a person accepted, never new ones.
        res["status"] = "mismatch_reviewed"
        res["flags"].append("reviewed: " + it["x-audit-note"])
    elif res["problems"]:
        res["status"] = "mismatch"
    return res


def check_one(it):
    if it.get("DOI"):
        return check_doi(it)
    if it.get("URL"):
        code = url_status(it["URL"])
        ok = isinstance(code, int) and code < 400
        status = "url_ok" if ok else ("url_unreachable" if not isinstance(code, int) else "url_failed")
        r = {"id": it["id"], "url": it["URL"], "status": status, "http": code,
             "problems": [] if ok else [f"URL returned {code}"], "flags": []}
        time.sleep(PAUSE)
        return r
    return {"id": it["id"], "status": "no_identifier", "problems": ["no DOI or URL"], "flags": []}


def load_sources(files):
    items = []
    for p in files:
        with open(p, encoding="utf-8") as f:
            items += json.load(f)
    return items


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--files", nargs="*", help="CSL-JSON files (default: docs/research/bibliography.json)")
    ap.add_argument("--claims", default=os.path.join(RES, "evidence-register.csv"))
    ap.add_argument("--out", default=os.path.join(RES, "citation-audit"))
    ap.add_argument("--strict", action="store_true", help="exit 1 on invalid DOIs, metadata mismatches, retractions or orphan claims")
    ap.add_argument("--strict-urls", action="store_true", help="with --strict, also fail on unreachable URLs")
    a = ap.parse_args()
    files = a.files or [os.path.join(RES, "bibliography.json")]
    items = load_sources(files)
    results = []
    for i, it in enumerate(items, 1):
        try:
            r = check_one(it)
        except Exception as e:  # noqa: BLE001 - one bad source must not abort the audit
            r = {"id": it.get("id", "?"), "status": "check_error", "problems": [f"{type(e).__name__}: {e}"], "flags": []}
        results.append(r)
        print(f"[{i}/{len(items)}] {r['status']:<13} {it.get('id', '?')}", file=sys.stderr)

    ids = {it["id"] for it in items}
    orphans = []
    if os.path.exists(a.claims):
        with open(a.claims, newline="", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                for s in (row.get("source_id") or "").split(";"):
                    if s.strip() and s.strip() not in ids:
                        orphans.append((row["claim_id"], s.strip()))

    counts = {}
    for r in results:
        counts[r["status"]] = counts.get(r["status"], 0) + 1
    with open(a.out + ".json", "w", encoding="utf-8") as f:
        json.dump({"run": time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime()), "counts": counts,
                   "results": results, "orphan_claims": orphans}, f, indent=1)
    with open(a.out + ".md", "w", encoding="utf-8") as f:
        f.write("# Citation audit\n\n")
        f.write(f"Generated by `scripts/verify_citations.py` on {time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())} "
                f"against Crossref and OpenAlex. These counts come from that run.\n\n")
        f.write("| Status | Count |\n|---|---:|\n")
        for k in sorted(counts):
            f.write(f"| {k} | {counts[k]} |\n")
        f.write(f"| total sources | {len(results)} |\n| claims pointing at missing sources | {len(orphans)} |\n\n")
        f.write("Status meanings: verified = DOI found and title, year, first author agree; mismatch = DOI found but "
                "our metadata disagrees; not_found = DOI on neither registry; retracted = retraction notice found; "
                "mismatch_reviewed = disagreement checked by a person and explained in x-audit-note; url_ok / url_failed = no DOI, URL checked and loaded / returned an HTTP error; url_unreachable = network blocked or timed out from where the script ran (re-checked in CI); check_error = the check itself failed (fails --strict, so nothing passes unchecked); no_identifier = cannot be checked.\n\n")
        bad = [r for r in results if r["status"] not in ("verified", "url_ok") or r["flags"]]
        if bad:
            f.write("## Needs attention\n\n| Source | Status | Problems and flags |\n|---|---|---|\n")
            for r in bad:
                f.write(f"| `{r['id']}` | {r['status']} | {'; '.join(r['problems'] + r['flags']).replace('|', '/')} |\n")
        if orphans:
            f.write("\n## Claims citing missing sources\n\n")
            for c, s in orphans:
                f.write(f"- {c} cites `{s}`\n")
    print(json.dumps(counts), f"orphans={len(orphans)}")
    hard = [r for r in results if r["status"] in ("not_found", "mismatch", "retracted", "no_identifier", "check_error")]
    soft = [r for r in results if r["status"] in ("url_failed", "url_unreachable")]
    for r in soft:  # GitHub Actions shows these as annotations without failing the run
        print(f"::warning title=Citation URL not reachable::{r['id']} {r.get('url', '')} ({r.get('http', '')})")
    if a.strict and (hard or orphans or (a.strict_urls and soft)):
        sys.exit(1)


if __name__ == "__main__":
    main()
