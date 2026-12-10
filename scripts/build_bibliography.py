#!/usr/bin/env python3
"""Merge per-division research outputs into the shared bibliography and evidence register.

Inputs:  docs/research/_sources/*.json   (CSL-JSON style arrays, one per division)
         docs/research/_claims/*.csv     (claim rows, one file per division)
Outputs: docs/research/bibliography.json  (deduplicated CSL-JSON)
         docs/research/evidence-register.csv

Duplicates are merged by DOI (case-insensitive) or, without a DOI, by id. When the same work
was found by several divisions, x-division becomes a list, other ids are kept in x-aliases, and
source ids used in claims are remapped to the surviving id. If one id names two different works,
the script stops with an error instead of renaming, so no citation can silently point elsewhere.
"""
import csv
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "docs", "research")


def norm_doi(d):
    if not d:
        return ""
    d = d.strip().lower()
    for p in ("https://doi.org/", "http://doi.org/", "doi:"):
        if d.startswith(p):
            d = d[len(p):]
    return d


def main():
    merged, by_key, remap, collisions = [], {}, {}, []
    for path in sorted(glob.glob(os.path.join(RES, "_sources", "*.json"))):
        with open(path, encoding="utf-8") as f:
            try:
                items = json.load(f)
            except json.JSONDecodeError as e:
                sys.exit(f"{path}: invalid JSON: {e}")
        for it in items:
            doi = norm_doi(it.get("DOI"))
            if doi:
                it["DOI"] = doi
            key = ("doi", doi) if doi else ("id", it.get("id"))
            div = it.get("x-division")
            if key in by_key:
                keep = by_key[key]
                remap[it["id"]] = keep["id"]
                if it["id"] != keep["id"]:
                    keep.setdefault("x-aliases", [])
                    if it["id"] not in keep["x-aliases"]:
                        keep["x-aliases"].append(it["id"])
                divs = keep["x-division"] if isinstance(keep["x-division"], list) else [keep["x-division"]]
                if div and div not in divs:
                    divs.append(div)
                keep["x-division"] = divs
                continue
            if any(m["id"] == it["id"] for m in merged):  # same id, different work: never rename silently
                collisions.append(f'{it["id"]} ({path.split("/")[-1]}) is already used for a different work')
                continue
            by_key[key] = it
            merged.append(it)
    if collisions:
        sys.exit("Source id collisions (rename one of each pair in its _sources file, and its claims):\n  " + "\n  ".join(collisions))
    merged.sort(key=lambda x: x["id"])
    with open(os.path.join(RES, "bibliography.json"), "w", encoding="utf-8") as f:
        json.dump(merged, f, indent=1, ensure_ascii=False)

    rows = []
    # confidence = author's confidence the claim faithfully reflects its source (high|moderate|low).
    # grade = GRADE-style certainty (high|moderate|low|very low) with framework and reason (research-governance.md s.2);
    # "not graded" until a reviewer records a reason.
    fields = ["claim_id", "division", "claim", "source_id", "location", "evidence_class", "confidence",
              "grade", "grade_framework", "grade_reason"]
    for path in sorted(glob.glob(os.path.join(RES, "_claims", "*.csv"))):
        with open(path, newline="", encoding="utf-8") as f:
            for r in csv.DictReader(f):
                ids = [remap.get(s.strip(), s.strip()) for s in (r.get("source_id") or "").replace(";", ",").split(",") if s.strip()]
                r["source_id"] = ";".join(ids)
                row = {k: (r.get(k) or "") for k in fields}
                if not row["grade"]:
                    row["grade"] = "not graded"
                if row["grade"] not in ("high", "moderate", "low", "very low", "not graded"):
                    sys.exit(f"{path}: claim {row['claim_id']} has invalid grade {row['grade']!r}")
                if row["grade"] != "not graded" and not (row["grade_framework"] and row["grade_reason"]):
                    sys.exit(f"{path}: claim {row['claim_id']} is graded without a framework and reason")
                rows.append(row)
    with open(os.path.join(RES, "evidence-register.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print(f"bibliography: {len(merged)} unique sources; evidence register: {len(rows)} claims; {len(remap)} duplicates merged")


if __name__ == "__main__":
    main()
