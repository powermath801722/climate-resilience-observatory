---
title: Provenance sidecar and release manifest contract
agent: data-pipeline-engineer
sources:
  - repo: docs/research/data-quality-and-provenance.md section 1 (sidecar fields)
  - repo: docs/architecture/research-pipeline.md section 3 (manifest.json reproducibility contract)
  - repo: docs/architecture/data-architecture.md sections 2-3 (provenance columns, dataset_versions, tract_metrics)
  - repo: .claude/skills/data-provenance/SKILL.md
summary: The two provenance artefacts the pipeline must emit - a per-layer provenance.json sidecar and a per-release manifest.json - with which fields are required, which checks block a release, and how they map to Postgres rows.
related: [knowledge/data-pipeline-engineer/examples/build_provenance_sidecar.py, knowledge/data-pipeline-engineer/methods/02-release-build-and-size-check.md]
---

# Provenance sidecar and release manifest

## 1. Two artefacts, two scopes

| Artefact | Scope | Where | Defined in |
|---|---|---|---|
| `provenance.json` sidecar | one layer (e.g. `lst_summer_median_2024_tract`) | beside the layer file in the release bundle; rendered in "About this layer" | data-quality-and-provenance.md section 1 |
| `manifest.json` | one release (`data/releases/<version>/`) | release bundle; copied into `dataset_versions.input_manifest` / `output_manifest` | research-pipeline.md section 3 |
| `qa_report.json` | one release | release bundle; `dataset_versions.qa_report` | research-pipeline.md section 3 step 8 |

## 2. Sidecar: the 27 fields plus `variable_kind`

Fields (data-quality-and-provenance.md section 1): `layer_id`, `title`, `description`, `variable`, `quantity_kind`,
`units`, `source_ids[]`, `source_version`, `source_items[]`, `request_urls[]`, `retrieved_at`, `source_last_modified`,
`checksum_sha256`, `licence`, `attribution`, `spatial_unit`, `crs`, `geography_vintage`, `temporal_coverage`,
`temporal_aggregation`, `time_zone`, `processing_steps[]`, `uncertainty`, `missing_data`, `status_flags[]`,
`generated_by`, `generated_at`. The data-provenance skill adds `variable_kind` (observation / projection / model
estimate, never inferred from a name); data-architecture.md section 1 principle 2 requires the same.

Fields this note recommends adding because the samples showed they are needed (project proposal, not yet in the
rulebook; raise with the orchestrator before making them required):

| Extra field | Why (evidence) |
|---|---|
| `requested_coordinates`, `returned_coordinates` | grid APIs snap the point (data-quality-and-provenance.md section 3 already says "store both") |
| `checksum_scope` | the saved samples are trimmed; the hash then covers the trimmed file, not the HTTP body. Say which. |
| `api_reported_utc_offset_seconds` | the Open-Meteo archive sample reports `utc_offset_seconds: -18000` for July in America/New_York (see example output); keep what the API said |

### Blocking checks (fail the release)

1. Any required field missing or empty; `units` blank.
2. `quantity_kind` outside the controlled vocabulary, in particular a bare "temperature".
3. `checksum_sha256` not a 64-hex SHA-256 of the **raw** input.
4. A key, token, SAS signature or `sb_secret_` string in `request_urls` or anywhere in the file.
5. `best_match` (or any unpinned model mix) without a `model-unpinned` flag; such layers cannot feed trends.
6. LST layer whose title or legend text implies air temperature (scientific-uncertainty.md section 2).
7. ACS layer with no MOE in `uncertainty`; PLACES without CI; CMIP6 without model spread and ensemble size.

### Warnings (shown in the QA report, do not block)

- `retrieved_at` stored as a date only (all 20 saved samples do this; pipeline runs must store an instant).
- Temporal mismatch between joined layers > 3 years (data-quality-and-provenance.md section 4).

## 3. Release manifest: the reproducibility contract

From research-pipeline.md section 3: pipeline git SHA, lockfile hash, region config hash, every input (URL, sha256,
size, retrieved_at, licence), every parameter, every output (path, sha256, rows/features), runner OS image, start/end
time, Actions run URL. The `verify` job re-runs steps 6-8 on a 5 % sample from cached inputs and fails if outputs differ
beyond tolerance.

Minimal shape (illustrative, field names follow research-pipeline.md):

```json
{
  "release": "2026.12.1",
  "region": "south-florida-pilot",
  "pipeline_commit_sha": "<40-hex>",
  "lockfile_sha256": "<64-hex>",
  "region_config_sha256": "<64-hex>",
  "runner_image": "<from the runner>",
  "actions_run_url": "https://github.com/<owner>/<repo>/actions/runs/<id>",
  "started_at": "<UTC instant>", "finished_at": "<UTC instant>",
  "inputs":  [{"url": "...key=REDACTED", "sha256": "...", "bytes": 0, "retrieved_at": "...", "licence": "..."}],
  "parameters": {"lst_min_clear_obs": 3, "tract_valid_pixel_min": 0.5, "acs_cv_suppress": 0.40},
  "outputs": [{"path": "tracts.pmtiles", "sha256": "...", "features": 0}]
}
```

The parameter values shown are the proposed thresholds from data-quality-and-provenance.md section 5 (N ≥ 3 clear
observations; suppress tracts with < 50 % valid land pixels; suppress ACS CV > 40 %). Scientists own them; the pipeline
only records them.

## 4. Mapping to Postgres (ADR-0010 sized)

| Artefact | Row |
|---|---|
| manifest inputs/outputs | `dataset_versions.input_manifest`, `output_manifest` (jsonb) |
| QA report | `dataset_versions.qa_report` (jsonb) |
| per-tract values | `tract_metrics` long format with `moe`, `ci_low`, `ci_high`, `n_obs`, `unit`, `period_start/end`, `flags[]` |
| raw responses, rasters, sidecar files | **not** Postgres: release bundle or Actions cache (ADR-0010 decision 3) |

`dataset_versions` rows are append-only; a correction is a new row with `supersedes` (data-architecture.md principle 4).

## Limitations

- No `pipeline/` code exists yet; the field list is a contract, not an implemented schema. JSON Schema for the sidecar
  is not yet written (open question).
- The 5 % verify sample and "tolerance" are not defined numerically in research-pipeline.md.

## How this applies to the Observatory

`qa.py` should import one schema for both sidecar and manifest and run the blocking checks above; the example script in
`examples/build_provenance_sidecar.py` is a standard-library prototype of those checks run against a real saved sample.
