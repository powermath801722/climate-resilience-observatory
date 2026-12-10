# ADR-0004: Enable PostGIS in Supabase, limited to vector geometry and light queries

- Status: accepted (proposed 2026-12-10)
- Amended by: [ADR-0018](ADR-0018-postgis-lookup-geometry.md) (proposed 2026-12-10: lookup-grade geometry and `near_boundary`). Until accepted, this ADR stands unchanged.

## Context
We need tract geometries for spatial joins (e.g. locating case studies or interventions in tracts, bounding-box queries, region
membership) and to validate GEOIDs. Heavy geoprocessing already runs in the pipeline (ADR-0002). Supabase supports PostGIS and
recommends installing it in a dedicated schema rather than `public`. Supabase Free caps the database at 500 MB and 500 MB RAM.

## Decision
Yes: enable PostGIS in schema `extensions`. Store simplified tract/block-group polygons (`geometry(MultiPolygon, 4326)`) keyed by
`(geoid, vintage)`, with GiST indexes. No rasters in Postgres; no tile generation in Postgres. Map rendering uses static release
files (ADR-0003). Spatial RPCs exposed: `tracts_containing(point)`, `tracts_in_bbox(bbox)`, both `security invoker` and covered by RLS.

## Consequences
- Small storage footprint for three counties; well within 500 MB.
- Enables future features (user-supplied locations, intervention sites) without new infrastructure.
- One more extension to keep updated; security advisor warnings avoided by using `extensions` schema.

## Alternatives
- No PostGIS, geometry only in static files and client-side turf-style operations: simpler, but pushes spatial logic into the browser
  and functions; acceptable if the human prefers minimalism.
- Separate spatial database: unnecessary at this scale.

## Sources (retrieved 2026-12-10)
- https://supabase.com/docs/guides/database/extensions/postgis
- https://supabase.com/pricing
