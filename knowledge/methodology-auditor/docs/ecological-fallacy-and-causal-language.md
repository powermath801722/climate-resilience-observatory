---
title: Ecological fallacy, causal language and sensitivity to confounding
agent: methodology-auditor
sources:
  - id: "[robinson1950-ecological-correlations]"
  - id: "[greenland1989-ecological]"
  - id: "[hernan2004-selection-bias]"
  - id: "[hill1965-association-causation]"
  - id: "[vanderweele2017-e-value]"
  - id: "[fotheringham1991-maup]"
  - id: "[kwan2012-ugcop]"
  - repo: docs/research/scientific-uncertainty.md, docs/research/research-methodology.md
summary: Why area-level results never become statements about people, which words turn an association into an effect,
  and what an E-value can and cannot show; with a checklist for wording audits.
related: [knowledge/methodology-auditor/methods/claim-audit-procedure.md, .claude/skills/causal-inference/SKILL.md]
---

# Ecological fallacy and causal language

## Ecological inference

- Correlations across areas need not hold for individuals; the classic statement is Robinson 1950
  [robinson1950-ecological-correlations] (cited for the concept only; findings not reviewed).
- Ecological bias can arise from effect modification even when the grouping variable is not a confounder, and
  standardisation or ecological "control" generally does not remove it [greenland1989-ecological].
- MAUP: results change with the scale and zoning of areal units; in multivariate regression the effect is "essentially
  unpredictable" [fotheringham1991-maup]. UGCoP: the true contextual area and timing of individual exposure are unknown
  [kwan2012-ugcop].
- Rule: no statement about a resident, household or building from a tract value (scientific-uncertainty.md §2, §4;
  governance §8).

## Selection

Conditioning on a common effect of exposure and outcome (only people who reached hospital; only tracts with monitors)
induces selection bias, structurally distinct from confounding [hernan2004-selection-bias].

## Causal language checklist

Flag in any claim built on observational, cross-sectional or modelled evidence:

| Flag | Examples | Acceptable replacement |
|---|---|---|
| Causal verbs | reduces, lowers, prevents, causes, drives, protects, improves, saves lives, leads to | is associated with; was lower where; in the model, X was estimated to |
| Effect nouns | effect, impact, benefit, due to, because of, attributable to (outside a stated attribution method) | association; difference; modelled estimate |
| Counterfactual promise | planting N trees will lower temperature by Y | labelled local scenario with uncertainty, tagged modelled (MAY NOT §4) |
| Individual inference | residents of tract X face... | tract X's average ... (area estimate) |
| Threshold certainty | the survival limit; a proven 40% threshold | no single threshold; contested |

Exceptions are allowed only where the design supports them (randomised trials; quasi-experiments graded with reasons)
and the wording names the design and place.

Hill's viewpoints on association and causation [hill1965-association-causation] are cited in the project for the
framework only; its content was not reviewed, so do not quote its criteria from memory.

## Sensitivity to unmeasured confounding

The E-value is the minimum strength of association, on the risk-ratio scale, that an unmeasured confounder would need with
both exposure and outcome to explain away an association; report it for the estimate and for the CI limit closest to the
null [vanderweele2017-e-value]. It does not address measurement error or selection bias and can be misread as proof of
causality (bibliography `x-limitations`).

## Limitations

Robinson 1950 and Hill 1965 were not read; claims about them stay at the level of the concept named in the title.
