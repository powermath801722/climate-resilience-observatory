# Open questions: environmental-epidemiologist

Last updated 2026-12-10.

1. **Which Florida data source, steward and DUA terms (ED, hospital discharge, vital statistics, ESSENCE)?** Including the
   small-cell rule. Resolve: environmental-epidemiologist with the owner (request), security-engineer (storage terms).
2. **Which exposure metric should be primary in a humid subtropical setting** (mean temperature vs HI max vs Tmin vs WBGT)?
   Resolve: heat-stress-scientist (metrics), climatologist (station vs ERA5 bias), statistician (model comparison).
3. **Lag window and df defaults for ED outcomes** in a long hot season. Resolve: statistician, with sensitivity results.
4. **Is there a local MMT, or a monotone curve?** Only answerable with local data. Resolve: statistician after DUA.
5. **How should "heat-related" (coded) and "excess/attributable" deaths be shown together?** Resolve: with
   policy-programme-researcher (death-definition harmonisation), methodology-auditor.
6. **Can any vulnerability index be validated against local outcomes at matching scale?** Resolve: with
   environmental-justice-researcher once outcome data exist. Design: methods/03.
7. **What does the CDC Heat & Health Tracker show for South Florida, at what resolution and cadence?** Resolve:
   evidence-librarian (verify page).

## Sources to add (for the evidence librarian)

Verified this session via Firecrawl (cdc.gov is not reachable by WebFetch here):

- CDC. PLACES: Methodology. https://www.cdc.gov/places/methodology/index.html (published 20 Nov 2024; updated and reviewed
  8 Dec 2025; retrieved 2026-12-10). Update the existing record `cdc-places-methodology` from unverified to url-verified, with
  findings: MRP; BRFSS individual age, sex, race/ethnicity, education; county % below 150% FPL; state and county random
  effects; 2020 block populations; 1,000 Monte Carlo draws; validation at state, county and place levels.
- CDC. PLACES Frequently Asked Questions. https://www.cdc.gov/places/faqs/index.html (updated 12 Dec 2025; retrieved
  2026-12-10). Findings: not for programme/policy evaluation; not for local trends; not for overall-health ranking; caution
  adjusting for model covariates; environment not explicitly modelled.

Not yet verified (candidates):

- Kong AY, Zhang X. The Use of Small Area Estimates in Place-Based Health Research. Am J Public Health 2020;110(6):829-832,
  doi 10.2105/AJPH.2020.305611 (cited on the CDC FAQ; verify via Crossref).
- Primary US or Florida studies of heat and ED visits using DLNM in humid subtropical cities.
- Harvesting/mortality displacement evidence for warm, humid US settings.
