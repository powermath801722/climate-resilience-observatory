---
name: spatial-statistics
description: "Run and report global and local Moran's I with permutation inference and stated weights, FDR-adjusted LISA maps labelled exploratory, spatial lag or error regression, and MAUP sensitivity across block group, tract and ZCTA."
---

# Spatial statistics

## Purpose
Give tract-level spatial results that state every choice (weights, permutations, adjustment, scale) and never overstate
what a cluster map or spatial model shows. Reference implementation: docs/research/samples/methods/morans_i_permutation_synthetic.py
(synthetic data only; its numbers describe no real place).

## When to use
- Testing whether LST, canopy, vulnerability or model residuals cluster across pilot tracts.
- Producing a hot-spot / cluster (LISA or Gi*) layer for the app.
- Choosing between OLS, spatial lag, spatial error or GWR/MGWR for a tract regression.
- Checking whether a result survives a change of areal unit (MAUP).

## Inputs
- Geometries of the declared vintage with GEOIDs matching the attributes (gis-analysis and census-survey-data skills).
- A written definition of W and how islands are handled (barrier islands and keys have no contiguous neighbour).
- The analysis plan naming the primary statistic and the multiplicity family.

## Procedure
1. Build W (rook, queen, kNN or distance band); row-standardise if intended; give islands neighbours explicitly (e.g. kNN).
   Record W in the output.
2. Global Moran's I by permutation: pseudo-p = (extremes + 1)/(permutations + 1); report I, E[I] = -1/(n-1), permutations,
   pseudo-p, z_sim. Moran's I is descriptive, not an estimate of rho or of effect size (demo: rho 0.6 gave I = 0.31).
3. Local Moran's I_i (or Gi*) by conditional permutation. Apply BH-FDR across all locations and report the family. Use enough
   permutations: minimum p is 1/(permutations + 1), so with 999 Bonferroni at 0.05/225 can never be met (demo case D).
4. Show the adjusted map as the layer; if the unadjusted map is shown, show both with the method, labelled exploratory.
   Demo case E: 34/225 units unadjusted vs 1/225 after BH-FDR at 9,999 permutations on a truly autocorrelated field.
5. Regression: OLS, then residual Moran's I, then robust LM diagnostics, then lag or error model chosen with substantive
   reasoning (spillover in outcome vs shared omitted causes). In lag models report direct, indirect and total impacts.
   Note that permutation p for residuals is approximate (residuals are not exchangeable).
6. GWR/MGWR only as labelled exploration of where associations vary.
7. MAUP sensitivity: rerun key statistics at block group, tract and ZCTA (research-methodology.md gaps; remote-sensing-gis.md
   also suggests a hexagon grid) and across W choices; show how estimates move.

## Quality bar
- Every spatial statistic reported with W, permutations and multiplicity adjustment (statistical-methods.md consensus 3-4).
- Cluster maps titled exploratory, with metric (LST vs air temperature), date, unit and vintage.
- Results stated for areas, not residents.

## Common failure modes
- Unadjusted LISA "hot spots" shown as findings (forbidden: scientific-uncertainty.md §4).
- Claiming a spatial random effect or spatial model fixes confounding [hodges2010-spatial-confounding] [khan2020-restricted-spatial-regression]. It changes estimates
  without guaranteeing less bias; it corrects standard errors, not causal identification.
- Presenting Moran's I as spillover strength.
- Single-scale results with no MAUP note.
- Quoting the synthetic demo numbers as facts about South Florida.
- Ignoring islands, leaving rows of W empty.

## Validate
- `python3 docs/research/samples/methods/morans_i_permutation_synthetic.py` reproduces its saved _output.txt (fixed seed 20261210).
- Cross-check production code against PySAL esda/libpysal/spreg [rey2021-pysal-ecosystem]; implementations differ [bivand2018-comparing-lisa-implementations].
- Statistician review; methodology-auditor for any map shown as evidence.

## Knowledge
- docs/research/statistical-methods.md
- docs/research/research-methodology.md (MAUP, spatial confounding)
- docs/research/remote-sensing-gis.md (MAUP and zonal statistics row)
- docs/research/samples/methods/morans_i_permutation_synthetic.py and morans_i_permutation_synthetic_output.txt
- knowledge/statistician/, knowledge/urban-climatologist/, knowledge/remote-sensing-specialist/, knowledge/environmental-justice-researcher/ (step 8)
- https://pysal.org (PySAL project)
