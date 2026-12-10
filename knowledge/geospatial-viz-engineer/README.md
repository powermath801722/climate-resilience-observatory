# Knowledge: geospatial-viz-engineer (Juno)

Who uses it: Juno, before building or changing any map layer, legend, chart or table. Deeper than the preloaded skills
(accessible-visualization, gis-analysis, automated-testing, claim-rules); read on demand.

Last updated: 2026-12-10 (step 8).

## Reading order

1. `docs/04-layer-labelling-contract.md`: what every view must show and how each layer family is worded.
2. `docs/01-maplibre-gl-js-basics.md`: v6 ESM setup, CSP, expressions, feature-state join, WebGL fallback.
3. `docs/03-colour-scales-colour-vision-safe.md`: sequential vs diverging, CVD rules, engineering checks.
4. `docs/02-pmtiles-static-tiles.md`: when and how to switch to PMTiles; hosting checklist.
5. `methods/01-building-a-tract-choropleth.md`, `methods/02-data-table-and-text-alternative.md`.
6. `examples/` (run them), `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| What labels must this layer show, and what words are forbidden? | docs/04 |
| How do I join metric values to tracts without reloading geometry? | docs/01 section 3, examples/choropleth_style.mjs |
| What if WebGL fails? | docs/01 section 4, methods/01 step 9 |
| Sequential or diverging? Is this palette OK for colour-blind users? | docs/03 (palette itself: Sable) |
| When do we move to PMTiles and what must the host do? | docs/02 |
| What goes in the table and summary? | methods/02, examples/legend_and_table.mjs |
| What is unresolved? | open-questions.md |

## Examples (Node 22, no dependencies, SYNTHETIC data)

```
node knowledge/geospatial-viz-engineer/examples/legend_and_table.mjs    # legend + table HTML + 23 checks
node knowledge/geospatial-viz-engineer/examples/choropleth_style.mjs   # MapLibre style JSON agreeing with the legend
```

Outputs: `*.output.txt`, plus `legend_and_table.example.html` (generated HTML fragment).
