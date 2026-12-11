---
title: Resources
route: /about/resources
page_spec: P25 (docs/product/page-specs.md)
status: draft, not published. A human publishes.
author: research-director (Miriam), 2026-12-11
revision: "3, 2026-12-11. Rev 3 after docs/research/audits/release1-content-recheck-2026-12-11.md RC14 (adds nws-heat-illness). Rev 1 after docs/research/audits/release1-content-audit-2026-12-11.md C18 (RS1) and A4 (heat-safety link). Rev 2 after docs/product/reviews/release1-flow-review-2026-12-11.md B-05: the '[Pending ...]' WCAG note moved to an HTML comment; no visible staff text remains."
depends_on: "[nws-heat-safety], [nws-heat-during] and [nws-heat-illness] must exist in bibliography.json before release (evidence-librarian). Owner confirms the MCP API descriptions; security engineer reviews those two links."
reviewers: methodology-auditor (Ingrid); environmental-epidemiologist (Ruth)
link_rules: "Every external link is labelled 'opens another site'. URLs are taken from docs/research/bibliography.json or docs/research/dataset-register.csv, or were given by the project owner; none was typed from memory. QA to run a link check before release."
---

# Resources

Official documents, the project's own files, and the data providers' pages. Links to other sites open another site.

## Heat safety (official guidance)

- **National Weather Service, Heat Safety Tips and Resources:**
  [weather.gov/safety/heat](https://www.weather.gov/safety/heat) (opens another site) [nws-heat-safety]. Who is
  most vulnerable to heat, with links to the NWS pages on heat alerts and on what to do during a heat wave.
- **National Weather Service, During a Heat Wave:**
  [weather.gov/safety/heat-during](https://www.weather.gov/safety/heat-during) (opens another site)
  [nws-heat-during]. How to stay safe during extreme heat.
- **National Weather Service, Heat Cramps, Exhaustion, Stroke:**
  [weather.gov/safety/heat-illness](https://www.weather.gov/safety/heat-illness) (opens another site)
  [nws-heat-illness]. Heat cramps, exhaustion and stroke: signs and first aid.

This is official guidance from the NWS, not a finding of this site. The Observatory has not graded whether following it
reduces harm.

## This project

- **Source code and research files:** [github.com/powermath801722/climate-resilience-observatory](https://github.com/powermath801722/climate-resilience-observatory) (opens another site)
- **MCP API:** [mcp-api.netlify.app](https://mcp-api.netlify.app/) (opens another site)
- **MCP API guide:** [mcp-api.netlify.app/guide](https://mcp-api.netlify.app/guide/) (opens another site)

<!-- Not for display (audit C18, RS1): these two links were listed at the project owner's request and have not been
opened or reviewed by the research team. Before release, the owner confirms a one-line description of each, and the
security engineer (Vera) reviews both external links. -->

### Key project documents (in the repository)

Each path below links to `https://github.com/powermath801722/climate-resilience-observatory/blob/main/<path>`.

| Document | What it is |
|---|---|
| `docs/research-governance.md` | How claims are graded, reviewed and published |
| `docs/research/scientific-uncertainty.md` | The binding rules on what the site may and may not say |
| `docs/research/research-gaps.md` | What the research does not yet answer |
| `docs/research/literature-review.md` | Synthesis of the research, with disagreements shown |
| `docs/research/bibliography.json` | Every source, with citation details and the findings read |
| `docs/research/evidence-register.csv` | Every research claim with its source and location |
| `docs/research/dataset-register.csv` | Every data source considered, with access, licence and limits |
| `docs/research/data-quality-and-provenance.md` | Rules for units, time zones, missing data and provenance |
| `docs/research/audits/` | Independent audits, including grades for interventions and the red-team review |
| `docs/architecture/decisions/` | Architecture decision records |
| `docs/expert-roster.md` | The team of AI agents, their jobs and reviewers |
| `docs/STATUS.md` | Current state of the project and decisions waiting for the owner |

## Data providers (official pages)

| Provider and product | Link |
|---|---|
| NOAA National Weather Service API (forecasts and alerts) | [weather.gov/documentation/services-web-api](https://www.weather.gov/documentation/services-web-api) |
| NWS Miami: experimental heat advisory and warning criteria (2024) | [weather.gov/mfl/HeatCriteriaChangeBroward2024](https://www.weather.gov/mfl/HeatCriteriaChangeBroward2024) [nws-mfl2024-heat-criteria] |
| NWS HeatRisk (experimental) | [wpc.ncep.noaa.gov/heatrisk](https://www.wpc.ncep.noaa.gov/heatrisk/) [nws-heatrisk] |
| NWS heat index equation | [wpc.ncep.noaa.gov/html/heatindex_equation.shtml](https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml) [nws-heat-index-equation] |
| NOAA NCEI U.S. Climate Normals (1991-2020) | [ncei.noaa.gov/products/land-based-station/us-climate-normals](https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals) [ncei-us-climate-normals-1991-2020] |
| NOAA NCEI Access Data Service (station records) | [ncei.noaa.gov/support/access-data-service-api-user-documentation](https://www.ncei.noaa.gov/support/access-data-service-api-user-documentation) |
| USGS Landsat Collection 2 surface temperature | [usgs.gov/landsat-missions/landsat-collection-2-surface-temperature](https://www.usgs.gov/landsat-missions/landsat-collection-2-surface-temperature) [usgs-landsat-c2-st-page] |
| USGS Landsat Collection 2 quality bands | [usgs.gov/landsat-missions/landsat-collection-2-quality-assessment-bands](https://www.usgs.gov/landsat-missions/landsat-collection-2-quality-assessment-bands) [usgs-landsat-c2-qa-bands] |
| Microsoft Planetary Computer, Landsat Collection 2 Level-2 | [planetarycomputer.microsoft.com/api/stac/v1/collections/landsat-c2-l2](https://planetarycomputer.microsoft.com/api/stac/v1/collections/landsat-c2-l2) [mpc-stac-landsat-c2-l2] |
| USGS / MRLC Annual National Land Cover Database | [mrlc.gov/data/project/annual-nlcd](https://www.mrlc.gov/data/project/annual-nlcd) |
| USDA Forest Service Tree Canopy Cover | [data.fs.usda.gov/geodata/rastergateway/treecanopycover](https://data.fs.usda.gov/geodata/rastergateway/treecanopycover/) |
| US Census Bureau ACS General Handbook (margins of error) | [census.gov/programs-surveys/acs/library/handbooks/general.html](https://www.census.gov/programs-surveys/acs/library/handbooks/general.html) [census2020-acs-general-handbook] |
| US Census Bureau API user guide | [census.gov/data/developers/guidance/api-user-guide.Query_Limits.html](https://www.census.gov/data/developers/guidance/api-user-guide.Query_Limits.html) |
| US Census Bureau TIGER/Line files | [census.gov/geographies/mapping-files/2025/geo/tiger-line-file.html](https://www.census.gov/geographies/mapping-files/2025/geo/tiger-line-file.html) |
| CDC PLACES, census tract data | [data.cdc.gov (PLACES census tract)](https://data.cdc.gov/500-Cities-Places/PLACES-Local-Data-for-Better-Health-Census-Tract-D/cwsq-ngmh) [cdc-places-2025-tract] |
| CDC/ATSDR Social Vulnerability Index | [atsdr.cdc.gov/place-health/php/svi/index.html](https://www.atsdr.cdc.gov/place-health/php/svi/index.html) [atsdr2024-svi] |
| FEMA National Risk Index data | [fema.gov/about/openfema/data-sets/national-risk-index-data](https://www.fema.gov/about/openfema/data-sets/national-risk-index-data) |
| Open-Meteo Historical Weather API (ERA5) | [open-meteo.com/en/docs/historical-weather-api](https://open-meteo.com/en/docs/historical-weather-api) [openmeteo-historical-api] |
| Open-Meteo Climate API | [open-meteo.com/en/docs/climate-api](https://open-meteo.com/en/docs/climate-api) [openmeteo-climate-api] |

All links in this table open another site. Source of the URLs: the bibliography records cited, or
`docs/research/dataset-register.csv` where no record id is shown.

## Archived federal tools (not used in Release 1)

| Tool | Status |
|---|---|
| EPA EJScreen | Removed by EPA on 5 February 2025, per archivists [edgi2025-ejscreen-removal]: [envirodatagov.org report](https://envirodatagov.org/epa-removes-ejscreen-from-its-website/) |
| CEJST | Taken offline in late January 2025, per archivists [edgi2025-cejst-removal]: [envirodatagov.org report](https://envirodatagov.org/trump-removes-access-to-cejst-our-new-coalition-restores-it/) |

## Accessibility standard

This site aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. What has been tested is on the
[Accessibility statement](/about/accessibility).

<!-- Staff note (not for display; flow review B-05): the qa-accessibility-engineer adds the W3C WCAG 2.2 link here from
a verified source. -->

## Contact

Questions or problems: [the project's GitHub issues page](https://github.com/powermath801722/climate-resilience-observatory/issues)
(opens another site). Posting there needs a free GitHub account, and issues are public, so please do not include
personal information.
