---
name: accessible-visualization
description: "Build maps and charts that carry metric, units, data type, place, time, uncertainty and source, use colour-vision-safe scales, and always ship a data table and text summary. Apply to every map layer, chart or legend in the app."
---

# Accessible visualization

## Purpose
Every map and chart in the Observatory must be scientifically labelled (the five labels in
docs/research/scientific-uncertainty.md §1) and usable without sight, colour perception or a mouse. The map is never the sole
carrier of a finding (ADR-0003); charts are always paired with a table and text summary (ADR-0008).

## When to use
- Adding or restyling a tract choropleth (MapLibre GL JS over static release files) or a chart (Observable Plot by default).
- Designing legends, colour scales, tooltips, layer toggles or "About this layer" panels.
- Reviewing a screen design that shows data.

## Inputs
- The layer's `provenance.json` fields (docs/research/data-quality-and-provenance.md §1): variable, units, source version,
  spatial unit, temporal coverage, uncertainty, status flags, licence and attribution.
- The data release version from `app_settings.current_data_release` and its manifest.
- The claim rules for the metric (scientific-uncertainty.md §2).

## Procedure
1. Label every view with the five labels: metric, data type, place and scale, time, uncertainty ("not quantified" if none).
   Name land surface temperature as LST, never "temperature" or "heat"; mark projections as ranges and observations as such.
2. Show units on axes and legends (temperatures stored in degC; convert for display only), the source with release, and
   the data release version. Display status badges (`experimental`, `model-based`, `archived-unofficial`).
3. Carry uncertainty: ACS-based layers show MOE or CV and flag unreliable tracts; show `flags` such as `cloud_contaminated`
   and `small_population` instead of hiding them.
4. Colour: use sequential scales for magnitude and diverging only around a meaningful midpoint; check for colour-vision
   deficiency; never encode information by colour alone (add patterns, labels or table values). Graphical objects and
   focus indicators need 3:1 contrast, text 4.5:1 (WCAG 2.2 AA).
5. Charts: set Observable Plot `ariaLabel` and `ariaDescription` on the plot and marks; write a one-paragraph text summary
   stating the main pattern in plain language and without causal wording for associations.
6. Maps: provide an equivalent sortable data table (GEOID, tract name, value, MOE, flags), keyboard-focusable controls, and
   the table as fallback when WebGL is unavailable. Show attribution for the basemap and data.
7. Risk views show hazard, exposure and vulnerability as separate layers; greening or cooling opportunity maps appear with
   displacement-risk context (research-governance.md §8).
8. Hand off for review: claim wording to the methodology auditor, accessibility to the qa-accessibility-engineer.

## Quality bar
- A screen-reader user can get every number and its labels from the table and summary alone.
- No view implies an individual-level fact from a tract value (ecological fallacy guard).
- The layer passes the scientific release gate: labels on every layer and chart (research-governance.md §7).

## Common failure modes
- LST shown with an air-temperature or "feels like" label; summer LST is not significantly related to air temperature in
  Miami-Dade (scientific-uncertainty.md §2).
- MOE dropped for ACS estimates; mixed tract vintages joined by GEOID without a crosswalk.
- Red-green diverging scales, or legend text that relies on colour names.
- Tooltip-only values that keyboard and touch users cannot reach.
- Words like "effect" or "impact" on cross-sectional associations.

## Validate
- axe scan of the page with zero violations; manual keyboard pass through map controls and table (accessibility-audit skill).
- A colour-vision-deficiency simulation screenshot and contrast measurements for the palette.
- Check list: five labels, units, source, release version, MOE or "not quantified", table, summary, attribution.

## Knowledge
- docs/research/scientific-uncertainty.md, docs/research/data-quality-and-provenance.md, docs/research-governance.md §7-8
- docs/architecture/decisions/ADR-0003-map-stack-maplibre-static-tiles.md, ADR-0008-testing-and-accessibility-gate.md
- docs/research/remote-sensing-gis.md, docs/research/environmental-justice.md
- knowledge/geospatial-viz-engineer/, knowledge/ui-designer-apple-liquid-glass/ (step 8)
- https://observablehq.com/plot/features/accessibility
- https://maplibre.org/maplibre-gl-js/docs/
- https://www.w3.org/TR/WCAG22/
