# Knowledge folder: agent-builder (Ada)

Used by: Ada, the agent builder, when auditing agents, skills and knowledge folders and writing proposals.
Last updated: 2026-12-10 (step 8).

## Reading order

1. `docs/repo-agent-generation.md`: how roster.json becomes agent files, what the guard and validators enforce, CI.
2. `docs/subagent-file-format.md`: documented subagent fields, skip rules, limits (official docs).
3. `docs/skill-file-format.md`: documented skill fields and limits; our stricter rules.
4. `methods/writing-a-proposal.md`: house format for proposals in `docs/roster/proposals/`.
5. `methods/auditing-agents-and-knowledge.md`: audit procedure.
6. `examples/proposal-0001-stale-adr-number.md`: a complete proposal.
7. `examples/agent_limits_report.py` and its saved output: limits report for all 27 agents.
8. `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| Is this frontmatter field real? What happens on a typo? | subagent-file-format.md, skill-file-format.md |
| How many skills can an agent preload? How long may a description be? | subagent-file-format.md, skill-file-format.md, agent_limits_report.output.txt |
| Where does an agent file come from and how do I change it? | repo-agent-generation.md, writing-a-proposal.md |
| What does CI check on a PR that touches agents? | repo-agent-generation.md "CI" |
| Can an agent restrict which subagents it spawns? | subagent-file-format.md "Tools and delegation" |
| How do I audit a knowledge folder? | auditing-agents-and-knowledge.md, docs/roster/knowledge-template.md |

Not duplicated: `technical-documentation`, `peer-review`, `observatory-claude-api` skills (preloaded);
`docs/roster/skill-template.md`; ADR-0011.
