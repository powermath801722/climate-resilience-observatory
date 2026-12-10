# Open questions: heat-stress scientist

Last updated 2026-12-10.

1. **Which reading of the NWS branch rule does NWS operational code use?** Resolve: heat-stress scientist reads NWS SR 90-23 or
   a published NWS implementation (web access) and records it; QA engineer adds the test.
2. **Do we switch to the extended heat index [lu2022-extended-heat-index] above Steadman's range, or only flag?** Resolve:
   heat-stress scientist proposes; methodology-auditor reviews; owner decides (changes displayed values at the hot end).
3. **Which WBGT method do we adopt** (Liljegren-type physical model vs others), with which wind and radiation inputs for station
   data? Resolve: heat-stress scientist with urban-climatologist; statistician reviews method comparison.
4. **Did NWS Miami's experimental 105/110 F criteria become official, and were Palm Beach criteria changed after 2024?** Resolve:
   heat-stress scientist reads current weather.gov/mfl pages; dates recorded in the policy timeline.
5. **Which hot-night definition** (absolute 80 F Tmin, percentile, hourly night excess [roye2025-hot-nights-mortality])?
   Resolve: heat-stress scientist proposes with climatologist; owner decides.
6. **How do HeatRisk levels compare with local heat-index exceedances and HRI data in South Florida?** Resolve: research
   question for epidemiologist (outcomes) and heat-stress scientist (metrics); needs data-use agreements.
7. **What does the Open-Meteo `apparent_temperature` formula compute?** Resolve: a web-enabled agent reads Open-Meteo docs.

## Sources to add (for the evidence librarian)

- NOAA/NWS WPC, "The Heat Index Equation", https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml (read 2026-12-10;
  not in bibliography.json; cited here by URL).
- Rothfusz, L. P. (1990) NWS Technical Attachment SR 90-23 (named on the NWS page; not read).
- NWS HeatRisk overview PDF v2.6, https://www.wpc.ncep.noaa.gov/heatrisk/pdf/HeatRisk-v2.6-Overview.pdf (linked; not read).
- The [nws-heatrisk] record's x-findings says the page was not read; it was read on 2026-12-10 via Firecrawl and the record
  could be updated (evidence librarian).
