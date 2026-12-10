---
title: Platform limits that shape design, with their sources
agent: software-architect
sources:
  - repo: docs/architecture/platform-limits.md (all rows verified 2026-12-10 on the URLs it lists)
  - url: https://docs.netlify.com/build/functions/environment-variables/
    retrieved: 2026-12-10
    institution: Netlify
  - url: https://supabase.com/docs/guides/getting-started/api-keys
    retrieved: 2026-12-10
    institution: Supabase
  - url: https://code.claude.com/docs/en/sub-agents
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
summary: The limits that actually decide architecture choices here (Netlify execution and credits, Supabase Free caps,
  GitHub Actions job limits, Claude API facts, Claude Code agent limits), each with the design consequence. Values live in
  platform-limits.md; this note adds the consequences and the 2026-12-10 re-checks.
related: [docs/architecture/platform-limits.md, knowledge/software-architect/docs/interfaces.md]
---

# Limits that shape design

Values are quoted from `docs/architecture/platform-limits.md`, which cites the official page for each row (verified
2026-12-10). Re-verify before any capacity or budget commitment.

| Limit | Value | Design consequence |
|---|---|---|
| Netlify sync function | 60 s, not configurable | Chat turns that may run long become `agent_jobs` (system-architecture.md §4 flow 1) |
| Netlify streamed response | 60 s, 20 MB | Same; stream only short turns |
| Netlify background function | 15 min; 202 to client; retries after 1 and 2 min; 256 KB payload | Steps <= about 12 min, idempotent; pass ids, not documents (ADR-0006) |
| Netlify scheduled function | 30 s; only on published deploys; not invokable by URL | Dispatcher only dispatches |
| Netlify Free credits | 300/month hard limit; deploy = 15; compute 10/GB-h; overrun pauses **all** projects | Batch merges; lower function memory for I/O-bound steps; 20 deploys = whole month |
| Netlify env vars in `netlify.toml` | Not available to functions | Secrets set in UI/CLI/API only |
| Netlify env var scopes | Scopes (including Functions) on Pro and above; values fixed at deploy time for every deploy, previews included | On Free, previews would get production secrets, hence no `agent/*` previews (ADR-0009); rotating a secret needs a redeploy |
| Supabase Free | 500 MB DB, 500 MB RAM, 1 GB storage, 50 MB/file, 2 active projects, pause after 1 week idle | ADR-0010 budget; no rasters in Postgres; restore-project step in runbook |
| Supabase Auth built-in email | 2 emails/hour, every plan | Custom SMTP before inviting users (deferred to step 11) |
| Supabase keys | `sb_publishable_` (browser, RLS applies) / `sb_secret_` (backend, bypasses RLS); legacy `anon`/`service_role` deprecated early 2027 | Start on new keys; secret key only in functions and Actions secrets |
| GitHub Actions | 6 h/job hosted; 35 days/run; matrix <= 256; Free: 500 MB artifacts, 10 GB cache/repo | Pipeline lives here (ADR-0002); split long jobs |
| GitHub create tree | Omitting `base_tree` deletes unlisted files | PR creator test must cover it (ADR-0001) |
| Claude API | Model ids `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`, `claude-fable-5-2`; 1M context; 128K output | Tiering in ADR-0005; prices in platform-limits.md |
| Claude Code subagents | Up to three nested layers by default (we set 2); at least 20 concurrent | Only the orchestrator delegates (ADR-0011) |

## Re-checked on 2026-12-10 for this note

- Netlify (functions environment-variables page): variables declared in `netlify.toml` "are not available to serverless
  functions"; on Pro and above a variable's scope must include **Functions** to reach them at runtime; each deploy,
  "including Deploy Previews and branch deploys", uses the values set at deploy time; in Lambda compatibility mode all
  variables together cannot exceed 4 KB.
- Supabase (API keys page): publishable keys are safe to expose and reach only what RLS allows; secret keys bypass RLS
  through the `service_role` Postgres role (`BYPASSRLS`); a secret key "doesn't work in a browser" (Supabase returns 401 by
  matching the User-Agent); legacy keys stay valid until disabled in the dashboard.

## Not verified (carried from platform-limits.md)

Per-minute runner prices for private repositories; the permission needed for the `workflow_dispatch` REST endpoint;
whether PRs opened by a PAT trigger `pull_request` workflows; HTTP Range support of the eventual tile host.
