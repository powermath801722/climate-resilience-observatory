---
title: MapLibre GL JS basics for the Observatory map
agent: geospatial-viz-engineer
sources:
  - {url: "https://maplibre.org/maplibre-gl-js/docs/", retrieved: "2026-12-10", institution: "MapLibre (quickstart shows v6.21.0)"}
  - {url: "https://maplibre.org/maplibre-style-spec/expressions/", retrieved: "2026-12-10", institution: "MapLibre"}
  - {url: "https://maplibre.org/maplibre-gl-js/docs/examples/create-a-hover-effect/", retrieved: "2026-12-10", institution: "MapLibre"}
  - {url: "https://maplibre.org/maplibre-gl-js/docs/examples/check-if-webgl-is-supported/", retrieved: "2026-12-10", institution: "MapLibre"}
  - repo: docs/architecture/decisions/ADR-0003-map-stack-maplibre-static-tiles.md
  - repo: docs/architecture/deployment-architecture.md section 4 (CSP)
summary: What MapLibre GL JS v6 is, how it is installed (ESM only, worker URL), the CSP directives it needs, the style expressions used for a choropleth (step, case, feature-state, typeof), how to join metrics by GEOID with feature-state, and how to fall back to the table when WebGL fails.
related: [knowledge/geospatial-viz-engineer/docs/02-pmtiles-static-tiles.md, knowledge/geospatial-viz-engineer/examples/choropleth_style.mjs]
---

# MapLibre GL JS basics

## 1. What it is (maplibre.org docs, 2026-12-10)

- A TypeScript library that renders interactive maps from vector tiles with **WebGL**; appearance is controlled by a
  style document defined by the MapLibre Style Spec.
- **v6 ships as ES modules only** (`maplibre-gl.mjs`). With a bundler you set the worker URL explicitly, e.g. for Vite
  `import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'; setWorkerUrl(workerUrl);`. Upgrading
  from v5 has a migration guide (not read here).
- The CSS (`maplibre-gl/dist/maplibre-gl.css`) is required for popups, markers and controls.
- Docs quickstart pins `maplibre-gl@^6.21.0` (version seen 2026-12-10; pin our own exact version in the lockfile).

## 2. Content Security Policy

The docs state MapLibre requires `worker-src 'self'` and `img-src data: blob: 'self'`. Under a strict CSP that disallows
`blob:` in `worker-src`, call `setWorkerUrl('/path/to/maplibre-gl-worker.mjs')` with a same-origin file. Our
deployment-architecture.md section 4 plans a strict CSP with `connect-src` limited to the Supabase project: tile/release
files served from our own origin fit that; any external basemap host would need adding (security-engineer decision).

## 3. Expressions we use (Style Spec, 2026-12-10)

| Expression | Syntax | Use here |
|---|---|---|
| `step` | `["step", input, output_0, stop_1, output_1, ...]`; stop inputs must be numeric literals in strictly ascending order; returns the output of the stop just less than the input, or `output_0` below the first stop | classed choropleth |
| `interpolate` | continuous ramps | avoid for the main choropleth: classes must match legend text exactly |
| `case` | `["case", cond_1, out_1, ..., fallback]` | transparent fill for missing values; selected outline |
| `feature-state` | `["feature-state", name]`; returns null if unset; usable only in paint properties that support data-driven styling | client-side join of metric values; hover/selected state |
| `typeof` | `["typeof", value]` returns a type string | test `== "number"` before classing |
| `coalesce` | first non-null | fallbacks |

**feature-state identity rule:** without `source.promoteId`, features are identified by their `id`, which must be an
integer or integer-castable string. GEOIDs are 11-digit strings with leading zeros, so set `promoteId: 'GEOID'` on the
source. The hover example uses `map.setFeatureState({source, id}, {hover: true})`.

## 4. WebGL failure

The docs example wraps `new maplibregl.Map(...)` in `try/catch` for `maplibregl.GPUInitializationError`, and also
listens for the `error` event because a lost-and-restored context can fail later. ADR-0003 requires the table view as the
fallback. So: on either failure, hide the canvas, show the data table and text summary, and announce the change politely.

## 5. Accessibility facts we could not confirm from the pages read

The fetched pages did not document keyboard handlers, ARIA roles for the canvas, or screen-reader behaviour of
controls. Treat the canvas as non-accessible and give every finding a non-map path (table, summary, place search).
Verify keyboard pan/zoom behaviour by testing, not by assumption (open-questions.md).

## Limitations

- Map class API page was read only as a summary; option names beyond those quoted above are unverified.
- Exact boundary behaviour of `step` when input equals a stop is described in words only; test it (open question).

## How this applies to the Observatory

Geometry comes once per release; metrics are applied with `setFeatureState` keyed by GEOID, so switching metric or period
does not reload geometry. Breaks and colours are defined once and fed to both the style and the legend
(`examples/choropleth_style.mjs` checks they agree).
