# System architecture

Status: proposed (2026-12-10). Owner: platform and architecture research agent.

> Pending changes from the 2026-12-10 design review ([design-review.md](design-review.md)): release files are not uploaded
> to Supabase Storage (ADR-0013, owner to approve); the current release is `data/releases/CURRENT`, not
> `app_settings.current_data_release` (ADR-0014, flow 4 below); the dispatcher runs every 15 minutes (ADR-0015); the kill
> switch is the environment variable plus the database flags, in the order of ADR-0012 (flow 1 below). The text below is
> unchanged until those ADRs are accepted. All platform limits cited here are in
[platform-limits.md](platform-limits.md) with source URLs; decisions are in [decisions/](decisions/).

## 1. Goals and hard constraints

- Installable PWA on Netlify (static front end + Netlify Functions), Supabase for Auth/Postgres/RLS/Storage.
- Tract-level maps of Miami-Dade, Broward and Palm Beach; must generalise to other regions (region is data, not code).
- Evidence library with provenance for every claim (see [data-architecture.md](data-architecture.md)).
- Agents page: a `super_admin` chats with Claude-powered expert agents, commissions long research jobs, and approves
  agent-proposed code changes. **Approval opens a GitHub pull request; nothing is committed to `main` by the app.** CI must pass and a
  human merges; Netlify deploys `main` ([ADR-0001](decisions/ADR-0001-pr-based-change-approval.md)).
- Constraints that shape everything (verified 2026-12-10): synchronous functions 60 s, streaming 60 s / 20 MB, background functions
  15 min with 256 KB payload, scheduled functions 30 s; Netlify Free = 300 credits/month with account-wide pause on overrun;
  Supabase Free = 500 MB DB, 1 GB storage, 50 MB max file, pause after 1 week idle, 2 Auth emails/hour on the built-in sender.

## 2. Text diagram

```
                         Browser / installed PWA (static, service worker, offline shell)
                         |  public pages: map, evidence library, methods
                         |  /agents (super_admin only)
                         v
  +------------------------------ Netlify (CDN + Functions) ------------------------------+
  |  Static assets: app shell, data/releases/<version>/ (tract GeoJSON/PMTiles, CSV, manifest)|
  |                                                                                          |
  |  Sync functions (<=60 s)             Background functions (<=15 min)   Scheduled (<=30 s) |
  |   /api/agents/chat  (stream<=60s)     agent-step-background             job-dispatcher    |
  |   /api/jobs  (enqueue, status)        proposal-pr-background            (every 5 min)     |
  |   /api/proposals/:id/approve                                                              |
  |   /api/admin/kill-switch                                                                  |
  +-------|-------------------------------|---------------------------|-----------------------+
          | JWT verify, role check         | Anthropic API (secret)    | GitHub REST (fine-grained
          | (Supabase secret key server-   | Claude Opus/Sonnet/Haiku  |  token: Contents RW,
          |  side only)                    |                           |  Pull requests RW)
          v                                v                           v
  +-------------- Supabase ---------------+   +----------------+   +-------------------------------+
  | Auth (email via custom SMTP, Google)  |   | Anthropic API  |   | GitHub repo                   |
  | Postgres + RLS + PostGIS (extensions) |   +----------------+   |  branch agent/<proposal-id>   |
  |  sources, datasets, claims, projects, |                        |  -> PR -> CI (lint, unit,      |
  |  agent_jobs, agent_messages,          |                        |     Playwright+axe, data       |
  |  change_proposals, audit_log,         |                        |     contract tests)            |
  |  app_settings (kill switch)           |                        |  ruleset on main: PR required, |
  | Storage: evidence PDFs (<=50MB Free), |                        |  checks required, no bypass    |
  |  pipeline release bundles             |                        |  human merges -> Netlify deploy|
  +---------------------------------------+                        +---------------|---------------+
                         ^                                                         |
                         | upsert tract metrics, dataset versions (secret key)     |
  +----------------------+------------------- GitHub Actions ---------------------v---------------+
  | pipeline.yml (schedule + workflow_dispatch): Python, pinned env, fetch raw inputs ->           |
  | process satellite/census -> tract aggregation -> QA -> versioned release bundle + checksums -> |
  | publish to Supabase Storage / commit small derived files via PR -> load summary rows to Postgres |
  | ci.yml (on PR): build, tests, Playwright + axe, path allow-list check, data contract check       |
  +------------------------------------------------------------------------------------------------+
```

## 3. Components

| Component | Responsibility | Runs on | Notes |
|---|---|---|---|
| PWA shell | routing, map, evidence library, agents UI, offline cache of shell + last data release | Netlify CDN | manifest with `name`, `start_url`, `display`, 192/512 icons; iOS install is manual via Share menu |
| Map | tract choropleths, layer toggles, accessible data table equivalent | browser | MapLibre GL JS; tract geometry from static release files ([ADR-0003](decisions/ADR-0003-map-stack-maplibre-static-tiles.md)) |
| Charts | distributions, time series | browser | Observable Plot (ARIA options) plus always-present data tables ([ADR-0008](decisions/ADR-0008-testing-and-accessibility-gate.md)) |
| Auth | email magic link / password and Google OAuth | Supabase Auth | custom SMTP required (built-in sender: 2 emails/hour) ([ADR-0007](decisions/ADR-0007-supabase-auth-keys-and-roles.md)) |
| API functions | authenticate, authorise `super_admin`, enqueue jobs, stream short chats, approve proposals | Netlify sync functions | never hold long work; 60 s ceiling |
| Agent worker | executes one bounded step of an agent job, checkpoints, re-enqueues | Netlify background functions | steps <= ~12 min to stay inside 15 min ([ADR-0006](decisions/ADR-0006-job-queue-postgres-leases.md)) |
| Dispatcher | re-dispatches queued/expired-lease jobs | Netlify scheduled function | must finish in 30 s; only dispatches, never works |
| PR creator | turns an approved `change_proposal` into branch + commit + PR via Git Data API | Netlify background function | server-side path allow-list, size caps |
| Data pipeline | satellite + census processing, tract aggregation, QA, versioned outputs | GitHub Actions (6 h/job) | [ADR-0002](decisions/ADR-0002-heavy-processing-in-github-actions.md), [research-pipeline.md](research-pipeline.md) |
| Database | evidence, provenance, jobs, proposals, audit | Supabase Postgres + RLS + PostGIS | [ADR-0004](decisions/ADR-0004-postgis-yes-limited.md) |
| CI | gate every PR | GitHub Actions | required status checks via ruleset on `main` |

## 4. Key flows

1. **Chat with an expert agent.** Browser POSTs to `/api/agents/chat` with the Supabase access token. The function verifies the JWT,
   checks `super_admin`, checks `app_settings.agents_enabled`, rate limits, then streams a Claude response. Because streamed functions
   stop at 60 s, any turn expected to run longer (high effort, tools, documents) is converted into an `agent_jobs` row and the UI
   follows progress via Supabase Realtime or polling.
2. **Commission a research job.** `/api/jobs` inserts `agent_jobs(status='queued')`, writes `audit_log`, and fires the
   `agent-step-background` function. Each step claims the job with a lease, does bounded work (search APIs, read sources, call Claude),
   writes a checkpoint, and either completes or re-queues. The scheduled dispatcher recovers stuck jobs.
3. **Propose and approve a code change.** An agent emits a structured proposal (files + unified diff + rationale) into
   `change_proposals(status='pending_review')`. Nothing touches GitHub yet. The `super_admin` reviews the diff in the UI and clicks
   Approve; the server re-validates paths and sizes, then creates `refs/heads/agent/<id>`, blobs, tree (with `base_tree`), commit and a
   pull request. CI runs; the human reviews and merges on GitHub; Netlify deploys `main`.
4. **Data release.** GitHub Actions runs the pipeline on schedule or manual dispatch, produces `data/releases/<version>/` with a manifest
   (inputs, hashes, code commit, parameters), uploads it, and upserts `datasets`/`dataset_versions` rows. The front end reads the
   release pointed to by `app_settings.current_data_release`.

## 5. Folder layout (proposed)

```
climate-resilience-observatory/
  .github/workflows/        ci.yml, pipeline.yml, codeql.yml (agents may NEVER modify)
  docs/
    architecture/           this set + decisions/ADR-*.md
    research/               dossiers, _sources/*.json, _claims/*.csv
  netlify.toml              (agents may never modify)
  netlify/functions/
    agents-chat.mts         sync, streaming <=60 s
    jobs.mts                enqueue/status
    proposals-approve.mts   validate + enqueue PR creation
    agent-step-background.mts
    proposal-pr-background.mts
    job-dispatcher.mts      schedule: "*/5 * * * *"
    _lib/                   auth.ts, rateLimit.ts, allowlist.ts, github.ts, anthropic.ts, audit.ts
  src/                      PWA source: Vite multi-page, plain ESM + JSDoc, no framework (ADR-0021, proposed)
    agents/prompts/         versioned system prompts per agent (reviewed like code)
    map/ charts/ evidence/
  public/
    manifest.webmanifest, icons/, sw.js
  data/
    releases/<version>/     small derived outputs + manifest.json (large files in Storage)
    regions/<region-id>.yaml  region config (counties, CRS, bbox) for generalisation
  pipeline/
    pyproject.toml, uv.lock or conda-lock.yml
    src/observatory_pipeline/  fetch.py, lst.py, census.py, aggregate.py, qa.py, publish.py
    tests/
  supabase/
    migrations/             SQL incl. RLS policies (agents may never modify)
    tests/                  pgTAP RLS tests
  tests/
    e2e/                    Playwright + @axe-core/playwright
    unit/
```

## 6. Cost envelope (pilot, single super_admin, low public traffic)

| Item | Expected | Basis |
|---|---|---|
| Netlify | Free (300 credits) is tight: each production deploy is 15 credits, compute 10 credits/GB-h. Plan on **Personal ($9/month, 1,000 credits)** once agents run regularly; Pro ($20) if deploy-context secret scoping is required | pricing page |
| Supabase | Free during build; **Pro (from $25/month)** before any public launch because Free pauses after 1 week idle and limits files to 50 MB | pricing page |
| GitHub Actions | $0 if the repo is public (standard runners don't draw down included usage); private repo on Free has $12/month included compute | billing page |
| Claude API | usage-based. Example: a research step reading 200k input tokens and writing 20k output tokens costs about $1.20 on Opus 5.5, $0.60 on Sonnet 5.5, $0.03 on Haiku 5.5 (list prices, no caching). Set a Console spend limit (e.g. $50/month) | pricing page, rate-limits page |
| Custom SMTP | needed for Auth email; provider and cost not researched | Supabase rate limits page |

## 7. Decision records

| ADR | Decision |
|---|---|
| [0001](decisions/ADR-0001-pr-based-change-approval.md) | In-app approval opens a PR via the Git Data API; never a direct commit to `main` |
| [0002](decisions/ADR-0002-heavy-processing-in-github-actions.md) | Satellite processing and tract aggregation in a reproducible Python pipeline on GitHub Actions |
| [0003](decisions/ADR-0003-map-stack-maplibre-static-tiles.md) | MapLibre GL JS over static versioned tract files; PMTiles when scale requires |
| [0004](decisions/ADR-0004-postgis-yes-limited.md) | PostGIS yes, in `extensions` schema, vector geometry and light queries only |
| [0005](decisions/ADR-0005-model-per-agent-tier.md) | Opus 5.5 lead / Sonnet 5.5 synthesis / Haiku 5.5 extraction (accepted, ADR-0009) |
| [0006](decisions/ADR-0006-job-queue-postgres-leases.md) | Postgres job table with leases + bounded background steps + scheduled dispatcher |
| [0007](decisions/ADR-0007-supabase-auth-keys-and-roles.md) | Supabase Auth (email via custom SMTP, Google), new key types, DB-held roles |
| [0008](decisions/ADR-0008-testing-and-accessibility-gate.md) | CI gate: Playwright + axe, RLS tests, allow-list and secret scans; accessible charts |
| [0009](decisions/ADR-0009-owner-decisions-2026-12-10.md) | Owner decisions: token identity, public repo, previews, spending cap, model tiers |
| [0010](decisions/ADR-0010-supabase-free-plan-budget.md) | Keep Supabase within the Free plan |
| [0011](decisions/ADR-0011-agent-files-and-enforcement.md) | Agent files generated from the roster; per-agent guard hook |
| [0012](decisions/ADR-0012-kill-switch-env-before-auth.md) | Kill switch: `AGENTS_ENABLED` before authentication, fail-closed, AND `app_settings` flags (security engineer's decision) |
| [0013](decisions/ADR-0013-release-bundle-hosting.md) | Release files served from the repo via Netlify, archived as GitHub Release assets; Storage opt-in (proposed, owner to approve) |
| [0014](decisions/ADR-0014-data-release-contract.md) | `data/releases/CURRENT` is the pointer; geometry per vintage; split pipeline jobs; DB loaded after merge on `main` only; `tract_metrics` budget with LST uncertainty rows; LST layer contract (proposed, revised Wave 4) |
| [0015](decisions/ADR-0015-job-execution-amendments.md) | Switches before `claim_job`; HMAC invocation tokens; no automatic resume (with an `app_settings` trigger); dispatcher every 15 min; RPC grants (proposed, revised Wave 4) |
| [0016](decisions/ADR-0016-proposal-integrity.md) | Immutable full-content proposals; server-computed diff; approval bound to `diff_sha256`; allow-list by extension; prompts denied (proposed, revised Wave 4) |
| [0017](decisions/ADR-0017-role-to-route-deny-by-default.md) | Agent and approval routes `super_admin` only; unknown roles denied; `public` scope; PR-status route; RPC grants (proposed, revised Wave 4) |
| [0018](decisions/ADR-0018-postgis-lookup-geometry.md) | PostGIS lookup-grade geometry; `near_boundary` on lookups (proposed) |
| [0019](decisions/ADR-0019-report-citation-precheck.md) | Report citation pre-check in the worker; CI authoritative; no `workflow_dispatch` from the app (proposed) |
| [0020](decisions/ADR-0020-publish-enforcement.md) | Only a human `super_admin`, through audited per-table RPCs, sets public `review_status` states; trigger rejects secret-key code paths (not a deliberate key holder or the owner's SQL editor); pgTAP proof; PR-based publishing blocked until decision D plus a GitHub App or second code owner (proposed; Vera: approve with conditions C1-C10) |
| [0021](decisions/ADR-0021-front-end-stack-multi-page-vite.md) | Front end: Vite multi-page static site, plain ESM type-checked by `tsc`, no framework; MapLibre and Plot lazy; content and evidence generated at build; run-time data via `CURRENT` with a `no_release` state; `node:test` + Playwright/axe (proposed) |

## 8. Open decisions for the human

Note (2026-12-10): items 1, 2, 3, 6 and 7 were decided in [ADR-0009](decisions/ADR-0009-owner-decisions-2026-12-10.md) (item 3
corrected to Deploy Previews off for all PRs). The current owner list, including D, F and G, is
[design-review.md §10](design-review.md). The list below is kept as the original record.

1. **GitHub identity for agent PRs.** A fine-grained PAT acts as *you*, so you would be the author of the PR you also approve; if you
   want "required approvals" in the ruleset, use a GitHub App or a separate machine account. (ADR-0001)
2. **Repository visibility.** Public repo makes Actions free on standard runners and pipeline transparent; private keeps drafts
   hidden but uses the $12/month included compute. (ADR-0002)
3. **Netlify plan and deploy previews.** On Free/Personal, environment variables cannot be scoped per deploy context, so a deploy
   preview of an agent-authored branch runs functions with production secrets. Choose: (a) disable deploy previews for `agent/*`
   branches, (b) move to Pro and scope secrets to production, or (c) keep previews but hold no secrets in functions on previews.
   Recommended: (a) now, (b) later. (security-architecture.md §6)
   **Decided 2026-12-10 (owner, decision E):** Netlify cannot disable previews per branch, so Deploy Previews are off for all
   pull requests until secrets can be scoped per context (ADR-0009 correction).
4. **Supabase plan timing.** Free pauses after a week of inactivity; decide when to move to Pro.
5. **SMTP provider** for Supabase Auth email.
6. **Spend ceilings**: Anthropic monthly limit, per-day job budget, max concurrent jobs (defaults proposed in ADR-0006).
7. **Model tiers** (ADR-0005): accept Opus 5.5 for lead/code agents, Sonnet 5.5 for synthesis, Haiku 5.5 for extraction/triage, or
   run everything on Opus 5.5 at lower effort for simplicity.
8. **Data hosting for large rasters/PMTiles**: Supabase Storage (50 MB/file on Free) vs Netlify static vs other object storage; HTTP
   Range support of the chosen host must be confirmed before adopting PMTiles. (ADR-0003)
9. **Chart library licence**: Observable Plot (open source) is the default; Highcharts has a stronger built-in accessibility module
   but its licence terms were not checked.
10. **Which paths agents may change** (initial allow-list in security-architecture.md §5) and whether code proposals are allowed at
    all in phase 1 or only content/docs proposals.
11. **Retention** of agent transcripts and fetched documents (privacy, storage limits).
