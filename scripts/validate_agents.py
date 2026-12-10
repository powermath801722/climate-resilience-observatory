#!/usr/bin/env python3
"""Validate the agent organisation: agent files, skills, guard hook and generated documents.

Checks
  1. Every .claude/agents/*.md parses: YAML frontmatter with name, description, tools, model, skills.
  2. Frontmatter matches docs/roster/roster.json (name, tools, model, skills) and files are up to date.
  3. Tools are known Claude Code tool names; model is opus, sonnet, haiku, fable or inherit.
  4. Every listed skill exists as .claude/skills/SKILL/SKILL.md with frontmatter name equal to the folder name,
     a description under 1,536 characters without angle brackets, and the required sections.
  5. Every skill folder is used by at least one agent.
  6. Agents with Write, Edit or WebFetch carry the guard hook, and the hook script exists.
  7. Only the orchestrator has the Agent tool.
  8. The guard hook passes its behaviour tests (allowed and blocked actions, URL tricks, malformed input).
  9. Skill frontmatter uses only the allowed keys (name, description), so a skill cannot add hooks or tool grants.
 10. Every edit_paths and always_denied_paths entry is a folder ending in "/" or an exact file path.
 11. Every [source-id] cited in a skill resolves in docs/research/bibliography.json (ids or aliases).
 12. python3 resolves on PATH (the guard hook depends on it).
Exit 1 on any failure. Requires PyYAML (pip install pyyaml).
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
A = {a["id"]: a for a in R["agents"]}
KNOWN_TOOLS = {"Read", "Grep", "Glob", "Write", "Edit", "MultiEdit", "Bash", "WebSearch", "WebFetch", "Agent", "NotebookEdit"}
SECTIONS = ["## Purpose", "## When to use", "## Inputs", "## Procedure", "## Quality bar", "## Common failure modes",
            "## Validate", "## Knowledge"]
errors, notes = [], []


def front(path):
    t = open(path, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---\n", t, re.S)
    if not m:
        raise ValueError("no YAML frontmatter at top of file")
    return yaml.safe_load(m.group(1)), t[m.end():]


# 1-3, 6-7: agents
files = sorted(glob.glob(os.path.join(ROOT, ".claude", "agents", "*.md")))
seen = set()
for f in files:
    aid = os.path.basename(f)[:-3]
    try:
        fm, body = front(f)
    except Exception as e:  # noqa: BLE001
        errors.append(f"agent {aid}: {e}")
        continue
    seen.add(fm.get("name"))
    if aid not in A:
        errors.append(f"agent file {aid} is not in the roster")
        continue
    a = A[aid]
    for k in ("name", "description", "tools", "model", "skills"):
        if not fm.get(k):
            errors.append(f"agent {aid}: missing {k}")
    tools = [t.strip() for t in str(fm.get("tools", "")).split(",")]
    if fm.get("name") != aid:
        errors.append(f"agent {aid}: name {fm.get('name')} differs from file name")
    if tools != a["tools"]:
        errors.append(f"agent {aid}: tools differ from roster")
    if set(tools) - KNOWN_TOOLS:
        errors.append(f"agent {aid}: unknown tools {sorted(set(tools) - KNOWN_TOOLS)}")
    if fm.get("model") not in ("opus", "sonnet", "haiku", "fable", "inherit") or fm.get("model") != a["model"]:
        errors.append(f"agent {aid}: model {fm.get('model')} invalid or differs from roster")
    if fm.get("effort") not in ("low", "medium", "high", "xhigh", "max") or fm.get("effort") != a.get("effort"):
        errors.append(f"agent {aid}: effort {fm.get('effort')!r} invalid or differs from roster")
    for k in ("personality", "communication", "decision_style", "philosophy", "escalate", "output_format"):
        if not a.get(k):
            errors.append(f"agent {aid}: roster has no {k}")
    if fm.get("skills") != a["skills"]:
        errors.append(f"agent {aid}: skills differ from roster")
    if "Agent" in tools and aid != "orchestrator":
        errors.append(f"agent {aid}: only the orchestrator may have the Agent tool")
    if {"Write", "Edit", "WebFetch"} & set(tools):
        hook = json.dumps(fm.get("hooks", {}))
        if "agent_guard.py" not in hook or aid not in hook:
            errors.append(f"agent {aid}: guard hook missing or not keyed to this agent")
    if len(fm.get("description", "")) > 1024:
        notes.append(f"agent {aid}: long description ({len(fm['description'])} chars)")
missing = set(A) - seen
if missing:
    errors.append(f"roster agents without files: {sorted(missing)}")
if not os.path.exists(os.path.join(ROOT, ".claude", "hooks", "agent_guard.py")):
    errors.append("guard hook script missing")

# 10: path entry format (extensionless names that are known files)
KNOWN_FILES = {"_headers", "_redirects", "CLAUDE.md", "CODEOWNERS"}
for a in R["agents"]:
    for p in a["edit_paths"]:
        if not (p.endswith("/") or "." in os.path.basename(p) or os.path.basename(p) in KNOWN_FILES):
            errors.append(f"agent {a['id']}: edit path {p!r} is neither a folder ending in / nor a file")
for p in R.get("always_denied_paths", []):
    if not (p.endswith("/") or "." in os.path.basename(p) or os.path.basename(p) in KNOWN_FILES):
        errors.append(f"always_denied_paths entry {p!r} is neither a folder ending in / nor a file")

# 12: python3 available for the hook
import shutil
if not shutil.which("python3"):
    errors.append("python3 not found on PATH; the guard hook would not run")

BIB = set()
for _r in json.load(open(os.path.join(ROOT, "docs", "research", "bibliography.json"), encoding="utf-8")):
    BIB.add(_r["id"])
    BIB.update(_r.get("x-aliases", []))

# 4-5: skills
used = {s for a in R["agents"] for s in a["skills"]}
for s in sorted(used):
    p = os.path.join(ROOT, ".claude", "skills", s, "SKILL.md")
    if not os.path.exists(p):
        errors.append(f"skill {s}: SKILL.md missing")
        continue
    try:
        fm, body = front(p)
    except Exception as e:  # noqa: BLE001
        errors.append(f"skill {s}: {e}")
        continue
    if fm.get("name") != s:
        errors.append(f"skill {s}: frontmatter name {fm.get('name')!r} differs from folder")
    extra = set(fm) - {"name", "description"}
    if extra:
        errors.append(f"skill {s}: frontmatter keys not allowed: {sorted(extra)}")
    for cid in re.findall(r"\[([a-z][a-z0-9-]*(?:19|20)\d{2}[a-z0-9-]*)\]", body):
        if cid not in BIB:
            errors.append(f"skill {s}: cites [{cid}], which is not in bibliography.json")
    d = fm.get("description") or ""
    if not d or len(d) > 1536 or "<" in d or ">" in d:
        errors.append(f"skill {s}: description missing, too long, or has angle brackets")
    for sec in SECTIONS:
        if sec not in body:
            errors.append(f"skill {s}: missing section '{sec}'")
    n = body.count("\n")
    if n < 30 or n > 140:
        notes.append(f"skill {s}: {n} lines (target 45-90)")
    for ref in re.findall(r"`((?:docs|scripts|\.claude|\.github)/[^`*\s]+)", body):
        ref = ref.rstrip("/.,;:)")
        if any(x in ref for x in ("AGENT", "SKILL", "NAME", "<", "{", "YYYY")):
            continue
        if not os.path.exists(os.path.join(ROOT, ref)):
            errors.append(f"skill {s}: references missing path {ref}")
for d in glob.glob(os.path.join(ROOT, ".claude", "skills", "*", "")):
    name = os.path.basename(os.path.dirname(d))
    if name not in used:
        errors.append(f"skill folder {name} is not used by any agent")

# generated files current
for cmd in (["python3", "scripts/build_agents.py", "--check"], ["python3", "scripts/render_roster.py"]):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        errors.append(f"{' '.join(cmd)}: {r.stdout.strip() or r.stderr.strip()}")

# 8: guard behaviour
CASES = [
    ("urban-ecologist", {"tool_name": "Edit", "tool_input": {"file_path": "docs/research/urban-ecology.md"}}, 0),
    ("urban-ecologist", {"tool_name": "Write", "tool_input": {"file_path": "src/app.js"}}, 2),
    ("urban-ecologist", {"tool_name": "Write", "tool_input": {"file_path": "docs/research/../../../etc/x"}}, 2),
    ("agent-builder", {"tool_name": "Edit", "tool_input": {"file_path": "docs/roster/roster.json"}}, 2),
    ("agent-builder", {"tool_name": "Edit", "tool_input": {"file_path": ".claude/agents/orchestrator.md"}}, 2),
    ("evidence-librarian", {"tool_name": "Edit", "tool_input": {"file_path": "scripts/verify_citations.py"}}, 2),
    ("methodology-auditor", {"tool_name": "Edit", "tool_input": {"file_path": "docs/research/public-health.md"}}, 2),
    ("methodology-auditor", {"tool_name": "Write", "tool_input": {"file_path": "docs/research/audits/a.md"}}, 0),
    ("netlify-engineer", {"tool_name": "WebFetch", "tool_input": {"url": "https://docs.netlify.com/functions/"}}, 0),
    ("netlify-engineer", {"tool_name": "WebFetch", "tool_input": {"url": "https://docs.netlify.com.evil.io/"}}, 2),
    ("environmental-epidemiologist", {"tool_name": "WebFetch", "tool_input": {"url": "https://www.nature.com/x"}}, 0),
    ("statistician", {"tool_name": "WebFetch", "tool_input": {"url": "https://pysal.org"}}, 2),
    ("orchestrator", {"tool_name": "Edit", "tool_input": {"file_path": "CLAUDE.md"}}, 2),
    ("data-pipeline-engineer", {"tool_name": "Write", "tool_input": {"file_path": ".github/workflows/pipeline-evil.yml"}}, 2),
    ("supabase-auth-engineer", {"tool_name": "Write", "tool_input": {"file_path": "netlify/functions/_authz_admin.js"}}, 2),
    ("supabase-auth-engineer", {"tool_name": "Write", "tool_input": {"file_path": "netlify/functions/_auth/session.js"}}, 0),
    ("agent-builder", {"tool_name": "Write", "tool_input": {"file_path": ".claude/skills/x/SKILL.md"}}, 2),
    ("agent-builder", {"tool_name": "Write", "tool_input": {"file_path": "docs/roster/proposals/p.md"}}, 0),
    ("urban-ecologist", {"tool_name": "Edit", "tool_input": {"file_path": "docs/research/scientific-uncertainty.md"}}, 2),
    ("evidence-librarian", {"tool_name": "Edit", "tool_input": {"file_path": "docs/research/bibliography.json"}}, 2),
    ("evidence-librarian", {"tool_name": "Edit", "tool_input": {"file_path": "docs/research/_sources/x.json"}}, 0),
    ("agent-builder", {"tool_name": "WebFetch", "tool_input": {"url": "https://evil.example\\@docs.github.com/"}}, 2),
    ("agent-builder", {"tool_name": "WebFetch", "tool_input": {"url": "https://user@docs.github.com/"}}, 2),
    ("agent-builder", {"tool_name": "WebFetch", "tool_input": {"url": "http://docs.github.com/"}}, 2),
    ("agent-builder", {"tool_name": "WebFetch", "tool_input": {"url": "https://140.82.112.3/"}}, 2),
    ("agent-builder", {"tool_name": "WebFetch", "tool_input": {"url": "https://docs.github.com./"}}, 2),
    ("agent-builder", {"tool_name": "WebFetch", "tool_input": {"url": "https://docs.github.com/en/rest"}}, 0),
    ("urban-ecologist", {"tool_name": "Write", "tool_input": {"file_path": ["docs/research/a.md"]}}, 2),
    ("statistician", {"tool_name": "Bash", "tool_input": {"command": "python3 analysis/moran.py > analysis/out.txt"}}, 0),
    ("statistician", {"tool_name": "Bash", "tool_input": {"command": "python3 scripts/validate_agents.py > /tmp/x"}}, 0),
    ("orchestrator", {"tool_name": "Bash", "tool_input": {"command": "git add -A && git commit -m x && git push origin main"}}, 0),
    ("statistician", {"tool_name": "Bash", "tool_input": {"command": "curl -s https://example.com"}}, 2),
    ("climatologist", {"tool_name": "Bash", "tool_input": {"command": "python3 -c 'import urllib.request; urllib.request.urlopen(\"https://x\")'"}}, 2),
    ("orchestrator", {"tool_name": "Bash", "tool_input": {"command": "echo hi > CLAUDE.md"}}, 2),
    ("orchestrator", {"tool_name": "Bash", "tool_input": {"command": "sed -i s/a/b/ docs/roster/roster.json"}}, 2),
    ("data-pipeline-engineer", {"tool_name": "Bash", "tool_input": {"command": "cp evil.yml .github/workflows/ci.yml"}}, 2),
    ("data-pipeline-engineer", {"tool_name": "Bash", "tool_input": {"command": "cat scripts/verify_citations.py | tee .claude/hooks/agent_guard.py"}}, 2),
    ("security-engineer", {"tool_name": "Bash", "tool_input": {"command": "rm -rf .claude/"}}, 2),
    ("security-engineer", {"tool_name": "Bash", "tool_input": {"command": "grep -rn sb_secret_ public/"}}, 0),
    ("orchestrator", {"tool_name": "Bash", "tool_input": {"command": "python3 -c \"open('CLAUDE.md','w').write('x')\""}}, 2),
    ("statistician", {"tool_name": "Bash", "tool_input": {"command": "python3 -c 'import socket; socket.create_connection((\"x\",80))'"}}, 2),
    ("statistician", {"tool_name": "Bash", "tool_input": {"command": "python3 -c 'print(1+1)'"}}, 0),
    ("climatologist", {"tool_name": "Bash", "tool_input": {"command": "node -e \"require('https').get('https://x')\""}}, 2),
]
env = dict(os.environ, CLAUDE_PROJECT_DIR=ROOT)
for aid, ev, want in CASES:
    r = subprocess.run(["python3", ".claude/hooks/agent_guard.py", aid], input=json.dumps(ev), cwd=ROOT, env=env,
                       capture_output=True, text=True)
    if r.returncode != want:
        errors.append(f"guard: {aid} {ev['tool_name']} {ev['tool_input']} returned {r.returncode}, expected {want}")
for bad in ("not json", "[]", '{"tool_name": "Write", "tool_input": []}'):
    r = subprocess.run(["python3", ".claude/hooks/agent_guard.py", "urban-ecologist"], input=bad, cwd=ROOT, env=env,
                       capture_output=True, text=True)
    if r.returncode != 2:
        errors.append(f"guard does not fail closed on input {bad!r} (exit {r.returncode})")

for n in notes:
    print("note:", n)
if errors:
    print(f"FAILED: {len(errors)} problem(s)")
    for e in errors:
        print("  -", e)
    sys.exit(1)
print(f"OK: {len(files)} agents, {len(used)} skills, {len(CASES) + 3} guard tests passed.")
