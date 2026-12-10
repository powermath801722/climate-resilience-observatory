---
title: How we draft a greening intervention card for the adaptation lab
agent: urban-ecologist
sources:
  - {id: "higgins2024-robins-e"}
  - {id: "guyatt2011-grade-rating-up"}
  - {id: "woodruff2014-navigation-guide"}
summary: Step-by-step procedure for a greening card - one row per outcome metric, each with grade, framework, measured/modelled tag, place and climate, metric, five-label numbers and reasons - plus the fixed maintenance, resilience and displacement lines.
related: [../examples/street-trees-intervention-card.md, ../docs/01-tree-cooling-by-metric.md, ../docs/05-green-gentrification.md, ../../../docs/research-governance.md, ../../../.claude/skills/evidence-grading/SKILL.md]
---

# Drafting a greening intervention card

The evidence-grading skill gives the general grading procedure. This note fixes the **card layout** for greening, so every
greening card in the adaptation lab is comparable. Flow (from `docs/collaboration-matrix.md`): urban ecologist drafts with
grade and measured/modelled tag, then methodology-auditor, then Wren places it, then the geospatial-viz engineer builds it.

## 1. Split by outcome metric, never one grade per intervention

A tree card has at least these rows, because the evidence differs sharply between them (docs/01):

1. Surface temperature (LST) - daytime
2. Air temperature (state sensor height only where the source record gives it; audit erratum 2, 2026-12-10) - daytime
3. Night-time temperature (any metric)
4. Heat index / humid heat stress
5. Radiant load / shade at street level (if evidence is cited)
6. Health outcome (mortality, ED visits)
7. Hurricane resilience (species, grouping)
8. Establishment (survival, maintenance)

A row with no evidence says "no evidence located" with the search that showed it, and is graded "not graded", not
silently dropped.

## 2. For each row, fill exactly these fields

| Field | Allowed values / rule |
|---|---|
| Metric | from `scientific-uncertainty.md` section 1 list |
| Measured or modelled | "measured" (field or satellite observation of a real place) or "modelled" (simulation, HIA, scenario); review rows say which they mix |
| Place and climate of the evidence | city/region and a plain climate description; "not South Florida" stated when true |
| Best number(s) | with all five labels; "not quantified" when no interval exists |
| Design | e.g. cross-sectional satellite regression, mobile traverse, HIA model |
| Grade | high, moderate, low, very low, or "not graded" |
| Framework | "GRADE-style, project rule (research-governance.md s.2)" |
| Reasons | one sentence for the start level and for each step up or down |
| Sources | `[source-id]` only |

## 3. Grade with the project rule (summary; the skill has the detail)

- Start: randomised = high; all non-randomised = low (`docs/research-governance.md` section 2).
- Up (rarely applies to greening): quasi-experiment to moderate with reason; observational only for large effect,
  dose-response, or confounding toward the null [guyatt2011-grade-rating-up].
- Down: risk of bias (ROBINS-E for exposure studies [higgins2024-robins-e]), inconsistency, **indirectness** (temperate
  climate; LST standing in for air temperature; European health baselines), imprecision.
- Modelled rows: never above low; tag "modelled" with the place modelled.
- If a source used the Navigation Guide, its grade is not comparable [woodruff2014-navigation-guide]; regrade.

## 4. Fixed lines on every greening card

- **Night-time:** "Canopy effects at night are small; night-time heat tracks impervious surface" with sources (docs/01).
- **Humidity:** "Heat-index effect in humid South Florida not measured" until local evidence exists (docs/03).
- **Maintenance:** "Cooling depends on survival; planted-tree mortality is highest in the first five years" (docs/04).
- **Resilience:** species and grouping guidance with storm, place and design named (docs/04).
- **Equity and displacement:** "See displacement-risk layer (environmental-justice researcher)" (docs/05).
- **Status line:** draft / in_review / published, and "provisional until audited by the methodology auditor".

## 5. Wording checks before hand-off

Run each sentence against `scientific-uncertainty.md` section 4. The forbidden forms most often hit by greening text:

- "planting N trees will lower temperature by Y / prevent Z deaths" (allowed only as a labelled local scenario with
  uncertainty);
- "40% canopy" as a threshold or target;
- LST cooling stated as temperature residents feel;
- "effect"/"impact" for cross-sectional coefficients.

`examples/claim-rewrite-review.md` shows rewrites.

## 6. Hand-off

Return the card to the orchestrator with the six-part output format, listing reviewers: urban-climatologist (domain),
statistician (numbers), methodology-auditor (grades). Do not mark it ready; a human publishes.
