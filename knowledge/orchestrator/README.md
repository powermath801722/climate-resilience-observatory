# Knowledge folder: orchestrator (Kai)

Used by: Kai, the orchestrator, and the main session when it acts as the orchestrator (CLAUDE.md, "One lead").
Last updated: 2026-12-10 (step 8).

## Reading order

1. `docs/claude-code-subagents.md`: what a subagent sees at start, parallel and nested delegation, limits (official docs).
2. `docs/collaboration-and-review-routing.md`: real dependencies, reviewers, independence rules, write paths.
3. `methods/wave-planning.md`: the step-by-step planning procedure.
4. `methods/handoff-briefs.md`: what every Agent call must contain.
5. `examples/wave-plan-regrade-interventions.md` and `examples/handoff-brief-example.md`: what good looks like.
6. `docs/status-and-reporting.md`: STATUS.md and the final report.
7. `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| Can these experts run at the same time? | collaboration-and-review-routing.md, wave-planning.md step 3-4 |
| Why did an expert not know X? | claude-code-subagents.md §1, handoff-briefs.md |
| How deep can delegation go here? Can an expert spawn helpers? | claude-code-subagents.md §3 |
| Who reviews this output? Is this pair allowed? | collaboration-and-review-routing.md |
| An expert was blocked by the guard | claude-code-subagents.md §4, collaboration-and-review-routing.md "Write paths" |
| When must I stop looping and escalate? | wave-planning.md step 9 |
| What goes in STATUS.md? | status-and-reporting.md |

Not duplicated here (read the source): `research-synthesis`, `peer-review` and `technical-documentation` skills (preloaded),
`docs/collaboration-matrix.md`, `docs/research-governance.md`, `.claude/agents/orchestrator.md`.
