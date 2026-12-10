# ADR-0011: Agent files are generated from the roster and guarded per agent

- Status: accepted (step 7, 2026-12-10)

## Context
Step 6 produced a 27-agent roster with tool limits, write paths and web policies. The official Claude Code documentation
(read 2026-12-10: code.claude.com/docs/en/sub-agents, /skills, /permissions) establishes:

- Subagent frontmatter supports `name`, `description`, `tools`, `model`, `skills` (preloads the full skill text), `hooks`,
  `effort`, `color` and more. Hooks in a subagent's frontmatter run only while that subagent is active.
- **Subagents can spawn their own subagents** when `Agent` is in their tools, up to three layers by default, configurable with
  `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`. This corrects the earlier project assumption (guide draft and step 6) that subagents
  cannot start other subagents.
- Permission rules in `settings.json` apply project-wide, not per agent; `WebFetch(domain:host)` is the domain syntax.
- Skill files need YAML frontmatter; a description with an unquoted colon is invalid YAML.

## Decision
1. `.claude/agents/*.md` are **generated** by `scripts/build_agents.py` from `docs/roster/roster.json`; they are not edited by
   hand. The roster is owner-approved (CODEOWNERS).
2. Only the orchestrator has the `Agent` tool, so it can delegate when invoked with `@agent-orchestrator`; nesting is capped at
   two layers in `.claude/settings.json`. When no agent is named, the main session follows `orchestrator.md` (CLAUDE.md).
3. Every agent with Write, Edit or WebFetch carries a frontmatter `PreToolUse` hook running `.claude/hooks/agent_guard.py <id>`,
   which enforces the agent's `edit_paths`, the owner-only `always_denied_paths`, and its `web_policy` (`open`, `docs`
   allow-list, or `none`). It fails closed.
4. Per-agent rather than project-wide web limits, because research agents must read journal and agency pages anywhere while
   engineers are limited to official documentation.
5. `scripts/validate_agents.py` checks frontmatter, roster agreement, skill files and sections, guard wiring and 14 guard
   behaviour tests; CI runs it with the base branch's copy of the checkers.

## Consequences
- The guard does not see writes or fetches made through a shell. Agents with Bash (orchestrator, architect, security,
  climatologist, remote-sensing specialist, statistician, engineers) remain covered by review and the CI path guard (step 12).
- Frontmatter hooks in project agents run only after the workspace trust prompt is accepted for the folder.
- Changing an agent means editing the roster, then running `render_roster.py`, `build_agents.py` and `validate_agents.py`.
