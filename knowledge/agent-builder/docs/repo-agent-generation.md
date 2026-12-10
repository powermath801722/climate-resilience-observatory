---
title: How this repository generates, guards and validates agents
agent: agent-builder
sources:
  - repo: docs/roster/roster.json, scripts/render_roster.py, scripts/build_agents.py, scripts/validate_agents.py, scripts/validate_knowledge.py, .claude/hooks/agent_guard.py, .github/workflows/citations.yml, docs/architecture/decisions/ADR-0011-agent-files-and-enforcement.md, CLAUDE.md
summary: The roster is the single source of truth; render_roster.py and build_agents.py generate docs and agent files;
  validate_agents.py and CI enforce structure, independence and 42 guard behaviour tests. Agent-builder proposes, the
  owner applies.
related: [knowledge/agent-builder/methods/writing-a-proposal.md, knowledge/security-engineer/docs/guard-hook-and-limits.md]
---

# Agent generation pipeline

## Flow

```
docs/roster/roster.json (owner-approved; CODEOWNERS)
   |-- python3 scripts/render_roster.py  -> docs/expert-roster.md, docs/skills-matrix.md, docs/collaboration-matrix.md
   |                                        (fails on self-review or reciprocal review pairs)
   |-- python3 scripts/build_agents.py   -> .claude/agents/ID.md for every roster agent (--check fails if stale)
   `-- python3 scripts/validate_agents.py -> checks 1-12 + guard behaviour tests (exit 1 on any failure)
```

`CLAUDE.md` (Git workflow) requires running all three after a roster change and committing the generated files.

## What build_agents.py writes (repo)

- Frontmatter: `name` = id; `description` = "job + Delegate to NAME for: owns."; `tools`, `model`, `skills` from the
  roster; `color` by division; and, for any agent with Write, Edit, WebFetch or Bash, a `PreToolUse` hook with matcher
  `Write|Edit|MultiEdit|NotebookEdit|WebFetch|Bash` running `python3 "$CLAUDE_PROJECT_DIR/.claude/hooks/agent_guard.py" ID`.
- Body sections: job, owns, never, deliverables, sources, tools and limits (edit paths, web policy text, shell caveat),
  collaboration (reviewers, reviewees, no reciprocal pairs), scientific or engineering rules by division, the
  orchestrator's "How you run the team", output format, and "Before you answer" (knowledge folder, shared glossary, core
  files).

## Roster fields that drive enforcement

`tools`, `edit_paths` (folder entries end in `/`, other entries are exact files), `web_policy` (`open`, `docs`, `none`),
top-level `docs_allowlist` and `always_denied_paths`, `reviewed_by`. The guard reads `roster.json` at every call, so a
roster change takes effect for the guard immediately, even before agent files are rebuilt.

## Validation (validate_agents.py)

Frontmatter parses and matches the roster; tools are known names; model in {opus, sonnet, haiku, fable, inherit}; skills
exist with valid frontmatter and sections; every skill folder is used; guard hook wired for Write/Edit/WebFetch agents;
only the orchestrator has `Agent`; path-entry format; skill citations resolve; `python3` resolves; generated files
current; 39 guard cases plus 3 malformed-input cases (42) must return the expected exit code.

`scripts/validate_knowledge.py` (step 8) checks every knowledge folder: README, limitations, open-questions, at least one
note in docs/ and one example; YAML headers with title, agent, sources, summary; citations resolve; each runnable example
has `NAME.output.txt`; `--run` re-runs examples and compares output.

## CI (repo: .github/workflows/citations.yml, job `governance`)

On pull requests it replaces `render_roster.py`, `build_agents.py`, `validate_agents.py` and `agent_guard.py` with the
**base branch's** copies before running, and runs Python isolated (`python3 -I`), so a PR cannot weaken the checker that
grades it. ADR-0011 notes the limit: under `pull_request`, a PR controls its own workflow file, so protection of
`.github/` relies on CODEOWNERS plus a `main` ruleset the owner must enable (STATUS.md decision D, open).

## Agent-builder's position

Ada may write only `knowledge/` and `docs/roster/proposals/` (guard). Ada cannot change any agent's tools or reviewers,
including its own (governance §5). Ada's work is reviewed by Vera, Quinn and the owner.
