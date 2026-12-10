---
name: api-integration
description: "Call the Observatory's external data APIs safely and politely, with User-Agent, retry and backoff, per-source rate limits, caching and server-side keys. Apply when writing or changing any fetcher in the pipeline or a Netlify function."
---

# API integration

## Purpose
Every upstream call (Open-Meteo, NASA POWER, NWS, NOAA NCEI, Planetary Computer STAC, Census ACS, CDC PLACES, literature APIs)
follows the client rules in docs/research/api-inventory.md, so the Observatory stays inside free quotas, never leaks keys and
can reproduce every fetched value from its request URL, timestamp and hash.

## When to use
- Writing or editing fetch code in `pipeline/src/observatory_pipeline/fetch.py` (proposed layout, system-architecture.md §5).
- Adding a new data source or variable for Miami-Dade 12086, Broward 12011 or Palm Beach 12099.
- Building a server-side caching proxy for live data (forecasts, NWS alerts) in a Netlify function.
- Diagnosing a 403, 429, 302 or empty response from an upstream source.

## Inputs
- The source's section in docs/research/api-inventory.md (endpoint, params, documented and observed limits, failure shapes).
- Its entry in docs/research/dataset-register.csv and the rules in docs/research/data-quality-and-provenance.md.
- Keys, if needed, as server-side secrets only: `CENSUS_API_KEY` (required for ACS), optional `NOAA_CDO_TOKEN`,
  `OPENALEX_API_KEY` (docs/STATUS.md). Never in the PWA bundle.

## Procedure
1. Decide where the call runs. Bulk and historical pulls (Landsat, ACS, PLACES, TIGER, NRI, SVI, NLCD) run in the GitHub
   Actions pipeline (ADR-0002). Only small, live, cacheable calls (forecast, alerts) go through a Netlify function.
2. Send `User-Agent: climate-observatory-research/0.1 (+contact URL)` on every request. NWS returns an HTML 403 without it.
3. Retry 429 and 5xx with exponential backoff plus jitter, honouring `Retry-After`. Treat other 4xx as permanent: log and stop.
4. Respect per-source limits: Open-Meteo free tier 600/min, 5,000/h, 10,000/day, non-commercial; NCEI CDO 5 req/s and
   10,000/day per token, `limit` <= 1000; AQS <= 10 req/min, one year per request; Crossref observed 1 req/s public pool, send
   `mailto`; PubMed 3 req/s keyless; NASA POWER has no published limit, so run sequentially.
5. Handle source quirks: Census returns 302 to `missing_key.html` without a key and all values as strings; NWS mixes degF and
   degC in one object; Open-Meteo returns the grid-cell centre, so store requested and returned coordinates; Planetary Computer
   SAS tokens live about 15 minutes, refresh before expiry; NCEI omits missing elements; PLACES numbers arrive as strings.
6. Cache per the inventory: forecasts 1 h, NWS alerts 60 s, ACS vintages and climate projections permanently, ERA5 archive only
   when older than 7 days, NASA POWER re-fetch the latest 3 months, literature metadata 30 days.
7. Record provenance for every pull: exact request URL with keys redacted (`key=REDACTED`), `retrieved_at` (UTC),
   `source_last_modified` (e.g. `X-SODA2-Truth-Last-Modified`), SHA-256 of the raw bytes.
8. Keep raw responses out of Postgres (ADR-0010). Trimmed samples go in docs/research/samples/data-sources/.

## Quality bar
- No key appears in code, logs, URLs saved to the repo, or the browser bundle.
- Every derived value traces back to a logged request (data-quality-and-provenance.md §1).
- Upstream outages degrade to the last cached value, labelled with its retrieval time, never to silent zeros.

## Common failure modes
- Retrying a 400 or 404 forever: only 429 and 5xx are retryable.
- Treating Census or PLACES strings as numbers without parsing, or dropping the ACS MOE columns.
- Fetching from the browser, multiplying upstream calls per user and exposing keys.
- Using NWS alerts as history: the API keeps only 7 days, so the Observatory must poll and store its own archive.
- Testing against live APIs in CI and calling a quota failure a code bug; use labelled fixtures from samples instead.

## Validate
- Unit tests for the retry policy (429 and 5xx retried, other 4xx not) and for parsing each saved sample file.
- A dry run against one live endpoint, with the response saved and hashed; report it as live, and fixture runs as mocked.
- Grep the diff and built bundle for key names and key-like strings before opening the PR.

## Knowledge
- docs/research/api-inventory.md, docs/api-selection.md, docs/research/dataset-inventory.md, docs/research/dataset-register.csv
- docs/research/data-quality-and-provenance.md, docs/research/samples/data-sources/
- docs/architecture/research-pipeline.md, docs/architecture/decisions/ADR-0002-heavy-processing-in-github-actions.md,
  docs/architecture/decisions/ADR-0010-supabase-free-plan-budget.md
- knowledge/data-pipeline-engineer/ (step 8)
