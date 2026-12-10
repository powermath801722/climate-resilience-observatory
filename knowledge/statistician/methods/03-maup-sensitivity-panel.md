---
title: The MAUP sensitivity panel - how we report scale and zoning sensitivity
agent: statistician
sources:
  - id: fotheringham1991-maup
  - id: kwan2012-ugcop
  - id: brunsdon2020-reproducible-spatial-data-science
summary: A fixed panel for any area-level association - the same model run at block group, tract and ZCTA (and one alternative zoning), reported side by side with interval, n, residual Moran's I and weighting, so readers see how much the estimate depends on the units.
related: [../docs/03-maup.md, ../examples/maup_aggregation_synthetic.py, ../../urban-ecologist/methods/02-local-canopy-threshold-test-spec.md, ../../../.claude/skills/census-survey-data/SKILL.md]
---

# MAUP sensitivity panel

## When it is required

Any area-level estimate the Observatory reports (canopy-LST slopes, income-heat associations, index rankings). MAUP effects
in multivariate regression are unpredictable [fotheringham1991-maup], so they must be measured, not assumed small.

## Panel layout (one row per configuration)

| Units | n | Weighting | Estimate per unit of x | 95% CI | r | Residual Moran's I (W) | Notes |
|---|---:|---|---:|---|---:|---:|---|
| Block group | | pop / none | | | | | ACS MOEs larger |
| Tract (primary) | | pop / none | | | | | |
| ZCTA | | pop / none | | | | | ZCTA-tract mismatch (census-survey-data skill) |
| Alt. zoning (e.g. hexagons of tract-like area) | | | | | | | zoning effect at fixed scale |

## Steps

1. Same model specification, same covariates, same exposure metric and period across rows.
2. Aggregate rasters with the gis-analysis zonal rules (mean of valid pixels; masks stated); aggregate counts as sums.
3. For each row: estimate, interval (spatial model if residual I warrants; docs/02), n, residual Moran's I.
4. Headline the pre-specified primary scale; show the panel beside it, never only the most favourable row.
5. Interpretation line: "The association is [stable / changes in size / changes in sign] across units." Use the synthetic
   example to explain why: aggregation strengthened r from 0.528 to 0.725 with no change in the generating process
   (`examples/maup_aggregation_synthetic.output.txt`).
6. Note UGCoP: residential units are not where people spend the day [kwan2012-ugcop].
7. Publish code and the panel together [brunsdon2020-reproducible-spatial-data-science].

## Limits

- Block-group ACS estimates have large margins of error; panel differences at block-group level can be noise. Show MOEs.
- The panel shows sensitivity; it does not identify the "correct" scale.
