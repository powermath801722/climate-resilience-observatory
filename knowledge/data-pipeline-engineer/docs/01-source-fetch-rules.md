---
title: Per-source fetch rules (User-Agent, keys, rate limits, caching, failure shapes)
agent: data-pipeline-engineer
sources:
  - repo: docs/research/api-inventory.md (checked 2026-12-10; "observed" vs "documented" kept as there)
  - repo: docs/research/dataset-inventory.md; docs/research/dataset-register.csv
  - repo: docs/research/samples/data-sources/*.json (20 saved responses, 2026-12-10)
  - id: [mpc-stac-landsat-c2-l2]
  - id: [cdc-places-2025-tract]
summary: One table per source of what a fetcher must send, where it runs, how fast it may call, what to cache and how the source fails. Condensed from api-inventory.md; read that file for endpoints and example requests.
related: [knowledge/data-pipeline-engineer/docs/02-provenance-sidecar-and-manifest.md, .claude/skills/api-integration/SKILL.md, docs/research/data-quality-and-provenance.md]
---

# Per-source fetch rules

The api-integration skill gives the general procedure (User-Agent, retry 429/5xx with backoff and `Retry-After`, other
4xx permanent). This note is the per-source lookup table the skill does not have. Nothing here is new evidence: every
row is from `docs/research/api-inventory.md` or `dataset-inventory.md` (checked 2026-12-10). Where those files say
"documented" the limit came from the provider's page; "observed" means seen in a response in that session.

## 1. Rules that apply to every source

| Rule | Source in repo |
|---|---|
| `User-Agent: climate-observatory-research/0.1 (+contact URL)` on every request | api-inventory.md (common client rules) |
| Keys only server-side (GitHub Actions secrets for the pipeline, Netlify env for functions); never in the PWA bundle, never in a sidecar | api-inventory.md; deployment-architecture.md section 3 |
| Log request URLs with `key=REDACTED`; strip Planetary Computer SAS tokens from hrefs | data-quality-and-provenance.md section 1; data-provenance skill |
| Bulk/historical pulls run in the Actions pipeline; only small live calls (forecast, alerts) go through a caching Netlify function | ADR-0002; api-integration skill |
| Store `retrieved_at` as a UTC instant, SHA-256 of raw bytes, and the response headers that carry versions (`Last-Modified`, `X-SODA2-Truth-Last-Modified`) | data-quality-and-provenance.md section 1 |
| Run sequentially unless a source documents a concurrency allowance | api-inventory.md (POWER, NCEI notes) |

## 2. Source table

| Source (register id) | Key | Where it runs | Rate limit | Cache rule | Failure shape (observed unless marked) |
|---|---|---|---|---|---|
| Open-Meteo forecast/historical/climate (`openmeteo-*`) | none | forecast: function; historical and climate: pipeline | documented free tier: 600/min, 5,000/h, 10,000/day, 300,000/month per IP/app; non-commercial only | forecast 1 h per rounded lat/lon; historical indefinitely once older than 7 days; climate permanently | JSON `{"error":true,"reason":...}` with 4xx; HTTP 429 "Daily API request limit exceeded" seen from a shared egress IP |
| NASA POWER | none | pipeline | no numeric limit found; run sequentially; ≤20 parameters per point request; regional requests 1 parameter | archive immutable once final; re-fetch last 3 months | fill value -999 in body (convert to null) |
| NWS api.weather.gov | none, but User-Agent **required** | function (alerts, forecast); pipeline (zones) | not published; over-limit errors clear in about 5 s (documented wording: "generous") | alerts 60 s with `If-Modified-Since`; forecasts 15-60 min; points/zones months | 403 HTML "Access Denied" with empty User-Agent (sample `nws-no-user-agent.json`); 404 outside coverage; `application/problem+json` otherwise |
| NWS HeatRisk | none | pipeline (host not on allowlist; not fetched) | n/a | once a day after WPC issuance; keep dated archive copy | not observed |
| NCEI CDO v2 | **token** (`NOAA_CDO_TOKEN`, optional) | pipeline | documented 5 req/s and 10,000/day per token; `limit` ≤1000 | daily summaries older than 2 weeks rarely change; re-pull last 30 days weekly | 400 "Token parameter is required." without token |
| NCEI Access Data Service (`ncei-ads`) | none | pipeline | no published limit; ≤1 station-year per request | as above | values are strings; missing elements simply absent |
| Planetary Computer STAC, Landsat C2 L2 | anonymous SAS token | pipeline | not documented in the pages read | search results per (bbox, season) for days; composites permanently with item ids | expired token → 403 from blob storage; token lived about 15 min (observed 02:49Z → 03:04:14Z); STAC 5xx under load |
| Census ACS 5-year | **key required** (`CENSUS_API_KEY`) | pipeline | ≤50 variables per query | permanently, keyed by vintage | 302 to `missing_key.html` without key; 400 plain text for bad variables; 204 no rows |
| CDC PLACES (Socrata `cwsq-ngmh`) | optional `X-App-Token` | pipeline | throttled without token (429) | per release; check `X-SODA2-Truth-Last-Modified` weekly | 400 JSON `{code,message}` for bad SoQL |
| TIGER, SVI, NRI, NLCD, TCC | none | pipeline (bulk files) | n/a | download once per release, record SHA-256, file name, release date | NRI legacy host 301 → RAPT page |
| AirNow / AQS | **keys** | pipeline (not fetched) | AirNow per-key hourly limit; AQS ≤10 req/min, 5 s pause, ≤5 params, one calendar year per request (documented) | AirNow obs 1 h, forecast 1 day | AirNow errors are XML |
| Crossref, OpenAlex, Europe PMC, PubMed | none / optional keys | agent functions (literature pipeline) | Crossref observed `x-rate-limit-limit: 1` per 1 s public pool; OpenAlex usage-priced (about $0.10/day keyless, observed $0.001 per list call); PubMed 3 req/s keyless | 30 days; re-check retractions before publishing | 429 with backoff |

## 3. Things the table hides

- **Shared egress IPs.** Open-Meteo limits are per IP. The 429 in this research came from a shared IP. GitHub-hosted
  runners and Netlify functions also share IPs, so plan for 429 even below our own call counts, and precompute climate
  data offline (dataset-inventory.md, Open-Meteo section).
- **Mixed units in one response.** NWS hourly periods give `temperature` in degF and `dewpoint` in degC
  (data-quality-and-provenance.md section 2). Normalise per field from its own unit field.
- **Grid snapping.** Open-Meteo returned 25.7645,-80.1961 for a 25.7617,-80.1918 archive request. Store both
  (example: `examples/build_provenance_sidecar.py`).
- **Model mixing.** Open-Meteo `best_match` blends ERA5, ERA5-Land and IFS and changes mix in 2017. Pin `models=` for
  any trend (dataset-inventory.md).
- **Event renames.** NWS renamed "Excessive Heat" to "Extreme Heat" in 2025; alert filters must match both.
- **Cross-ocean reads.** Landsat asset hrefs resolve to Azure West Europe storage (observed); expect latency and egress
  cost per pixel read. Keep reads windowed to the pilot bbox.

## Limitations

- Several limits are "not published" or "not found in the pages read"; treat the conservative choices above as
  project policy, not provider facts.
- Hosts marked not fetched (HeatRisk, MRLC, FEMA, SVI, AirNow, AQS, TIGER) have documentation-only facts.

## How this applies to the Observatory

Each fetcher in `pipeline/` (planned layout) should carry a small per-source config (UA, key name, max rate, cache TTL,
retryable statuses) generated from this table, so the policy lives in one place and is testable with recorded responses
from `docs/research/samples/data-sources/`.
