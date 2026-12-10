# ADR-0002: Satellite processing and tract aggregation run as a reproducible Python pipeline in GitHub Actions

- Status: accepted (proposed 2026-12-10; human to confirm repository visibility)
- Superseded in part by: [ADR-0013](ADR-0013-release-bundle-hosting.md) (proposed 2026-12-10, owner to approve: bundles not uploaded to Supabase Storage) and [ADR-0014](ADR-0014-data-release-contract.md) (proposed: database load only after merge). Until approved, ADR-0010 governs where bundles live.

## Context
Raster processing (e.g. land surface temperature composites), zonal statistics to census tracts and joins with ACS estimates need
a Python geospatial stack and can take tens of minutes to hours. Options evaluated:
(a) offline reproducible pipeline in GitHub Actions publishing versioned derived files;
(b) Netlify background functions;
(c) an external worker (container job service or VM).
Verified limits: GitHub-hosted jobs up to 6 h, workflow runs up to 35 days, matrix up to 256 jobs; GitHub Free includes $12/month
compute, 500 MB artifact storage and 10 GB cache per repository, and standard runners in public repositories do not draw down the
included usage. Netlify background functions stop at 15 min with a 256 KB payload; scheduled functions at 30 s; compute costs
10 credits/GB-hour against a 300-credit Free allowance whose overrun pauses all projects.

## Decision
Option (a). `pipeline.yml` (schedule + `workflow_dispatch`) builds a versioned release bundle with a full manifest (code SHA,
lockfile hash, inputs with hashes and retrieval times, parameters, outputs with hashes, QA report), uploads it to Supabase Storage,
upserts `dataset_versions` (status `candidate`) and `tract_metrics`, and opens a PR that moves `data/releases/CURRENT`. A human merge
makes the release current.

## Consequences
- Cost: $0 for a public repository on standard runners; within $12/month included compute for a private repository at pilot scale
  (per-minute rates not verified here).
- Full provenance and re-runnability; the pipeline is testable in CI.
- Not interactive: agents cannot run raster jobs on demand; they can request a `workflow_dispatch` (permission for that endpoint to
  be verified) or propose parameter changes via PR.
- If any single job exceeds 6 h, split with a matrix or move that step to option (c).

## Alternatives
- (b) Netlify background functions: rejected for raster work (15 min cap, payload limit, no Python runtime in the reviewed docs,
  credit consumption). Retained for short agent steps.
- (c) External worker: more capacity, but another account, bill and secret store; prices not researched. Escape hatch only.
- Netlify Server (Early Access, 30-min requests on Free): not considered production-ready for this use.

## Sources (retrieved 2026-12-10)
- https://docs.github.com/en/actions/reference/limits
- https://docs.github.com/en/billing/concepts/product-billing/github-actions
- https://docs.netlify.com/build/functions/configuration/
- https://docs.netlify.com/build/functions/background-functions.md
- https://www.netlify.com/pricing/
- https://supabase.com/docs/guides/storage/uploads/file-limits
