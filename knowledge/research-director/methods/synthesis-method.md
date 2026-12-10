---
title: How we write a cross-division synthesis here
agent: research-director
sources:
  - repo: docs/research/literature-review.md, docs/research/audits/intervention-grades-2026-12-10.md, docs/research/scientific-uncertainty.md, docs/research-governance.md, docs/research/south-florida-case-study.md
  - id: "[page2021-prisma2020]"
  - id: "[greenland1989-ecological]"
summary: Our step-by-step synthesis procedure - question by outcome and metric, claim tracing, per-outcome grades from
  the audit, two-sided disagreement rows, explicit transfer to South Florida, and claim-rule checks before review.
related: [knowledge/research-director/examples/synthesis-paragraph-canopy.md, .claude/skills/research-synthesis/SKILL.md]
---

# Synthesis method (project-specific)

The generic procedure is the preloaded `research-synthesis` skill. This adds what the step-8 audit taught us.

1. **Split by outcome and metric before anything else.** The audit split "tree canopy" into eight outcomes (daytime LST
   direction, South Florida magnitude, night LST, daytime air, night air, 40% threshold, heat index, mortality) with grades
   from moderate to very low. One grade per intervention hides that spread. Write one row per (intervention, outcome,
   metric).
2. **Trace each sentence to claim ids and source ids.** Use `evidence-register.csv` rows and the bibliography's
   `x-findings`; if a dossier sentence cannot be traced, drop it or mark "findings not reviewed".
3. **Take grades from the audit, not the dossiers.** Cross-cutting finding 3 lists dossier grades that exceed the rule.
   Until those dossiers are fixed, the audit file is authoritative. Label every grade "GRADE-style, project rule".
4. **Keep measured and modelled apart.** Modelled results (for example HIA estimates) go in their own rows tagged
   "modelled" with place, never above low.
5. **Write disagreement as rows.** Question | Position A with citation, design, place, metric | Position B likewise | Likely
   reason | What would settle it locally.
6. **Transfer explicitly.** For each row say whether the evidence transfers to humid subtropical, highly air-conditioned
   South Florida, and why not if not (climate, AC prevalence, housing, metric).
7. **Area-level evidence stays area-level.** Tract or city associations never become statements about residents
   [greenland1989-ecological].
8. **Check the claim rules last, line by line:** five labels on every number; LST never called air temperature;
   associations never "effects"; projections as ranges; nothing on the MAY NOT list.
9. **Route:** Kai sends it to Ingrid and to Ruth, the domain scientist named as Miriam's reviewer in the roster. A topic
   specialist may be asked for an additional review; that does not replace Ruth's sign-off.
10. **If it is meant to be comprehensive,** attach the PRISMA 2020 search log and flow counts [page2021-prisma2020];
    otherwise call it a narrative synthesis.

## Limitations

The audit and most dossiers rest on abstracts. A synthesis inherits that ceiling: say so in its limits section.
