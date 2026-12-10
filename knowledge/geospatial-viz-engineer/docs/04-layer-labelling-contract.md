---
title: Layer labelling contract - metric, data type, place, time, uncertainty, source on every view
agent: geospatial-viz-engineer
sources:
  - repo: docs/research/scientific-uncertainty.md sections 1, 2 and 4
  - repo: docs/research/data-quality-and-provenance.md sections 1, 5 and 6
  - repo: docs/research-governance.md sections 7 and 8
  - id: [muse2024-miami-lst-sat]
  - id: [venter2021-crowdsourced-cuhi]
  - id: [benz2021-surface-heat-race-class]
  - id: [vanderbles2020-trust]
summary: The fields every map layer and chart must show, where each comes from in the provenance sidecar, and the layer-specific wording rules (LST, reanalysis, ACS, PLACES, projections, NWS alerts) that the release gate checks.
related: [knowledge/geospatial-viz-engineer/methods/01-building-a-tract-choropleth.md, knowledge/data-pipeline-engineer/docs/02-provenance-sidecar-and-manifest.md]
---

# Layer labelling contract

## 1. Fields on every view (scientific-uncertainty.md section 1 + data-quality-and-provenance.md section 1)

| Shown as | Sidecar field(s) | Example (wording owned by scientists) |
|---|---|---|
| Metric + units | `quantity_kind`, `variable`, `units` | "Land surface temperature (LST), °C" |
| Data type | `variable_kind`, `source_version` | "Satellite retrieval (Landsat 8/9 C2 L2)" |
| Place and scale | `spatial_unit`, `geography_vintage` | "Mean over tract (2020 tracts), not population-weighted" |
| Time | `temporal_coverage`, `temporal_aggregation`, `time_zone` | "Clear-sky scenes, Jun-Aug 2024, late-morning overpass (about 11:43-11:55 EDT)" |
| Uncertainty | `uncertainty`, per-tract `moe`/`ci_*`/`n_obs`, `flags` | "RMSE about 2.2-2.3 K at non-urban sites; urban error not quantified" or "not quantified" |
| Source and release | `source_ids`, `attribution`, `licence`, release version | "USGS Landsat via Planetary Computer; release 2026.12.1" |
| Status badges | `status_flags` | `experimental`, `model-based`, `archived-unofficial`, `preliminary` |

Uncertainty is shown **next to** the value, not in a footnote (scientific-uncertainty.md section 6). Numeric ranges cost
little trust compared with verbal hedges [vanderbles2020-trust].

## 2. Wording rules by layer family

| Layer | Must say | Must not say | Evidence |
|---|---|---|---|
| LST | "land surface temperature", clear-sky, overpass time | "temperature", "heat you feel", "air temperature" | Miami-Dade summer LST not significantly related to air temperature [muse2024-miami-lst-sat]; satellite SUHI about six times canopy UHI in European cities [venter2021-crowdsourced-cuhi] |
| Reanalysis / Open-Meteo / POWER | grid size; "regional value" | tract-level variation | data-quality-and-provenance.md section 3 |
| ACS | period "2020-2024 5-year", MOE, CV flag | "2024" alone; ranks of overlapping MOEs as ordered | census-survey-data skill |
| PLACES | "model-based estimate", BRFSS year | observed prevalence; programme evaluation | dataset-inventory.md |
| Projections | range across models and scenarios, ensemble size | a single run as "the forecast" | scientific-uncertainty.md section 4 |
| Composite indices (SVI, NRI) | ranking scope (state/US), year | probability of harm | scientific-uncertainty.md section 4 |
| NWS alerts | issuing office, issued/expires times | archive beyond 7 days unless we logged it | api-inventory.md |
| Equity overlays | association language | effect, impact, caused | [benz2021-surface-heat-race-class] limitations; scientific-uncertainty.md section 2 |
| Greening/cooling opportunity | displacement-risk context alongside | — | research-governance.md section 8 |

## 3. Interaction rules

- A tapped/clicked tract shows a panel with the same five labels, the value with uncertainty, flags, and a link to the
  layer's methods page; nothing appears only in a hover tooltip (keyboard and touch users cannot hover).
- No view states or implies a fact about a resident, household or building (research-governance.md section 8). Place
  search results say "the tract containing this point", never "your home".
- Risk views keep hazard, exposure and vulnerability as separate layers.

## Limitations

- The exact on-screen strings are the scientists' and Wren's; this contract fixes which fields must be present.
- How much label text fits on a phone legend without truncation is untested.

## How this applies to the Observatory

The legend component should refuse to render (and the test should fail) when any field in section 1 is missing; the
example `legend_and_table.mjs` shows the checks.
