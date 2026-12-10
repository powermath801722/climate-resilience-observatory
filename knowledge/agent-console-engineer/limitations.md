# Limitations (agent-console-engineer)

Last updated 2026-12-10.

## Documentation coverage
- Anthropic pages read 2026-12-10: handling-stop-reasons, streaming, refusals-and-fallback, prompt-caching, tool-use
  overview, define-tools, strict-tool-use, and the first part of the Messages API reference. Several pages were longer
  than the reader's window (stop reasons 125k chars, caching 157k chars, Messages reference 1.3M chars); sections past the
  window were not read. Model ids, prices, effort defaults and retirement dates are carried from platform-limits.md §3
  (verified 2026-12-10 by the architecture step), not re-read here.
- GitHub REST pages (refs, blobs, trees, commits, pulls) were read through a scraping service at API version 2026-03-10.
  The PAT-triggers-workflows question, exact 422 texts and secondary-rate-limit thresholds remain unverified.
- PostgreSQL SELECT page read at "current" (19); Supabase's Postgres version not checked.

## Examples
- `examples/01-pr-flow-mocked.mjs` and `examples/02-stop-reason-router.mjs` ran on Node 22 on 2026-12-10 and passed, but
  **every external call is mocked** and every response is SYNTHETIC. They prove our orchestration and routing logic only.
  The github-pr-flow skill still requires one real end-to-end run against the repository (throwaway `agent/test-*` PR);
  that has **not been run**.
- The allow-list in examples/01 is the *initial proposal* from security-architecture.md §5, which a human must confirm at
  step 12B. The regexes are illustrative, not reviewed.

## Platform and budget limits that shape the design
- Netlify sync/streaming functions stop at 60 s; background at 15 min; scheduled at 30 s (platform-limits.md §1).
- Anthropic Console cap $10/month (ADR-0009): roughly 8 Opus 5.5 research steps of 200k in / 20k out without caching, by
  ADR-0005's indicative $1.20 each (our division, not a measured figure). Caching and Haiku extraction change this a lot.
- Strict tools guarantee schema shape, not intent; server-side validation remains authoritative.
- Refusal handling: docs recommend retrying on another model; our skill says do not rephrase-and-retry. Model fallback is
  not enabled (open-questions.md).
