# Open questions: climatologist

Last updated 2026-12-10. Do not paper over these; each names who could resolve it.

1. **What is the ERA5 (and ERA5-Land) Tmin and dew-point bias against MIA, FLL and PBI for 1991-2020, by season?**
   Needed before any hot-night count is published. Resolve: data-pipeline engineer pulls GHCN-Daily and full ERA5 responses;
   climatologist analyses; statistician reviews the bias metrics. (research-gaps.md Tier 2)
2. **How sensitive is the 1991-2020 hot-night mean to the threshold (26.0 / 26.67 / 27.0 C)?** Needs the full daily cache
   (limitations 1). Resolve: pipeline engineer re-runs `miami_era5_cmip6.py` with a persistent cache committed as provenance-
   tracked data (or to the release store), then climatologist.
3. **Which trend method and interval do we report for annual counts** (OLS with HAC errors, Poisson/negative binomial, Sen's
   slope)? Resolve: statistician (Theo).
4. **Which hot-night definition goes on the dashboard**: absolute 80 F Tmin, a percentile, or hourly night-time excess
   [roye2025-hot-nights-mortality]? Resolve: heat-stress-scientist (Leila) proposes; methodology-auditor reviews; owner decides.
5. **Do we weight or screen CMIP6 "hot models"** [hausfather2022-hot-models], or switch to global-warming-level framing?
   Resolve: statistician and methodology-auditor; owner decision.
6. **Which observational reference does NEX-GDDP-CMIP6 bias correction use, and how does that interact with our threshold?**
   Not read in this research. Resolve: evidence librarian retrieves the dataset technical note; climatologist reviews.
7. **What scenario and processing does Open-Meteo's Climate API apply to HighResMIP models?** Documentation host unreachable.
   Also unknown (round-a audit B1, M5): the **day boundary** of Climate API daily values (the step 10 `timezone=America/New_York` request gave values identical to the earlier no-timezone, GMT-labelled request, so the parameter had no visible effect), and the **forcing design** (coupled vs prescribed sea-surface temperature) of MRI_AGCM3_2_S.
   Resolve: a web-enabled research agent via the orchestrator reads open-meteo.com/en/docs/climate-api.
8. **Who could produce a formal attribution of a South Florida hot-night season?** Outside this team's capacity alone.
   Resolve: owner decides whether to seek an external partner; the app shows "no attribution study" meanwhile.
9. **Do station records confirm the county-cited rise in days >= 90 F (~84-85 to ~133 per year)?** Method not published.
   Resolve: climatologist with station data pulled by the pipeline (south-florida-case-study.md).

## Sources to add (for the evidence librarian)

- WMO Knowledge Hub, "WMO Climatological Normals" (https://community.wmo.int/site/knowledge-hub/programmes-and-initiatives/climate-services/wmo-climatological-normals), read 2026-12-10; used in docs/01 as an official URL.
- WMO-No. 1203 (2017) *WMO Guidelines on the calculation of climate normals* (named on the WMO page; not read).
- NEX-GDDP-CMIP6 technical note / dataset documentation (NASA), for the bias-correction reference (not read).
