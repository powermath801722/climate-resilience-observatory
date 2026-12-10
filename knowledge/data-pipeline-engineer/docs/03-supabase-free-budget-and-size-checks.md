---
title: Supabase Free plan budget, database size and disk behaviour (ADR-0010)
agent: data-pipeline-engineer
sources:
  - repo: docs/architecture/decisions/ADR-0010-supabase-free-plan-budget.md
  - repo: docs/architecture/decisions/ADR-0004-postgis-yes-limited.md
  - repo: docs/architecture/platform-limits.md section 2 (Supabase rows, verified 2026-12-10)
  - {url: "https://supabase.com/docs/guides/platform/database-size", retrieved: "2026-12-10", institution: "Supabase (page \"Updated Nov 18, 2026\")"}
summary: What may live in Postgres, the 250 MB alert, how to measure size, and two Free-plan behaviours the ADR does not mention - the fixed 2 GB disk with read-only mode at 95 % and the organisation-level fair-use restriction based on average daily database size.
related: [knowledge/data-pipeline-engineer/methods/02-release-build-and-size-check.md, .claude/skills/postgis-database/SKILL.md]
---

# Supabase Free budget and size checks

## 1. The project rule (ADR-0010)

- One project ("Climate Research Observatory", us-east-2); no second project, no paid branch.
- Postgres holds only small relational data: roles, evidence library (about 400 sources and 400 claims, under 5 MB),
  projects, agent jobs, change proposals, audit log, settings, and `tract_metrics` in long format (a few metrics x about
  1,500 tracts x a few periods).
- Never in Postgres: rasters, scenes, full-text papers, map tiles, raw API responses, large GeoJSON.
- PostGIS limited to simplified tract polygons for the three counties (ADR-0004), in schema `extensions`.
- Storage is opt-in; nothing over 50 MB (Free per-file limit, platform-limits.md).
- Check `pg_database_size` after **every migration and data load**, record it in `docs/STATUS.md` (via the
  orchestrator), alert at **250 MB** (half the 500 MB cap).
- No tables before step 11.

Tract count cross-check: PLACES lists 698 + 415 + 364 = 1,477 tracts for the pilot (dataset-inventory.md), consistent
with "about 1,500".

## 2. What the Supabase docs add (fetched 2026-12-10)

From https://supabase.com/docs/guides/platform/database-size:

| Fact | Consequence for us |
|---|---|
| Database size query: `select pg_size_pretty(sum(pg_database_size(pg_database.datname))) from pg_database;` | use this exact query for the meter; also log `pg_database_size(current_database())` in bytes for trend lines |
| Disk metrics in the dashboard update **daily** | do not rely on the dashboard right after a load; run the query |
| New projects start at about **40-60 MB** (extensions, schemas, defaults); installing extensions adds size even if unused | our real headroom to the 250 MB alert is about 190-210 MB, not 250 |
| Free plan disk is a **fixed 2 GB**, no autoscaling; at **95 % disk** the database goes **read-only** (SQLSTATE 25006); if the disk fills, Postgres shuts down until upgrade | the risk on Free is the disk, which includes WAL, not just the 500 MB database quota |
| WAL can exceed the default `max_wal_size` of 1 GB during bulk imports, large updates/deletes and index builds | load `tract_metrics` in **small batches**; build indexes once, not per batch; never bulk-reload in one transaction |
| The 500 MB database quota is an **organisation** billing quota evaluated on the **average daily database size over the billing period**; exceeding it can trigger a fair-use restriction where requests return **402** | a short spike can keep the org restricted for the rest of the cycle; deleting data does not lift it immediately |
| Deleting rows does not free space until vacuum; Supabase runs autovacuum | after a large delete, run `vacuum` and re-measure |

## 3. Size check procedure (summary; full steps in methods/02)

1. Before a load: record size; estimate the load from row counts x columns (state the estimate as an estimate).
2. Load in batches; watch for 25006 or 53100 in Postgres logs.
3. After the load: run the size query; compute delta; compare to 250 MB; record in the run summary and hand the figure
   to the orchestrator for `docs/STATUS.md`.
4. If over 250 MB: stop loading, report, and propose moving the largest table's payload to release bundles.

## Limitations

- Bytes per `tract_metrics` row have not been measured; any footprint estimate before step 11 is arithmetic, not
  observation.
- The fetched page describes behaviour as of its 2026-11-18 update; re-check before step 11.
- Free projects pause after a week of inactivity (platform-limits.md); a paused project cannot be measured or loaded.

## How this applies to the Observatory

The size meter is a deliverable the roster gives to this agent. Implement it as a pipeline step that runs only with the
secret key in GitHub Actions, writes the number into the release `qa_report.json`, and fails the publish step at or
above 250 MB.
