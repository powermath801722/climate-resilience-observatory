---
title: The agent job queue - Postgres row leases with FOR UPDATE SKIP LOCKED
agent: agent-console-engineer
sources:
  - {url: "https://www.postgresql.org/docs/current/sql-select.html", retrieved: "2026-12-10", institution: "PostgreSQL Global Development Group (page title \"Documentation 19: SELECT\")"}
  - {url: "https://docs.netlify.com/build/functions/configuration/", retrieved: "2026-12-10", institution: "Netlify (default values table)"}
summary: ADR-0006's claim_job RPC uses SELECT ... FOR UPDATE SKIP LOCKED inside an UPDATE to hand each queued or lease-expired job to exactly one worker; execution is at-least-once, so every step must be idempotent.
related: [docs/architecture/decisions/ADR-0006-job-queue-postgres-leases.md, docs/architecture/data-architecture.md §4, methods/02-agent-step-loop.md, knowledge/netlify-engineer/docs/01-functions-types-and-limits.md]
---

# Postgres lease queue

## What the PostgreSQL docs say (read 2026-12-10)
- Locking clause: `FOR { UPDATE | NO KEY UPDATE | SHARE | KEY SHARE } [ OF ... ] [ NOWAIT | SKIP LOCKED ]`.
- "With `SKIP LOCKED`, any selected rows that cannot be immediately locked are skipped. Skipping locked rows provides an
  inconsistent view of the data, so this is not suitable for general purpose work, but can be used to avoid lock
  contention with multiple consumers accessing a queue-like table."
- `NOWAIT` and `SKIP LOCKED` apply only to row-level locks; the `ROW SHARE` table lock is still taken normally.
- `SKIP LOCKED` is not allowed with `FETCH ... WITH TIES`.

## ADR-0006 claim statement (verbatim from the ADR)
```sql
UPDATE agent_jobs SET status='running', lease_owner=$1, lease_expires_at=now()+interval '14 minutes', attempts=attempts+1
WHERE id = (SELECT id FROM agent_jobs WHERE status='queued' OR (status='running' AND lease_expires_at < now())
ORDER BY priority DESC, created_at FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *;
```
Why it works: the sub-select locks one candidate row and skips rows another worker already holds, so two concurrent
claimers get different jobs (or none). The lease (`lease_expires_at`) recovers jobs whose worker died: once expired, the
row is claimable again.

## Things to get right (our analysis of the ADR against the platform limits)
1. **Lease vs function limit.** Background functions stop at 15 min (Netlify configuration page, "not configurable"). The
   14-minute lease must exceed the step's real work (ADR-0006 says <= ~11-12 min) and expire soon after a crash. Keep
   `step_budget < lease < 15 min`.
2. **At-least-once.** A worker can finish work and die before persisting, or Netlify can retry a failed background call
   (after 1 and 2 min, platform-limits.md §1). Key every side effect by `(job_id, step)`: artifacts upserted, usage rows
   unique on `(job_id, step, call_index)`, PR creation guarded by proposal status (T10).
3. **Fencing.** When persisting, `UPDATE ... WHERE id=$job AND lease_owner=$me AND status='running'`. Zero rows updated means
   the lease was lost; discard results. (ADR-0006 does not spell this out; recommended here.)
4. **`attempts` cap.** Stop at `max_attempts` 3: set `failed`, write `last_error`, alert (security §7 "job failed 3 times").
5. **Index** `agent_jobs (status, priority desc, created_at)` or a partial index for `status in ('queued','running')`,
   so the claim sub-select does not scan the table. (Not measured; table is small on Free.)
6. **Who may call `claim_job`:** secret key only (ADR-0006). `revoke execute ... from public, anon, authenticated`.
7. **Kill switch** read at claim time and at every checkpoint (security §4).

## Limitations
- The PostgreSQL page read is the "current" (19) manual; Supabase's Postgres major version was not checked. The clause
  has existed for many major versions (the page notes it is a PostgreSQL extension, not standard SQL).
- No concurrency test was run in this session. A two-session test on the local stack is required before relying on it.
- Supabase Queues (pgmq) is the alternative ADR-0006 keeps open; not evaluated here.

## How this applies to the Observatory
`claim_job` lives in a migration owned by Sol (supabase-auth-engineer) or the data-pipeline engineer per
`supabase/**` ownership; Ezra writes the worker that calls it. Coordinate through the orchestrator.
