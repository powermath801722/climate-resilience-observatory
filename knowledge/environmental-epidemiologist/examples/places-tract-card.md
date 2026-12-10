# Illustrative tract card: a CDC PLACES value, labelled correctly

**Status: illustrative.** Built from the saved sample row
`docs/research/samples/health/places_tract_miami-dade_sample.json` (retrieved 2026-12-10). Not reviewed; not published.
Shows the five labels (scientific-uncertainty.md section 1) and the PLACES display protocol (methods/02).

---

**Coronary heart disease among adults: 6.5% (95% CI 5.7% to 7.3%)**

| Label | Value |
|---|---|
| Metric | Crude prevalence (%) of adults reporting coronary heart disease |
| Data type | Model-based estimate (CDC PLACES 2025 release; multilevel regression and poststratification of BRFSS 2023 onto 2020 census block populations) [cdc-places-2025-tract] |
| Place and scale | Census tract 12086000107, Miami-Dade County (2,924 residents, 2,425 aged 18+, per the dataset) |
| Time | BRFSS survey year 2023; population structure as of the 2020 census |
| Uncertainty | 95% interval 5.7-7.3% (2.5th-97.5th percentiles of 1,000 Monte Carlo draws, per the CDC PLACES methodology page [cdc-places-methodology], read 2026-12-10; not stated in the dataset record [cdc-places-2025-tract]) |

**What this number is.** The prevalence expected for a tract with this population's age, sex, race/ethnicity and
education mix and its county's share of adults below 150% of the federal poverty level, according to CDC's national model
(model covariates from the CDC PLACES methodology page [cdc-places-methodology], read 2026-12-10; see docs/04).

**What it is not.**
- Not a count of residents with heart disease, and not a statement about any resident.
- Not evidence about heat effects in this tract: environmental exposures are not explicitly in the model (CDC FAQ,
  retrieved 2026-12-10).
- Not usable to judge any local programme, or to track change in this tract over time (CDC FAQ).

**Why it is on a heat page.** Heart disease is among the conditions studied as heat-sensitive (e.g. cardiovascular
mortality RR 1.021 per 1 °C in a meta-analysis with very high heterogeneity [liu2022-cardiovascular]; Crossref lists an
erratum for this paper that has not been read (docs/research/citation-audit.md), so recheck the figure before use). The value is shown
as vulnerability context beside, not combined with, heat exposure.

**Needs review by:** heat-stress-scientist, statistician, methodology-auditor (via the orchestrator).
