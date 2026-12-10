#!/usr/bin/env python3
"""PreToolUse guard for project subagents. Enforces docs/roster/roster.json per agent.

Wired into each agent's frontmatter as:
  hooks:
    PreToolUse:
      - matcher: "Write|Edit|MultiEdit|NotebookEdit|WebFetch"
        hooks:
          - type: command
            command: python3 "$CLAUDE_PROJECT_DIR/.claude/hooks/agent_guard.py" AGENT-ID

Rules:
  * Write/Edit/MultiEdit/NotebookEdit: the target must be inside the repository, under one of the agent's
    edit_paths, and not under always_denied_paths (governance files only the project owner changes).
  * WebFetch: web_policy "open" allows any host; "docs" allows only docs_allowlist hosts (and their subdomains);
    "none" blocks fetching.
Exit 0 allows; exit 2 blocks and tells the agent why (stderr). Any error blocks (fail closed).

Limits: an agent that also has Bash could write files or fetch URLs through the shell; those agents are covered
by review and the CI path guard (docs/expert-roster.md, "Tool limits").
"""
import json
import os
import sys
from urllib.parse import urlparse

EDIT_TOOLS = {"Write", "Edit", "MultiEdit", "NotebookEdit"}


def block(msg):
    print(f"agent_guard: blocked. {msg}", file=sys.stderr)
    sys.exit(2)


def main():
    if len(sys.argv) < 2:
        block("no agent id given to the guard.")
    agent_id = sys.argv[1]
    root = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()
    try:
        event = json.load(sys.stdin)
        roster = json.load(open(os.path.join(root, "docs", "roster", "roster.json"), encoding="utf-8"))
    except Exception as e:  # noqa: BLE001 - fail closed on any problem
        block(f"could not read hook input or roster ({type(e).__name__}).")
    agent = next((a for a in roster["agents"] if a["id"] == agent_id), None)
    if agent is None:
        block(f"unknown agent '{agent_id}'.")
    tool = event.get("tool_name", "")
    inp = event.get("tool_input") or {}

    if tool in EDIT_TOOLS:
        raw = inp.get("file_path") or inp.get("notebook_path") or ""
        if not raw:
            block("no file path in the request.")
        full = os.path.realpath(raw if os.path.isabs(raw) else os.path.join(root, raw))
        root_real = os.path.realpath(root)
        if not (full == root_real or full.startswith(root_real + os.sep)):
            block(f"{raw} is outside the repository.")
        rel = os.path.relpath(full, root_real).replace(os.sep, "/")
        for d in roster.get("always_denied_paths", []):
            if rel == d.rstrip("/") or rel.startswith(d):
                block(f"{rel} is a governance file that only the project owner changes ({d}). "
                      f"Propose the change in docs/roster/proposals/ or report it to the orchestrator.")
        if not any(rel == p.rstrip("/") or rel.startswith(p) for p in agent["edit_paths"]):
            block(f"{agent_id} may only write under: {', '.join(agent['edit_paths'])}. Target was {rel}. "
                  f"Hand the change to the owning agent through the orchestrator.")
        sys.exit(0)

    if tool == "WebFetch":
        policy = agent.get("web_policy", "none")
        if policy == "open":
            sys.exit(0)
        if policy == "none":
            block(f"{agent_id} has no web access. Ask the orchestrator to route this to a research agent.")
        host = (urlparse(inp.get("url", "")).hostname or "").lower()
        allowed = [h.lower() for h in roster.get("docs_allowlist", [])]
        if host and any(host == h or host.endswith("." + h) for h in allowed):
            sys.exit(0)
        block(f"{host or 'that URL'} is not on the official-documentation allow-list in docs/roster/roster.json.")

    sys.exit(0)


if __name__ == "__main__":
    main()
