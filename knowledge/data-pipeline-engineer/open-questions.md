# Open questions: data-pipeline-engineer

Last updated 2026-12-10. Each question names who can resolve it. Do not paper over these in code or docs.

| # | Question | Why it matters | Who resolves |
|---|---|---|---|
| 1 | Is the repository public or private? (ADR-0002 "human to confirm") | Decides whether Actions minutes are free or draw on $12/month | Project owner |
| 2 | Should ADR-0010 and platform-limits.md add the Free 2 GB fixed disk, read-only at 95 %, and the org-level fair-use rule (average daily DB size, 402)? | Our real risk is WAL on a 2 GB disk during loads, not only the 500 MB quota | Software-architect (ADR), via orchestrator |
| 3 | Which exact Census 2010→2020 tract relationship file and columns do we use, and which population weight? | Crosswalks for CEJST and SVI ≤ 2018; method choice belongs to scientists | Environmental-justice-researcher and statistician specify; pipeline implements |
| 4 | Why does the Open-Meteo archive sample report UTC-5 in July for America/New_York? Are daily extremes computed on standard-time days? | Day boundaries for daily max/min near midnight | Climatologist to check Open-Meteo docs; pipeline adds a test |
| 5 | Numeric tolerance and sampling for the `verify` job (5 % of what, compared how?) | research-pipeline.md does not define it | Software-architect with statistician |
| 6 | Should `requested_coordinates`, `returned_coordinates`, `checksum_scope` become required sidecar fields? | Seen to be needed in the sample | Data-quality owner (this agent) proposes; methodology-auditor agrees |
| 7 | Allowlist additions (www2.census.gov, svi2.cdc.gov, www.fema.gov, www.mrlc.gov, HeatRisk hosts, landsateuwest blob) | Several sources are DOCS-ONLY until allowed | Project owner (security-engineer reviews) |
| 8 | Who sets `CENSUS_API_KEY` (required) and optional `NOAA_CDO_TOKEN`, `OPENALEX_API_KEY`? | ACS data pulls cannot run without the key | Project owner in GitHub/Netlify settings |
| 9 | Fix the `nws-no-user-agent.json` fixture metadata (user_agent field vs empty header actually sent)? | Fixtures must describe the real request | This agent may edit samples? (samples live under docs/research/samples, outside our write paths) → orchestrator |
| 10 | Batch size for `tract_metrics` loads that keeps WAL safe on a 2 GB disk | Not documented by Supabase | This agent measures at step 11 |

## Sources to add (for the evidence librarian)

- Supabase "Understanding Database and Disk Size" (https://supabase.com/docs/guides/platform/database-size), as a
  technical-doc record, retrieved 2026-12-10.
- US Census Bureau "Relationship Files" page (https://www.census.gov/geographies/reference-files/time-series/geo/relationship-files.2020.html),
  and the specific 2020-2010 tract relationship file once chosen.
