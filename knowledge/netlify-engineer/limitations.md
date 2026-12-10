# Limitations (netlify-engineer)

Last updated 2026-12-10.

- **How pages were read.** docs.netlify.com pages were read through a scraping service (the session proxy blocks direct
  access). Full pages: functions configuration, environment-variables overview, Deploy Previews, custom headers, CSP.
  Search excerpts only: credits pages (how credits work, plans, billing FAQ, monitor usage), functions environment variables,
  get-started env vars. Not re-read this session: background-functions, scheduled-functions, `netlify.toml` reference,
  pricing page; their facts come from docs/architecture/platform-limits.md (verified 2026-12-10).
- **Conflicting plan statements.** Per-deploy-context env values: the docs overview shows no plan badge; the pricing
  comparison (via platform-limits.md) says Free/Personal lack per-context scoping. Unresolved (open-questions.md).
- **Previews per branch.** Only an all-new-PRs switch is documented; ADR-0009's "off for `agent/*`" cannot be configured
  as written, as far as the pages read show.
- **Examples.** `examples/01-check-headers.mjs` ran (Node 22, 2026-12-10, 11/11 expected results) on a SYNTHETIC
  `_headers` file. It checks text, not live responses, and its thresholds (HSTS >= 1 year, required Permissions-Policy
  features) are project choices, not standards requirements. `examples/02-netlify.toml.illustrative` was not built or
  validated.
- **Credits.** GB-hour rounding and how streaming responses are metered were not found. Our planning split is a proposal.
- **Free plan facts change.** Netlify moved to credit-based plans recently enough that pages still mention "build minutes
  no longer calculated"; re-check before any budget decision.
