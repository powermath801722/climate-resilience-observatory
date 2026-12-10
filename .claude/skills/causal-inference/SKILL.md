---
name: causal-inference
description: "Decide whether a design can support a causal claim, using DAGs, quasi-experimental designs (DiD, ITS, RD, synthetic control) and sensitivity analysis such as E-values. Apply before any effect, impact or programme-evaluation language."
---

# Causal inference

## Purpose
Keep the Observatory from turning tract correlations into causal claims, and give agents a defensible route when a causal
question is real (e.g. did a heat programme change outcomes). Grounded in docs/research/research-methodology.md and the
grading rule in docs/research-governance.md §2.

## When to use
- Any draft text using "effect", "impact", "reduces", "caused" or "because of".
- Designing an evaluation of a South Florida heat programme (Heat Season, cooling centres, warnings, tree-planting phases;
  docs/research/research-gaps.md Tier 1 gap 5).
- Choosing adjustment variables for a regression.
- Reviewing redlining, canopy or AC claims for causal overreach.
- Grading an intervention study's design.

## Inputs
- Written estimand (population, exposure contrast, outcome, scale, time).
- A DAG (DAGitty or equivalent) with the adjustment set derived from it.
- Treatment timing or threshold data, if a quasi-experiment is proposed; outcome data access settled (health-data-governance skill).

## Procedure
1. State the estimand in one sentence. Only 21% of applied DAG papers did ([tennant2020-dags-review], research-methodology.md).
2. Draw the DAG; list confounders, mediators and colliders; report the adjustment set. Do not adjust for colliders or for
   selection into hospital, monitor coverage or claims data (selection bias, [hernan2004-selection-bias]).
3. Classify the design using research-methodology.md "Methods and measurement limits": RCT, quasi-experiment, cohort,
   time-series/case-crossover, cross-sectional ecological, modelled HIA. Cross-sectional tract studies support description only.
4. If a rollout time or threshold exists, prefer a quasi-experiment:
   - DiD: check parallel trends and concurrent policies; with staggered adoption, two-way fixed effects mixes all 2x2
     comparisons [goodmanbacon2021-did-timing], so use an adoption-robust estimator.
   - ITS: handle overdispersion, autocorrelation, seasonality; the [bernal2016-its-tutorial] tutorial has a 2020 corrigendum.
   - RD: local effect at the cut-off only; NWS heat-advisory thresholds create candidate cut-offs (no heat RD found yet).
   - Synthetic control: one treated county vs weighted untreated counties [abadie2010-synthetic-control].
   The NWS threshold difference between Miami-Dade and Palm Beach is the proposed comparison-county design (research-gaps.md).
5. Quantify robustness to unmeasured confounding (E-value, [vanderweele2017-e-value]) and state what it does not cover: measurement
   error and selection.
6. Address interference/spillover when treatment can affect neighbours (park cooling adjacent blocks; [reich2021-spatial-causal-inference-review]).
7. Grade: non-randomised starts at low; a well-designed quasi-experiment may rise to moderate with the reason recorded;
   modelled effects never above low and tagged "modelled" with the place (research-governance.md §2). Name the framework.

## Quality bar
- Estimand, DAG, adjustment set and design reported with every causal estimate.
- Every intervention claim carries grade, measured or modelled, place and climate of the evidence, and metric.
- Sensitivity analysis reported beside the estimate, not in an appendix.

## Common failure modes
- Claiming spatial random effects or a spatial model "controls for" unmeasured spatial confounding. It does not
  [hodges2010-spatial-confounding] [khan2020-restricted-spatial-regression].
- Evaluating a programme with CDC PLACES: CDC says the model cannot detect local intervention effects (public-health.md).
- "Redlining caused the temperature gap": association only; HOLC grade is a marker of structural disinvestment
  (environmental-justice.md).
- Between-city effect modification (AC, green space) read as what a tract intervention would achieve.
- Pre/post with no control (Ahmedabad) graded like a DiD (Montreal).

## Validate
- Statistician reviews design and code; methodology-auditor audits all causal, health and intervention language in full.
- Check the claim against scientific-uncertainty.md §4 (may-not list).
- Contested findings shown with both positions (research-governance.md §4).

## Knowledge
- docs/research/research-methodology.md
- docs/research/statistical-methods.md
- docs/research/public-health.md, docs/research/environmental-justice.md, docs/research/public-policy.md
- docs/research-governance.md, docs/research/scientific-uncertainty.md, docs/research/research-gaps.md
- knowledge/statistician/, knowledge/methodology-auditor/, knowledge/environmental-epidemiologist/, knowledge/policy-programme-researcher/ (step 8)
