#!/usr/bin/env python3
"""Validate knowledge folders (step 8).

For every agent in docs/roster/roster.json, knowledge/AGENT-ID/ must contain README.md, limitations.md,
open-questions.md, at least one note in docs/ and at least one file in examples/. Every .md in docs/ and methods/
must start with a YAML header with title, agent (matching the folder), sources and summary. Every [source-id] cited
in a knowledge file must resolve in docs/research/bibliography.json (ids or x-aliases). Every runnable example
(*.py, *.js, *.mjs in examples/) must have its saved output beside it as NAME.output.txt.

--run   also re-runs every example (no network expected) and fails if its output differs from the saved output.
        An example whose source contains the marker LIVE-STATE reads current repository files by design (for example
        the citation audit or the roster); it must exit 0, but its output is not compared.
Writes nothing. Exit 1 on any failure.
"""
import glob
import json
import os
import re
import subprocess
import sys

import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = json.load(open(os.path.join(ROOT, "docs", "roster", "roster.json"), encoding="utf-8"))
BIB = set()
for r in json.load(open(os.path.join(ROOT, "docs", "research", "bibliography.json"), encoding="utf-8")):
    BIB.add(r["id"])
    BIB.update(r.get("x-aliases", []))
CITE = re.compile(r"\[([a-z][a-z0-9-]*(?:19|20)\d{2}[a-z0-9-]*)\]")
RUN = "--run" in sys.argv
errors, stats = [], {}


META = re.compile(r"^#\s*(command|run|exit code|node|python)\b.*:", re.I)


def strip_meta(text):
    """Drop run-metadata lines (command, timestamp, exit code) that writers add to saved outputs."""
    return "\n".join(l for l in text.strip().splitlines() if not META.match(l)).strip()


def header(path):
    t = open(path, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---\n", t, re.S)
    if not m:
        return None, t
    try:
        return yaml.safe_load(m.group(1)), t
    except yaml.YAMLError as e:
        return {"__error__": str(e)}, t


for a in R["agents"]:
    i = a["id"]
    d = os.path.join(ROOT, "knowledge", i)
    if not os.path.isdir(d):
        errors.append(f"{i}: knowledge folder missing")
        continue
    for f in ("README.md", "limitations.md", "open-questions.md"):
        if not os.path.exists(os.path.join(d, f)):
            errors.append(f"{i}: {f} missing")
    notes = glob.glob(os.path.join(d, "docs", "*.md")) + glob.glob(os.path.join(d, "methods", "*.md"))
    if not glob.glob(os.path.join(d, "docs", "*.md")):
        errors.append(f"{i}: no notes in docs/")
    examples = [p for p in glob.glob(os.path.join(d, "examples", "*")) if not p.endswith(".output.txt")]
    if not examples:
        errors.append(f"{i}: no examples")
    for n in notes:
        h, _ = header(n)
        rel = os.path.relpath(n, ROOT)
        if h is None:
            errors.append(f"{rel}: no YAML header")
        elif "__error__" in h:
            errors.append(f"{rel}: header is not valid YAML")
        else:
            for k in ("title", "agent", "sources", "summary"):
                if not h.get(k):
                    errors.append(f"{rel}: header missing {k}")
            if h.get("agent") not in (i, "all"):
                errors.append(f"{rel}: header agent {h.get('agent')!r} is not {i}")
    for f in glob.glob(os.path.join(d, "**", "*.md"), recursive=True):
        for cid in CITE.findall(open(f, encoding="utf-8").read()):
            if cid not in BIB:
                errors.append(f"{os.path.relpath(f, ROOT)}: cites [{cid}], not in bibliography.json")
    ran = 0
    for ex in examples:
        if not ex.endswith((".py", ".js", ".mjs")):
            continue
        out = os.path.splitext(ex)[0] + ".output.txt"
        rel = os.path.relpath(ex, ROOT)
        if not os.path.exists(out):
            errors.append(f"{rel}: saved output {os.path.basename(out)} missing")
            continue
        if RUN:
            cmd = ["python3", ex] if ex.endswith(".py") else ["node", ex]
            try:
                r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=120,
                                   env=dict(os.environ, CLAUDE_PROJECT_DIR=ROOT))
            except subprocess.TimeoutExpired:
                errors.append(f"{rel}: timed out")
                continue
            if r.returncode != 0:
                errors.append(f"{rel}: exited {r.returncode}: {r.stderr.strip()[-200:]}")
            elif "LIVE-STATE" in open(ex, encoding="utf-8").read():
                pass  # reads current repo files by design: must run cleanly, output not compared
            elif strip_meta(r.stdout) != strip_meta(open(out, encoding="utf-8").read()):
                errors.append(f"{rel}: output differs from {os.path.basename(out)}")
            ran += 1
    stats[i] = (len(notes), len(examples), ran)

for i, (n, e, r) in stats.items():
    print(f"{i:38s} notes {n:2d}  examples {e:2d}" + (f"  re-run {r}" if RUN else ""))
if errors:
    print(f"FAILED: {len(errors)} problem(s)")
    for e in errors:
        print("  -", e)
    sys.exit(1)
print(f"OK: {len(stats)} knowledge folders" + (", all examples reproduce their saved output." if RUN else "."))
