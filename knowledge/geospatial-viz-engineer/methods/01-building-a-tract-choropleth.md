---
title: How we build a tract choropleth layer
agent: geospatial-viz-engineer
sources:
  - repo: docs/architecture/decisions/ADR-0003-map-stack-maplibre-static-tiles.md; ADR-0008-testing-and-accessibility-gate.md
  - repo: docs/architecture/research-pipeline.md section 5 (outputs consumed by the app)
  - {url: "https://maplibre.org/maplibre-style-spec/expressions/", retrieved: "2026-12-10", institution: "MapLibre"}
summary: Ordered steps from a release manifest to a tested, labelled choropleth with legend, table, summary and fallback.
related: [knowledge/geospatial-viz-engineer/examples/choropleth_style.mjs, knowledge/geospatial-viz-engineer/examples/legend_and_table.mjs]
---

# Building a tract choropleth

1. **Load the release.** Read `app_settings.current_data_release`, fetch `releases/<version>/manifest.json`, then the
   tract geometry and the metric file it lists (research-pipeline.md section 5). Show the release version in the view.
2. **Read the sidecar.** Pull the five labels, units, source, status flags and uncertainty fields. If any is missing,
   show the table with an "incomplete metadata" banner and do not draw the layer (fail closed).
3. **Get breaks from the layer spec**, not from the data on the fly. Breaks and midpoint are set by the owning scientist
   and stored with the layer; computing quantiles per view makes colours mean different things on different days.
4. **Build style + legend + table from one object** (breaks, palette, labels). Unit tests assert they agree.
5. **Join values with `setFeatureState`** keyed by GEOID (`promoteId: 'GEOID'`); null/suppressed values stay
   transparent with a hatch overlay and a reason in the table.
6. **Vintage check.** The geometry vintage in the manifest must equal the metric's `geography_vintage`; otherwise stop
   and report (a 2010-tract metric on 2020 geometry is silently wrong).
7. **Coarse inputs never become a choropleth.** If `spatial_support=coarse`, render as a single regional value card,
   not tract fills (data-quality-and-provenance.md section 6).
8. **Accessibility wiring:** table and text summary present in the DOM (not only on demand), map container has an
   accessible name naming the layer and release, controls keyboard-operable with visible focus, pan buttons as a
   non-drag alternative (WCAG 2.2 SC 2.5.7), targets at least 24x24 CSS px (SC 2.5.8).
9. **Fallback:** catch `GPUInitializationError` at construction and on the `error` event; switch to table + summary.
10. **Tests (ADR-0008):** unit (style/legend/table agreement, label completeness, suppression), Playwright + axe on the
    page, keyboard pass, a CVD simulation screenshot, and a WebGL-disabled run showing the table. Report which ran.
11. **Review:** Sable (visual), Quinn (accessibility); claim wording to the methodology auditor via the orchestrator.

## What not to do

- Do not normalise colours per viewport or per county unless the scientist specified it and the legend says so.
- Do not animate between periods by default (reduced motion; and it implies a trend the data may not support).
- Do not put LST and air temperature on the same colour ramp.

## Limitations

No real release exists yet; steps were checked only against SYNTHETIC data in the examples, and no browser render or CVD simulation has been done.

## How this applies to the Observatory

Every layer in the app follows these steps; a layer that fails step 2 or step 6 ships as a table with a metadata warning instead of a map.
