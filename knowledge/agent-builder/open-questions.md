# Open questions (agent-builder)

| # | Question | Why it matters | Who can resolve |
|---|---|---|---|
| 1 | Should the owner adopt the proposal format in `methods/writing-a-proposal.md` as a template in `docs/roster/`? | No repository template exists; proposals will vary | Owner |
| 2 | Should `validate_agents.py` check frontmatter keys against the documented field list? | Claude Code ignores unknown fields silently | Owner (script); agent-builder proposes |
| 3 | Restrict the orchestrator's spawn list with `Agent(id, ...)`? | Least privilege (OWASP LLM06); documented for agents run with `--agent` | Owner; security engineer reviews |
| 4 | Security engineer's `owns` names `docs/architecture/security-architecture.md` but `edit_paths` exclude it | Plans will hit guard blocks; the threat model has no writer except the architect | Owner (roster) |
| 5 | Who owns Tier-1 gap 3 (canopy humidity trade-off)? | Unowned work in `research-gaps.md` | Research director proposes; owner edits roster |
| 6 | Should the technical-documentation skill stop naming the next ADR number? | It is stale (P-0001) | Owner |
| 7 | Fork mode and waiting for waves (`CLAUDE_CODE_FORK_SUBAGENT`) | Orchestrator waves rely on waiting for all results | Owner (settings) |

## Sources to add (for the evidence librarian)

None: this role relies on product documentation, not literature.
