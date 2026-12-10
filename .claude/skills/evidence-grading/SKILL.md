---
name: evidence-grading
description: "Grade certainty of evidence GRADE-style with ROBINS-E risk of bias, using the single project rule, and tag every intervention claim measured or modelled with place, climate and metric. Use when writing or auditing any effect or intervention claim."
---

# Evidence grading

## Purpose
Give every effect and intervention claim one calibrated certainty grade (high, moderate, low, very low) produced by the
project's single grading rule, so grades are comparable across divisions and shown next to the claim in the app.

## When to use
- Filling the "Interventions (claimed vs measured effect, evidence grade)" table of a dossier.
- Drafting an intervention card (collaboration-matrix.md: owning scientist drafts with grade and measured/modelled tag).
- Auditing a claim for the scientific release gate, or setting `confidence` in docs/research/_claims/*.csv.
- Comparing a grade from a source that used the Navigation Guide with one that used GRADE.

## Inputs
- The studies read (abstract at least), with design, population, place, climate, exposure metric and outcome.
- docs/research-governance.md section 2 (the rule) and docs/research/scientific-uncertainty.md section 5 (same text).
- docs/research/research-methodology.md (design hierarchy, ROBINS-E, DiD/ITS/RD pitfalls).

## Procedure
1. Define the question per claim: intervention or exposure, comparator, outcome, and the metric (surface temperature, air
   temperature, heat index, health outcome or cost).
2. Starting level: randomised evidence starts **high**. All non-randomised evidence starts **low**.
3. Rate up only as the rule allows:
   - a well-designed quasi-experiment (difference-in-differences, interrupted time series with a control, regression
     discontinuity, synthetic control) may go to **moderate**, with the reason recorded on that item;
   - other observational studies only for a large effect, a dose-response gradient, or confounding that would bias toward
     the null. Heat and greening effects are usually modest, so large-effect upgrades rarely apply (research-methodology.md).
4. Assess risk of bias with ROBINS-E for exposure studies [higgins2024-robins-e]: record domain judgements, overall
   judgement and predicted direction of bias.
5. Rate down for risk of bias, inconsistency (e.g. I2 = 95% in [rojasrueda2019-greenspace-mortality-meta]), indirectness
   (other climate, other country, LST standing in for air temperature), imprecision, publication bias.
6. Modelled or simulated effects: never above **low** as evidence of a real-world outcome; tag **modelled** with the place
   modelled (e.g. citywide cool roofs offsetting UHI deaths, UK simulation [macintyre2019-cool-roofs-mortality]).
7. Write the grade line: grade; framework ("GRADE-style, project rule"); measured or modelled; place and climate of the
   evidence; metric; one-sentence reason for each up/down step.
8. If a source reports its own grade, state its framework. The Navigation Guide starts observational studies at moderate
   [woodruff2014-navigation-guide], so its grades are not comparable to ours; regrade under the project rule.

## Quality bar
- Every intervention claim carries grade, measured/modelled, place and climate, metric (research-governance.md section 2).
- Upgrades and downgrades each have a written reason on the item.
- Process evidence (reach, access, plan content) is graded as process evidence, never as an outcome effect
  (public-policy.md, "Process metrics are not health impact").
- Grades appear beside the claim, not in a footnote (scientific-uncertainty.md section 6).

## Common failure modes
- Starting a cohort or time-series study at moderate because it is "large": all non-randomised evidence starts low.
- Upgrading a pre/post study without a control (e.g. Ahmedabad HAP) as if it were a quasi-experiment.
- Grading a modelled intervention moderate because the model is well validated.
- Ignoring indirectness when the evidence is from cooler, drier or less air-conditioned places than South Florida.
- Mixing GRADE and Navigation Guide grades in one table without saying so.
- Grading a single-study or single-city result without marking it contested (research-governance.md section 4).

## Validate
- Re-read section 2 of docs/research-governance.md and check each grade step against it.
- The claims CSV `confidence` column (high | moderate | low) is the author's confidence that the claim is a faithful
  reading of its source, NOT the certainty grade. Record the GRADE certainty (high | moderate | low | very low) and the
  framework next to the claim in the dossier; a `grade` column is added to the register in step 8.
- Statistician checks numeric effect estimates; methodology auditor audits the grades before in_review completes.

## Knowledge
- docs/research-governance.md, docs/research/scientific-uncertainty.md, docs/research/research-methodology.md
- docs/research/literature-review.md (intervention evidence table), docs/research/public-policy.md, docs/research/urban-ecology.md,
  docs/research/infrastructure.md
- Sources in bibliography.json: guyatt2008-grade, guyatt2011-grade-rating-up, higgins2024-robins-e, woodruff2014-navigation-guide
- knowledge/AGENT-NAME/ (step 8)
