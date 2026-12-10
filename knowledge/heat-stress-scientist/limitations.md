# Limitations: heat-stress scientist

Last updated 2026-12-10.

| # | Limitation | Consequence | Source |
|---|---|---|---|
| 1 | The NWS page gives no numeric validity bounds or error for the Rothfusz regression | The example script flags with an indicative rule from one example in [lu2022-extended-heat-index]; layer specs instead compute the extended heat index every hour and flag differences, but no implementation exists yet | wpc.ncep.noaa.gov/html/heatindex_equation.shtml; docs/01 |
| 2 | The branch rule on the NWS page is ambiguous (two readings differ by up to 2.15 F near HI 80 F) | Layers must state the reading; operational NWS choice unverified | examples/nws_heat_index.output.txt |
| 3 | NWS polynomial underestimates by up to 10 C in severe heat | HI near or above warning levels in very humid air may be biased low | [romps2022-heatwaves-underestimated] |
| 4 | WBGT is almost always estimated; methods differ; ACSM87 inadequate | Any WBGT number depends on method, sun/shade, wind and radiation assumptions | [brimicombe2023-wbgt-global]; [budd2008-wbgt-history] |
| 5 | Gridded metrics (ERA5-Land WBGT, ERA5-HEAT UTCI) are grid-cell values with a Southeast night-time warm bias (WBGT) and miss localized humid extremes | Not street-level; night values may be biased | [thompson2026-wbgt-southeast]; [raymond2020-humid-heat-emergence]; [dinapoli2020-era5-heat] |
| 6 | No index represents an older person indoors without AC, the key Miami exposure | Indices describe outdoor reference conditions only | atmospheric-science.md (reference-person assumptions) |
| 7 | Evidence that humidity-inclusive indices predict mortality better is absent in large pooled studies, which under-represent humid subtropical settings | Cannot claim HI or WBGT is "the right" health metric for Miami | [armstrong2019-humidity-mortality]; [lo2023-optimal-heat-metric]; [baldwin2023-humidity-debate] |
| 8 | NWS Miami criteria post-2024 status and the 2025 product rename were not verified on an NWS page this session | Alert history before/after 2025 must be checked before use | docs/04 |
| 9 | HeatRisk overview PDF (v2.6) and verification pages not read; HeatRisk evaluations are ecological and mostly outside Florida | Use HeatRisk as an official product only, no performance claims | wpc.ncep.noaa.gov/heatrisk; [hiscox2026-heatrisk-limitations] |
| 10 | No validation of any computed metric against NWS-reported values or sensors yet | The example implementation is tested for internal consistency only | examples/nws_heat_index.py |
| 11 | Heat-stress scientist has no shell; examples were run by the step-8 knowledge writer | Re-running needs an agent with a shell (climatologist, remote-sensing specialist) or CI | .claude/agents/heat-stress-scientist.md |
