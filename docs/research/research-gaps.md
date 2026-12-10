# Research gaps

What the literature does not yet answer for South Florida, ranked by how much each gap limits the Observatory's
core question, and whether the app itself could help close it. Collected from the "Research gaps" sections of every
division dossier (the source division is in brackets).

## Tier 1: gaps that limit what the app can say today

| # | Gap | Why it matters | Could the app help? |
|---|---|---|---|
| 1 | No air-temperature or heat-index map of South Florida at neighbourhood scale; local evidence is almost all satellite surface temperature (urban-climatology, remote-sensing, justice) | Summer LST is decoupled from air temperature in Miami-Dade, so LST-based inequality claims may not describe the heat people feel | Yes: compare LST, ERA5 and station data by tract and season; host crowdsourced or campaign sensor data when available, corrected for wealth-skewed sensor density |
| 2 | No local heat-health exposure-response function for the three counties (public-health, case study) | Global or national effect sizes cannot be transferred; thresholds are locally adapted | Partly: provide a reproducible DLNM / case-crossover template for authorised users with county mortality or ED data |
| 3 | Humidity trade-off of tree canopy in a humid subtropical city (urban-ecology, urban-climatology, atmospheric) | Headline "trees cool" figures are surface temperature; heat-index benefit may be much smaller | Yes: canopy vs LST vs heat index side by side, testing the 40% non-linearity locally |
| 4 | No validation of any vulnerability index against local health outcomes (justice, risk) | Rankings depend on construction choices; unvalidated rankings can misdirect resources | Yes: user-adjustable weights with sensitivity display; validation once outcome data exist |
| 5 | No outcome evaluation of Miami-Dade's Heat Season, Heat Action Plan, cooling centres or warnings (policy, case study) | The county's own statistics (about 600 excess deaths a year; lowest ER rates) have no published method | Yes: comparison-county design using the NWS threshold difference with Palm Beach |

## Tier 2: gaps the app can document now and research later

- **Night-time heat climatology at neighbourhood scale**, hourly rather than daily (atmospheric, climate).
- **ERA5 / ERA5-Land bias against MIA, FLL and PBI stations** for Tmin and dewpoint, which drives threshold sensitivity (climate).
  Our sample already shows ERA5 daily highs about 2 °C below Miami airport in early July 2024 (data-sources).
- **Multi-model, multi-scenario hot-night projections** with transparent bias correction (NEX-GDDP-CMIP6) (climate).
- **Sea-breeze relief or aggravation** of heat stress by distance from the coast; no Miami study exists (atmospheric, urban-climatology).
- **AC ownership, operability and energy burden by tract** (economics, case study, risk).
- **Compound heat-after-hurricane risk**: outage duration plus forecast heat index plus facility locations (risk, infrastructure).
- **Field-measured cool-roof performance in South Florida housing**, especially mobile homes (infrastructure).
- **Pedestrian radiant load before and after any cool-pavement pilot** (infrastructure).
- **Heat-side climate gentrification**: whether greening or cooling investments precede displacement; Miami's gentrification
  research is about flooding (justice, urban-ecology, case study).
- **Metro outdoor workers** (construction, landscaping, delivery); current Florida evidence is agricultural (policy, case study).
- **Florida dollar costs of heat** for labour, healthcare and learning (economics).
- **Harmonised definitions** of "heat-related" vs "excess" deaths in public dashboards (policy, case study).

## Tier 3: methodological contributions

- MAUP and spatial-weights sensitivity shown to users as a feature (methods, statistics).
- Propagating ACS margins of error into indices (statistics, justice).
- A living, PRISMA 2020-style evidence map of heat interventions with ROBINS-E and GRADE ratings (methods).
- Regression-discontinuity designs around heat-advisory thresholds; none published (methods).

## Gaps in this research itself (to close before Release 1)

- Official pages that this session could not reach and that agents therefore did not read in full: IPCC AR6 chapters
  (only abstracts and SPM A.1), the CDC PLACES methodology page, the CDC Heat & Health Tracker, FEMA NRI technical
  documentation, NWS HeatRisk product page, MRLC/NLCD and USFS canopy pages. 26 such URLs are listed as `url_unreachable`
  in `citation-audit.md`; CI rechecks them on GitHub's network.
- 40+ sources have no abstract available and are cited for their topic only ("findings not reviewed" in the sources files).
- The Miami-Dade Extreme Heat Action Plan was read to page 14 of 40.
- Adaptation finance rests on one report abstract.
