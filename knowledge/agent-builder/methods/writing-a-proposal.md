---
title: How we write an agent, skill or roster change proposal
agent: agent-builder
sources:
  - repo: docs/roster/roster.json, docs/research-governance.md, docs/collaboration-matrix.md, CLAUDE.md, docs/architecture/decisions/ADR-0011-agent-files-and-enforcement.md
  - url: https://code.claude.com/docs/en/sub-agents
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
summary: Proposals go in docs/roster/proposals/ as one Markdown file per change set, with evidence, the exact edit, the
  regeneration commands, security impact and a test plan; the owner applies approved ones.
related: [knowledge/agent-builder/examples/proposal-0001-stale-adr-number.md, knowledge/agent-builder/docs/repo-agent-generation.md]
---

# Writing a proposal

The folder `docs/roster/proposals/` does not exist yet (2026-12-10); the first proposal creates it. There is no
repository template for proposals; this note is the house format until the owner adopts or changes it.

## When a proposal is needed

Any change to: `docs/roster/roster.json` (an agent's job, tools, skills, edit paths, web policy, reviewers, knowledge
list), `.claude/skills/*`, `.claude/agents/*` (only via the roster), `.claude/hooks/*`, `.claude/settings.json`,
`scripts/*`, `CLAUDE.md`, the claim rules or governance. All are owner-only (guard `always_denied_paths`, CODEOWNERS).

## File

`docs/roster/proposals/P-NNNN-short-name.md`, numbered in order. One coherent change set per file.

## Sections

1. **Header:** id, title, date, author (agent-builder), status (`proposed` | `approved` | `rejected` | `applied`),
   reviewers required (Vera security-engineer and Quinn qa-accessibility-engineer per the matrix; owner decides).
2. **Problem:** what is wrong or missing, with evidence: file and line, validator or report output, an official docs
   quotation with URL and retrieval date. No claim from memory.
3. **Proposed change:** the exact edit as a unified diff or a before/after block per file. For roster edits, the JSON
   fields; never hand edits to generated files.
4. **Regeneration and checks:** the commands the owner runs (`python3 scripts/render_roster.py`,
   `python3 scripts/build_agents.py`, `python3 scripts/validate_agents.py`, and `python3 scripts/validate_knowledge.py`
   when knowledge is affected) and what output is expected.
5. **Security impact:** does it widen any tool, path, web policy or reviewer set? Does it touch the guard or the
   validator? (OWASP LLM06 "Excessive Agency": excessive functionality, permissions, autonomy; see the security
   engineer's knowledge.) If it widens anything, say why the narrower option fails.
6. **Independence check:** no self-review, no reciprocal pair, auditor and security engineer still unoverrulable; Ada does
   not change her own tools or reviewers.
7. **Test plan:** new guard or validator cases where behaviour changes (the step-7 security review made every fixed
   bypass a permanent test).
8. **Alternatives considered** and **what would change my mind**.

## Rules

- Smallest change that fixes the problem. Split unrelated fixes.
- Quote the docs, do not paraphrase limits from memory; record retrieval date.
- Never include secrets, tokens or `.env` content.
- Return the proposal to Kai; Kai routes it to Vera and Quinn in one review wave, then to the owner.
