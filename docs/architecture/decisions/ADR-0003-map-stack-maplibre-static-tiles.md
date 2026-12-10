# ADR-0003: Map stack is MapLibre GL JS over static, versioned tract files (PMTiles when scale requires)

- Status: accepted (proposed 2026-12-10)
- Amended by: [ADR-0014](ADR-0014-data-release-contract.md) (proposed 2026-12-10: display geometry versioned per geography vintage, not per release). Until accepted, this ADR stands unchanged.

## Context
The app shows tract-level choropleths for three counties now and other regions later, must work offline-ish as a PWA, must be
accessible, and has no budget for a commercial map API. Candidates: MapLibre GL JS (open-source TypeScript, WebGL rendering of
vector tiles), Leaflet (open-source, about 40 KB of JS, raster/GeoJSON oriented), and tile delivery as either GeoJSON files, PMTiles
archives (single file read with HTTP Range Requests), or a tile server.

## Decision
- Renderer: **MapLibre GL JS**.
- Data: for the pilot, simplified tract GeoJSON (or FlatGeobuf) per release, joined client-side to metrics CSV/JSON by GEOID.
  Move to **PMTiles** when a region's geometry exceeds a few MB or when adding block groups/rasters, hosted on a static host that
  supports HTTP Range requests (to be verified for the chosen host).
- Basemap: an open basemap (e.g. Protomaps PMTiles or another open style) chosen by the front-end agent; attribution displayed.
- Accessibility: every map view has an equivalent sortable data table and text summary; colour scales checked for colour-vision
  deficiency; keyboard focusable controls; no information only by colour. Map is never the sole carrier of a finding.

## Consequences
- No per-request tile costs; tiles are versioned with the data release, preserving provenance.
- WebGL required; provide the table view as a fallback when WebGL is unavailable.
- PMTiles in a public bucket can be downloaded whole; acceptable because outputs are public by design.

## Alternatives
- Leaflet + GeoJSON: smaller and simpler, adequate for one region; less suited to vector tiles at multi-region scale. Viable fallback.
- Tile server (e.g. PostGIS-backed vector tiles from functions): adds compute per request against Netlify/Supabase limits; rejected.
- Commercial map SDKs: cost and licence lock-in; rejected.

## Sources (retrieved 2026-12-10)
- https://maplibre.org/maplibre-gl-js/docs/
- https://docs.protomaps.com/pmtiles/
- https://docs.protomaps.com/guide/security-privacy
- https://leafletjs.com/
