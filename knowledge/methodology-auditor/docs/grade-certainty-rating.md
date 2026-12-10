---
title: GRADE-style certainty - starting levels, rating up, rating down, and framework differences
agent: methodology-auditor
sources:
  - id: "[guyatt2008-grade]"
  - id: "[guyatt2011-grade-rating-up]"
  - id: "[woodruff2014-navigation-guide]"
  - id: "[higgins2024-robins-e]"
  - repo: docs/research-governance.md (section 2), docs/research/scientific-uncertainty.md (section 5), docs/research/audits/intervention-grades-2026-12-10.md
summary: The single project grading rule with the literature behind each step, the thresholds for rating up, the five
  reasons to rate down, the cap on modelled evidence, and audit checks that catch the common grading errors.
related: [knowledge/methodology-auditor/docs/robins-e-domains.md, knowledge/methodology-auditor/methods/claim-audit-procedure.md]
---

# GRADE-style certainty under the project rule

## The rule (governance §2, verbatim in substance)

- Levels: high, moderate, low, very low.
- Randomised evidence starts **high**; all non-randomised evidence starts **low**.
- A well-designed quasi-experiment (DiD, ITS with a control, RD, synthetic control) may be rated up to **moderate**, with
  the reason recorded on the item.
- Other observational studies are rated up only for a large effect, a dose-response gradient, or confounding that would
  bias toward the null.
- Rate down for risk of bias (ROBINS-E), inconsistency, indirectness (other climate, other country, LST standing in for air
  temperature), imprecision, publication bias.
- Modelled or simulated effects: never above **low** as evidence of a real-world outcome; always tagged **modelled** with
  the place modelled.
- Every grade states the framework that produced it.

## What the literature adds

- GRADE was introduced to make ratings of evidence quality and recommendation strength consistent across guidelines
  [guyatt2008-grade]; its clinical origin starts observational studies at low (bibliography `x-limitations`).
- Rating up: GRADE suggests one level for a risk change of about two-fold or more and two levels for about five-fold or
  more, and considers dose-response gradients and plausible confounding that would reduce the observed effect
  [guyatt2011-grade-rating-up]. Heat and greening effects are usually modest (for example an HR of 0.96 per 0.1 NDVI in the
  urban-ecology evidence), so large-effect upgrades rarely apply here (research-methodology.md).
- The Navigation Guide departs from GRADE by starting human observational studies at **moderate**
  [woodruff2014-navigation-guide]. A source's own Navigation Guide grade is therefore not comparable; regrade under the
  project rule and say so.
- Risk of bias for exposure studies uses ROBINS-E [higgins2024-robins-e]; see `robins-e-domains.md`.

## Audit checks (errors seen in this project)

| Check | Example from the 2026-12-10 intervention audit |
|---|---|
| A cohort or time series started at moderate because it is "large" | Provisional AC, transit shade, worker physiology rows were moderate; all moved down (cross-cutting finding 1) |
| A simulation cited as "best evidence" for a real-world outcome | Cool-roof energy rested on a building-energy simulation; capped at low (finding 2) |
| A per-study strength rating reported as body-of-evidence certainty | Montreal "moderate" in two dossiers (finding 3) |
| A second grading scheme | urban-climatology.md A/B/C scale (finding 3) |
| One grade for several outcomes | "Tree canopy: moderate" hid eight outcomes from moderate to very low (rows 2a-2h) |
| Single study, single city or other climate not marked contested | Rows 2b, 2f, 3a, 5a-5c, 6a, 7a (finding 4) |

## Separate the two columns

`confidence` in the claims CSV is the author's confidence that the claim faithfully reflects its source; `grade` is GRADE
certainty, only with `grade_framework` and `grade_reason` (`docs/research/_brief.md`; evidence-grading skill). A "high"
confidence row can carry a "very low" grade.

## Limitations

All GRADE and Navigation Guide statements here are from abstracts (bibliography `x-findings`); the full GRADE guideline
series was not read.
