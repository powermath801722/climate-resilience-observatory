# Open questions: infrastructure-resilience-engineer

Last updated 2026-12-10. Each names who could resolve it.

| # | Question | Why it matters | Who could resolve it |
|---|---|---|---|
| 1 | What did the 1997 Florida field study measure for roof reflectance and cooling energy? | Only regional building evidence in the bibliography [parker1997-florida-roof-reflectance] | evidence-librarian (full text) |
| 2 | Why do the two Los Angeles studies disagree on pedestrian MRT, and what does the 2026 Phoenix study add? | Decides whether the pavement row stays contested [middel2020-reflective-pavement-mrt; taha2024-pacoima-cool-pavement; king2026-phoenix-reflective-pavement] | evidence-librarian (full texts), heat-stress-scientist (MRT methods) |
| 3 | How fast do South Florida homes (including mobile homes) overheat during post-hurricane outages, with humidity? | No observed indoor record exists; the synthetic model cannot answer it | heat-stress-scientist + urban-climatologist (sensor design); environmental-epidemiologist if linked to health |
| 4 | Did Florida's post-Irma emergency-power rules change outcomes in later storms? | Policy evaluation absent [hutton2020-emergencypower] | environmental-epidemiologist + statistician (design); policy-programme-researcher (rule history) |
| 5 | Which public, verified source gives county or finer outage history for the three counties, under what licence? | Needed for the compound layer (methods/02) | data-pipeline-engineer (access test), evidence-librarian (record) |
| 6 | Did the NWS Miami heat-criteria changes (2023 Miami-Dade, 2024 Broward) alter NRI heat-wave event-day counts? | NRI frequency counts advisories/warnings (FEMA tech doc s.12) | data-pipeline-engineer (pull v1.20), statistician (comparison) |
| 7 | Do cool or green roofs increase humidity enough in humid South Florida to offset heat-index benefits? | Modelled humidity increase [li2014-cool-green-roofs] | urban-climatologist, heat-stress-scientist |
| 8 | ~~Should building-level cool-roof energy evidence be graded low or moderate under the project rule?~~ **Closed 2026-12-10:** audit 4a Low (mixed), 4b Very low, 4c Low and modelled (Australia), 4d/4e Very low and modelled (`docs/research/audits/intervention-grades-2026-12-10.md`); applied in docs/01 | `infrastructure.md` said moderate without a recorded up-rating reason | methodology-auditor (resolved) |

## Sources to add (for the evidence librarian)

None of these was searched or verified here.

- Update `fema-nri-techdoc` URL to https://www.fema.gov/sites/default/files/documents/fema_national-risk-index_technical-documentation.pdf
  (v1.20, December 2025; fetched 2026-12-10) and add a v1.20 dataset record (OpenFEMA / RAPT) alongside
  [fema-nri-dataverse-v1190].
- Full texts or abstracts for [parker1997-florida-roof-reflectance], [akbari2005-california-cool-roofs],
  [king2026-phoenix-reflective-pavement], [wang2021-cool-pavements-review], [stone2021-phoenix-blackout-indoor].
- Measured indoor temperature during outages in hot-humid climates (search: indoor temperature AND (power outage OR
  blackout) AND (humid OR Florida OR Puerto Rico)).
- Field studies of cool roofs on manufactured (mobile) homes.
- Evaluations of emergency-power or generator requirements for long-term care facilities.
