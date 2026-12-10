---
title: Interfaces between front end, functions, database, pipeline and GitHub
agent: software-architect
sources:
  - repo: docs/architecture/system-architecture.md, docs/architecture/data-architecture.md, docs/architecture/research-pipeline.md, docs/architecture/deployment-architecture.md, docs/architecture/security-architecture.md, docs/architecture/decisions/ADR-0001-pr-based-change-approval.md, docs/architecture/decisions/ADR-0006-job-queue-postgres-leases.md
summary: The contracts Rowan owns - HTTP endpoints, database tables and RPCs, release bundle files, agent job and
  proposal state machines, and the GitHub change path - listed with who calls whom and with which key.
related: [knowledge/software-architect/docs/architecture-decisions.md, knowledge/software-architect/methods/design-review.md]
---

# Interfaces (all "proposed" until step 11-12 builds them)

## Callers and credentials

| From -> To | Interface | Credential |
|---|---|---|
| Browser -> Supabase | Auth, PostgREST reads of published rows, Realtime on own job rows | `sb_publishable_` + user JWT; RLS decides |
| Browser -> Netlify functions | `/api/agents/chat` (stream <= 60 s), `/api/jobs` (enqueue, status), `/api/proposals/:id/approve`, `/api/admin/kill-switch` | Supabase access token, verified server-side; `super_admin` from `user_roles` |
| Functions -> Supabase | Job claim RPC `claim_job(worker_id)`, writes to `agent_*`, `change_proposals`, `audit_log` | `sb_secret_` (functions env only) |
| Functions -> Anthropic | Messages API per ADR-0005 | `ANTHROPIC_API_KEY` |
| Functions -> GitHub | Git Data API + `POST pulls` (ADR-0001) | fine-grained PAT: Contents RW, Pull requests RW, one repo, expiry |
| Scheduled `job-dispatcher` -> background worker | POST with shared-secret header | shared secret (env) |
| Actions pipeline -> Supabase | Storage upload `releases/<version>/`, upsert `dataset_versions` (candidate) and `tract_metrics` | `sb_secret_` as Actions secret |
| Actions pipeline -> GitHub | PR that bumps `data/releases/CURRENT` | workflow token |
| Front end -> static release | `data/releases/<version>/{tracts.geojson or .pmtiles, metrics.csv, manifest.json, qa_report.json, README.md}` | public |

## State machines

- `agent_jobs.status`: `queued -> running -> (queued | waiting_review | succeeded | failed | cancelled)`; lease 14 min;
  `max_attempts` 3; `max_steps` 40 default; claim with `FOR UPDATE SKIP LOCKED` (ADR-0006).
- `change_proposals.status`: `pending_review -> approved` in one guarded SQL statement, then PR creation, `pr_open`
  (security-architecture.md T10; github-pr-flow skill).
- Claims and sources: `draft -> in_review -> published -> superseded | retracted`, append-only with `supersedes`
  (data-architecture.md §1; governance §3).

## Release contract

`manifest.json`: pipeline git SHA, lockfile hash, region config hash, every input (URL, sha256, size, retrieved_at,
licence), every parameter, every output (path, sha256, rows/features), runner image, times, Actions run URL
(research-pipeline.md §3). LST and air temperature are separate `measure`s; observation vs projection recorded per dataset;
tract vintage carried on every output.

## Path allow-list for agent proposals

Enforced at proposal creation, again at approval (`allowlist.ts`, authoritative) and in CI from `main`'s copy
(security-architecture.md §5). Deny wins; at most 20 files, 200 KB per file; mode `100644` only.

## Open interface questions

The current-release pointer (two candidates), role names for publishing, and the claims table's missing grade columns:
see `architecture-decisions.md` "Drift".
