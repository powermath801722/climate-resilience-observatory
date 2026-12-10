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

1. `claim_job(worker_id)` (docs/04). Nothing claimed -> exit.
2. Read `app_settings` (kill switch, `daily_token_budget`, `max_concurrent_jobs`). Disabled -> set `cancelled`, exit.
3. Check budgets: job `spent_tokens < budget_tokens`, `step < max_steps`, daily spend under budget. Over -> `failed` with
   reason `budget`, visible in UI.
4. Load `state`. Build the request: cached prefix (tools + system), then volatile context (docs/02). Untrusted documents only
   as delimited, hashed data blocks, and only for agents without `propose_change` (T4).
5. Call Claude with a wall-clock guard: stop issuing new calls once ~11 min of the step have elapsed (ADR-0006), because the
   background function ends at 15 min and the lease at 14.
6. Route on `stop_reason` (examples/02): `tool_use` -> validate input against the strict schema and the server rules, run,
   append `tool_result`, loop; `end_turn` -> step output complete; `max_tokens` / `model_context_window_exceeded` -> mark
   truncated, either continue in the next step or fail visibly; `refusal` -> store `stop_details`, mark the job
   `waiting_review`, show it to the admin, do not rephrase-and-retry; `pause_turn` -> only if server tools enabled.
7. Log each call to `agent_messages`: response `model`, full `usage`, `stop_reason`, `stop_details`, cost estimate.
   Update `spent_*` on the job before the next call.
8. Errors: 429/5xx/`overloaded_error` -> bounded backoff within the step, else re-queue; HTTP 400 at the spend limit ->
   stop the job (no retry) and alert.
9. Checkpoint with fencing (`WHERE lease_owner=$me`), then set `queued` (more steps) or a terminal status; self-invoke the
   next step or leave it for the 5-minute dispatcher.

Tests (label recorded responses as **[mock]**): one per stop reason, kill switch mid-job, budget exhaustion, lost lease,
retry of a completed step produces no duplicate rows.
