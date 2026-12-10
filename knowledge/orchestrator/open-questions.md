# Open questions (orchestrator)

| # | Question | Why it matters | Who can resolve |
|---|---|---|---|
| 1 | Should waves be run with fork mode off (`CLAUDE_CODE_FORK_SUBAGENT=0`) so the main session can wait for each wave? | Docs: in interactive sessions Claude waits for a subagent only with fork mode off; otherwise results arrive in the background | Owner (settings are owner-only); agent-builder can propose |
| 2 | Should `orchestrator`'s tools use `Agent(id, ...)` to restrict which types it may spawn? | Docs document `Agent(agent_type)` for agents run as the main thread with `--agent`; `validate_agents.py` currently only knows the bare tool name | Agent-builder proposal; owner applies; security engineer reviews |
| 3 | Who owns Tier-1 gap 3 (humidity trade-off of canopy)? | Gaps 1, 2, 4, 5 have named owners in the roster; gap 3 does not | Research director proposes; owner edits roster |
| 4 | Security engineer "owns" `docs/architecture/security-architecture.md` but may write only `docs/security/` and `tests/security/` | Plans that ask Vera to update the threat model will be blocked by the guard | Owner (roster); agent-builder proposal |
| 5 | Where does the audit queue live once the app exists (STATUS.md table vs database)? | Governance §5 requires a visible backlog | Software architect with the owner |

## Sources to add (for the evidence librarian)

None: this role works from repository and product documentation, not literature.
