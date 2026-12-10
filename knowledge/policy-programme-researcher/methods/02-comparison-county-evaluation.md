---
title: "Comparison-county evaluation of the NWS threshold change (Tier 1 gap 5): how we would do it"
agent: policy-programme-researcher
sources:
  - {url: "https://www.weather.gov/mfl/HeatCriteriaChangeBroward2024", retrieved: "2026-12-10", institution: "NOAA NWS WFO Miami"}
  - id: nws-mfl2024-heat-criteria
  - id: bernal2016-its-tutorial
  - id: goodmanbacon2021-did-timing
  - id: weinberger2021-heat-alerts-medicare
  - id: abadie2010-synthetic-control
summary: "Step-by-step plan: define treatment from archived alert products and zone criteria, fix outcomes and directions in advance with the epidemiologist, primary comparative ITS (Miami-Dade vs Palm Beach, Broward excluded after July 2024), secondary band-day DiD and synthetic control, placebo and sensitivity checks, grading and wording."
related: [docs/04-nws-miami-threshold-change.md, docs/05-evaluation-designs-did-its.md, examples/evaluation-protocol-miami-dade-vs-palm-beach.md, examples/its_comparison_county_synthetic.py]
---

# Comparison-county evaluation method

1. **Confirm the treatment timeline** from official sources: Miami-Dade start date in 2023 (not yet verified), Broward
   1 July 2024, Palm Beach criteria each season, any post-2024 change ([nws-mfl2024-heat-criteria]; re-fetch weather.gov).
2. **Reconstruct exposure and alert histories**: daily max heat index by county from a named station or grid
   (heat-stress-scientist, climatologist); alert issuance from archived NWS products (the live API keeps 7 days only;
   data-quality section 7), handling the 2025 renaming.
3. **Fix outcomes with the environmental-epidemiologist** before seeing data: e.g. daily heat-related ED visits (coded and
   syndromic definitions stated), all-cause ED visits, deaths; expected directions for each (care-seeking may rise
   [weinberger2021-heat-alerts-medicare]); data under a DUA (health-data-governance skill).
4. **Primary analysis: comparative ITS** on log rate(Miami-Dade) − log rate(Palm Beach), heat-season months, with
   seasonality, Newey-West or ARIMA errors, level and slope change [bernal2016-its-tutorial]; Broward excluded as comparison.
5. **Secondary analyses:** (a) band-day DiD: days with 105 <= HI < 108 °F in each county, before vs after; (b) staggered DiD with
   Broward as a second treated unit using an adoption-robust estimator, not TWFE [goodmanbacon2021-did-timing];
   (c) synthetic control for Miami-Dade with untreated Florida counties [abadie2010-synthetic-control].
6. **Transition season (pre-specified).** Because the 2023 start date is unverified, code the whole 2023 heat season as a
   transition season and exclude it from the primary analysis. Sensitivity runs: (i) 2023 coded as pre-change, (ii) 2023
   coded as post-change. Report all three; a conclusion that holds only under one coding is flagged.
7. **Checks:** placebo interventions in the pre-period; placebo outcome unlikely to respond to alerts; pre-trend tests;
   sensitivity to excluding hurricane months and 2020 (pandemic care-seeking); co-intervention timeline documented.
8. **Report:** estimate with CI per outcome, design, threats, grade (at most moderate), and the wording rule below.
9. **Review:** statistician (code), environmental-epidemiologist (outcomes), methodology-auditor (claims), via orchestrator.

**Wording rule.** "After NWS lowered heat-alert criteria for Miami-Dade, [outcome] changed by X% (95% CI ...) relative to Palm
Beach, which kept the older criteria. This comparison cannot separate the alert change from other county heat activities
that started around the same time." Never "the lower thresholds saved N lives".
