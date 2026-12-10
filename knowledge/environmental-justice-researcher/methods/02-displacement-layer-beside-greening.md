---
title: Specifying the displacement-risk layer shown beside greening maps
agent: environmental-justice-researcher
sources:
  - id: anguelovski2019-green-climate-gentrification
  - id: davenport2026-climate-gentrification-gwr
  - id: keenan2018-climate-gentrification-miami
  - id: tedesco2022-climate-gentrification-index
  - {url: "https://www.census.gov/content/dam/Census/library/publications/2020/acs/acs_general_handbook_2020_ch07.pdf", retrieved: "2026-12-10", institution: "U.S. Census Bureau"}
summary: "How we build the displacement-pressure context layer the roster assigns to this role: indicators of susceptibility and of change, non-overlapping ACS periods with significance tests, two scales, and labels that forbid prediction."
related: [docs/05-displacement-climate-gentrification-miami.md, methods/01-index-sensitivity-protocol.md, docs/research/urban-ecology.md]
---

# Displacement-risk layer (context, not prediction)

## Purpose

Let a user looking at a greening or canopy-priority map see, beside it, where displacement pressure may already exist,
so equity-targeted greening is not presented without its known risk [anguelovski2019-green-climate-gentrification].

## Steps

1. **Two indicator groups, shown separately (do not collapse into one score by default).**
   - *Susceptibility* (ACS 5-year, latest vintage): renter share, cost-burdened renters, low income, households with
     limited English. Each with MOE.
   - *Change* (non-overlapping ACS 5-year periods 2010-2014 vs 2015-2019 vs 2020-2024, which share no year, crosswalked to 2020 tracts by
     population): change in median rent, median household income (CPI-adjusted, base year recorded), share with a
     bachelor's degree, and population by race/ethnicity. A change is flagged only if the Census significance test passes
     (|difference| / sqrt(SE1² + SE2²) > 1.645; handbook ch. 7); otherwise "no detectable change".
2. **Published context:** mark tracts named in published Miami studies with the study id and its framing (flood/elevation)
   [keenan2018-climate-gentrification-miami] [davenport2026-climate-gentrification-gwr]. Show [tedesco2022-climate-gentrification-index]
   only as "another index", with docs/01 caveats.
3. **Two scales** (tract and block group or tract clusters); say when results differ (scale dependence is documented
   [davenport2026-climate-gentrification-gwr]).
4. **If a combined score is requested**, run methods/01 in full and show it as an optional view.
5. **Provenance:** vintages, crosswalk file, CPI series and base year, test level.

## Labels

- Layer title: "Displacement pressure indicators (context)".
- Required text: "Area indicators of susceptibility and recent change. They do not predict whether a greening project will
  cause displacement, and they say nothing about any household. Miami research on climate gentrification concerns
  flooding and elevation, not heat."

## Open design choices (owner decisions, via orchestrator)

Whether to show a combined score at all; which change threshold beyond statistical significance counts as material.
