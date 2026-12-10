# Open questions: environmental-justice-researcher

Last updated 2026-12-10. Each question names who could resolve it. Do not paper over these in public text.

1. **Which heat-specific indicators belong in a South Florida index, and with what weights?** AC affordability, outage
   exposure, outdoor work and mobile homes are argued to matter here (south-florida-case-study.md), but data are missing.
   Resolve: environmental-economist (energy burden, AC data), infrastructure-resilience-engineer (outages), owner (weights
   are a value choice).
2. **Does any index track local heat-health outcomes?** Requires county ED or mortality data under a DUA.
   Resolve: environmental-epidemiologist (data access, outcome model), statistician.
3. **Do HOLC maps exist for Miami, and what share of today's tracts do they cover?** Not verified this session.
   Resolve: evidence-librarian (Mapping Inequality source record).
4. **Is the SVI's current variable list and ranking procedure what docs/01 describes?** Confirm from ATSDR technical
   documentation before reproducing in the pipeline. Resolve: evidence-librarian, data-pipeline-engineer.
5. **Has EPA or CEQ republished EJScreen/CEJST, or stated a rationale?** Resolve: evidence-librarian (re-check official
   sites and EDGI/PEDP), dated record.
6. **Should the displacement layer ever show a combined score?** Owner decision, via orchestrator (methods/02).
7. **How big are air-temperature (not LST) disparities between pilot neighbourhoods?** Resolve: urban-climatologist,
   heat-stress-scientist (sensor and station work, research-gaps.md Tier 1 gap 1).
8. **What do Tate 2012 and Spielman et al. 2020 actually report?** Resolve: evidence-librarian (full text).

## Sources to add (for the evidence librarian)

Verified this session (fetched 2026-12-10 via Firecrawl; census.gov not reachable by WebFetch here):

- **U.S. Census Bureau. Understanding and Using American Community Survey Data: What All Data Users Need to Know.**
  September 2020. Landing page: https://www.census.gov/programs-surveys/acs/library/handbooks/general.html
  (page last revised 1 May 2025). Needed so the census-survey-data skill can cite CV = (MOE/1.645)/estimate.
  - Chapter 7, Understanding Error and Determining Statistical Significance:
    https://www.census.gov/content/dam/Census/library/publications/2020/acs/acs_general_handbook_2020_ch07.pdf
    (MOE at 90% confidence; SE = MOE/1.645; CV = SE/estimate × 100; no hard-and-fast acceptable-error rule; significance test).
  - Chapter 8, Calculating Measures of Error for Derived Estimates:
    https://www.census.gov/content/dam/Census/library/publications/2020/acs/acs_general_handbook_2020_ch08.pdf
    (MOE formulas for sums, proportions, ratios; approximations ignore covariance).
  Suggested ids: `census2020-acs-handbook-general`, with chapters cited by page or as `census2020-acs-handbook-ch07`/`-ch08`.

Not yet verified (candidates to find and verify):

- ATSDR SVI technical documentation for the current release (variable list, ranking steps, FL-ranked vs US-ranked files).
- Mapping Inequality (HOLC polygons) data source and licence.
- Census ACS "Worked Examples for Approximating Margins of Error" and Variance Replicate Tables pages (referenced in ch. 7-8).
- Peer-reviewed work on heat-side (greening-driven) displacement in US Sun Belt cities.
