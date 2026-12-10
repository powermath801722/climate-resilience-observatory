---
title: The per-agent guard hook (ADR-0011 and amendment) - what it enforces and its known limits
agent: security-engineer
sources:
  - repo: .claude/hooks/agent_guard.py, docs/architecture/decisions/ADR-0011-agent-files-and-enforcement.md, docs/roster/roster.json, scripts/validate_agents.py, .claude/settings.json, CLAUDE.md, docs/STATUS.md
  - url: https://code.claude.com/docs/en/hooks
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
  - url: https://code.claude.com/docs/en/sub-agents
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
summary: How agent_guard.py decides (edit paths, owner-only paths, web policy, best-effort shell checks, fail-closed), the
  documented hook semantics it relies on, and every known way around it, each demonstrated or cited.
related: [knowledge/security-engineer/examples/run_guard_cases.py, knowledge/agent-builder/docs/repo-agent-generation.md]
---

# The guard hook

## Wiring

Each generated agent with Write, Edit, WebFetch or Bash has a frontmatter `PreToolUse` hook, matcher
`Write|Edit|MultiEdit|NotebookEdit|WebFetch|Bash`, command `python3 "$CLAUDE_PROJECT_DIR/.claude/hooks/agent_guard.py" ID`.
Hooks docs: the hook receives JSON on stdin (`tool_name`, `tool_input`); **exit 2 blocks** a PreToolUse call and stderr
becomes the reason; other non-zero exits do **not** block ("your hook didn't stop the call"). Sub-agents docs: frontmatter
hooks run when the agent is spawned or run with `--agent`, only after workspace trust is accepted.

## Decisions (agent_guard.py)

| Tool | Rule |
|---|---|
| Write, Edit, MultiEdit, NotebookEdit | Path resolved with `realpath` (traversal and symlinks resolved), must be inside the repo, must not match `always_denied_paths`, must match the agent's `edit_paths` (entries ending `/` = folder prefix, others = exact file) |
| WebFetch | `open`: any http(s) URL; `docs`: https only, host equal to or a subdomain of a `docs_allowlist` host; rejects `@`, backslash, control or space characters, credentials, IP-literal hosts, trailing-dot hosts; `none`: block |
| Bash | Best effort: blocks network tools (curl, wget, nc, ssh, scp, rsync, ftp, telnet, aria2c and others) and inline HTTP clients (urllib.request, requests.get/post, http.client, urlopen, fetch(, axios, httpx) unless web policy is `open`; blocks redirections, `tee`, `rm`, `truncate`, `chmod`, `chown`, `unlink`, `shred`, `sed -i` and the destination of `cp`/`mv`/`ln`/`install`/`rsync` when the target is an owner-only path; `git` allowed |
| Anything unexpected | Unknown agent, non-object input, unparseable JSON, unreadable roster, any exception: exit 2 (fail closed) |

The roster is read at every call, so roster changes take effect immediately. `scripts/validate_agents.py` runs 42 guard
cases (39 behaviours plus 3 malformed inputs) in CI from the base branch's copy.

## Known limits (each with evidence)

1. **Subagents only.** A plain main session is not guarded; `claude --agent orchestrator` applies Kai's guard to the main
   session; build sessions are deliberately unguarded (CLAUDE.md; ADR-0011 amendment; STATUS.md decision A).
2. **Shell parsing is heuristic** (guard docstring). Demonstrated in `examples/run_guard_cases.output.txt`: a write to
   `CLAUDE.md` inside `python3 -c` is ALLOWED; `python3 -c 'import socket'` is ALLOWED (sockets are not in the
   inline-HTTP pattern). A script the agent writes and then runs is equally invisible. Controls: review, CI, and the
   CI path guard planned for step 12.
3. **Non-owner paths are not limited for the shell.** Bash checks only owner-only targets; an agent can write anywhere
   else in the repository from its shell (CLAUDE.md: "does not fully path-limit shell commands").
4. **`python3` must exist.** If it is missing the hook exits 127, which does not block; the validator checks `python3`
   resolves (ADR-0011).
5. **Workspace trust.** Before the trust dialog is accepted, frontmatter hooks are skipped and agents run unguarded
   (sub-agents docs).
6. **Settings deny rules are pattern-based.** `.claude/settings.json` denies `Bash(curl *)`, `Bash(wget *)`, `.env`
   reads and edits, and force-push forms for every session; these match command text, not behaviour.
7. **CI and PR workflows.** Under `pull_request` a PR controls its own workflow file and could remove the base-branch
   substitution; protection of `.github/` relies on CODEOWNERS plus a `main` ruleset not yet enabled (ADR-0011; STATUS D).
8. **The guard does not see reads.** Read, Grep and Glob are not matched; secrets protection relies on the settings deny
   rules for `.env` and on secrets never being in the repository.
9. **Roster mismatches are enforced literally.** Vera "owns" `docs/architecture/security-architecture.md` but her
   `edit_paths` are `docs/security/` and `tests/security/`; the guard blocks her from that file (demonstrated).

## Use in reviews

Run `examples/run_guard_cases.py` after any change to the guard, the roster's paths or allow-list, or Claude Code's hook
semantics; any "UNEXPECTED" line is a finding. Add every fixed bypass as a permanent case in `validate_agents.py` (owner
applies; Ada proposes).
