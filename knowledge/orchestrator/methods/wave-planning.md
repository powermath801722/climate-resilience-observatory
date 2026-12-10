---
title: How we plan dependency-aware waves
agent: orchestrator
sources:
  - repo: .claude/agents/orchestrator.md, docs/collaboration-matrix.md, docs/research-governance.md, docs/roster/roster.json
  - url: https://code.claude.com/docs/en/sub-agents
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
summary: Step-by-step procedure for turning a request into waves of parallel expert work plus review waves, written to
  docs/plans/, with every task naming owner, inputs, output, reviewers and the dependency that justifies any wait.
related: [knowledge/orchestrator/docs/claude-code-subagents.md, knowledge/orchestrator/docs/collaboration-and-review-routing.md, knowledge/orchestrator/examples/wave-plan-regrade-interventions.md]
---

# Wave planning

## Steps

1. **Read before planning.** The request, `docs/STATUS.md`, the relevant dossiers or ADRs, and any prior plan in
   `docs/plans/`. Write down what is already done so no expert redoes it.
2. **Decompose into tasks.** One task = one owner (the roster `owns` field decides) + one output file or report. If two
   agents could own it, pick by `owns`; if still unclear, ask the owner rather than splitting responsibility.
3. **Draw the dependency graph.** An edge A -> B exists only when B needs A's *output* (a file, a verified citation set, an
   interface). "B would like to see A" is not an edge. Use the standard chains in `docs/collaboration-matrix.md`; record
   the reason for any non-standard edge.
4. **Layer into waves.** Wave 1 = tasks with no incoming edges. Wave k = tasks whose inputs all come from waves < k.
   Check each wave against the concurrency limit (docs: at least 20 at once) and against context cost: twelve verbose
   reports will crowd the main context, so ask experts for a short summary plus file paths.
5. **Interleave review waves.** After each production wave, a review wave sends each output to *all* its named reviewers at
   once (one message). Apply the auditor-capacity rule (numeric-only claims -> statistician with a 20% auditor re-check).
   Check independence: no reviewer that the author reviews; no self-review.
6. **Write the plan** to `docs/plans/YYYY-MM-DD-short-name.md`: goal, waves (table: task, owner, inputs, output, reviewers,
   depends on), what is deliberately not parallel and why, risks, the stop condition, decisions needed from the owner.
   Miriam reviews Kai's plans (Kai does not approve its own plan's quality).
7. **Launch a wave.** All Agent calls of the wave in one message, `subagent_type` = roster id, each with a self-contained
   brief (`handoff-briefs.md`). Do not start the next wave until every result of this one is in (subagents start in the
   background by default).
8. **Gate.** For each output: did it come back, is it inside the author's paths, did it follow the output format, does
   it claim tests or examples ran (check), is anything blocked by the guard? A guard block means re-route, not retry.
9. **Loop on blocking findings.** Resume the author with the reviewer's findings verbatim. After one revision a disputed
   finding is contested (governance §4): stop looping, record both positions, escalate (director for science, architect
   for engineering, owner if still unresolved or if the auditor or security engineer blocks).
10. **Close.** Update `docs/STATUS.md`; write the final report (who did what, what ran in parallel, hand-offs,
    unverified items, owner decisions).

## Quick checks before launching

- Every task has exactly one owner whose `edit_paths` cover its output.
- No task asks a subagent to write a governance or generated file.
- Every science output is routed to the statistician or the auditor as well as a domain peer.
- The director's own synthesis is routed to the auditor and one domain scientist.
- Web work goes only to agents whose `web_policy` allows it (no-web agents get cached responses or request specs).

## Limitations

- The plan's critical path is set by the review chain, not the drafting: one auditor for 13 agents is the usual bottleneck.
- Parallel drafts can contradict each other; that is a finding for the synthesis wave, not a reason to serialise drafting.
