# Limitations: climatologist

Last updated 2026-12-10. Each item names its source.

| # | Limitation | Consequence | Source |
|---|---|---|---|
| 1 | Only 10-day trims of the ERA5 and CMIP6 responses are in the repo; full daily series stayed in the original session's cache | Day-level counts and any threshold-sensitivity test cannot be re-derived offline; only annual-to-decadal checks can | docs/research/samples/climate/*_trimmed.json; examples/hot_nights_decadal_check.output.txt |
| 2 | ERA5 vs station bias known only for daily maxima on 7 days (about 2 C cooler than MIA) | Night-time Tmin bias, which drives hot-night counts, is unknown in sign and size | docs/research/dataset-inventory.md; [thompson2026-wbgt-southeast]; [raymond2020-humid-heat-emergence] |
| 3 | ERA5 cell (~31 km) and NEX-GDDP (0.25 deg) cannot represent neighbourhood heat | Neighbourhood sites ran +3.3 C (max T) over MIA; grid values understate local heat | [hersbach2020-era5]; [thrasher2022-nex-gddp-cmip6]; [clement2023-miami-hyperlocal] |
| 4 | Hot-night threshold 26.67 C sits within 1 C of the ERA5 JJA mean Tmin (26.02 C) | Counts are very sensitive to bias, bias correction and small shifts | docs/research/climate-science.md caveat 2 |
| 5 | The only projection in the repo is one HighResMIP model, one run, 2041-2050, scenario and bias correction unconfirmed | Not a projection; no ensemble range exists yet | climate-science.md caveat 5; [openmeteo-climate-api] |
| 6 | Open-Meteo Climate API ends 2050-12-31 and has no scenario choice | Mid-century 20-year windows and end-of-century work need NEX-GDDP-CMIP6 | climate-science.md; skill climate-data-analysis step 7 |
| 7 | IPCC AR6 chapters read only as abstracts and SPM A.1; NCA5 Southeast chapter not read | No AR6/NCA5 confidence statements may be quoted | climate-science.md "Systematic reviews" |
| 8 | No formal attribution study of a South Florida heat event | No attribution claims at all for local events | climate-science.md; [philip2020-attribution-protocol] |
| 9 | Florida trend studies use airport stations with unresolved homogeneity and urbanisation confounding; studies disagree on the urban role | Direction consistent across three station studies; GRADE-style certainty under the project rule not yet assessed (observational, starts low); causes are not established | [mcallister2022-florida-summer-heat-stress]; [ennis2024-florida-autumn-heat-stress]; [misra2012-southeast-trends] |
| 10 | Naive OLS interval for the hot-night trend ignores count distribution and possible autocorrelation | Interval is descriptive until the statistician approves a method | examples/hot_nights_decadal_check.py |
| 11 | WMO-No. 1203 (normals calculation guidelines) not read | Completeness rules used are project rules, not WMO quotations | docs/01-normals-and-baselines.md |
| 12 | Climatologist has no web access and no network in shell | New data arrive only via request specs run by the pipeline | .claude/agents/climatologist.md |
