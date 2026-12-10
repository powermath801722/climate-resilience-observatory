# ADR-0006: Agent job queue is a Postgres table with leases, executed in bounded Netlify background steps

- Status: accepted (proposed 2026-12-10)
- Amended by: [ADR-0012](ADR-0012-kill-switch-env-before-auth.md) (security decision 2026-12-10: switches checked before `claim_job`) and [ADR-0015](ADR-0015-job-execution-amendments.md) (proposed 2026-12-10: HMAC invocation token, 15-minute dispatcher, no automatic resume). The claim-first order below is replaced by ADR-0012.

## Context
Research jobs can run for hours of wall time (many API calls, many model turns). Netlify sync functions stop at 60 s (streaming at
60 s), background functions at 15 min and retry a failed invocation after 1 and then 2 minutes, scheduled functions at 30 s and
only on published deploys. Netlify Blobs is eventually consistent by default with last-write-wins and no concurrency control, so it
is unsuitable as a queue. Supabase offers plain Postgres tables and Supabase Queues (pgmq).

## Decision
- Queue = `agent_jobs` table (schema in data-architecture.md §4) with status machine
  `queued -> running -> (queued | waiting_review | succeeded | failed | cancelled)`.
- Claim = RPC `claim_job(worker_id)`, callable only with the secret key:
  `UPDATE agent_jobs SET status='running', lease_owner=$1, lease_expires_at=now()+interval '14 minutes', attempts=attempts+1
   WHERE id = (SELECT id FROM agent_jobs WHERE status='queued' OR (status='running' AND lease_expires_at < now())
   ORDER BY priority DESC, created_at FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *;`
- Execution = `agent-step-background` runs one step: check kill switch and budgets, load `state`, do <= ~11-12 min of work,
  persist `state` + artifacts + usage, then set `queued` (more steps) or a terminal status, and self-invoke for the next step.
  Steps are idempotent (`job_id + step`) because Netlify may retry.
- Dispatch = on enqueue, the API function POSTs to the background function (shared-secret header). A scheduled `job-dispatcher`
  every 5 minutes invokes workers for queued or lease-expired jobs (it never does work itself; 30 s cap).
- Limits = `max_concurrent_jobs` (default 2), `max_steps` (default 40), `max_attempts` 3, per-job `budget_tokens`, daily budget.
- Progress = UI subscribes to the job row (Supabase Realtime) or polls `/api/jobs/:id`.
- Jobs needing > 15 min of uninterrupted compute or Python are dispatched to GitHub Actions instead (ADR-0002).

## Consequences
- Simple, inspectable with SQL, covered by RLS and audit; no extra service.
- At-least-once execution: step code must tolerate retries.
- Netlify credit use is proportional to step wall time (10 credits/GB-h at 1 GB default); lowering function memory for I/O-bound
  steps reduces credits.

## Alternatives
- Supabase Queues (pgmq): durable with guaranteed delivery; good fit if volume grows; less convenient for rich job state/RLS.
  Can be adopted later behind the same `claim_job` interface.
- Netlify Blobs as queue: rejected (eventual consistency, no locking).
- Anthropic Managed Agents (hosted agent loop): reduces our harness code but moves execution and tool sandbox off our audit path;
  revisit after phase 1.

## Sources (retrieved 2026-12-10)
- https://docs.netlify.com/build/functions/configuration/
- https://docs.netlify.com/build/functions/background-functions.md
- https://docs.netlify.com/build/functions/scheduled-functions.md
- https://docs.netlify.com/build/data-and-storage/netlify-blobs.md
- https://supabase.com/docs/guides/queues
- https://www.netlify.com/pricing/
