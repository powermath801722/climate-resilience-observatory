# Illustrative evaluation protocol: lower NWS heat-alert criteria, Miami-Dade vs Palm Beach

**Status: illustrative.** A model of what a pre-registered protocol for research gap 5 looks like. It contains no results,
asserts no effect, and has not been reviewed. Facts are dated and sourced; anything unverified is marked. It follows
`docs/research/scientific-uncertainty.md` and `methods/02-comparison-county-evaluation.md`.

---

## 1. Title and question

Were NWS Miami's lower experimental heat-alert criteria in Miami-Dade associated with changes in heat-related emergency
department visits and deaths, relative to Palm Beach County, which kept the older criteria?

## 2. Background facts (dated)

- Miami-Dade forecast zones: Heat Advisory at heat index ≥ 105 °F for ≥ 2 h and Excessive Heat Warning at ≥ 110 °F for ≥ 2 h,
  "in place since 2023"; Broward adopted the same from 1 July 2024; Palm Beach zones kept 108/113 °F (NWS WFO Miami notice,
  retrieved 2026-12-10) [nws-mfl2024-heat-criteria]. Exact 2023 start date: **unverified**. Status after 2024: **unverified**.
- Miami-Dade also runs a Heat Season protocol (1 May-31 Oct) and has a Chief Heat Officer since 2021
  [miamidade-extreme-heat-page] [miamidade-cho-page]. No outcome evaluation of either exists (public-policy.md).
- Nationally, NWS heat alerts were not associated with lower mortality among adults ≥65 but were associated with more heat
  stroke and fluid/electrolyte hospitalisations [weinberger2021-heat-alerts-medicare].

## 3. Estimand

For heat-season months (May-October), the ratio of the Miami-Dade-to-Palm-Beach rate ratio for each outcome after vs
before the criteria change (level change), and the change in its trend (slope change). Population: residents of each county.
Contrast: lower criteria vs older criteria. Scale: ratio of rate ratios.

## 4. Outcomes (fixed before data access, with the environmental-epidemiologist)

| Outcome | Definition | Expected direction(s) | Role |
|---|---|---|---|
| Heat-related illness ED visits | ICD-10-CM code list (to be attached) and syndromic definition, reported separately | Either: earlier care-seeking (up) or prevention (down) | Primary |
| Heat-related deaths (coded) | Death-certificate codes (to be attached) | Down or none | Secondary; small counts |
| All-cause ED visits on heat days | All visits | Small or none | Secondary |
| Injury ED visits (placebo outcome) | Code list | None | Falsification |

## 5. Design

- Primary: comparative interrupted time series on log rate differences, heat-season months, seasonality terms,
  Newey-West standard errors (lag pre-specified), level and slope change [bernal2016-its-tutorial]. Demonstrated on SYNTHETIC
  data in `its_comparison_county_synthetic.py` (output shows a recovered level change and a null placebo; not evidence).
- Secondary: band-day DiD (days with 105 <= HI < 108 °F; Palm Beach alerts at 108 °F [nws-mfl2024-heat-criteria]); staggered DiD with Broward as second treated unit using an adoption-robust
  estimator [goodmanbacon2021-did-timing]; synthetic control for Miami-Dade [abadie2010-synthetic-control].
- Period: at least 5 pre-change seasons, all available post-change seasons; Broward excluded as comparison from July 2024.
- Transition season (pre-specified): the exact 2023 start date is unverified, so the 2023 heat season is coded as a
  transition season and excluded from the primary analysis. Sensitivity analyses code 2023 (i) as pre-change and (ii) as
  post-change; all three results are reported.

## 6. Data and governance

Exposure: daily maximum heat index, named stations (MIA for Miami-Dade, PBI for Palm Beach) or a named grid, with
completeness. Alerts: archived NWS products, renaming in 2025 handled. Outcomes: aggregate daily counts by county under a
DUA; no PHI; steward's small-cell rule with complementary suppression (health-data-governance skill). Populations: annual
county estimates.

## 7. Threats and how each is addressed

| Threat | Handling |
|---|---|
| Co-interventions (Heat Season, CHO outreach) | Timeline documented; result worded as "alert change plus concurrent county activity" |
| Differential trends (Palm Beach older; different coding/facilities) | Pre-trend test; placebo interventions; facility-change audit |
| Weather differences between counties | Heat-index adjustment; band-day analysis |
| Small counts | Seasonal aggregation; report CIs; no small-cell display |
| Unverified 2023 start date | 2023 excluded as transition season; sensitivity runs with 2023 as pre and as post |
| Hurricanes, 2020 pandemic | Sensitivity excluding affected months |
| Multiple outcomes | Primary outcome named; others reported as secondary |

## 8. Grading and wording

Starts low (non-randomised); may be rated up to moderate if pre-trends and placebos are clean, with the reason recorded
(research-governance.md section 2). Allowed result wording: "associated with ... relative to Palm Beach; cannot separate the
alert change from other county heat activity". Forbidden: "lowering thresholds saved lives"; any Miami-Dade programme
"reduced harm" (scientific-uncertainty.md section 4).

## 9. Reviews

Statistician (design and code), environmental-epidemiologist (outcomes, DUA), methodology-auditor (claims), via the
orchestrator.
