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
   which enforces the agent's `edit_paths`, the owner-only `always_denied_paths` (including all of `.claude/`, `.github/`,
   `scripts/`, the roster, the claim rules, governance and generated research files), and its `web_policy` (`open`,
   `docs` allow-list, or `none`; `docs` rejects credentials, backslashes, `@`, IP hosts, non-https and trailing-dot hosts).
   Every error or exception exits 2 (block). It cannot block if `python3` is missing (exit 127 is non-blocking); the
   validator checks that `python3` resolves.
4. Per-agent rather than project-wide web limits, because research agents must read journal and agency pages anywhere while
   engineers are limited to official documentation.
5. `scripts/validate_agents.py` checks frontmatter, roster agreement, skill files, sections, allowed skill frontmatter keys
   (`name`, `description` only), citations in skills, path-entry format, guard wiring and 31 guard behaviour tests
   (including URL tricks and malformed input). CI runs it in isolated mode (`python3 -I`) with the base branch's copy of the
   checkers.
6. Skills are owner-only. The agent-builder proposes changes in `docs/roster/proposals/`; the owner applies them.

## Consequences
- The guard applies to subagents only. The main session is not guarded by it (see the open decision in `docs/STATUS.md`).
- The guard does not see writes or fetches made through a shell. Agents with Bash (orchestrator, architect, security,
  climatologist, remote-sensing specialist, statistician, engineers) remain covered by review and the CI path guard (step 12).
- Frontmatter hooks in project agents run only after the workspace trust prompt is accepted for the folder.
- Under `pull_request`, a PR controls its own workflow file and could remove the base-branch substitution; protection of
  `.github/` relies on CODEOWNERS plus a `main` ruleset that the owner must enable.
- Reviews (2026-12-10): agent-builder audit, research-director review and security review; all MUST findings applied
  except two that change the main session's own permissions, which await the owner (`docs/STATUS.md`).
- Changing an agent means editing the roster, then running `render_roster.py`, `build_agents.py` and `validate_agents.py`.

## Amendment (2026-12-10, owner decisions A-C)
- The guard also matches `Bash` for every agent with a shell: best-effort blocking of network tools and inline HTTP clients
  (unless the web policy is `open`), and of write-style commands targeting owner-only paths. `git` is allowed.
- The orchestrator's frontmatter hook applies when it runs as the main session (`claude --agent orchestrator`); plain build
  sessions are deliberately unguarded.
- `.claude/settings.json` denies `.env` reads and edits anywhere, `curl`, `wget` and force-pushes for every session.
- 42 guard tests in `scripts/validate_agents.py`, including that `git push origin main` is allowed.
