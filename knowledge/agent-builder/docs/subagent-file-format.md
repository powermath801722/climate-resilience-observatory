---
title: Claude Code subagent files - format, fields, loading rules and limits
agent: agent-builder
sources:
  - url: https://code.claude.com/docs/en/sub-agents
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
  - url: https://code.claude.com/docs/en/hooks
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
summary: The documented frontmatter fields of a subagent file, when Claude Code silently ignores or skips a file, and the
  limits (name length, 32 preloaded skills, 15,000-token description warning, nesting depth) that an audit must check.
related: [knowledge/agent-builder/docs/skill-file-format.md, knowledge/agent-builder/docs/repo-agent-generation.md, docs/architecture/decisions/ADR-0011-agent-files-and-enforcement.md]
---

# Subagent files

All statements are from https://code.claude.com/docs/en/sub-agents (retrieved 2026-12-10) unless marked "repo".

## Structure

YAML frontmatter between `---` markers, then the Markdown body, which "becomes the system prompt". Subagents get that
prompt plus environment details, **not** the Claude Code system prompt. Only `name` and `description` are required.
Multi-word fields are camelCase and must match exactly: "Claude Code ignores a field it doesn't recognize without
reporting an error" (find typos with `claude --debug`, log text `does not recognize or apply`).

## Fields (documented table, abridged)

| Field | Notes that matter for audits |
|---|---|
| `name` | Required; at most 256 characters; cannot contain `:` (reserved for plugin scope); filename need not match (repo: our validator requires it to) |
| `description` | Required; drives automatic delegation. Combined descriptions over 15,000 tokens give a startup warning (all still load) |
| `tools` | Comma string or YAML list; omitted = inherit all. To preload skills use `skills`, not `Skill` here |
| `disallowedTools` | Removes tools; an entry with a specifier such as `Bash(git push *)` still removes the whole tool |
| `model` | `sonnet`, `opus`, `haiku`, `fable`, a full model id, or `inherit` |
| `permissionMode` | `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan` (`manual` alias) |
| `maxTurns` | Stops the subagent; output marked partial; can be resumed |
| `skills` | Preloads the **full** content of each listed skill, "up to the first 32 distinct names"; skills with `disable-model-invocation: true` cannot be preloaded |
| `mcpServers`, `hooks`, `memory`, `background`, `effort`, `isolation` (`worktree`), `color`, `initialPrompt`, `omitClaudeMd`, `autoCompactWindow`, `experimental.cacheTtl` | Optional; plugin subagents ignore `hooks`, `mcpServers` and `permissionMode` |

## When a file is skipped

No `name` (treated as documentation); opening `---` not on the first line; a `name` that starts with `-`, contains `:` or
exceeds 256 characters; a `name` without `description`; YAML that does not parse. `claude plugin validate .claude/agents`
checks parsing (but not a missing `name`).

## Scope and precedence

Managed settings (1) > `--agents` CLI JSON (2) > project `.claude/agents/` (3) > user `~/.claude/agents/` (4) > plugin (5).
Project agents are found by walking up from the working directory; the closest definition of a name wins. A user-level
agent with the same name as one of ours would be **shadowed by ours** (project outranks user), but a managed or
`--agents` definition would shadow ours.

## Tools and delegation

- `Agent(worker, researcher)` in `tools` restricts which subagent types an agent can spawn "when an agent runs as the
  main thread with `claude --agent`". The Task tool was renamed Agent in v2.1.63; `Task(...)` still works as an alias.
- Nesting: by default up to three layers below the main conversation; `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` sets it (our
  `.claude/settings.json` sets `"2"`). To keep one agent from spawning, omit `Agent` from its tools.
- At least 20 subagents can run concurrently by default (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`).
- A non-fork subagent starts with a fresh context: its prompt, the delegation message, CLAUDE.md files, a git status
  snapshot and preloaded skills.

## Hooks in frontmatter

Run only while that subagent is active (PreToolUse, PostToolUse, Stop -> SubagentStop), and also when the agent runs as
the main session via `--agent`. They run only after the **workspace trust dialog** is accepted for the folder; before
that the subagent runs without them. Hooks docs: a `PreToolUse` command hook that exits 2 blocks the call, with stderr as
the reason; other non-zero exits do not block ("your hook didn't stop the call").

## How this applies here

- Our agent files are generated (`docs/repo-agent-generation.md`); never propose a hand edit to `.claude/agents/`.
- Audit for: unknown fields (silently ignored), missing guard hook on any agent with Write, Edit, WebFetch or Bash,
  preload weight (run `examples/agent_limits_report.py`), and descriptions that compete for the same work.

## Limitations

The page cites minimum versions for several fields (for example v2.1.296 for `autoCompactWindow`); which version runs
here was not checked. Re-read the page before proposing a field the validator does not yet know.
