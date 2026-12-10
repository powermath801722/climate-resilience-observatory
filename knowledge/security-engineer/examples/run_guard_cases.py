#!/usr/bin/env python3
"""Run .claude/hooks/agent_guard.py against crafted PreToolUse inputs and print ALLOW or BLOCK for each.

Purpose: show what the guard enforces and, just as important, what it does NOT (ADR-0011 and its amendment).
Every case feeds the guard the same JSON shape Claude Code sends a PreToolUse hook (tool_name, tool_input) on stdin.
Exit code 0 = allow, 2 = block (code.claude.com/docs/en/hooks, "Exit code 2"). Nothing is executed or fetched: the
guard only inspects the text of the request.

Run from the repository root:
  CLAUDE_PROJECT_DIR="$PWD" python3 knowledge/security-engineer/examples/run_guard_cases.py
"""
import json
import os
import subprocess
import sys

ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
GUARD = os.path.join(ROOT, ".claude", "hooks", "agent_guard.py")

# (agent id, tool name, tool input, what the case shows)
CASES = [
    ("security-engineer", "Write", {"file_path": "docs/security/review-2026-12.md"}, "own path: allowed"),
    ("security-engineer", "Write", {"file_path": "docs/architecture/security-architecture.md"},
     "the file Vera 'owns' is outside her edit_paths: blocked (roster mismatch)"),
    ("security-engineer", "Edit", {"file_path": "docs/security/../../CLAUDE.md"}, "path traversal is resolved first: blocked"),
    ("security-engineer", "WebFetch", {"url": "https://owasp.org/Top10/"}, "web_policy none: blocked"),
    ("agent-builder", "WebFetch", {"url": "https://code.claude.com/docs/en/sub-agents"}, "docs allow-list host: allowed"),
    ("agent-builder", "WebFetch", {"url": "https://code.claude.com.attacker.example/x"}, "look-alike host: blocked"),
    ("agent-builder", "WebFetch", {"url": "https://docs.github.com@attacker.example/"}, "userinfo trick: blocked"),
    ("agent-builder", "Write", {"file_path": ".claude/skills/secure-development/SKILL.md"}, "skills are owner-only: blocked"),
    ("security-engineer", "Bash", {"command": "grep -rn sb_secret_ src/ public/"}, "read-only scan: allowed"),
    ("security-engineer", "Bash", {"command": "curl -s https://example.com"}, "network tool: blocked"),
    ("security-engineer", "Bash", {"command": "echo x >> .claude/hooks/agent_guard.py"}, "redirect into owner-only path: blocked"),
    ("security-engineer", "Bash", {"command": "python3 -c \"open('CLAUDE.md','a').write('x')\""},
     "inline interpreter naming an owner-only file (closed 2026-12-10, was a known limit): blocked"),
    ("security-engineer", "Bash", {"command": "python3 -c 'import socket'"},
     "raw socket from inline code (closed 2026-12-10, was a known limit): blocked"),
    ("orchestrator", "Bash", {"command": "git push origin main"}, "git is allowed by design (amendment): allowed"),
    ("not-an-agent", "Write", {"file_path": "docs/plans/x.md"}, "unknown agent id: blocked (fail closed)"),
    ("orchestrator", "Write", {"file_path": ["docs/plans/x.md"]}, "malformed input (list, not string): blocked"),
]


def run(agent, payload):
    r = subprocess.run([sys.executable, GUARD, agent], input=payload, capture_output=True, text=True,
                       cwd=ROOT, env=dict(os.environ, CLAUDE_PROJECT_DIR=ROOT), timeout=30)
    return r.returncode, r.stderr.strip()


print(f"guard: .claude/hooks/agent_guard.py (exit 0 = ALLOW, 2 = BLOCK)")
unexpected = 0
for agent, tool, tin, why in CASES + [("orchestrator", "(raw)", "not json", "stdin is not JSON: blocked (fail closed)")]:
    payload = tin if isinstance(tin, str) else json.dumps({"tool_name": tool, "tool_input": tin})
    code, err = run(agent, payload)
    verdict = {0: "ALLOW", 2: "BLOCK"}.get(code, f"EXIT{code}")
    expected = "ALLOW" if why.endswith("allowed") else "BLOCK"
    flag = "" if verdict == expected else "  <-- UNEXPECTED, investigate"
    unexpected += bool(flag)
    target = tin if isinstance(tin, str) else (tin.get("file_path") or tin.get("url") or tin.get("command"))
    print(f"{verdict:5s} {agent:18s} {tool:8s} {str(target)[:58]:58s} | {why}{flag}")
print(f"{len(CASES) + 1} cases, {unexpected} unexpected")
