---
title: Research gaps, their owners and how they set priorities
agent: research-director
sources:
  - repo: docs/research/research-gaps.md, docs/research/research-charter.md, docs/roster/roster.json, docs/research/audits/intervention-grades-2026-12-10.md, docs/research/literature-review.md
  - id: "[nws-mfl2024-heat-criteria]"
  - id: "[muse2024-miami-lst-sat]"
summary: The tiered gap list mapped to owners and to what the Observatory itself can do, with the gaps in the research
  base that must close before Release 1.
related: [knowledge/research-director/methods/commissioning-a-research-question.md, docs/research/research-gaps.md]
---

# Research gaps and priorities

Miriam owns `research-gaps.md` and research priorities (roster). This note adds ownership and sequencing; the gap text
itself lives in `docs/research/research-gaps.md`.

## Tier 1 (limits what the app can say today)

| # | Gap (short) | Owner in roster | First step the app can take | Charter sub-question |
|---|---|---|---|---|
| 1 | No neighbourhood air-temperature or heat-index map; local evidence is mostly LST | Tomas `urban-climatologist` | Compare LST, ERA5 and station data by tract and season | 2 |
| 2 | No local heat-health exposure-response function | Ruth `environmental-epidemiologist` (writes DLNM template spec; Theo implements) | Reproducible DLNM / case-crossover template for authorised users | 4 |
| 3 | Humidity trade-off of canopy in a humid subtropical city | **No named owner** (urban-ecology, urban-climatology and atmospheric dossiers all raise it) | Canopy vs LST vs heat index side by side | 2, 5 |
| 4 | No validation of any vulnerability index against local outcomes | Ruth (data access, roster); Imani `environmental-justice-researcher` owns index design | User-adjustable weights with sensitivity display | 3, 4 |
| 5 | No outcome evaluation of Miami-Dade heat programmes | Amara `policy-programme-researcher` | Comparison-county design using the NWS threshold difference | 5 |

Why these are first: the summer LST to air-temperature decoupling in Miami-Dade [muse2024-miami-lst-sat] means every
LST-based inequality statement may not describe felt heat (gap 1, and gap 3 inherits it); the audit found no intervention
with measured air-temperature, heat-index or health evidence from the three counties (audit, cross-cutting finding 5).

Gap 5 has a natural experiment: NWS Miami applied lower experimental heat-alert criteria in Miami-Dade from 2023 and
Broward from July 2024 while Palm Beach kept 108/113 °F [nws-mfl2024-heat-criteria]. The app may support the design; it
must not assert a result.

## Tier 2 and 3

Tier 2 items (night-time climatology, ERA5 bias against MIA/FLL/PBI, multi-model hot-night projections, sea breeze, AC by
tract, compound heat-after-hurricane, cool roofs in Florida housing, pedestrian radiant load, heat-side gentrification,
metro outdoor workers, Florida dollar costs, death definitions) are documented now and researched later. Tier 3 are
methods contributions (MAUP sensitivity, ACS MOE propagation, the living PRISMA-style evidence map, RD around advisory
thresholds).

## Gaps in the research base (close before Release 1)

26 official URLs unreachable from the research session (citation-audit.md); 40+ sources with no abstract ("findings not
reviewed"); the Miami-Dade Extreme Heat Action Plan read to page 14 of 40; adaptation finance resting on one abstract.

## How to set priority

Rank by (1) how much the gap limits a claim the app wants to show now, (2) whether the app can produce the evidence
itself, (3) data access and governance (health data needs DUAs: Ruth), (4) cost against the platform budgets
(ADR-0002 pipeline in Actions; ADR-0010 Supabase Free). Record the ranking reasons in `research-gaps.md`.
