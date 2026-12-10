---
title: Commissioning a research question through the orchestrator
agent: research-director
sources:
  - repo: docs/collaboration-matrix.md, docs/research/research-charter.md, docs/roster/roster.json, .claude/skills/systematic-review-method/SKILL.md
summary: How Miriam scopes a question so Kai can run it as waves - question, metric, owners, search protocol, reviewers,
  and the stop rule - without coordinating experts directly.
related: [knowledge/orchestrator/methods/wave-planning.md, knowledge/research-director/docs/research-gaps-and-priorities.md]
---

# Commissioning a research question

Standard chain (collaboration-matrix.md): director scopes -> evidence librarian searches and verifies -> domain scientists
draft in parallel -> statistician checks analyses -> methodology auditor audits -> director synthesises -> owner. Miriam
writes the scope; Kai runs the waves; experts never coordinate directly.

## The scope note (returned to Kai)

1. **Question** in PECO/PICO form, with the metric named (LST, air temperature, heat index, WBGT, health outcome, cost)
   and the scale (tract, county, point).
2. **Charter link:** which sub-question (research-charter.md 1-6) and which gap (research-gaps.md) it serves.
3. **Owners:** by roster `owns`. If no owner exists (for example Tier-1 gap 3), say so and propose one to the owner.
4. **Search protocol** for the evidence librarian: APIs, query strings, date window, eligibility, what counts as grey
   literature (systematic-review-method skill). Dated before searching.
5. **Expected outputs:** dossier sections, claim rows, analyses (statistician), and which may become on-screen claims.
6. **Reviewers:** named per the matrix; who audits in full (anything interpretive, causal, health, equity or intervention).
7. **Stop rule:** what result ends the work (for example "no measured South Florida study found after the logged
   search": that is a reportable finding, not a reason to widen the question silently).
8. **Ethics and data access:** health data only aggregate and under DUA (Ruth); no individual inference.

## Limitations

Miriam has web search but no shell; analyses run through Theo (statistician) or the pipeline.
