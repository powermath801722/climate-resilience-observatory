# Research and data pipeline

Status: proposed (2026-12-10). Decision record: [ADR-0002](decisions/ADR-0002-heavy-processing-in-github-actions.md).
Scientific choices (which satellite products, which ACS variables, which heat metrics) belong to the research divisions; this
document fixes **where and how** the computation runs so that results are reproducible and provenance-complete.

> Pending changes from the 2026-12-10 design review ([design-review.md](design-review.md)): step 10(a) no longer uploads
> to Supabase Storage (ADR-0013, owner to approve); step 10(b) moves to a `db-sync.yml` job that runs only after the
> release PR is merged, so the pipeline job holds no database key (ADR-0014); §5 reads `data/releases/CURRENT`, not
> `app_settings.current_data_release`; citations in agent reports are pre-checked in the worker (ADR-0019).

## 1. Two pipelines

| Pipeline | What | Where | Duration ceiling |
|---|---|---|---|
| **Data pipeline** | fetch raw inputs, raster processing (e.g. land surface temperature), zonal statistics to tracts, joins with census/ACS, QA, publish versioned release | GitHub Actions, Python | 6 h per job on GitHub-hosted runners; 35 days per workflow run |
| **Literature/agent pipeline** | literature discovery via OpenAlex/Crossref/Europe PMC/PubMed, screening, extraction, synthesis drafts, change proposals | Netlify background functions in steps (<=15 min each) driven by `agent_jobs`; optional Claude Batch API for bulk extraction (50 % off) | 15 min per step; unlimited steps |

## 2. Why the data pipeline is not in Netlify

- Background functions stop at 15 minutes and accept only 256 KB request payloads; scheduled functions stop at 30 s.
- Netlify Functions run JavaScript/TypeScript (and Go); the reviewed docs show no Python runtime, so the GDAL/rasterio/geopandas
  stack used for raster zonal statistics is not available there.
- Cost: on Netlify credits, compute is 10 credits per GB-hour; a single 15-minute run at default 1 GB is 2.5 credits and the Free
  plan has 300 credits per month, shared with deploys (15 credits each) and traffic. Overrun pauses **all** projects on the account.

## 3. Data pipeline design (GitHub Actions)

```
pipeline.yml  (on: schedule monthly; workflow_dispatch with inputs: region, version, dry_run)
  job: build-release (ubuntu, timeout-minutes: 300)
    1. checkout @ commit SHA (recorded)
    2. set up Python from lockfile (uv.lock or conda-lock) -> identical env every run
    3. restore cache: raw inputs keyed by input-manifest hash (Actions cache: 10 GB/repo)
    4. fetch.py   -> download inputs listed in data/regions/<region>.yaml; record URL, bytes, sha256, retrieved_at
    5. process    -> per-scene QA masks, compositing, unit conversion (documented parameters)
    6. aggregate  -> zonal stats to tracts for the declared census vintage; record n_pixels, coverage fraction
    7. join       -> census/ACS estimates WITH margins of error; no imputation without a flag
    8. qa.py      -> schema checks, range checks, coverage thresholds, spatial autocorrelation diagnostics (Moran's I) reported,
                     comparison with previous release (diff report)
    9. package    -> data/releases/<version>/{tracts.geojson|.pmtiles, metrics.csv, manifest.json, qa_report.json, README.md}
   10. publish    -> (a) upload bundle to Supabase Storage `releases/<version>/` (secret key from Actions secrets)
                     (b) upsert dataset_versions (status='candidate') and tract_metrics rows
                     (c) open a PR that bumps data/releases/CURRENT -> human merges to make it current
  job: verify (needs build-release): re-run steps 6-8 on a 5 % sample from cached inputs; fail if outputs differ beyond tolerance
```

Reproducibility contract (`manifest.json`): pipeline git SHA, lockfile hash, region config hash, every input (URL, sha256, size,
retrieved_at, licence), every parameter, every output (path, sha256, rows/features), runner OS image, start/end time, Actions run URL.
Anyone can re-run `workflow_dispatch` with the same SHA and compare hashes.

Integrity guards wired into QA (per the shared research brief): land surface temperature and air temperature are separate
`measure`s; observation vs projection is recorded per dataset; tract outputs carry the vintage to avoid boundary mismatch; MAUP is
reported by optionally publishing block-group aggregates alongside tracts; temporal mismatch is flagged when satellite period and ACS
period differ.

### Cost comparison (pilot scale)

| Option | Fit | Cost basis (verified 2026-12-10) | Verdict |
|---|---|---|---|
| (a) GitHub Actions Python pipeline publishing versioned files | 6 h jobs, full Python geo stack, logs and artifacts tied to commits | public repo: standard runners do not draw down included usage; private repo on GitHub Free: $12/month included compute, 500 MB artifacts, 10 GB cache | **Recommended** |
| (b) Netlify background functions | 15 min cap, 256 KB payload, no Python runtime shown in docs | 10 credits/GB-h; competes with the 300-credit Free allowance; overrun pauses all sites | Rejected for raster work; used only for agent steps |
| (c) External worker (container job service or VM) | unlimited duration, any runtime | separate account, billing and secrets; prices not researched in this pass | Keep as escape hatch if a job exceeds 6 h or needs >14 GB RAM; not needed for three counties |

If a step outgrows a single 6 h job, split by tile/county with a matrix (<=256 jobs per run) and merge in a final job.

## 4. Literature/agent pipeline

1. **Discovery** (tool calls from the agent worker): OpenAlex, Crossref, Europe PMC, PubMed E-utilities with the polite headers from
   the research brief. Results are stored in `fetched_documents` with hashes.
2. **Verification**: every DOI resolved through Crossref or OpenAlex; title/authors/year copied from the API response; retractions
   checked via Crossref `update-to`/`relation`. Unresolvable items stay `verification='unverified'` and cannot be published.
3. **Extraction** (high volume, cheap model): structured outputs into a strict JSON schema (`strict: true` tools); suitable for the
   Message Batches API when latency doesn't matter.
4. **Synthesis** (mid tier): drafts of dossier sections citing only `sources` rows that exist.
5. **Review**: drafts land as `review_status='draft'`; a human `super_admin` publishes, only through the publication RPCs (ADR-0020). Changes to repo files (dossiers, CSVs, code) only
   via `change_proposals` -> PR.

Step budgeting: each background step targets <= 12 minutes wall time, stops early when `elapsed > 11 min` or the token budget is
spent, saves `state`, and re-queues. Netlify retries a failed background invocation after 1 and then 2 minutes, so steps are
idempotent (keyed by `job_id + step`).

## 5. Outputs consumed by the app

- `app_settings.current_data_release` -> front end loads `releases/<version>/manifest.json`, then geometry and metrics.
- Methods page renders `manifest.json` + `qa_report.json` so every map carries its provenance and caveats.
