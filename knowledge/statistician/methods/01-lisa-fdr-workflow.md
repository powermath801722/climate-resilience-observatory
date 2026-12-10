---
title: LISA with FDR on real pilot tracts - the steps the skill leaves open
agent: statistician
sources:
  - id: anselin1995-lisa
  - id: benjamini1995-fdr
  - id: ord1995-local-gi-star
  - id: rey2021-pysal-ecosystem
summary: Extends the spatial-statistics skill and the repo sample to real tract geometry - weights with islands and water, a permutation budget derived from m and q, neighbour-count-aware reading of local tests, a fixed cluster-category rule and a release checklist.
related: [../docs/01-morans-lisa-fdr.md, ../examples/benjamini_hochberg_check.py, ../../../.claude/skills/spatial-statistics/SKILL.md, ../../../docs/research/samples/methods/morans_i_permutation_synthetic.py]
---

# LISA with FDR on pilot tracts

The spatial-statistics skill gives the general procedure (global I, conditional permutation, BH across all locations,
report the family). This note fixes the choices it leaves open for the three-county pilot.

## 1. Weights for real tracts

- Base W: queen contiguity on 2020 tract polygons for the three counties together (one family), row-standardised.
- **Islands and water** (barrier islands, Biscayne Bay tracts, keys): contiguity leaves units with zero neighbours. Use a
  kNN supplement (k = 4) for zero-neighbour units only, and report how many units were supplemented
  (`statistical-methods.md`: "Islands ... need explicit handling").
- **Non-residential tracts** (airport, park, water-dominated; `statistical-methods.md` item 1): keep them in W (they are
  real neighbours) but flag them in output; do not let a park tract's LST "cluster" be described as residential exposure.
- Sensitivity: rook and kNN (k = 6) versions; report changes in global I and in the adjusted cluster count.

## 2. Permutation budget

- Minimum attainable pseudo-p is 1/(P + 1). BH at level q over m tests is step-up, so a rejection does not require
  p <= q/m: P + 1 >= m/q is sufficient for any single rejection, and k tied minima need only P + 1 >= m/(kq). Plan
  P + 1 >= m/q so that a lone unit can still be rejected. The pilot tract count m was not checked here (take it from the
  tract file); as arithmetic, m = 1,000 and q = 0.05 need P >= 19,999, and each further 1,000 tracts adds 20,000. Leave
  headroom above the bound. Record the seed.
- The sample's vectorised conditional permutation (argpartition of random keys) scales as P x (n - 1) per unit; at these
  sizes, run in batches or use a maintained library (PySAL esda [rey2021-pysal-ecosystem]) and cross-check a subset
  against the sample's implementation.

## 3. Multiplicity

- Family = all tracts in the three counties for one variable and one period. A second variable is a second family; say so.
- BH at q = 0.05 [benjamini1995-fdr], reported with the dependence caveat (local tests overlap). Also report the
  unadjusted count and the count expected under a global null (0.05 x m), as the sample does.
- Bonferroni shown as a conservative bound [ord1995-local-gi-star].

## 4. Categories (fixed rule)

For units passing BH: high-high if z_i > 0 and (Wz)_i > 0; low-low if both < 0; high-low and low-high otherwise. Units not
passing: "not significant after FDR". The sample code uses exactly this sign rule (case D/E).

## 5. Reading local results

- Power depends on neighbour count: corner and edge tracts with 2-3 neighbours rarely pass; coastal edges of the pilot are
  structurally disadvantaged. Show neighbour count in the tooltip.
- A "cold spot" of LST in a park tract is not a cool neighbourhood for residents.
- Clusters are exploratory [anselin1995-lisa]; never "hot spots of risk".

## 6. Release checklist (all must be true)

- [ ] W type, supplementation count, row-standardisation stated
- [ ] P, seed, conditional permutation stated
- [ ] family, q, adjustment, dependence caveat stated
- [ ] unadjusted and adjusted maps both available; adjusted is the default view
- [ ] label "exploratory"; metric (LST vs air vs heat index) and period labelled
- [ ] code cross-checked against the sample on a synthetic lattice (same I to 4 d.p.)
- [ ] methodology-auditor sign-off requested (the statistician does not sign off its own analysis)
