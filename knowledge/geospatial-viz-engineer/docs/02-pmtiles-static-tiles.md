---
title: PMTiles and static, versioned tiles
agent: geospatial-viz-engineer
sources:
  - {url: "https://docs.protomaps.com/pmtiles/", retrieved: "2026-12-10", institution: "Protomaps"}
  - {url: "https://docs.protomaps.com/pmtiles/maplibre", retrieved: "2026-12-10", institution: "Protomaps"}
  - {url: "https://docs.protomaps.com/guide/security-privacy", retrieved: "2026-12-10", institution: "Protomaps"}
  - repo: docs/architecture/decisions/ADR-0003-map-stack-maplibre-static-tiles.md
  - repo: docs/architecture/data-architecture.md section 6
summary: When to move from GeoJSON to PMTiles (ADR-0003), how PMTiles works (single read-only archive read by HTTP Range requests), how to wire it into MapLibre, and the hosting checks (public download, HTTPS, CORS, CSP, SRI).
related: [knowledge/geospatial-viz-engineer/docs/01-maplibre-gl-js-basics.md, knowledge/pwa-mobile-engineer/docs/03-service-worker-caching-strategies.md]
---

# PMTiles

## 1. When (ADR-0003)

Pilot: simplified tract GeoJSON (or FlatGeobuf) per release, joined client-side to metrics by GEOID. Move to PMTiles
"when a region's geometry exceeds a few MB or when adding block groups/rasters", on a static host that supports HTTP
Range requests (host support still to be verified).

## 2. What PMTiles is (docs.protomaps.com, 2026-12-10)

- A single-file archive of tiled data addressed by Z/X/Y (vector MVT, raster, other).
- Readers use **HTTP Range Requests** to fetch only the needed tile or metadata; designed so viewing needs "at most two
  cacheable intermediate requests" beyond the tiles.
- **Read-only**: updating means rewriting the whole file. This fits our immutable, versioned releases
  (data-architecture.md principle 4): one archive per release, never edited in place.
- Current spec is version 3.
- Python `pmtiles` package is described as **beta**; the JavaScript library is the primary reader.
- Local testing needs a server that supports Range requests (the docs suggest `http-server . --cors`).

## 3. MapLibre wiring (docs, 2026-12-10)

```js
import { Protocol } from "pmtiles";
const protocol = new Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);   // call once per app lifetime
// source: { "type": "vector", "url": "pmtiles://https://<our-host>/data/releases/<v>/tracts.pmtiles" }
```

`pmtiles://` derives `minzoom`/`maxzoom` automatically. In React, add the protocol once at the root and remove it on
unmount (`maplibregl.removeProtocol("pmtiles")`). Raster PMTiles use `"type": "raster"`.

## 4. Hosting checklist (security-privacy page)

| Check | Protomaps guidance | Our position |
|---|---|---|
| Public bucket | anyone can download the whole tileset | acceptable: outputs are public by design (ADR-0003) |
| HTTPS | required; also enables HTTP/2 and 3 | Netlify / Supabase Storage are HTTPS |
| CORS | avoid `*` for `Access-Control-Allow-Origin` in production | set to our app origin |
| Third-party JS/CSS | use Subresource Integrity | prefer bundling `pmtiles` and `maplibre-gl` ourselves |
| CSP | can force all tiles from same origin | aligns with deployment-architecture.md section 4 |
| Glyphs and sprites | URLs must be absolute (MapLibre behaviour noted by Protomaps) | host them ourselves if we use a Protomaps basemap |

## 5. Offline interaction

A service worker that caches PMTiles must handle Range requests correctly; how Cache Storage stores partial (206)
responses was not researched here. Coordinate with the PWA engineer before promising offline tiles (open question).

## Limitations

- Range-request support on our chosen static host (Netlify CDN vs Supabase Storage) is unverified (ADR-0003 says so).
- Supabase Free limits files to 50 MB (platform-limits.md); a PMTiles archive must stay below that if stored there.

## How this applies to the Observatory

Keep GeoJSON for the three pilot counties until measured size says otherwise; when switching, the PMTiles file is a
release output hashed in `manifest.json`, so tiles inherit provenance for free.
