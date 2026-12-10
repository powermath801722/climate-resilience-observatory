---
title: How we build the data-table and text-summary alternative for every map and chart
agent: geospatial-viz-engineer
sources:
  - repo: docs/architecture/decisions/ADR-0003-map-stack-maplibre-static-tiles.md (accessibility bullet)
  - repo: .claude/skills/accessible-visualization/SKILL.md (steps 5-6)
  - {url: "https://developer.apple.com/design/human-interface-guidelines/charting-data", retrieved: "2026-12-10", institution: "Apple"}
  - {url: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html", retrieved: "2026-12-10", institution: "W3C WAI (summary)"}
summary: The table and summary are the primary accessible carriers of every finding, not an afterthought. Columns, sorting, captions, suppression text and summary-writing rules.
related: [knowledge/geospatial-viz-engineer/examples/legend_and_table.mjs, knowledge/ux-designer-apple-hig/methods/02-information-architecture.md]
---

# Data table and text summary

Apple HIG "Charting data" notes that when data only needs to be provided, not analysed, a scrollable, searchable,
sortable list or table may be better than a chart, and that a descriptive headline helps but "doesn't take the place of
accessibility labels". ADR-0003: the map is never the sole carrier of a finding.

## Table

| Rule | Detail |
|---|---|
| Columns | tract name, GEOID, value with units in header, uncertainty (MOE / CI / n obs), class text, flags, suppression reason |
| Caption | metric, units, time, source, release version |
| Headers | `<th scope="col">`; first cell of each row `<th scope="row">` |
| Sorting | user-sortable by value and name; announce sort via `aria-sort`; default value descending with suppressed rows last |
| Suppressed rows | listed, value cell "not shown", reason stated ("fewer than 3 clear observations") |
| Uncertain ranks | when MOEs overlap, do not show rank numbers; show value ± MOE |
| Find | a search/filter box for place names; filtering must not hide the count of rows filtered out |
| Size | ~1,477 pilot tracts: paginate or virtualise, but keep "download CSV" of the full table from the release |

## Text summary

- One paragraph, plain language, states the range and where the extremes are, the period, the data type and one key
  caveat. Example output: `examples/legend_and_table.output.txt`.
- No causal words for associations (cause, effect, impact, drives).
- Generated from the same data object as the table; never hand-typed numbers.
- For LST, always include "surface temperature, not air temperature".

## Charts

Same pairing: every chart gets `ariaLabel` and `ariaDescription` (Observable Plot, platform-limits.md section 5), a
summary and a table of the plotted values, including interval bounds.

## Limitations

- Whether a 1,477-row table with virtualisation is usable with VoiceOver and TalkBack is untested.

## How this applies to the Observatory

The table and summary are built from the same object as the legend and style, so the accessible path can never show different numbers from the map.
