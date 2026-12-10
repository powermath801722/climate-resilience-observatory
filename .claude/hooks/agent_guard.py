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
  * Write/Edit/MultiEdit/NotebookEdit: the target must be inside the repository, must not match an
    always_denied_paths entry (owner-only governance files), and must match one of the agent's edit_paths.
    Path entries ending in "/" are directories (prefix match); any other entry is one exact file.
  * WebFetch: web_policy "open" allows any https URL; "docs" allows only hosts on docs_allowlist (or their
    subdomains); "none" blocks. For "docs", URLs with credentials, backslashes, "@", IP-literal hosts,
    non-https schemes or trailing-dot hosts are rejected before the host check.
Exit 0 allows; exit 2 blocks with a reason on stderr. Every unexpected condition, including an exception,
exits 2 (fail closed). A missing python3 would exit 127, which Claude Code does not treat as a block; the
validator checks that python3 resolves.

Limits: this hook sees only these tools. An agent that also has Bash could write files or fetch URLs through the
shell; those agents are bound by the same rules in their instructions and are covered by review and CI.
"""
import ipaddress
import json
import os
import sys
from urllib.parse import urlsplit

EDIT_TOOLS = {"Write", "Edit", "MultiEdit", "NotebookEdit"}


class Block(Exception):
    pass


def matches(rel, entry):
    if entry.endswith("/"):
        return rel.startswith(entry) or rel == entry.rstrip("/")
    return rel == entry


def check_url(url, allowed):
    if not isinstance(url, str) or not url:
        raise Block("no URL in the request.")
    if "\\" in url or "@" in url or any(ord(c) < 33 for c in url):
        raise Block("URL contains a backslash, '@' or control/space characters.")
    parts = urlsplit(url)
    if parts.scheme != "https":
        raise Block("only https URLs may be fetched.")
    if parts.username or parts.password:
        raise Block("URLs with credentials are not allowed.")
    host = (parts.hostname or "").lower()
    if not host or host.endswith("."):
        raise Block("URL has no valid host.")
    try:
        ipaddress.ip_address(host.strip("[]"))
        raise Block("IP-address hosts are not allowed.")
    except ValueError:
        pass
    if not any(host == h or host.endswith("." + h) for h in allowed):
        raise Block(f"{host} is not on the official-documentation allow-list in docs/roster/roster.json.")


def decide(agent_id, event, roster, root):
    if not isinstance(event, dict):
        raise Block("hook input is not an object.")
    agent = next((a for a in roster["agents"] if a["id"] == agent_id), None)
    if agent is None:
        raise Block(f"unknown agent '{agent_id}'.")
    tool = event.get("tool_name", "")
    inp = event.get("tool_input")
    if not isinstance(inp, dict):
        raise Block("tool input is not an object.")

    if tool in EDIT_TOOLS:
        raw = inp.get("file_path") if "file_path" in inp else inp.get("notebook_path")
        if not isinstance(raw, str) or not raw:
            raise Block("no file path in the request.")
        root_real = os.path.realpath(root)
        full = os.path.realpath(raw if os.path.isabs(raw) else os.path.join(root_real, raw))
        if not (full == root_real or full.startswith(root_real + os.sep)):
            raise Block(f"{raw} is outside the repository.")
        rel = os.path.relpath(full, root_real).replace(os.sep, "/")
        for d in roster.get("always_denied_paths", []):
            if matches(rel, d):
                raise Block(f"{rel} is a governance file that only the project owner changes ({d}). "
                            "Propose the change in docs/roster/proposals/ or report it to the orchestrator.")
        if not any(matches(rel, p) for p in agent["edit_paths"]):
            raise Block(f"{agent_id} may only write under: {', '.join(agent['edit_paths'])}. Target was {rel}. "
                        "Hand the change to the owning agent through the orchestrator.")
        return

    if tool == "WebFetch":
        policy = agent.get("web_policy", "none")
        if policy == "none":
            raise Block(f"{agent_id} has no web access. Ask the orchestrator to route this to a research agent.")
        url = inp.get("url")
        if policy == "open":
            if not isinstance(url, str) or not url.lower().startswith(("https://", "http://")):
                raise Block("only http(s) URLs may be fetched.")
            return
        check_url(url, [h.lower() for h in roster.get("docs_allowlist", [])])
        return


def main():
    try:
        if len(sys.argv) < 2:
            raise Block("no agent id given to the guard.")
        root = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()
        try:
            event = json.load(sys.stdin)
            roster = json.load(open(os.path.join(root, "docs", "roster", "roster.json"), encoding="utf-8"))
        except Exception as e:  # noqa: BLE001
            raise Block(f"could not read hook input or roster ({type(e).__name__}).")
        decide(sys.argv[1], event, roster, root)
    except Block as b:
        print(f"agent_guard: blocked. {b}", file=sys.stderr)
        sys.exit(2)
    except BaseException as e:  # noqa: BLE001 - anything unexpected blocks
        if isinstance(e, SystemExit) and e.code in (0, 2):
            raise
        print(f"agent_guard: blocked (internal error: {type(e).__name__}).", file=sys.stderr)
        sys.exit(2)
    sys.exit(0)


if __name__ == "__main__":
    main()
