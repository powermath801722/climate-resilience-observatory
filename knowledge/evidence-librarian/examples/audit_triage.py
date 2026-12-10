#!/usr/bin/env python3
# LIVE-STATE: reads current repository files; output changes when they change (validate_knowledge.py checks it runs).
"""
Citation-audit triage list - reads the saved CI output, makes NO network calls.

Inputs (repo files, read only):
  docs/research/citation-audit.json   written by scripts/verify_citations.py (statuses, problems, flags)
  docs/research/bibliography.json     for x-verified, x-division, aliases, URL
  docs/research/evidence-register.csv for how many claims depend on each source

Output: a triage list grouped by status, in action order, with the number of dependent claims per source, so the
evidence librarian fixes what blocks publication first and reads correction notices for the sources most claims rely on.

Action order (from .claude/skills/source-verification/SKILL.md and docs/research-governance.md s.3):
  retracted > not_found > mismatch > no_identifier > check_error > url_failed > verified-with-flag (correction/erratum)
  > url_unreachable > mismatch_reviewed > url_ok > verified

Run from anywhere: python3 audit_triage.py   (standard library only)
"""
import csv
import json
import os
from collections import Counter, defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
RES = os.path.join(ROOT, "docs", "research")

ORDER = ["retracted", "not_found", "mismatch", "no_identifier", "check_error", "url_failed", "verified+flag",
         "url_unreachable", "mismatch_reviewed", "url_ok", "verified"]
ACTION = {
    "retracted": "STOP: mark every dependent claim for review; nothing citing it may publish.",
    "not_found": "Fix DOI typo from the publisher page, or remove source and its claims (fails --strict).",
    "mismatch": "Correct our record from the registry response (fails --strict).",
    "no_identifier": "Add a DOI or URL (fails --strict).",
    "check_error": "The check itself failed (network, HTTP error or bad record; fails --strict): read the error, fix or re-run.",
    "url_failed": "URL returned an HTTP error: find the current official URL or replace the source.",
    "verified+flag": "Read the correction/erratum notice; record whether it changes the cited finding.",
    "url_unreachable": "Unchecked from the script's network (warning only): confirm in CI or by WebFetch; never treat as verified.",
    "mismatch_reviewed": "Allowed: confirm the x-audit-note is specific and dated.",
    "url_ok": "No action.",
    "verified": "No action.",
}


def main():
    with open(os.path.join(RES, "citation-audit.json"), encoding="utf-8") as f:
        audit = json.load(f)
    with open(os.path.join(RES, "bibliography.json"), encoding="utf-8") as f:
        bib = json.load(f)
    by_id = {it["id"]: it for it in bib}
    alias_to_id = {a: it["id"] for it in bib for a in it.get("x-aliases", [])}

    claims = Counter()
    claim_divs = defaultdict(set)
    with open(os.path.join(RES, "evidence-register.csv"), newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            for s in (row.get("source_id") or "").split(";"):
                s = alias_to_id.get(s.strip(), s.strip())
                if s:
                    claims[s] += 1
                    claim_divs[s].add(row.get("division", ""))

    groups = defaultdict(list)
    for r in audit["results"]:
        key = "verified+flag" if (r["status"] == "verified" and r.get("flags")) else r["status"]
        groups[key].append(r)

    print("CITATION AUDIT TRIAGE (offline; reads saved files only)")
    print(f"audit run: {audit['run']}   sources: {len(audit['results'])}   orphan claims: {len(audit['orphan_claims'])}")
    print("status counts from the audit file: " + ", ".join(f"{k}={v}" for k, v in sorted(audit["counts"].items())))
    blocking = sum(len(groups[s]) for s in ("retracted", "not_found", "mismatch", "no_identifier", "check_error"))
    print(f"blocking under --strict: {blocking} sources, {len(audit['orphan_claims'])} orphan claims "
          f"-> --strict would {'FAIL' if blocking or audit['orphan_claims'] else 'PASS'}\n")

    for status in ORDER:
        items = groups.get(status, [])
        if not items or status in ("verified", "url_ok"):
            continue
        items.sort(key=lambda r: (-claims[r["id"]], r["id"]))
        print(f"== {status} ({len(items)}) - {ACTION[status]}")
        for r in items:
            it = by_id.get(r["id"], {})
            detail = "; ".join(r.get("problems", []) + r.get("flags", []))
            divs = it.get("x-division")
            divs = ",".join(divs) if isinstance(divs, list) else (divs or "")
            print(f"  {r['id']:<45} claims={claims[r['id']]:<3} x-verified={it.get('x-verified', '?'):<10} "
                  f"division={divs}")
            print(f"      {detail[:150]}")
        print()

    n_ver = len(groups.get("verified", [])) + len(groups.get("verified+flag", []))
    print(f"== verified ({n_ver}, of which {len(groups.get('verified+flag', []))} listed above with flags); "
          f"url_ok ({len(groups.get('url_ok', []))}): no action.")

    # Consistency checks between the bibliography and the audit
    issues = []
    for r in audit["results"]:
        xv = by_id.get(r["id"], {}).get("x-verified")
        if r["status"] == "url_unreachable" and xv not in ("unverified", "url"):
            issues.append(f"{r['id']}: audit url_unreachable but x-verified={xv}")
        if r["status"] == "url_unreachable" and xv == "url":
            issues.append(f"{r['id']}: x-verified=url but the URL was unreachable in the audit run (recheck)")
    unused = [i for i in by_id if claims[i] == 0]
    print(f"\nconsistency notes ({len(issues)}):")
    for s in issues:
        print("  " + s)
    print(f"sources with zero claims in the register: {len(unused)} (cited in dossiers only, or unused; check before pruning)")


if __name__ == "__main__":
    main()
