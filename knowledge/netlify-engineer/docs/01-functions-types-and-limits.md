---
title: Netlify function types, limits and defaults
agent: netlify-engineer
sources:
  - {url: "https://docs.netlify.com/build/functions/configuration/", retrieved: "2026-12-10", institution: "Netlify (Default values table)"}
  - {url: "https://docs.netlify.com/manage/routing/headers/", retrieved: "2026-12-10", institution: "Netlify (Limitations)"}
  - {url: "https://docs.netlify.com/build/functions/background-functions.md", retrieved: "2026-12-10", institution: "Netlify (via docs/architecture/platform-limits.md \u00a71; not re-read in this session)"}
  - {url: "https://docs.netlify.com/build/functions/scheduled-functions.md", retrieved: "2026-12-10", institution: "Netlify (via platform-limits.md \u00a71; read there as a page summary)"}
summary: Sync 60 s, scheduled 30 s, background 15 min, none configurable; 1024 MB default memory; 6 MB buffered and 20 MB streamed payloads; default region cmh. Custom headers from _headers do not apply to function responses.
related: [docs/architecture/platform-limits.md §1, docs/architecture/decisions/ADR-0006-job-queue-postgres-leases.md, docs/02-credits-and-plan.md, knowledge/agent-console-engineer/methods/02-agent-step-loop.md, .claude/skills/netlify-deploy/SKILL.md]
---

# Function types and limits

## Default values table (configuration page, read 2026-12-10)
| Setting | Default | Configurable? |
|---|---|---|
| Region | `cmh` (US East, Ohio) | yes (UI for all functions; `config.region` per function overrides) |
| Memory | 1024 MB | yes (memory or vCPU) |
| Synchronous execution limit | 60 seconds | **no** |
| Scheduled execution limit | 30 seconds | **no** |
| Background execution limit | 15 minutes | **no** |
| Buffered request/response payload | 6 MB (binary bodies are Base64-encoded, ~30 % overhead, effectively 4.5 MB) | no |
| Streamed response payload | 20 MB | no |
- Sites created before 2023-10-04 may have another default region. Changing the region in the UI needs a redeploy; old
  deploys keep their region. Each function runs in exactly one region.

## From platform-limits.md §1 (verified 2026-12-10 by the architecture step; not re-read here)
- Background: client gets `202` immediately; on error Netlify retries after 1 min, then 2 min later; no response
  streaming; 256 KB request/response payload; available on Free.
- Scheduled: cron in code (`config.schedule`) or `netlify.toml`; cannot be invoked by URL; run only on **published**
  deploys; no payload.
- `context.waitUntil()` work counts toward the execution limit and billing.
- `config.rateLimit` (`windowSize`, `windowLimit`, `aggregateBy` ip/domain, action `rate_limit` or `rewrite`).
- Function logs kept 24 h on Free.

## Headers and functions (headers page, read 2026-12-10)
"Custom headers apply only to files Netlify serves from our own backing store. If you are proxying content ... or dealing
with a URL handled by a function or edge function ... custom headers won't be applied to that content. In those cases ...
the function should return any required headers instead."
Consequence: headers that `/api/*` responses need (`Cache-Control: no-store` for agent output, `X-Content-Type-Options:
nosniff`, a correct `Content-Type`) must be set **in function code**; `_headers` rules will not reach them.

## Limitations
- The background and scheduled pages were not re-read in this session; their facts rest on the architecture step's
  2026-12-10 reading.
- Memory/vCPU options and their credit effect were not read in detail.

## How this applies to the Observatory
| Function (proposed layout) | Type | Must finish within |
|---|---|---|
| `agents-chat`, `jobs`, `proposals-approve`, `admin/kill-switch` | sync (streaming for chat) | 60 s |
| `agent-step-background`, `proposal-pr-background` | background | 15 min (work budget ~11-12 min, lease 14 min, ADR-0006) |
| `job-dispatcher` | scheduled `*/5 * * * *` | 30 s, dispatch only |
Long work goes to the queue or GitHub Actions (ADR-0002), never a longer sync call.
