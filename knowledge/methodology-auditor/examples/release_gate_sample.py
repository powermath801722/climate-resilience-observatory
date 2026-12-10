#!/usr/bin/env python3
# LIVE-STATE: reads the current evidence register; output changes when claims change (validate_knowledge.py checks it runs).
"""Draw the release-gate audit sample from docs/research/evidence-register.csv (reproducible).

Release gate (docs/research-governance.md section 7): the methodology auditor checks EVERY high-stakes claim
(health, equity, intervention effects) plus a random sample of 30 others. This script:
  1. reads the register (standard library only, no network);
  2. flags candidate high-stakes claims with a transparent rule (division or keyword; see HIGH_STAKES_*);
  3. sorts the remaining claims by claim_id and draws 30 with random.Random(SEED);
  4. prints a fingerprint of (claim_id, claim, source_id) so the sample can be tied to a register version.
The fingerprint ignores the grade columns, so adding grades does not change the sample; changing claims does.

The keyword rule is a screening aid, not the decision: the auditor confirms the high-stakes list by reading it.
Run from the repository root:  python3 knowledge/methodology-auditor/examples/release_gate_sample.py
The auditor has no shell; the statistician or the owner runs it and hands the output over through the orchestrator.
"""
import csv
import hashlib
import os
import random
import re
import sys

SEED = 20261210          # fixed: the release date of the register this was written against; change only with a new release
SAMPLE_SIZE = 30         # research-governance.md section 7
HIGH_STAKES_DIVISIONS = {"public-health", "environmental-justice"}   # health and equity claims, audited in full
HIGH_STAKES_WORDS = re.compile(   # word stems, so "hospitalizations", "Green-roof" and "trees" are caught
    r"(mortalit|death|morbidit|hospital|emergency department|\bED\b|illness|core temperature|"
    r"roof|pavement|\btrees?\b|tree cover|canopy|shade|greening|green space|greenspace|cooling cent|"
    r"heat action plan|warning|alert|air.condition|\bAC\b|\bfans?\b|intervention|programme|program)",
    re.I)

root = os.environ.get("CLAUDE_PROJECT_DIR") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
path = os.path.join(root, "docs", "research", "evidence-register.csv")
with open(path, newline="", encoding="utf-8") as f:
    rows = sorted(csv.DictReader(f), key=lambda r: r["claim_id"])
if not rows:
    sys.exit("register is empty")

fp = hashlib.sha256()
for r in rows:
    fp.update("\x1f".join((r["claim_id"], r["claim"], r["source_id"])).encode("utf-8") + b"\n")


def high_stakes(r):
    return r["division"] in HIGH_STAKES_DIVISIONS or bool(HIGH_STAKES_WORDS.search(r["claim"]))


hs = [r for r in rows if high_stakes(r)]
rest = [r for r in rows if not high_stakes(r)]
sample = random.Random(SEED).sample(rest, min(SAMPLE_SIZE, len(rest)))
sample.sort(key=lambda r: r["claim_id"])

print("Release-gate audit sample (methodology-auditor)")
print(f"register: docs/research/evidence-register.csv, {len(rows)} claims")
print(f"fingerprint sha256(claim_id, claim, source_id): {fp.hexdigest()[:16]}")
print(f"seed: {SEED}; sample size: {SAMPLE_SIZE}")
print(f"candidate high-stakes claims (audit all, after manual confirmation): {len(hs)}")
by_div = {}
for r in hs:
    by_div[r["division"]] = by_div.get(r["division"], 0) + 1
for d in sorted(by_div):
    print(f"  {d}: {by_div[d]}")
print(f"other claims: {len(rest)}; random sample of {len(sample)}:")
for r in sample:
    text = r["claim"] if len(r["claim"]) <= 90 else r["claim"][:87] + "..."
    print(f"  {r['claim_id']:32s} [{r['source_id']}] {text}")
