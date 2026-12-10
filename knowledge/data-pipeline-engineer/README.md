# Knowledge: data-pipeline-engineer (Dev)

Who uses it: Dev, the data-pipeline engineer, before writing or reviewing any fetcher, migration, release or size report.
Read on demand; it goes deeper than the preloaded skills (api-integration, data-provenance, postgis-database,
gis-analysis, automated-testing, reproducible-research, census-survey-data) and does not repeat them.

Last updated: 2026-12-10 (step 8).

## Reading order

1. `docs/01-source-fetch-rules.md`: per-source UA, keys, rate limits, caching, failure shapes.
2. `docs/02-provenance-sidecar-and-manifest.md`: sidecar fields, blocking checks, release manifest, Postgres mapping.
3. `docs/05-tract-vintages-and-geography-joins.md`: which vintage each source is on; crosswalk and coarse-grid rules.
4. `docs/04-github-actions-limits-and-pipeline-shape.md`: 6 h jobs, cache, matrix, visibility question.
5. `docs/03-supabase-free-budget-and-size-checks.md`: ADR-0010 plus the 2 GB disk and fair-use rules from Supabase docs.
6. `methods/01-adding-a-source.md`, then `methods/02-release-build-and-size-check.md`.
7. `examples/` (run them), `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| What User-Agent, rate and cache TTL for source X? Why did I get 403/302/429? | docs/01 |
| Which provenance fields are required and which failures block a release? | docs/02 |
| How big may Postgres get, how do I measure it, what happens at the limit? | docs/03, methods/02 |
| Will this job fit in Actions? | docs/04 |
| Can I join layer A to layer B on GEOID? | docs/05 |
| What are the steps to add a new variable? | methods/01 |
| What does a correct sidecar look like, with a real SHA-256? | examples/build_provenance_sidecar.py (+ .output.txt, + open-meteo-historical-era5.provenance.json) |
| Do the saved samples leak secrets or break the envelope contract? | examples/check_sample_envelopes.py (+ .output.txt) |
| What do we not know? | limitations.md, open-questions.md |

## Examples (run from the repo root)

```
python3 -I knowledge/data-pipeline-engineer/examples/build_provenance_sidecar.py
python3 -I knowledge/data-pipeline-engineer/examples/check_sample_envelopes.py
```

Both use only the standard library and saved files under `docs/research/samples/data-sources/`; no network.

## Repo documents this folder depends on

docs/research/api-inventory.md, dataset-inventory.md, dataset-register.csv, data-quality-and-provenance.md,
scientific-uncertainty.md; docs/architecture/research-pipeline.md, data-architecture.md, platform-limits.md;
ADR-0002, ADR-0003, ADR-0004, ADR-0010.
