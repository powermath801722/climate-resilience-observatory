---
title: How we add a data source or variable
agent: data-pipeline-engineer
sources:
  - repo: docs/research/api-inventory.md; docs/research/dataset-inventory.md; docs/research/dataset-register.csv
  - repo: docs/research/data-quality-and-provenance.md
  - repo: .claude/skills/api-integration/SKILL.md; .claude/skills/data-provenance/SKILL.md
summary: Step-by-step, from "a scientist wants variable X" to a tested fetcher with a sidecar, a register row and a recorded sample. The pipeline engineer implements; the scientist owns the choice of variable and method.
related: [knowledge/data-pipeline-engineer/docs/01-source-fetch-rules.md, knowledge/data-pipeline-engineer/examples/check_sample_envelopes.py]
---

# Adding a source or variable

## Before writing code

1. **Get the request in writing from the owning scientist** (via the orchestrator): variable, metric label, data type,
   spatial unit, period, and the uncertainty they expect shown. We never choose the method (roster: "You never decide:
   choosing scientific methods").
2. **Check the register.** Is the source already in `dataset-register.csv`? If not, add a row (we own the file) with
   status LIVE-OK / LIVE-FAIL / DOCS-ONLY exactly as dataset-inventory.md defines them. Never mark LIVE-OK without a run.
3. **Classify where it runs** (ADR-0002): bulk or historical → pipeline; small live and cacheable → Netlify function
   (hand to the netlify-engineer through the orchestrator).
4. **Check the network allowlist.** Hosts not allowed (dataset-inventory.md "Hosts to add") need an owner decision; do
   not route around the proxy.
5. **Keys.** If a key is needed, name the secret (e.g. `CENSUS_API_KEY`) and ask the owner to set it in Actions secrets.
   Never paste, print or commit a key.

## Writing the fetcher

6. Per-source config from docs/01 table: UA, key name, rate, cache TTL, retryable statuses.
7. Record for every response: final URL (redacted), HTTP status, selected headers (`Last-Modified`,
   `X-SODA2-Truth-Last-Modified`, `x-rate-limit-*`), `retrieved_at` as UTC instant, bytes, SHA-256 of raw bytes.
8. Normalise units per field (degF→degC for NWS temperature only; dewpoint already degC); convert sentinels to null
   (ACS -666666666 family, SVI/POWER -999, Landsat DN 0); never fill silently.
9. Save one trimmed response to `data/` test fixtures in the same envelope as `docs/research/samples/data-sources/`
   (`source, request_url, http_status, retrieved, user_agent, note, sample`), and run
   `examples/check_sample_envelopes.py`-style checks on it.

## Tests (automated-testing skill)

10. Unit tests against the saved fixture: parsing, unit conversion, sentinel handling, grid-snap recording.
11. Failure tests with recorded failure shapes: 403 HTML (NWS without UA), 302 (ACS without key), 400 (CDO without
    token), 429 (Open-Meteo). Label these as recorded responses, not live calls.
12. Sidecar validation test (blocking checks in docs/02).

## Hand-off

13. Report: files changed, which tests ran (with output), what is DOCS-ONLY, and the reviewer list (Priya,
    remote-sensing-specialist; Vera, security-engineer). Update `api-inventory.md` with any newly observed behaviour,
    marked observed with date.

## Common mistakes seen in this project's samples

- Recording `retrieved` as a date only (all 20 samples). Fine for research notes, not for pipeline runs.
- Default `best_match` model in Open-Meteo historical (sample). Pin the model.
- `nws-no-user-agent.json` records `user_agent: climate-observatory-research/0.1` while its note says the request was
  sent with an empty User-Agent. A fixture's metadata must describe the request actually sent.

## Limitations

No `pipeline/` code exists yet, so steps 6-12 describe the intended fetcher shape; recorded failure fixtures exist only for the sources sampled on 2026-12-10.

## How this applies to the Observatory

Following these steps keeps every new variable traceable from request URL to tract value, with failure behaviour tested before the first live run in Actions.
