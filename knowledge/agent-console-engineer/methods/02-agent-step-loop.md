---
title: One agent job step - budgets, kill switch, Claude calls, checkpoint
agent: agent-console-engineer
sources:
  - {url: "https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons.md", retrieved: "2026-12-10", institution: "Anthropic"}
  - {url: "https://platform.claude.com/docs/en/build-with-claude/streaming.md", retrieved: "2026-12-10", institution: "Anthropic"}
  - {url: "https://docs.netlify.com/build/functions/configuration/", retrieved: "2026-12-10", institution: "Netlify"}
summary: What agent-step-background does in one invocation, in order, so that a 15-minute limit, retries, refusals, truncation and the $10 cap are all handled.
related: [docs/01-messages-api-essentials.md, docs/04-postgres-lease-queue.md, examples/02-stop-reason-router.mjs, docs/architecture/decisions/ADR-0006-job-queue-postgres-leases.md]
---

# Agent step loop

Entry order follows ADR-0012 item 7 (it amends ADR-0006); if this file and the ADR differ, the ADR wins.

1. `ENV_OK` first: read `AGENTS_ENABLED` before any I/O. It allows only if the value is exactly the four characters `true`
   (missing, empty, `TRUE`, ` true`, `1`, an exception: stopped). Not allowed -> return normally with no I/O (no database,
   Anthropic or GitHub call, no throw, so Netlify does not retry).
2. Verify the invocation secret (constant-time compare; recommended HMAC over job id, step and expiry). Wrong -> return normally.
3. Read `app_settings` (`agents_enabled`, `proposals_enabled`, `daily_token_budget`, `max_concurrent_jobs`) in the checkpoint
   RPC. Both the variable and the database flag must allow; a failed or empty read means stopped. Off -> mark the job
   `cancelled` with reason `kill_switch`, audit, return, do not self-invoke.
4. Only then `claim_job(worker_id)` (docs/04). Nothing claimed -> exit.
5. Check budgets: job `spent_tokens < budget_tokens`, `step < max_steps`, daily spend under budget. Over -> `failed` with
   reason `budget`, visible in UI.
   During the step, re-read the database flags and budgets before every Claude call, every fetch and every GitHub write. On
   a stop: persist state, fenced status write, release the lease, audit, do not self-invoke. The egress wrappers
   (`_lib/anthropic.ts`, `_lib/github.ts` writes) re-check `ENV_OK` before every outbound call; never call the SDK directly.

6. Load `state`. Build the request: cached prefix (tools + system), then volatile context (docs/02). Untrusted documents only
   as delimited, hashed data blocks, and only for agents without `propose_change` (T4).
7. Call Claude (through the wrapper) with a wall-clock guard: stop issuing new calls once ~11 min of the step have elapsed (ADR-0006), because the
   background function ends at 15 min and the lease at 14.
8. Route on `stop_reason` (examples/02): `tool_use` -> validate input against the strict schema and the server rules, run,
   append `tool_result`, loop; `end_turn` -> step output complete; `max_tokens` / `model_context_window_exceeded` -> mark
   truncated, either continue in the next step or fail visibly; `refusal` -> store `stop_details`, mark the job
   `waiting_review`, show it to the admin, do not rephrase-and-retry; `pause_turn` -> only if server tools enabled.
9. Log each call to `agent_messages`: response `model`, full `usage`, `stop_reason`, `stop_details`, cost estimate.
   Update `spent_*` on the job before the next call.
10. Errors: 429/5xx/`overloaded_error` -> bounded backoff within the step, else re-queue; HTTP 400 at the spend limit ->
   stop the job (no retry) and alert.
11. Checkpoint with fencing (`WHERE lease_owner=$me`), then set `queued` (more steps) or a terminal status; self-invoke the
   next step or leave it for the 5-minute dispatcher.

Tests (label recorded responses as **[mock]**; a test whose claim is about our code with Anthropic replaced is
`[mock-dep: Anthropic]`): one per stop reason, `AGENTS_ENABLED` unset / `TRUE` / ` true` / `true\n` each stops with zero
database and Anthropic calls, database flag off cancels with reason `kill_switch`, flag turned off mid-step stops before the
next Claude call, wrapper refuses when `ENV_OK` is false, budget exhaustion, lost lease, retry of a completed step produces
no duplicate rows. ADR-0012 tests T1-T10 are the authority.
