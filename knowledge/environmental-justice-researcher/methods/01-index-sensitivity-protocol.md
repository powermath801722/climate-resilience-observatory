---
title: How we build and report a composite index here (sensitivity protocol)
agent: environmental-justice-researcher
sources:
  - id: nasem2024-ej-geospatial-tools
  - id: conlon2020-hvi-pca-critique
  - id: beccari2016-indicators
  - id: flanagan2011-svi
  - {url: "https://www.census.gov/content/dam/Census/library/publications/2020/acs/acs_general_handbook_2020_ch08.pdf", retrieved: "2026-12-10", institution: "U.S. Census Bureau"}
summary: "Step-by-step protocol for any index the Observatory shows: written objective, indicator table, two or more weightings, ACS error by simulation, rank-move and top-k membership reporting, labels. Implemented on SYNTHETIC data in examples/index_weighting_rank_sensitivity.py."
related: [docs/01-composite-index-construction.md, docs/02-acs-margins-of-error.md, examples/index_weighting_rank_sensitivity.py, .claude/skills/census-survey-data/SKILL.md]
---

# Index sensitivity protocol

The census-survey-data skill (step 5a) requires alternative weightings and MOE propagation. This note is the concrete
recipe and the reporting format. The statistician reviews the code; the epidemiologist owns any outcome validation.

## Steps

1. **Objective (one sentence).** "Rank tracts in [county] by [concept] to [use]" (NASEM: objectives and concepts first
   [nasem2024-ej-geospatial-tools]). If the use is targeting a heat programme, say which harm the index is meant to track.
2. **Indicator table.** For each indicator: ACS table and variable (with `_M`), numerator/denominator, direction, theme,
   rationale with [source-id], vintage ("ACS 2020-2024 5-year"), CV distribution across tracts.
3. **Derived MOEs.** Percentages from counts get the proportion MOE (handbook ch. 8, formula 6); sums get root-sum-square.
4. **Reliability screen.** Flag cells with CV > 40% (project convention, not a Census rule). Decide one policy and apply it to
   every tract: drop the indicator everywhere, aggregate geography, or mark affected tracts "low reliability".
5. **Build the base index** (state which: SVI-style percentile summation [flanagan2011-svi], z-scores, or other) and at
   least **one alternative weighting** that a reasonable analyst could defend (e.g. equal per theme vs heat-sensitivity
   weights). If PCA is used, also show an equal-weight version (PCA weights encode variance, not harm [conlon2020-hvi-pca-critique]).
6. **Second scale.** Repeat at block group or with a different aggregation where data allow (MAUP).
7. **ACS error by Monte Carlo.** Draw each estimate from Normal(estimate, MOE/1.645), clip to natural limits ([0, 100]
   for percentages), rebuild the index (≥1,000 draws, fixed seed), record each tract's rank distribution and its
   "top-k membership stability" (share of draws in the top k; resampling around the observed estimates, independent
   errors assumed). State the independence assumption (covariance is ignored, as in the Census approximation formulas).
   A zero estimate still has sampling error: give it a non-zero MOE, flag it "CV undefined" and count it as suppressed.
   Show the index rebuilt under the step 4 suppression policy beside the unsuppressed one.
8. **Report** (format below). Fewer than 1 in 5 published indices do any of this [beccari2016-indicators]; we always do.
9. **Hand-off** to statistician (code and propagation) and methodology-auditor (claims) via the orchestrator.

## Reporting format

| Item | Example from the SYNTHETIC run |
|---|---|
| Weightings compared | A equal themes; B heat-sensitivity (0.15/0.45/0.15/0.25) |
| Top-k overlap | 7 of 10 |
| Spearman rho, full ranking | 0.911 |
| Median and max absolute rank move | 4.5; 22 |
| Tracts with top-10 membership stability ≥ 0.900 (A) | 4 |
| Tracts with uncertain top-10 membership (0.100 < stability < 0.900) | 13 |
| CV > 40% cells | 109 of 480, concentrated in living-alone-65+, mobile-home, no-vehicle |
| Zero estimates ("CV undefined", suppressed) | 9; 118 of 480 cells suppressed in total (all 60 mobile-home cells) |
| Top-10 overlap, A vs A with suppressed cells set missing | 9 of 10 (Spearman rho 0.960) |

On screen: both rankings side by side (or a weight slider), the top-10 membership stability as a badge, and the label
"Index score: relative rank among [N] tracts in [area], [vintage]. Not a probability of harm. Not a statement about any
resident."

## Do not

Average SVI percentiles from different ranking frames or years; present a supervised HVI as "validated" on the same
outcome it was fitted to; drop `_M` columns; rank tracts whose estimates are not statistically different as if ordered.
