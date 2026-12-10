---
name: netlify-deploy
description: "Configure netlify.toml, sync, streaming, background and scheduled functions, security headers and rate limits within Netlify Free limits and the 300-credit cap. Apply to any function, build, header or deploy-setting change."
---

# Netlify deploy

## Purpose
Run the static PWA and the agent API on Netlify Free without hitting execution limits or the 300-credit monthly hard cap, and
without ever exposing production secrets to agent-authored code. Sources: platform-limits.md §1, deployment-architecture.md,
ADR-0006, ADR-0009.

## When to use
- Adding or changing a function in `netlify/functions/` or a helper in `_lib/` (proposed layout).
- Editing `netlify.toml`, headers, redirects, build settings, deploy-preview policy or environment variables.
- Estimating credit use or planning how many merges to `main` a change will need.

## Inputs
- Hard limits (not configurable): sync functions 60 s; streaming 60 s and 20 MB; background 15 min with 256 KB payload;
  scheduled 30 s, published deploys only, not invocable by URL; buffered payload 6 MB; default memory 1024 MB.
- Credits: Free 300/month, hard limit, no add-ons; production deploy 15 credits; compute 10 credits per GB-hour; alerts at
  50/75/100 %; overrun pauses **all** projects on the account until the next cycle.
- `netlify.toml` and `netlify/**` are on the in-app agents' deny-list; changes come only through a reviewed human PR.

## Procedure
1. Pick the function type by duration. Sync (`agents-chat`, `jobs`, `proposals-approve`, `admin/kill-switch`) only
   authenticate, check role and kill switch, enqueue and stream short replies. Turns that may exceed 60 s become `agent_jobs`.
2. Background functions (`agent-step-background`, `proposal-pr-background`) do one bounded step of at most about 11-12 min,
   checkpoint, and re-enqueue. They return 202 immediately and Netlify retries failures after 1 and 2 minutes, so steps must
   be idempotent (`job_id + step`).
3. Scheduled `job-dispatcher` (`*/5 * * * *` via `config.schedule`) only dispatches; it must finish within 30 s.
4. Rate limits: `config.rateLimit` on `agents-chat` and `jobs` (e.g. `windowSize: 60, windowLimit: 20,
   aggregateBy: ['ip','domain']`).
5. Secrets: set in the Netlify UI or CLI, never in `netlify.toml` (functions cannot read those). Free and Personal cannot
   scope variables per deploy context, so **Deploy Previews stay off for all pull requests** (ADR-0009 correction; Netlify
   has no per-branch switch). Verify after any build-setting change that no PR gets a preview.
6. Headers: strict CSP with `connect-src` limited to the Supabase project (Anthropic is never called from the browser),
   `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`. Never cache `/api/*` agent output.
7. Credits: 20 production deploys use the whole month, so batch small changes into fewer merges. One 15-min background run at
   1024 MB is 0.25 GB-h = 2.5 credits; lower memory for I/O-bound steps. Log expected credit impact in the PR body.
8. Logs are kept 24 h on Free; anything needed later goes to `audit_log` or `agent_messages`.
9. Incidents: follow deployment-architecture.md §6 (kill switch, one-click rollback, lock auto-publishing).

## Quality bar
- No function can run past its type's limit by design; long work always goes through the queue or GitHub Actions (ADR-0002).
- No secret reachable from a preview of agent-written code.
- Credit use for the month is known before a burst of merges.

## Common failure modes
- Long Claude calls in a sync function that die at 60 s with no checkpoint.
- Work in `context.waitUntil()` assumed free; it counts toward the limit and billing.
- Using Netlify Blobs as a queue (eventually consistent, last write wins; ADR-0006 rejects it).
- Expecting scheduled functions to run on deploy previews or by URL.
- Many tiny merges in one day draining the 300 credits and pausing every site on the account.

## Validate
- `netlify dev` run of the changed function with a test token; record what was run.
- Check the Netlify usage page before and after the change; state current credit use in docs/STATUS.md when it matters.
- Header check on the deployed site (CSP, frame, referrer). Reviewer: security-engineer.

## Knowledge
- docs/architecture/deployment-architecture.md, docs/architecture/platform-limits.md §1
- docs/architecture/system-architecture.md §2-§6, docs/architecture/security-architecture.md (T7, T8, kill switch)
- docs/architecture/decisions/ADR-0006-job-queue-postgres-leases.md, ADR-0009-owner-decisions-2026-12-10.md
- knowledge/agent-console-engineer/, knowledge/netlify-engineer/ (step 8)
- https://docs.netlify.com/build/functions/configuration/
- https://docs.netlify.com/build/functions/background-functions.md
- https://www.netlify.com/pricing/
