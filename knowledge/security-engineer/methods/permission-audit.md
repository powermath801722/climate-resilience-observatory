---
title: How we audit agent permissions
agent: security-engineer
sources:
  - repo: docs/roster/roster.json, .claude/hooks/agent_guard.py, .claude/settings.json, scripts/validate_agents.py, CLAUDE.md, docs/research-governance.md
  - url: https://genai.owasp.org/llmrisk/llm062025-excessive-agency/
    retrieved: 2026-12-10
    institution: OWASP Gen AI Security Project
summary: A repeatable permission audit of the 27 agents against least privilege (OWASP LLM06) - tools, write paths, web
  policy, shell plus web combinations, spawn rights, owner-only paths - ending in findings for the owner.
related: [knowledge/security-engineer/examples/permission-audit-2026-12-10.md, knowledge/security-engineer/docs/guard-hook-and-limits.md]
---

# Permission audit

1. **Inventory** from `docs/roster/roster.json`: per agent `tools`, `edit_paths`, `web_policy`; top-level
   `docs_allowlist`, `always_denied_paths`. Read the generated `.claude/agents/*.md` frontmatter to confirm they match
   (the validator also checks this).
2. **Dangerous combinations** (CLAUDE.md rule: no subagent has both a shell and open web search):
   - shell + `open` web: must be none;
   - shell + `docs` web: allowed, but list them; the shell's own network is blocked only heuristically;
   - `Agent` tool: orchestrator only (validator check 7).
3. **Least privilege per agent (LLM06):** for each tool, does the agent's `owns`/deliverables need it? Flag unused write
   paths, shells used only for tests that could run in CI, open web where docs would do.
4. **Owner-only paths:** confirm `always_denied_paths` covers `.claude/`, `.github/`, `scripts/`, the roster, the claim
   rules, governance and generated research files, `.env`, `.git/`, `.mcp.json`, `CLAUDE.md`.
5. **Ownership vs paths:** every file an agent "owns" must be inside its `edit_paths`, or ownership is fictional.
6. **Allow-list review:** each `docs_allowlist` host is matched with all its subdomains; ask whether any subdomain can
   serve user-controlled content.
7. **Run the guard cases** (`examples/run_guard_cases.py`) and `scripts/validate_agents.py`; record outputs verbatim.
8. **Settings:** `.claude/settings.json` deny rules and `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`.
9. **Report** findings (location, problem, evidence, severity, fix); Vera does not fix (report-only role in governance §5
   for independence; her writes are limited to `docs/security/` and `tests/security/`). Roster changes go to the owner,
   proposed by Ada.
