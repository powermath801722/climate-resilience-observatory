---
name: postgis-database
description: "Design and change the lean Supabase Postgres schema, RLS policies and limited PostGIS use inside the Free-plan budget of ADR-0010. Apply for any migration, table, policy, spatial RPC or data load."
---

# PostGIS database

## Purpose
Keep Supabase Postgres small, relational and access-controlled: one project, RLS on every exposed table, PostGIS in the
`extensions` schema for simplified tract polygons only, and a size check after every change (ADR-0004, ADR-0010).

## When to use
- Writing a migration in `supabase/migrations/` or a pgTAP test in `supabase/tests/` (proposed layout).
- Loading tract metrics, sources, claims or geographies; adding a spatial RPC.
- Reviewing whether some data belongs in Postgres at all.

## Inputs
- docs/architecture/data-architecture.md (tables, provenance columns, RLS summary §5) and ADR-0004, ADR-0010.
- Confirmation that the build is at step 11 or later: **no tables are created before step 11** (ADR-0010 §8).
- The single existing project "Climate Research Observatory" (us-east-2). Never create a second project or a paid branch.

## Procedure
1. Check the budget rule first. Postgres holds only accounts and roles, the evidence library, projects, agent jobs, change
   proposals, audit log, settings and long-format tract metrics. Never rasters, scenes, full-text papers, tiles, raw API
   responses or large GeoJSON; those go in release bundles (ADR-0002, ADR-0010 §3).
2. Write the migration as SQL in `supabase/migrations/`. Enable PostGIS in schema `extensions`, not `public`. Geometry is
   `geometry(MultiPolygon,4326)`, simplified, keyed by `(geoid, vintage)` with a GiST index; three pilot counties only.
3. Enable RLS on every table in an exposed schema in the same migration that creates it. Write policies for `anon`,
   `authenticated` and `super_admin` exactly as data-architecture.md §5; use the `is_super_admin()` helper reading
   `user_roles` for `auth.uid()`, and index columns used in policies.
4. Spatial RPCs (`tracts_containing(point)`, `tracts_in_bbox(bbox)`) are `security invoker` so RLS applies.
5. Keep provenance columns (`model_id`, `retrieved_at`, `content_sha256`, `review_status`, `supersedes`, ...) on the tables
   data-architecture.md §2 lists. Dataset versions and claims are append-only; corrections supersede.
6. `audit_log`: insert only through a `security definer` function; no UPDATE or DELETE grants; hash chain columns.
7. Add pgTAP tests for each policy (who can select, insert, update; who cannot). Migrations reach production only through a
   PR and the manual `workflow_dispatch` migration workflow with a required reviewer (deployment-architecture.md §2).
8. After every migration and data load run `select pg_size_pretty(pg_database_size(current_database()));` and record the
   value and date in docs/STATUS.md. Alert at 250 MB, half the 500 MB Free cap.

## Quality bar
- Zero tables without RLS in exposed schemas; Supabase security advisor clean for PostGIS placement.
- `tract_metrics` keeps `moe` for survey estimates and `flags` for QA notes; no person-level data anywhere.
- Footprint stays well under 50 MB at Release 2 (ADR-0010 estimate).

## Common failure modes
- Enabling PostGIS in `public` (advisor warning) or adding the raster extension.
- Writing role checks against `user_metadata` or a client flag instead of `user_roles`.
- `security definer` RPCs that silently bypass RLS.
- Storing fetched documents or transcripts in full; store URL, hash and size (ADR-0010 §6).
- Forgetting the size check, or skipping it "because the load was small".
- Applying a migration from the app, an agent, or the dashboard by hand instead of the reviewed workflow.

## Validate
- `supabase test db` (pgTAP) passes locally and in CI, with the run output shown.
- Query `pg_tables`/`pg_class` for tables where `relrowsecurity` is false in exposed schemas; expect none.
- Database size recorded in docs/STATUS.md after the change. Reviewer: security-engineer for RLS.

## Knowledge
- docs/architecture/data-architecture.md, docs/architecture/platform-limits.md §2
- docs/architecture/decisions/ADR-0004-postgis-yes-limited.md, ADR-0006-job-queue-postgres-leases.md,
  ADR-0007-supabase-auth-keys-and-roles.md, ADR-0010-supabase-free-plan-budget.md
- docs/research/data-quality-and-provenance.md (units, CRS, vintages)
- knowledge/data-pipeline-engineer/, knowledge/supabase-auth-engineer/ (step 8)
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/database/extensions/postgis
