---
title: Planetary Computer STAC search and SAS signing rules
agent: remote-sensing-specialist
sources:
  - {id: "mpc-sas-docs"}
  - {id: "mpc-stac-landsat-c2-l2"}
summary: STAC search needs no key; every asset read needs a SAS token obtained anonymously. Tokens are short-lived (observed ~15 min; docs say public tokens are moving to 24 h), are signed server-side only, never cached past msft:expiry, never logged and never shipped to the browser.
related: [docs/research/api-inventory.md, docs/research/samples/remote-sensing/query_landsat_stac.py, .claude/skills/secure-development/SKILL.md, docs/architecture/decisions/ADR-0002-heavy-processing-in-github-actions.md]
---

# STAC and SAS signing

## Facts (repo evidence and bibliography)

- Search: `POST https://planetarycomputer.microsoft.com/api/stac/v1/search`, collection `landsat-c2-l2`; no account or token
  [mpc-sas-docs]; paging via `links[rel=next]` (api-inventory.md §6). Sample query script:
  docs/research/samples/remote-sensing/query_landsat_stac.py (stdlib, User-Agent set).
- Assets are Azure Blob URLs (`landsateuwest.blob.core.windows.net`); "all data assets require a token", anonymous from
  `/api/sas/v1/token/landsat-c2-l2` or `/api/sas/v1/sign?href=`; public tokens are moving to 24 h; check `msft:expiry` [mpc-sas-docs].
- Observed: token issued 02:49Z expired 03:04:14Z (~15 min) (api-inventory.md §6); the saved query's token expiry was
  2026-12-10T03:11:43Z. Expired token -> 403 from blob storage.
- Untested: unsigned and signed HEAD requests to blob storage both failed at the research sandbox proxy (403, host not allowed),
  so "unsigned reads fail" is documented, not observed (sample `signing_check`).

## Rules

1. Search may run anywhere the pipeline runs; pixel reads only in GitHub Actions (ADR-0002), never in Postgres or Netlify.
2. Request a token immediately before reads; refresh when `now >= msft:expiry - margin`; on 403, refresh once and retry.
3. Never write the token to disk, logs, provenance, cache keys or the client bundle; provenance stores the unsigned href pattern
   (the sample script stores only `href.split("?")[0]`).
4. Record per item: id, `datetime` (UTC), platform, WRS-2 path/row, `landsat:collection_category`, scene and land cloud cover.
5. Cache search results per (bbox, season) for days; derived composites permanently with their item ids (api-inventory.md §6).
6. You (remote-sensing specialist) do not call these endpoints: write the request spec; the data-pipeline engineer or Actions
   runs it.

## Limits

- The SAS documentation is JavaScript-rendered and was read via Firecrawl in the research step; policy text may change.
- Token lifetime in production is uncertain (15 min observed vs 24 h announced): code must handle both.
