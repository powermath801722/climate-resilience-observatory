---
title: How we build, verify and publish a data release, including the database size check
agent: data-pipeline-engineer
sources:
  - repo: docs/architecture/research-pipeline.md section 3
  - repo: docs/architecture/decisions/ADR-0002-heavy-processing-in-github-actions.md; ADR-0010-supabase-free-plan-budget.md; ADR-0001-pr-based-change-approval.md
  - {url: "https://supabase.com/docs/guides/platform/database-size", retrieved: "2026-12-10", institution: "Supabase"}
summary: The ordered release procedure in GitHub Actions, with the checks that block publication and the exact size query and thresholds for the ADR-0010 meter.
related: [knowledge/data-pipeline-engineer/docs/02-provenance-sidecar-and-manifest.md, knowledge/data-pipeline-engineer/docs/03-supabase-free-budget-and-size-checks.md]
---

# Building and publishing a release

## Steps (research-pipeline.md section 3, with our checks added)

| # | Step | Blocking check |
|---|---|---|
| 1 | checkout at a recorded SHA | SHA in manifest |
| 2 | Python from lockfile | lockfile hash in manifest |
| 3 | restore input cache keyed by input-manifest hash | cache key logged (hit/miss) |
| 4 | `fetch.py` per `data/regions/<region>.yaml` | every input has URL (redacted), sha256, bytes, retrieved_at, licence |
| 5 | process (QA masks, compositing, units) | parameters recorded; units never blank |
| 6 | aggregate to tracts for the declared vintage | n_pixels and coverage per tract; vintage on every row |
| 7 | join ACS with MOE | MOE present; no imputation without flag; vintage match or crosswalk |
| 8 | `qa.py` | schema, ranges, coverage thresholds, Moran's I reported, diff vs previous release, sidecar blocking checks |
| 9 | package `data/releases/<version>/` | every output hashed; files ≤ 50 MB each if bound for Storage |
| 10a | upload bundle (only if it cannot live in the repo; ADR-0010 "Storage is opt-in") | no file > 50 MB |
| 10b | upsert `dataset_versions` (`candidate`) and `tract_metrics` in batches | **size check below** |
| 10c | open PR bumping `data/releases/CURRENT` | human merge only (ADR-0001) |
| verify | re-run 6-8 on 5 % sample from cache | outputs within tolerance |

## Size check (ADR-0010 decision 7)

Run with the secret key in Actions only, before and after step 10b:

```sql
select pg_database_size(current_database()) as bytes,
       pg_size_pretty(pg_database_size(current_database())) as pretty;
-- Supabase docs' cluster-wide form (retrieved 2026-12-10):
select pg_size_pretty(sum(pg_database_size(pg_database.datname))) from pg_database;
```

Decision rule:

| After-load size | Action |
|---|---|
| < 250 MB | publish; record size and delta in `qa_report.json`; report figure to the orchestrator for `docs/STATUS.md` |
| ≥ 250 MB | fail step 10b's follow-on (no PR), report to the orchestrator with the largest tables (`pg_total_relation_size`) and a proposal to move payload to the bundle |
| read-only error 25006 or disk-full 53100 during load | stop; do not retry in a loop; report (Free disk is fixed 2 GB, read-only at 95 %) |

Load `tract_metrics` in batches (for example per metric and period) so WAL does not balloon; the Supabase page notes WAL
can exceed 1 GB during bulk writes on a 2 GB Free disk.

## What goes to the owner

- First-time size baseline (a new project is about 40-60 MB per the Supabase page; ours has not been measured).
- Any release that would cross 250 MB.
- Repository visibility (ADR-0002 open item), because it decides Actions cost.

## Limitations

- Steps reference planned files (`fetch.py`, `qa.py`, `pipeline.yml`) that do not exist yet.
- The batch size that keeps WAL small on a 2 GB disk is not documented by Supabase; choose conservatively and measure.

## How this applies to the Observatory

This is the procedure behind the roster deliverables 'pipeline scripts, manifests, size reports'; the size figure from each run is what the orchestrator records in docs/STATUS.md.
