# Limitations: data-pipeline-engineer

Last updated 2026-12-10. Known limits of the evidence, data and tools for this role.

## Evidence and documentation

- **Many rate limits are unpublished.** NWS, NASA POWER, NCEI Access Data Service and Planetary Computer STAC have no
  numeric limit in the pages read (docs/research/api-inventory.md). Our throttles are policy, not provider facts.
- **Docs-only sources.** HeatRisk, MRLC NLCD, USFS TCC, TIGER, SVI, OpenFEMA NRI, AirNow and AQS were not fetched; hosts
  are not on the allowlist or need keys (dataset-inventory.md). Formats and vintages for these come from documentation.
- **Census key behaviour contradicts older docs.** Live behaviour (302 without key) disagrees with an older page that
  allowed 500 keyless queries a day (dataset-inventory.md). Trust the live behaviour; re-check when the key arrives.
- **Supabase size behaviour** is from one docs page updated 2026-11-18 (fetched 2026-12-10). The fair-use rule (average
  daily size, org-level, 402) and the 2 GB fixed Free disk are not in ADR-0010 or platform-limits.md yet.
- **GitHub Actions** single-CPU 15-minute timeout came from a search excerpt only (platform-limits.md).

## Data

- **Saved samples are trimmed** and record `retrieved` as a date only; hashes over them cover the trimmed file, not the
  original HTTP body (examples/build_provenance_sidecar.output.txt).
- **One sample's metadata is inconsistent:** `nws-no-user-agent.json` records `user_agent: climate-observatory-research/0.1`
  but describes a request sent with an empty User-Agent (examples/check_sample_envelopes.output.txt shows it as "ok"
  because the checker trusts the field).
- **Open-Meteo archive sample reports `utc_offset_seconds: -18000` (`GMT-5`) for July** with `timezone=America/New_York`,
  where civil time is UTC-4. Whether daily aggregation then uses standard-time days is unverified.
- **Reanalysis vs station:** in the overlapping days, grid TMAX was 2.0-2.4 degC below Miami Intl station TMAX (computed in
  the example from the two saved samples; three days only, one station, not a bias estimate).
- **Open-Meteo Climate API** returned 429 in research; no CMIP6 sample with data exists in the repo.

## Tools

- No `pipeline/` code, lockfile, region config or Actions workflow exists yet; all procedures are designs.
- Byte size per `tract_metrics` row is unmeasured, so Postgres footprint figures are estimates until step 11.
- Subagent shells may not fetch from the web; live pulls run in the Actions pipeline, so local reproduction depends on
  cached responses.
