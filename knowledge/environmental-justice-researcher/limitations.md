# Limitations: environmental-justice-researcher

Last updated 2026-12-10.

## Evidence

- **Disparity evidence is mostly LST.** National income/race heat disparities are measured with satellite surface
  temperature [hsu2021-suhi-disparities] [benz2021-surface-heat-race-class]; air-temperature and heat-index gradients between
  neighbourhoods are smaller and less studied [wilson2020-redlining-heat-management]. In Miami-Dade summer, LST is not
  significantly related to air temperature (scientific-uncertainty.md section 2).
- **Redlining causation is unresolved** (docs/03); heat-health evidence for redlining rests on one study in the only
  meta-analysis [lee2022-redlining-meta-analysis].
- **Index validation is weak and outcome-dependent** [niu2021-hvi-systematic-review] [conlon2020-hvi-pca-critique]
  [rufat2019-social-vulnerability-validity]; none in the pilot counties (research-gaps.md Tier 1 gap 4).
- **Key method references unread:** [tate2012-svi-uncertainty] and [spielman2020-svi-evaluation] are "findings not reviewed".
- **Displacement evidence in Miami is flood-framed** and its mechanism contested (docs/05); none on heat or greening.
- **Several findings come from abstracts only** (dossier header).

## Data

- **ACS sampling error** is large for small groups at tract level; the Census Bureau sets no acceptable-error threshold,
  so our 30/40% CV rule is a convention (docs/02). Approximation formulas ignore covariance (handbook ch. 8).
- **Tract vintages:** CEJST and SVI ≤2018 are on 2010 tracts; crosswalk by population.
- **Archived EJ tools** are frozen, unofficial reconstructions; no official successor verified (docs/04).
- **AC, energy burden and outage exposure** by tract are not loaded (research-gaps.md Tier 2), so the variables most
  relevant to South Florida heat vulnerability are missing from any index we can build now.
- **HOLC coverage** of the pilot counties not verified.

## Tools and inference

- Area-level data cannot support statements about individuals (ecological fallacy) [greenland1989-ecological].
- Spatial autocorrelation inflates naive significance; spatial models do not "control for" unmeasured spatial confounding
  (causal-inference skill).
- This role has no shell: examples are run by others or in build steps; the SYNTHETIC example here was run in step 8.
