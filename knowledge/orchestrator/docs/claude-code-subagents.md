---
title: The Claude Code subagent model, as it applies to running the team
agent: orchestrator
sources:
  - url: https://code.claude.com/docs/en/sub-agents
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
  - url: https://code.claude.com/docs/en/hooks
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
  - repo: .claude/settings.json, .claude/agents/orchestrator.md, docs/architecture/decisions/ADR-0011-agent-files-and-enforcement.md
summary: What a subagent sees when it starts, how parallel and nested delegation work, and which documented limits shape
  a wave plan (fresh context, nesting depth 2 here, background by default, at least 20 concurrent subagents).
related: [knowledge/orchestrator/methods/wave-planning.md, knowledge/orchestrator/methods/handoff-briefs.md, docs/collaboration-matrix.md]
---

# The Claude Code subagent model

Everything below marked "docs" was read on https://code.claude.com/docs/en/sub-agents on 2026-12-10. Short quotations only.

## 1. A subagent starts with no memory of your conversation

- docs: "Each subagent starts with a fresh, isolated context window. It doesn't see your conversation history, the skills
  you've already invoked, or the files Claude has already read." The exception is a **fork**, which inherits the parent
  conversation. Our experts are not forks: they are named subagents (`subagent_type` = roster id).
- docs: a non-fork subagent's initial context holds (a) its own system prompt (the markdown body of
  `.claude/agents/ID.md`) plus environment details, **not** the Claude Code system prompt; (b) the task message you write;
  (c) the CLAUDE.md hierarchy (so our `CLAUDE.md` reaches every expert unless `omitClaudeMd` is set, which it is not);
  (d) a git status snapshot; (e) the full text of every skill in its `skills:` list.
- docs: output style and the main conversation's auto memory never reach a non-fork subagent; its context window is sized
  by its own model.
- **Consequence for us:** the task message is the only channel for anything not in CLAUDE.md, the agent file or its
  skills: file paths, prior outputs, the reviewer's findings, constraints, the deadline in the wave. See
  `methods/handoff-briefs.md`.

## 2. Parallel delegation

- docs: "For independent investigations, spawn multiple subagents to work simultaneously"; each explores its area
  independently, then results return to the main conversation. Running many subagents that each return detailed results
  "can consume significant context", and each spends its own tokens.
- docs: "at least 20 subagents can run at once in a session"; beyond the limit the Agent tool fails with
  `Concurrent subagent limit reached` and tells Claude not to retry. Configurable with `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`.
  Our largest natural wave (the 11 domain research agents plus the evidence librarian) fits under 20.
- Project rule (not a docs statement): launch a wave by issuing **all of its Agent calls in one message**, one per expert
  (`orchestrator.md`, "How you run the team", step 2). This makes the wave explicit in the transcript; the docs describe
  parallel spawning but do not mandate one message.
- docs: subagents Claude spawns from the main conversation **start in the background** by default (except the built-in
  `web-fetch` agent). In an interactive terminal, to let Claude wait for a subagent, fork mode must be off
  (`CLAUDE_CODE_FORK_SUBAGENT=0`); in `claude -p` and the Agent SDK, Claude can wait on its own judgment. So "wait for the
  whole wave" is something you do deliberately: do not start wave N+1 until every result of wave N has arrived.

## 3. Nesting depth

- docs: by default a subagent can spawn subagents "up to three layers below the main conversation"; at the limit the
  `Agent` tool is withheld (a fork at the limit keeps it but it errors). `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` sets the
  number of layers; the docs' own example sets `"2"`: "your subagents can delegate to a second layer of their own, and that
  second layer can't delegate further." `1` turns nesting off.
- Here: `.claude/settings.json` sets `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` to `"2"` and only the orchestrator has the
  `Agent` tool (ADR-0011; `scripts/validate_agents.py` check 7). Two ways the team runs:
  - **Main session is Kai** (no agent named, or `claude --agent orchestrator`): experts are layer 1. They cannot delegate
    (no `Agent` tool), so depth is never the binding limit.
  - **Main session delegates to `@agent-orchestrator`**: Kai is layer 1, experts are layer 2, and layer 2 cannot delegate
    further even if it had the tool. Kai's own results reach the user only as Kai's final summary (docs: in an interactive
    session "only the top-level subagent's summary returns to you").
- docs: "There's no limit on the total number of subagents Claude can spawn over a session." Waves are bounded by context
  and cost, not by a count.

## 4. Guards travel with the agent file

- docs: frontmatter hooks fire when the agent is spawned through the Agent tool or an @-mention, and when it runs as the
  main session via `--agent`. They run only after the workspace trust dialog has been accepted for the folder; until then
  the subagent still runs but its frontmatter hooks are skipped (logged to the debug log).
- Every expert carries `PreToolUse` -> `agent_guard.py ID` (ADR-0011). An expert can therefore return "blocked by the
  guard" instead of output; treat that as a routing signal (the change belongs to another owner), not a failure to retry.
- hooks docs: exit code 2 blocks a `PreToolUse` call and the hook's stderr becomes the reason shown to Claude.

## 5. Resuming instead of re-briefing

- docs: "Each subagent invocation creates a new instance"; to continue earlier work, ask Claude to resume it (it keeps its
  full history; Claude receives an agent ID when the subagent completes). Use resume for the author's revision loop after
  a blocking review, so the author keeps its own reasoning; still pass the review findings verbatim.

## Limitations

- These pages change often (the docs cite version numbers such as v2.1.296 for some fields). Re-read before relying on a
  default; record the retrieval date when you quote one.
- Whether a background subagent's result arrives before you need it depends on the surface (terminal, desktop, `-p`).
