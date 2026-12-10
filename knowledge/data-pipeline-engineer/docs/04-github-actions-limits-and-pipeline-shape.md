---
title: GitHub Actions limits and the pipeline shape (ADR-0002)
agent: data-pipeline-engineer
sources:
  - repo: docs/architecture/decisions/ADR-0002-heavy-processing-in-github-actions.md (sources retrieved 2026-12-10)
  - repo: docs/architecture/research-pipeline.md sections 1-3
  - repo: docs/architecture/platform-limits.md section 4 (GitHub rows, verified 2026-12-10)
summary: The limits the data pipeline must fit inside - 6 h per job, 35-day runs, 256-job matrices, 10 GB cache, 500 MB artifacts, $12/month included compute on private Free repos - and the design choices that follow.
related: [knowledge/data-pipeline-engineer/methods/02-release-build-and-size-check.md, docs/architecture/deployment-architecture.md]
---

# GitHub Actions limits and pipeline shape

## 1. Verified limits (platform-limits.md section 4, all read 2026-12-10)

| Limit | Value | Source URL (as recorded in the repo) |
|---|---|---|
| Job time, GitHub-hosted | 6 h | https://docs.github.com/en/actions/reference/limits |
| Workflow run | 35 days; matrix ≤ 256 jobs; ≤ 50 re-runs | same |
| Single-CPU runners | 15-min job timeout (from a search excerpt) | https://docs.github.com/en/actions/reference/runners/github-hosted-runners |
| GitHub Free | 500 MB artifact storage; $12/month included compute; 10 GB cache per repository | https://docs.github.com/en/billing/concepts/product-billing/github-actions |
| Public repos | standard hosted runners do not reduce included usage | same (page summary) |

Not verified (platform-limits.md): per-minute private-repo prices; permission for the `workflow_dispatch` REST endpoint;
whether PAT-opened PRs trigger `pull_request` workflows; secret handling for same-repo PRs.

## 2. Why Actions and not Netlify (ADR-0002)

Netlify background functions stop at 15 min, accept 256 KB payloads, show no Python runtime in the docs read, and cost
10 credits/GB-hour against a 300-credit Free allowance whose overrun pauses every project on the account.

## 3. Design rules that follow

| Rule | Reason |
|---|---|
| `timeout-minutes: 300` on the build job | stay under 6 h with margin (research-pipeline.md) |
| Cache raw inputs keyed by input-manifest hash | 10 GB per repo cache; raw scenes are never committed |
| Split by county or tile with a matrix if a job nears 6 h; merge in a final job | ≤ 256 jobs per run |
| Do not use the default single-CPU runner for geoprocessing | 15-min timeout (search excerpt; re-verify) |
| Upload only small artefacts (QA report, manifest); large outputs go to the release bundle | 500 MB artifact storage on Free |
| Pin Python from a lockfile (`uv.lock` or `conda-lock`) and record its hash | reproducibility contract |
| `workflow_dispatch` inputs: `region`, `version`, `dry_run` | research-pipeline.md section 3 |
| Publish as `candidate`; a PR bumps `data/releases/CURRENT`; a human merges | ADR-0001, ADR-0002 |
| Secrets only via Actions secrets (`SUPABASE_SECRET_KEY`, `CENSUS_API_KEY`, optional `NOAA_CDO_TOKEN`) | deployment-architecture.md section 3 |

## 4. Repository visibility is still open

ADR-0002 status: "human to confirm repository visibility". Public repo: $0 on standard runners. Private repo: within
$12/month at pilot scale is an estimate in ADR-0002 (per-minute rates not verified). Do not plan monthly full rebuilds
of all Landsat scenes until this is decided.

## Limitations

- No pipeline has run yet, so no measured job durations exist; every duration claim is an expectation.
- The 15-min single-CPU timeout came from a search excerpt, not a full page read.

## How this applies to the Observatory

Every pipeline change should state its expected wall time and cache footprint, and the run summary should record actual
duration, cache hit/miss and artifact sizes so these limits can be checked against observation after the first runs.
