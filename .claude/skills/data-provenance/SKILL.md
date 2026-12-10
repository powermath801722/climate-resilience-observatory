---
name: data-provenance
description: "Attach complete provenance to every raw input and derived layer: required sidecar fields, source versions, release manifests and SHA-256 hashes. Use when designing, building, publishing or reviewing any dataset, pipeline step or tract metric."
---

# Provenance, versions and manifests

## Purpose
Every number on the map must trace to its inputs, code commit, parameters and hashes, so anyone can re-run the release
and get the same bytes. This skill fixes the fields, where they live, and the checks that block a release without them.

## When to use
- Adding a source to `docs/research/dataset-register.csv` or a fetch step to the pipeline.
- Producing a derived layer (LST composite, heat-day count, tract metric, ACS join) or a release bundle.
- Designing `datasets`, `dataset_versions` or `tract_metrics` (docs/architecture/data-architecture.md) or the
  "About this layer" panel.
- Reviewing a pull request that changes pipeline parameters or a data release.

## Inputs
- Source id from dataset-register.csv and its exact release (e.g. `Collection 2 Level-2`, `ACS 2020-2024`, `NRI v1.20`).
- Raw files or API responses as fetched, with request URLs and response headers (`Last-Modified`,
  `X-SODA2-Truth-Last-Modified`).
- Pipeline commit SHA, lockfile hash and region config (`data/regions/<region>.yaml`, planned in research-pipeline.md).

## Procedure
1. For every layer write a `provenance.json` sidecar (or GeoParquet/COG metadata) with all fields in
   docs/research/data-quality-and-provenance.md §1: `layer_id`, `title`, `description`, `variable`, `quantity_kind`, `units`,
   `source_ids[]`, `source_version`, `source_items[]`, `request_urls[]`, `retrieved_at`, `source_last_modified`,
   `checksum_sha256`, `licence`, `attribution`, `spatial_unit`, `crs`, `geography_vintage`, `temporal_coverage`,
   `temporal_aggregation`, `time_zone`, `processing_steps[]`, `uncertainty`, `missing_data`, `status_flags[]`,
   `generated_by`, `generated_at`.
2. `quantity_kind` must name air temperature vs LST vs apparent temperature vs index; `units` is never blank (UCUM-style);
   observation vs projection vs model estimate is an explicit field (`variable_kind`), never inferred from a name.
3. Redact secrets in `request_urls` (`key=REDACTED`). Strip SAS tokens from Planetary Computer hrefs. Never store keys,
   tokens or `.env` content anywhere in a manifest.
4. Hash each raw download with SHA-256 at fetch time; keep the raw response, or a trimmed copy plus its checksum, beside the
   derived file (pattern: docs/research/samples/data-sources/). Archived mirrors (EJScreen, CEJST) need URL, date and checksum.
5. Record each processing step in order with its parameters and code commit: scale factor, QA mask bits used, thresholds,
   compositing rule, resampling method, zonal statistic, population weighting choice, imputation flags.
6. Record both requested and returned coordinates for grid APIs, the native CRS, and the period of every joined layer;
   flag temporal mismatch (e.g. > 3 years between LST and ACS).
7. Build the release `manifest.json` in GitHub Actions (ADR-0002): pipeline git SHA, lockfile hash, region config hash, every
   input (URL, sha256, size, retrieved_at, licence), every parameter, every output (path, sha256, rows/features), runner
   image, start/end time, Actions run URL. Package with `qa_report.json` under `data/releases/<version>/`.
8. Publish as `dataset_versions` status `candidate`; a human merge of the PR that bumps `data/releases/CURRENT` makes it
   current. Versions are append-only; corrections create a new row that `supersedes` the old one.
9. Respect ADR-0010: Postgres holds only manifests, version rows and small long-format `tract_metrics`; rasters, scenes, raw
   responses and large GeoJSON stay in release bundles or the Actions cache, nothing over 50 MB in Storage.

## Quality bar
- No layer without a complete sidecar; `uncertainty` filled for ACS (MOE), PLACES (CI), CMIP6 (model spread, ensemble
  size) and satellite (n scenes, clear fraction, ST uncertainty), or "not quantified" stated.
- Status badges carried through: `experimental` (HeatRisk), `preliminary` (AirNow), `archived-unofficial`, `model-based`.
- Licence and attribution present (e.g. "Weather data by Open-Meteo.com", CC BY 4.0).
- A re-run with the same SHA and cached inputs reproduces output hashes, or differences are explained in the diff report.

## Common failure modes
- `retrieved_at` in local time without zone; ACS 2020-2024 labelled "2024"; PLACES 2025 release labelled as 2025 data.
- Open-Meteo `best_match` recorded instead of the pinned model; NRI version not archived.
- Signed URL or API key leaked into `request_urls` or logs.
- Hashing the derived file but not the raw inputs; overwriting a version in place.
- Mocked or cached fixtures counted as live data without a label.

## Validate
- Schema check of every sidecar and manifest in pipeline `qa.py`; fail on missing fields or blank units.
- `verify` job re-runs aggregation on a 5% sample and compares hashes within tolerance (research-pipeline.md §3).
- grep manifests for `key=`, `sig=`, `token` values before publishing.
- Database size checked after loads and recorded in docs/STATUS.md (ADR-0010).
- Software-architect or data-pipeline-engineer review; methodology-auditor confirms labels before release.

## Knowledge
- docs/research/data-quality-and-provenance.md (fields, units, CRS, time, missing data)
- docs/architecture/data-architecture.md (§2 provenance columns, dataset_versions, tract_metrics)
- docs/architecture/research-pipeline.md; docs/architecture/decisions/ADR-0002-heavy-processing-in-github-actions.md
- docs/architecture/decisions/ADR-0010-supabase-free-plan-budget.md; docs/architecture/platform-limits.md
- docs/research/dataset-register.csv; docs/research/dataset-inventory.md; docs/research/samples/data-sources/
- knowledge/data-pipeline-engineer/, knowledge/remote-sensing-specialist/, knowledge/software-architect/ (step 8)
