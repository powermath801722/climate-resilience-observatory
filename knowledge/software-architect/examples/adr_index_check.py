#!/usr/bin/env python3
# LIVE-STATE: reads current repository files; output changes when they change (validate_knowledge.py checks it runs).
"""Check the ADR set for house-format sections and for drift between the ADRs and the documents that index them.

Read-only, standard library, no network. Checks:
  1. every docs/architecture/decisions/ADR-NNNN-*.md has a title line "# ADR-NNNN: ...", a Status line, and the
     sections Context, Decision, Consequences (Alternatives and Sources are reported when missing, as advisories);
  2. numbering is contiguous;
  3. which ADRs are listed in the decision table of docs/architecture/system-architecture.md (section 7);
  4. the "next number" stated in .claude/skills/technical-documentation/SKILL.md.
Run from the repository root:  python3 knowledge/software-architect/examples/adr_index_check.py
"""
import glob
import os
import re

ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
D = os.path.join(ROOT, "docs", "architecture", "decisions")
REQUIRED = ["## Context", "## Decision", "## Consequences"]
ADVISORY = ["## Alternatives", "## Sources"]

nums, issues = [], []
for p in sorted(glob.glob(os.path.join(D, "ADR-*.md"))):
    f = os.path.basename(p)
    n = int(re.match(r"ADR-(\d{4})", f).group(1))
    nums.append(n)
    t = open(p, encoding="utf-8").read()
    status = re.search(r"^- Status: (.*)$", t, re.M)
    missing = [s for s in REQUIRED if not re.search("^" + re.escape(s), t, re.M)]
    advisory = [s[3:] for s in ADVISORY if not re.search("^" + re.escape(s), t, re.M)]
    if not t.startswith(f"# ADR-{n:04d}: "):
        issues.append(f"{f}: first line is not '# ADR-{n:04d}: <decision sentence>'")
    if not status:
        issues.append(f"{f}: no '- Status:' line")
    if missing:
        issues.append(f"{f}: missing required sections {missing}")
    print(f"ADR-{n:04d}  status: {(status.group(1) if status else '?')[:60]:60s}"
          + (f"  no {', '.join(advisory)}" if advisory else ""))

gaps = sorted(set(range(1, max(nums) + 1)) - set(nums))
print(f"\n{len(nums)} ADRs, numbers 1..{max(nums)}" + (f", gaps: {gaps}" if gaps else ", contiguous"))
print(f"next free number: ADR-{max(nums) + 1:04d}")

sysarch = open(os.path.join(ROOT, "docs", "architecture", "system-architecture.md"), encoding="utf-8").read()
listed = sorted({int(x) for x in re.findall(r"\|\s*\[(\d{4})\]\(decisions/ADR-", sysarch)})
unlisted = [n for n in nums if n not in listed]
print(f"system-architecture.md section 7 lists: {', '.join(f'{n:04d}' for n in listed)}")
print(f"not listed there: {', '.join(f'ADR-{n:04d}' for n in unlisted) or 'none'}")

skill = open(os.path.join(ROOT, ".claude", "skills", "technical-documentation", "SKILL.md"), encoding="utf-8").read()
m = re.search(r"next number is (ADR-\d{4})", skill)
if m:
    ok = m.group(1) == f"ADR-{max(nums) + 1:04d}"
    print(f"technical-documentation skill says next is {m.group(1)}: {'correct' if ok else 'STALE'}")
print("\nformat issues:" if issues else "\nformat issues: none")
for i in issues:
    print("  -", i)
