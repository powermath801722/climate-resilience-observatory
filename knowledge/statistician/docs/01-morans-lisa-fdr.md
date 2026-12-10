---
title: Moran's I, LISA and false discovery rate control - what the repo sample shows and what to add
agent: statistician
sources:
  - id: moran1950-continuous-stochastic
  - id: anselin1995-lisa
  - id: getis1992-g-statistics
  - id: ord1995-local-gi-star
  - id: benjamini1995-fdr
  - id: bivand2018-comparing-lisa-implementations
  - id: rey2021-pysal-ecosystem
  - id: greenland2016-p-value-misinterpretations
summary: Global and local Moran's I with permutation inference are descriptive and conditional on W; LISA maps need multiplicity control (BH-FDR is the project default, with its independence caveat), enough permutations to make adjusted thresholds attainable, and an "exploratory" label.
related: [../methods/01-lisa-fdr-workflow.md, ../examples/benjamini_hochberg_check.py, ../../../docs/research/samples/methods/morans_i_permutation_synthetic.py, ../../../docs/research/statistical-methods.md]
---

# Moran's I, LISA and FDR

## What the repo already establishes (do not repeat; cite)

`docs/research/samples/methods/morans_i_permutation_synthetic.py` (numpy, synthetic 15x15 rook lattice, seed 20261210) and
its saved output show:

- global I = 0.3056 for an SAR field with rho = 0.6 (pseudo-p 0.001, 999 permutations) - so **I is not an estimate of rho**;
- an independent field gives I = -0.0318 (p = 0.292); E[I] = -1/(n-1) = -0.0045;
- OLS residual I = 0.4595 under a spatial-error DGP - naive SEs untrustworthy;
- local Moran: 32/225 (999 perms) and 34/225 (9,999 perms) units at unadjusted p <= 0.05; after BH at q = 0.05: 0 and 1;
  Bonferroni unattainable with 999 permutations (min p = 0.001 > 0.05/225 = 0.00022).

## Facts to keep straight

- Global I = (n/S0) z'Wz / z'z [moran1950-continuous-stochastic, attribution]; for row-standardised W the mean of local I_i
  equals global I (verified numerically in the sample: 0.3056 both).
- LISA decomposes a global statistic into per-observation contributions and is evaluated by Monte Carlo; local tests are
  multiple and correlated [anselin1995-lisa]. Gi/Gi* measure local concentration of high or low values
  [getis1992-g-statistics; ord1995-local-gi-star]; Ord and Getis suggested a Bonferroni criterion for extremes.
- Permutation pseudo-p = (extremes + 1)/(permutations + 1); the minimum attainable p is 1/(P + 1). **Plan the permutation
  count from the adjusted threshold**: Bonferroni over m units needs 1/(P + 1) <= alpha/m, i.e. P + 1 >= m/alpha (m = 225,
  alpha = 0.05 needs P >= 4,499). BH is step-up, so p <= q/m is not necessary for a first rejection: P + 1 >= m/q is
  sufficient for any single rejection, and k tied minima need only P + 1 >= m/(kq). Plan for m/q to keep a lone hotspot
  detectable.
- BH controls the expected proportion of false rejections; its original proof assumes independent tests
  [benjamini1995-fdr]. Local Moran tests on overlapping neighbourhoods are dependent. The project rule
  (`statistical-methods.md`): BH-FDR, report the family, q, permutation count and W, and state the dependence caveat;
  show unadjusted and adjusted maps both, labelled exploratory.
- Implementations differ across software [bivand2018-comparing-lisa-implementations] (content not reviewed); cross-check
  home-grown code against a maintained library such as PySAL esda [rey2021-pysal-ecosystem]. Function names are not given
  here because they were not verified this session.

## Hand-worked BH table (checked by `examples/benjamini_hochberg_check.py`)

Table 3 (synthetic p-values, m = 10, q = 0.05). Threshold = rank x q/m; adjusted p = min over j >= i of m p_(j)/j.

| rank i | p | i q / m | p <= threshold? | m p / i | BH-adjusted p |
|---:|---:|---:|---|---:|---:|
| 1 | 0.001 | 0.005 | yes | 0.0100 | 0.0100 |
| 2 | 0.008 | 0.010 | yes | 0.0400 | 0.0400 |
| 3 | 0.039 | 0.015 | no | 0.1300 | 0.0840 |
| 4 | 0.041 | 0.020 | no | 0.1025 | 0.0840 |
| 5 | 0.042 | 0.025 | no | 0.0840 | 0.0840 |
| 6 | 0.060 | 0.030 | no | 0.1000 | 0.1000 |
| 7 | 0.074 | 0.035 | no | 0.1057 | 0.1057 |
| 8 | 0.205 | 0.040 | no | 0.25625 | 0.2160 |
| 9 | 0.212 | 0.045 | no | 0.2356 | 0.2160 |
| 10 | 0.216 | 0.050 | no | 0.2160 | 0.2160 |

Largest i with p_(i) <= i q/m is 2, so BH rejects 2; equivalently, 2 adjusted p-values are <= 0.05. Bonferroni
(p <= 0.005) rejects 1. Set B in the script (0.006, 0.030, 0.031, 0.032, 0.900) shows the step-up property: ranks 2-3 fail
their own thresholds but are rejected because rank 4 passes (k = 4). The script reproduces both tables exactly and agrees
with the sample's `benjamini_hochberg()` on 2,000 random sets (saved output, run 2026-12-10).

## Limitations

- The sample's lattice is regular with <= 4 rook neighbours; real tracts have irregular neighbour counts, islands (barrier
  islands, keys) and edges (`statistical-methods.md`). Power of local tests depends on neighbour count.
- No FDR procedure valid under arbitrary dependence (e.g. Benjamini-Yekutieli) is in the bibliography; see open-questions.

## How this applies to the Observatory

- Never display unadjusted LISA hot spots as findings (`scientific-uncertainty.md` s.4); never present Moran's I as an
  effect or spillover strength (`statistical-methods.md`).
- Every map legend carries: W, permutations, adjustment, q, family, "exploratory".
