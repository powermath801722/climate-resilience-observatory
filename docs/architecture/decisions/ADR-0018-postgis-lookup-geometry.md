# ADR-0018: PostGIS stores lookup-grade tract geometry, not display geometry, and point lookups report `near_boundary`

- Status: proposed (2026-12-10, Rowan); Wave 4 (2026-12-10) adds item 4 for Vera's S4. Reviewers: Vera, Kai; Juno
  (geospatial-viz-engineer) for the tolerance; Quinn for the test.
- Amends ADR-0004 ("store simplified tract polygons").

## Context
- ADR-0004 stores simplified polygons and exposes `tracts_containing(point)` and `tracts_in_bbox(bbox)`.
- Juno (W1-T3 §4.3): a point-in-polygon lookup on simplified geometry can put a point near a boundary in the wrong tract.
  Options: a finer lookup geometry, or a boundary caveat. Sizes are not measured.
- Display geometry is a static file (ADR-0003, ADR-0014); the map never reads it from Postgres.
- Supabase Free: 500 MB database, 500 MB RAM (`platform-limits.md` §2).

## Decision
1. `geographies.geom` holds **lookup geometry**: derived from the TIGER/Line analysis geometry with topology-preserving
   simplification at a tolerance Juno sets after test T5 (proposal: much finer than display), stored in EPSG:4326 with the
   tolerance in metres recorded in `geographies.simplify_tolerance_m`. Display geometry is not stored in Postgres.
2. `tracts_containing(point)` returns the GEOID, `on_boundary_tiebreak` (lowest GEOID wins, as Juno specifies), and
   `near_boundary = true` when the point is within `simplify_tolerance_m` of the tract edge (distance computed in a
   projected CRS). The UI then says a neighbouring tract is possible. It never stores the point.
3. Size budget: lookup geometry for the pilot at most 20 MB including the GiST index (proposal), measured at step 11. If it
   is over, use a coarser tolerance and rely on `near_boundary`; record the measured size in STATUS.
4. **Grants** (Vera S4, ADR-0017 item 6; gate: before the step-11 migrations). `tracts_containing` and `tracts_in_bbox` are
   the only RPCs executable by `anon`; they are read-only, write nothing (no point is logged or stored) and are included
   in the pgTAP grant matrix. Address-free tract lookup in the UI (Sable's past-the-zoom-cap path, design-review §4) uses
   them; the interaction design is Wren's.

## Consequences
- Lookups are accurate away from edges and honest near them; both options from Juno are used together.
- One more derived geometry product (analysis, lookup, display), each with a hash in the manifest.
- Tests (none has run): Juno's T5 (mis-assignment rate on display vs lookup geometry) and T9 (points on and near edges).

## Alternatives
- Simplified display-grade geometry plus a caveat only: more caveats, worse answers. Rejected unless the size test fails.
- Exact TIGER geometry in Postgres: unknown size on a coastline-heavy region; against ADR-0010's "small" rule. Rejected
  unless measured small.

## Sources (retrieved 2026-12-10)
- ADR-0003, ADR-0004, ADR-0010; `docs/plans/design-review/geospatial-viz-engineer.md` §3, §4.3, §5, §9;
  `platform-limits.md` §2
