# Status

Updated 2026-12-10.

| Guide step | State | Where |
|---|---|---|
| 2 Idea and APIs | Done | `docs/api-selection.md` |
| 3 GitHub repository | Done | github.com/powermath801722/climate-resilience-observatory |
| 4 Claude Code | Done | this session |
| 5A Scientific research | Done: 14 dossiers, 401 sources, 395 claims | `docs/research/` |
| 5B Data and architecture | Done: data inventory, 20 live samples, architecture, 8 ADRs | `docs/research/`, `docs/architecture/` |
| 5C Citation verification | Done: 369 verified, 0 invalid, 0 retracted | `docs/research/citation-audit.md` |
| 6 Expert roster | Next | |

## Decisions waiting for the project owner

From `docs/architecture/system-architecture.md`:

1. GitHub identity for agent pull requests (personal token vs GitHub App).
2. Repository visibility (currently public).
3. Netlify plan and preview policy: on Free, previews of agent branches would receive production secrets.
4. When to move Supabase to Pro.
5. Email provider for sign-up and reset emails (Supabase's built-in sender allows 2 per hour).
6. Spending caps (Anthropic Console, Netlify).
7. Model per agent tier (proposal: Opus 5.5 lead and code, Sonnet 5.5 research, Haiku 5.5 extraction).
8. Host for large map tiles (needs HTTP range requests).
9. Chart library licence.
10. Which paths agents may change.
11. How long to keep agent transcripts.

## Keys the project will need

`CENSUS_API_KEY` (required for ACS data), `ANTHROPIC_API_KEY`, `GITHUB_TOKEN`; optional `NOAA_CDO_TOKEN`, `OPENALEX_API_KEY`.

## Known limits of the research

See `docs/research/research-gaps.md`, last section.
