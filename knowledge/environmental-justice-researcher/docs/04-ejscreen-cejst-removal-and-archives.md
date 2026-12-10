---
title: EJScreen and CEJST removal (2025) and how to use the archives
agent: environmental-justice-researcher
sources:
  - id: edgi2025-ejscreen-removal
  - id: edgi2025-cejst-removal
  - id: pedp2025-ejscreen-reconstruction
  - id: pedp2025-cejst-reconstruction
  - id: epa2024-ejscreen-dataverse
  - id: nasem2024-ej-geospatial-tools
  - id: mullen2023-ejscreen-tribes
  - id: atsdr2024-svi
summary: Archivists (EDGI, PEDP) document EJScreen's removal from epa.gov on 5 Feb 2025 and the end of White House access to CEJST v2 on 22 Jan 2025. Use only documented archives, frozen and flagged, with checksums; CEJST is on 2010 tracts and excludes race by design.
related: [docs/research/environmental-justice.md, docs/research/data-quality-and-provenance.md, .claude/skills/data-provenance/SKILL.md]
---

# EJScreen and CEJST: removal and archives

## 1. What is verifiable (and by whom)

| Tool | Event | Source | Who says so |
|---|---|---|---|
| EPA EJScreen v2.3 | Pages, mapper and download removed 5 Feb 2025; `ejscreen.epa.gov` unresolvable by 6 Feb 2025; Wayback snapshots linked | [edgi2025-ejscreen-removal] | EDGI (non-governmental monitor) |
| EPA EJScreen | Public access discontinued 5 Feb 2025; initial reconstruction of v2.3; links to Dataverse data and a clone of EPA GitHub repositories | [pedp2025-ejscreen-reconstruction] | PEDP (archivists) |
| EJScreen data | Block-group EJ (2-factor) and supplemental (5-factor) indexes on Harvard Dataverse | [epa2024-ejscreen-dataverse] | Third-party archive |
| CEQ CEJST v2 (Dec 2024) | White House access discontinued 22 Jan 2025; re-created v2 with code | [pedp2025-cejst-reconstruction] | PEDP |
| CEJST | Unofficial copy available within three days; CEJST excluded race by design | [edgi2025-cejst-removal] | EDGI |
| CDC/ATSDR SVI | Online; court-order restoration banner (29 Jan 2025 version) | [atsdr2024-svi] | Agency page |

Dates are as reported by archivists, not agencies. **Not verified:** the agencies' stated rationale; whether EPA has
republished any part of EJScreen; whether any official successor exists. Re-check before any public statement
("as of [date], per [source]").

## 2. Construction facts that matter for use

- **CEJST** works at tract level and excluded race by design [edgi2025-cejst-removal]; its tracts are 2010 vintage, so joins to
  ACS 2020-2024 need the 2010-to-2020 relationship file allocated by population (census-survey-data skill; data-quality section 6).
- **EJScreen** is block-group level and frozen at v2.3 [pedp2025-ejscreen-reconstruction]; documented gaps for Tribal lands
  [mullen2023-ejscreen-tribes] (not material for the pilot counties, but relevant on expansion).
- NASEM's consensus report sets the bar for EJ tools: objectives and concepts first, then indicator selection and
  integration, robustness assessment, community engagement, validation, full documentation [nasem2024-ej-geospatial-tools].
  Neither archived tool can now be updated to meet new findings.

## 3. How we use the archives

1. Use only an archive with a documented provenance chain (Dataverse DOI, PEDP repository); record mirror URL, retrieval
   date and SHA-256 of each file (data-quality-and-provenance.md sections 1 and 7).
2. Flag the layer `archived-unofficial`; never label it current (data-quality section 5, "Discontinued sources").
3. Compare one or more values against a Wayback snapshot of the original EPA/CEQ output where possible; record the check.
4. Show the frozen date on screen ("EJScreen v2.3 as archived; EPA access ended 5 Feb 2025 per EDGI").
5. Do not combine archived percentiles with recomputed ones or with other years (data-quality section 6).

## Limitations

The archive sources are non-governmental; their reconstruction may differ from the federal original in ways not
documented. No checksum comparison against an original federal download has been done in this project.

## How this applies to the Observatory

Archived EJ layers can appear as context, clearly badged, beside our own transparent index; they are never the basis of a
ranking without the sensitivity display in methods/01. The app may state the removals with dates and archivist sources
(scientific-uncertainty.md section 3, last bullet).
