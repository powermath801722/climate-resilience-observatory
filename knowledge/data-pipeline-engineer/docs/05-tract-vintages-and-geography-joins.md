---
title: Tract vintages, GEOID joins and coarse-grid handling
agent: data-pipeline-engineer
sources:
  - repo: docs/research/data-quality-and-provenance.md sections 3, 4 and 6
  - repo: docs/research/dataset-inventory.md (Census ACS and TIGER/Line, CDC PLACES, SVI, CEJST)
  - repo: .claude/skills/census-survey-data/SKILL.md
  - repo: docs/architecture/data-architecture.md section 3 (geographies keyed by geoid + vintage)
  - {url: "https://www.census.gov/geographies/reference-files/time-series/geo/relationship-files.2020.html", retrieved: "2026-12-10", institution: "US Census Bureau (read as a page summary; lists 2020 census tract relationship files to earlier censuses)"}
  - id: [census2023-acs5-south-florida]
  - id: [cdc-places-2025-tract]
summary: The vintage of every tract layer, which joins are safe on GEOID alone, which need the Census relationship file, and how coarse grids and stations attach to tracts without pretending to vary between them.
related: [knowledge/data-pipeline-engineer/docs/02-provenance-sidecar-and-manifest.md, .claude/skills/gis-analysis/SKILL.md]
---

# Tract vintages and geography joins

The census-survey-data skill covers the ACS rules (MOE, CV suppression, crosswalk by population). This note is the
pipeline's lookup of **which vintage each source is on** and what the join step must do.

## 1. Vintage of each tract-level source (from dataset-inventory.md)

| Source | Geography vintage | Data period label to use | Join to 2020 tracts |
|---|---|---|---|
| ACS 5-year 2020-2024 (API vintage `2024`) | 2020 tracts | "ACS 2020-2024 5-year", never "2024" | direct on 11-digit GEOID |
| TIGER/Line 2025 tracts (released 2025-09-23) | 2020-based tract codes (confirm in file metadata) | file name + release date | geometry source; use cartographic boundary files for display |
| CDC PLACES 2025 release (`cwsq-ngmh`) | 2020 tracts (1,477 pilot tracts observed) | "PLACES 2025 release (BRFSS 2023 data)" | direct; model-based flag |
| SVI 2022 | built on ACS 2018-2022, 2020 tracts | "SVI 2022 (FL-ranked)" or US-ranked, never mixed | direct |
| SVI ≤ 2018 | 2010 tracts | year | relationship file, allocate by population |
| CEJST (unofficial mirror) | 2010 tracts | "archived, unofficial mirror" | relationship file + temporal-mismatch flag |
| NRI v1.20 | tract and county (vintage to confirm from file) | "NRI v1.20 (Dec 2025)" | confirm before join |

The Census Bureau's relationship-files page (fetched 2026-12-10, summary only) lists 2020 census tract relationship
files for comparing with earlier censuses; the exact file name and columns were not read and must be confirmed when the
crosswalk step is written.

## 2. Join rules the pipeline enforces

1. `geographies` primary key is `(geoid, vintage)` (data-architecture.md). Every `tract_metrics` row carries `vintage`.
2. Refuse a join when source vintage ≠ target vintage unless a crosswalk step ran; record the crosswalk file and its
   SHA-256 in the manifest.
3. Crosswalks allocate by **population**, not area (data-quality-and-provenance.md section 6).
4. ZCTA data never becomes tract data without an allocation step and a split-unit flag (census-survey-data skill).
5. Percentile indices from different rankings or years are never averaged (section 6).
6. Record each layer's period; flag joins whose periods differ by more than 3 years.

## 3. Coarse grids and stations

| Input | Native support | Allowed tract treatment |
|---|---|---|
| ERA5 / Open-Meteo historical | 0.25 deg (~25 km) or 0.1 deg | regional covariate tagged `spatial_support=coarse`; never on a tract choropleth |
| NASA POWER | 0.5 x 0.625 deg meteorology | same |
| CMIP6 (Open-Meteo climate) | downscaled 10 km | same; plus model spread |
| GHCN-Daily airport stations | point | regional temporal signal and validation only |
| Landsat C2 L2 ST | 30 m (native UTM 17N, EPSG:32617) | area-weighted zonal mean in EPSG:5070 (or 32617 for pilot-only raster work), water excluded, report SD and n pixels |

## 4. CRS checklist (data-quality-and-provenance.md section 3)

Store vectors in EPSG:4326; compute areas in EPSG:5070; record native CRS (Landsat 32617, NLCD/TCC CONUS Albers, TIGER
EPSG:4269). Resampling: nearest for categorical, average for continuous when coarsening; never upsample coarse grids.

## Limitations

- TIGER 2025, NRI and SVI files were not fetched (hosts not on the allowlist), so their exact vintage fields are from
  documentation pages, not file inspection.
- The relationship-file page was read only as a summary.

## How this applies to the Observatory

The join step should be a pure function `(source_layer, target_vintage) -> (joined, flags)` that raises on a vintage
mismatch without crosswalk, so the rule is tested, not remembered.
