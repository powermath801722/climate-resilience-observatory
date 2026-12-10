---
name: statistical-analysis
description: "Plan, run and review tract-level analyses with effect sizes and intervals first, regression from a DAG, principled missing-data handling and stated multiplicity control. Apply to any number, model or test the Observatory reports."
---

# Statistical analysis

## Purpose
Make every quantitative result the Observatory reports interpretable and honest: an effect size per meaningful unit with an
interval, the model and its assumptions, how missing data were handled, and which multiplicity family was controlled.
The statistician reviews every number from every science agent (docs/research-governance.md §1).

## When to use
- Describing heat, canopy, ACS or PLACES variables across pilot tracts in Miami-Dade, Broward and Palm Beach.
- Fitting a regression of LST, canopy or a vulnerability measure on tract covariates.
- Reviewing a draft claim that contains a coefficient, p-value, correlation or "significant".
- Deciding how to treat suppressed, sentinel or missing tract values.
- Testing many tracts, outcomes or subgroups at once.

## Inputs
- A written estimand and analysis plan (primary analyses pre-specified), with a DAG for any adjusted model (see causal-inference skill).
- Data with provenance fields and vintages (docs/research/data-quality-and-provenance.md §1); ACS values with `_M` MOE columns.
- The claim rules: docs/research/scientific-uncertainty.md.

## Procedure
1. Describe first: n tracts, missingness, median and IQR beside mean and SD. Say whether summaries are population-weighted
   (people) or unweighted (places). Flag small-population tracts and water, park or airport tracts (statistical-methods.md, practical guidance 1).
2. Convert sentinels to null before any computation (ACS -666666666 and related, SVI -999, Landsat DN 0; data-quality §5).
3. Choose the scale: log for right-skewed positives, logit for proportions away from 0 and 1, Box-Cox if needed; for counts
   and rates prefer Poisson or negative binomial GLMs with population offsets. Back-transform and state the scale.
4. Fit the model with covariates taken from the DAG. Centre and standardise where it aids interpretation. Report coefficients
   per meaningful unit (e.g. per 10 percentage points of canopy) with 95% CIs.
5. Check residuals for spatial autocorrelation (global Moran's I, permutation, stated W) before trusting standard errors;
   if present, hand to the spatial-statistics skill. The synthetic demo shows residual I = 0.46 under spatial errors
   (docs/research/samples/methods/morans_i_permutation_synthetic_output.txt, case C).
6. Missing data: diagnose the pattern; assume MAR only with a stated reason; use multiple imputation with the analysis
   variables (including the outcome) in the imputation model; flag every imputed value `<var>_imputed=true`.
7. Multiplicity: name the family (tracts, outcomes, subgroups) and apply BH-FDR across it; report the family and method.
8. Write results: effect size and CI first, p-value second if at all, labelled "area-level association".

## Quality bar
- No p-value without an effect size and interval; no "significant / non-significant" dichotomy ([greenland2016-p-value-misinterpretations], statistical-methods.md).
- Practical importance discussed separately from statistical significance.
- Cross-sectional coefficients are called associations, never effects or impacts (scientific-uncertainty.md §2).
- ACS MOE treated as measurement uncertainty, not missingness, and propagated or displayed.

## Common failure modes
- Correlation reported as if it were the adjusted estimand: bivariate fits can overstate ([yang2022-global-tree-cooling-efficiency] example in statistical-methods.md).
- Regressing PLACES on ACS-derived covariates without noting shared-input circularity.
- Complete-case analysis by default, or silent fills.
- Unweighted tract means presented as "what residents experience".
- Bonferroni with too few permutations to ever reach the threshold (synthetic demo case D).

## Validate
- Rerun the script from a clean checkout and diff against its saved output (reproducible-research skill).
- Cross-check home-grown code against a maintained library (PySAL esda/spreg, statsmodels).
- Statistician review for every number; methodology-auditor for interpretive, health, equity or intervention claims.
- If citing sources, `python3 scripts/verify_citations.py --strict` passes.

## Knowledge
- docs/research/statistical-methods.md (practical guidance 1-10, consensus, may/may not)
- docs/research/research-methodology.md
- docs/research/data-quality-and-provenance.md
- docs/research/scientific-uncertainty.md
- docs/research/samples/methods/morans_i_permutation_synthetic.py and its _output.txt
- knowledge/statistician/, knowledge/environmental-epidemiologist/, knowledge/methodology-auditor/ (step 8)
