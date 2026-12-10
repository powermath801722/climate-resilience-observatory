#!/usr/bin/env python3
# LIVE-STATE: reads current repository files; output changes when they change (validate_knowledge.py checks it runs).
"""Report each project subagent against documented Claude Code limits (read-only, standard library, no network).

Limits checked (code.claude.com/docs/en/sub-agents and /skills, retrieved 2026-12-10):
  * subagent `name`: required, at most 256 characters, no ':' and must not start with '-';
  * subagent `description`: required; combined descriptions of all subagents trigger a startup warning above
    15,000 tokens (tokens are not counted here; characters are reported as a rough proxy);
  * `skills`: only the first 32 distinct names are preloaded; preloading injects the full SKILL.md text;
  * skill `description` (+ `when_to_use`): truncated at 1,536 characters in the skill listing;
  * SKILL.md: the docs advise keeping it under 500 lines.
Also reports the preload weight per agent (lines of skill text injected at startup), which the step-7 audit tracked.
Run from the repository root:  python3 knowledge/agent-builder/examples/agent_limits_report.py
"""
import glob
import os
import re

ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))


def frontmatter(path):
    text = open(path, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    fm, key = {}, None
    for line in (m.group(1).splitlines() if m else []):
        if re.match(r"^\s+- ", line) and key:
            fm.setdefault(key, []).append(line.strip()[2:].strip())
        elif re.match(r"^[A-Za-z_-]+:", line):
            key, _, val = line.partition(":")
            val = val.strip()
            fm[key] = val[1:-1].replace('\\"', '"') if val.startswith('"') and val.endswith('"') else (val or [])
    return fm, text


skill_lines, skill_desc = {}, {}
for p in glob.glob(os.path.join(ROOT, ".claude", "skills", "*", "SKILL.md")):
    fm, text = frontmatter(p)
    name = os.path.basename(os.path.dirname(p))
    skill_lines[name] = text.count("\n")
    skill_desc[name] = len(str(fm.get("description", ""))) + len(str(fm.get("when_to_use", "")))

problems, total_desc, rows = [], 0, []
for p in sorted(glob.glob(os.path.join(ROOT, ".claude", "agents", "*.md"))):
    fm, _ = frontmatter(p)
    name, desc, skills = fm.get("name", ""), fm.get("description", ""), fm.get("skills") or []
    total_desc += len(desc)
    if not name or len(name) > 256 or ":" in name or name.startswith("-"):
        problems.append(f"{os.path.basename(p)}: invalid name {name!r}")
    if not desc:
        problems.append(f"{name}: no description (the file would be skipped)")
    if len(set(skills)) > 32:
        problems.append(f"{name}: {len(set(skills))} skills; only the first 32 are preloaded")
    missing = [s for s in skills if s not in skill_lines]
    if missing:
        problems.append(f"{name}: preloads missing skills {missing}")
    rows.append((name, len(skills), sum(skill_lines.get(s, 0) for s in skills), len(desc)))

for s, n in sorted(skill_desc.items()):
    if n > 1536:
        problems.append(f"skill {s}: description {n} chars > 1,536 (truncated in listing)")
    if skill_lines[s] >= 500:
        problems.append(f"skill {s}: {skill_lines[s]} lines (docs advise under 500)")

print(f"{'agent':34s} skills  preload-lines  description-chars")
for name, n, lines, d in sorted(rows, key=lambda r: -r[2]):
    print(f"{name:34s} {n:6d}  {lines:13d}  {d:17d}")
print(f"agents: {len(rows)}; skills: {len(skill_lines)}; longest skill description: {max(skill_desc.values())} chars; "
      f"longest SKILL.md: {max(skill_lines.values())} lines")
print(f"combined agent description characters: {total_desc} (warning threshold is 15,000 tokens; not counted here)")
print("problems:" if problems else "problems: none")
for x in problems:
    print("  -", x)
