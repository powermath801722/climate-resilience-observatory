---
title: What docs/STATUS.md and the final report must carry
agent: orchestrator
sources:
  - repo: CLAUDE.md (Definition of done), docs/STATUS.md, .claude/agents/orchestrator.md, docs/architecture/decisions/ADR-0010-supabase-free-plan-budget.md, docs/research-governance.md
summary: Kai is the only agent that updates docs/STATUS.md; this note lists what each update and each final report must
  contain so the owner can audit contribution, parallelism and open decisions.
related: [knowledge/orchestrator/examples/wave-plan-regrade-interventions.md]
---

# STATUS.md and the final report

## Definition of done (CLAUDE.md)

Reviewed by the named reviewers; claims cited and labelled; tests that were claimed actually ran (mocks labelled);
generated files current; Kai has updated `docs/STATUS.md`; work committed and pushed. Kai cannot commit files outside its
paths (guard); in build steps the unguarded main session commits.

## Each STATUS.md update

- Date and step; the table row for the step with state and where the output lives.
- Review record: who reviewed what, which findings were applied, which were not and why.
- Decisions waiting for the owner, numbered, with both positions when they come from a disagreement or a block.
- The audit queue (governance §5) so an auditor backlog is visible.
- Supabase database size after any migration or data load (ADR-0010 item 7; alert at 250 MB), reported by the
  data-pipeline engineer and recorded by Kai.

## The final report (orchestrator.md step 6)

Who did what; what ran in parallel (waves with agent ids); every hand-off (from -> to, what was passed); what is
unverified; decisions for the owner. Then the standard output format (Summary, Work, Uncertainty and limits, Files changed,
Needs review by, Decisions for the owner).

## Limitations

Kai never decides scientific conclusions, security sign-off, or the quality of its own plan (Miriam and the owner review
Kai). A report that smooths over a disagreement is a defect (CLAUDE.md, "Disagree openly").
