---
name: census-survey-data
description: "Pull and use ACS 5-year tract data correctly, with margins of error, CV suppression, matching 2010 vs 2020 tract vintages, population-based crosswalks and ZCTA-tract mismatch handled. Apply to any ACS, SVI, CEJST or ZCTA join."
---

# Census and survey data

## Purpose
ACS tract values are survey estimates with sampling error, defined on a specific tract vintage, for a 5-year period. This
skill keeps all three facts attached to every number the Observatory uses (docs/research/dataset-inventory.md Family 3;
docs/research/data-quality-and-provenance.md).

## When to use
- Requesting ACS variables for Miami-Dade 12086, Broward 12011, Palm Beach 12099.
- Building or reviewing a vulnerability index or EJ layer from ACS, SVI or archived CEJST/EJScreen.
- Joining any 2010-vintage layer to 2020-vintage tracts, or ZCTA-level data to tracts.
- Deriving ratios, percentages or sums from ACS estimates.

## Inputs
- A Census API key, held server-side (pipeline secret), never in the PWA or in committed files. Data queries without a key
  return HTTP 302 to `missing_key.html`; metadata endpoints still work keyless (docs/research/api-inventory.md §7).
- The vintage: ACS 2020-2024 5-year is in the API; `/data/2025/acs/acs5.json` returned 404 on 2026-12-10.
- The variable list with paired `_M` MOE variables (max 50 variables per query).

## Procedure
1. Request, e.g. `https://api.census.gov/data/2024/acs/acs5?get=NAME,B01003_001E,B19013_001E,B19013_001M&for=tract:*&in=state:12+county:086,011,099&key=KEY`.
   Log the URL with `key=REDACTED`. Cache permanently by vintage (a released vintage never changes).
2. Parse: first row is the header, all values are strings. Convert annotation sentinels (-666666666, -999999999 and related) to null.
3. Label the period as "ACS 2020-2024 5-year", never "2024". Dollar values are in vintage-year dollars; CPI-adjust with a
   recorded base year before comparing vintages.
4. Compute CV = (MOE/1.645)/estimate (ACS MOEs are published at the 90% level; this is standard Census Bureau guidance,
   source [census2020-acs-general-handbook]). Suppress estimates with CV above 40%; show 30-40% with a warning (data-quality §5). These cut-offs are a project
   convention: the Census handbook gives no hard-and-fast rule for acceptable error.
5. Derived ratios and sums: propagate MOE with the Census Bureau approximation formulas (same source, step 8) and store
   `moe` in `tract_metrics`.
5a. Composite indices (owner: environmental-justice researcher): document each indicator, direction, transformation and
   weight; rerun with at least two alternative weightings and aggregation units and show how tract ranks move; carry
   MOE into the index; validate against local outcomes only with the epidemiologist (research gap 4); never present one
   index as "the" vulnerability (docs/research/environmental-justice.md, risk-and-resilience.md).
6. Vintage: join on 11-digit GEOID with matching vintage; 2020-vintage geometry for ACS 2020-2024. CEJST and SVI up to 2018
   are on 2010 tracts: use the Census 2010-to-2020 tract relationship file, allocating by population, not area.
7. ZCTA vs tract: ZCTAs do not nest in tracts or counties. Do not treat ZCTA values as tract values; allocate through a
   relationship file using population, record the method, and flag split units. SVI ZCTA files exist only for 2022.
8. Percentile indices: never average state-ranked with US-ranked SVI, or percentiles from different years; recompute from raw
   estimates (CDC warns percentiles are not comparable across years).

## Quality bar
- Every ACS number shown with its MOE or a CV-based warning; MOE propagated into indices (research-gaps.md, Tier 3).
- Vintage and period visible in the layer's provenance.
- Shared-input circularity noted when ACS is set against PLACES, SVI or CEJST.

## Common failure modes
- Dropping `_M` columns, or ranking tracts whose MOEs overlap as if ordered.
- Area-weighted 2010-to-2020 allocation.
- A keyless request silently returning the 302 HTML page, parsed as an empty result.
- Comparing 2010-based CEJST tracts with ACS 2020-2024 without a crosswalk or a temporal-mismatch flag.
- Statements about a resident from a tract estimate.

## Validate
- Row count per county and GEOID match rate reported; unmatched GEOIDs listed.
- Check that no value equals a sentinel and every estimate has its MOE.
- Spot-check one tract against data.census.gov.
- Statistician review of propagation and suppression; environmental-justice-researcher for index use.

## Knowledge
- docs/research/dataset-inventory.md (Census ACS, SVI, EJScreen/CEJST)
- docs/research/api-inventory.md §7, docs/research/data-quality-and-provenance.md
- docs/research/environmental-justice.md (ACS uncertainty, index weighting)
- docs/research/samples/data-sources/census-acs5-nokey.json, census-acs5-2024-variable-metadata.json
- docs/architecture/data-architecture.md (`geographies` keyed by vintage; `tract_metrics.moe`)
- knowledge/statistician/, knowledge/environmental-justice-researcher/, knowledge/data-pipeline-engineer/ (step 8)
