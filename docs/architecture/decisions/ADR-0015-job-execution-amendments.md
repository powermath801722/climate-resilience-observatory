# ADR-0015: Workers check the switches before claiming, are invoked with short-lived HMAC tokens, never resume stopped jobs automatically, and the dispatcher runs every 15 minutes with an early exit

- Status: proposed (2026-12-10, Rowan); revised in Wave 4 (2026-12-10) for Vera's conditions S4, S9 and TM-J7
  (`docs/security/design-review-security-review-2026-12-10.md`). Reviewers: Vera, Kai. Ezra (agent-console-engineer)
  implements at step 12B; Sol (supabase-auth-engineer) writes the migrations at step 11.
- Amends ADR-0006 (step order, invocation secret, dispatcher cadence). Implements the mechanism for requirements in
  ADR-0012 (no automatic resume; checks before `claim_job`) and threat-model items TM-J3, TM-J6, TM-J9, TM-K7.

## Context
- ADR-0006: the worker claims, then checks the kill switch; background functions are invoked with a static
  "shared-secret header"; the dispatcher runs every 5 minutes.
- Vera (ADR-0012, threat model): switches must be checked before `claim_job` (claiming first burns `attempts` and leases);
  the invocation secret is missing from the secrets inventory and a static header can be replayed (TM-K7); stopped jobs
  must not resume automatically (TM-J6).
- Nico (W1-T5): the 5-minute schedule is 8,640 invocations a month whether or not a job exists, about 24 credits at 1 s
  per run and up to 120 at 5 s (ASSUMED durations, `platform-limits.md` rates). Scheduled functions run only on published
  deploys, 30 s cap.
- The dispatcher is a recovery path: enqueue invokes the worker directly and each step self-invokes. A job whose worker
  died is reclaimable only after its 14-minute lease expires, so a 5-minute schedule recovers it at most 10 minutes sooner
  than a 15-minute one.

## Decision
1. **Entry order** in `agent-step-background` and `proposal-pr-background` is ADR-0012 item 7: `ENV_OK`, invocation token,
   database flags, then `claim_job(job_id, worker_id, expected_step)`. `claim_job` claims only the named job, only if it is
   `queued` (or `running` with an expired lease) and its `step` equals `expected_step`.
2. **Invocation token.** Callers (`jobs`, `proposals-approve`, `job-dispatcher`, and a worker invoking its next step) send
   header `X-Invocation: <purpose>.<target_id>.<step>.<exp>.<mac>`, where
   `mac = HMAC-SHA256(INVOCATION_HMAC_KEY, purpose|target_id|step|exp)` and `exp` is at most 5 minutes ahead.
   Verification is constant-time and rejects expired tokens; failure returns normally. The payload carries ids only, never
   a diff (256 KB background payload limit). `INVOCATION_HMAC_KEY` replaces the W1 name `DISPATCH_SECRET`; it is a Netlify
   function secret, rotated quarterly and on incident (rotation needs a redeploy). A replay inside the 5 minutes reaches
   only the idempotent claim.
3. **No automatic resume** (mechanism for ADR-0012 item 10):
   - `admin_stop_agents(reason)` RPC (also the SQL-editor path): sets both flags off, sets every non-terminal job
     `cancelled` (reason `kill_switch`) and every `approved` proposal without a PR `failed`, writes audit rows, in one
     transaction.
   - `admin_resume_agents()` RPC: `super_admin` with a recent sign-in (MFA recommended; required MFA is owner decision 7);
     sets flags on and `app_settings.agents_resumed_at = now()`; it changes no job.
   - **Trigger on `app_settings` (Vera S9; gate: before the step-11 migrations).** When `agents_enabled` changes from
     false to true by any write path (RPC, SQL editor `UPDATE`, anything else), the trigger sets
     `agents_resumed_at = now()`. When it changes from true to false, the trigger cancels every non-terminal job (reason
     `kill_switch`) and fails every `approved` proposal without a PR, in the same transaction. The rule then holds for a
     raw `UPDATE`, not only for the RPCs.
   - `claim_job` and the dispatcher skip any job whose `coalesce(requeued_at, created_at) < agents_resumed_at`.
     Only an explicit `super_admin` re-queue (sets `requeued_at`) brings an old job back.
   - Runbook rule: every stop uses the stop RPC, even when the variable is also set; every resume calls
     `admin_resume_agents()` **even if the flags were never turned off** (Vera S9), which sets `agents_resumed_at` and so
     closes the env-only gap whenever the runbook is followed (`deployment-architecture.md` §6).
   - Accepted residual (Vera): an owner who restores the variable and skips the runbook leaves pre-stop queued jobs
     eligible.
   - **One checkpoint RPC** (Vera's mitigation for the architect's dissent in ADR-0012): before every Claude call, fetch and
     GitHub write, the worker calls one RPC that returns both flags, the job's remaining budget and the daily budget, and
     renews the lease. One round trip per checkpoint.
4. **Dispatcher** `job-dispatcher` runs `*/15 * * * *`. Order: `ENV_OK` (no I/O), then one RPC
   `dispatch_candidates(max)` that returns the flags and up to `max_concurrent_jobs` eligible job ids and updates
   `app_settings.dispatcher_last_run_at` (an update, not an insert). If flags are off or no job is eligible, it returns.
   Otherwise it invokes the worker per job with a token. Function memory is lowered if Netlify allows (minimum **not
   verified**).
5. **Stopped steps never throw.** Kill switch, bad token, exhausted budget, Anthropic `400` at the spend cap and a lost
   lease all return normally (no Netlify retry).
6. **RPC grants** (Vera S4; gate: before the step-11 migrations). Every RPC in this ADR follows ADR-0017 item 6:
   `claim_job`, `dispatch_candidates`, the checkpoint, finish and requeue RPCs are not executable by `anon` or
   `authenticated` (non-exposed schema, or `REVOKE ... FROM PUBLIC, anon, authenticated` then `GRANT` to the server role);
   `admin_stop_agents`, `admin_resume_agents` and the `super_admin` re-queue check `is_super_admin()` and, for resume,
   recent sign-in inside the function, as `SECURITY DEFINER` with `SET search_path = ''`. The token parse is strict: exactly
   five dot-separated parts, and `purpose` must equal the receiving function (threat model TM-K7).
7. **Transcript size** (TM-J7, carried by Vera S8; gate: before the step-12B worker is written): `agent_messages` stores a
   tool result only up to a byte cap set in code (value proposed by Ezra, measured against ADR-0010); fetched documents are
   stored as URL plus SHA-256 plus the capped excerpt, never in full in `agent_messages` (the exact bytes stay in
   `fetched_documents` under the retention rule of ADR-0010).

## Consequences
- Worst-case recovery of a job whose worker died: lease 14 min plus up to 15 min, about 29 minutes (was about 19).
- Dispatcher cost (derived from Nico's ASSUMED durations): 2,880 runs a month, about 2.4 / 8 / 40 credits at 0.3 / 1 / 5 s,
  plus about 0.6 credits of web requests (inferred). Saves about 16 credits a month in the Expected case.
- A stuck job is visible: `dispatcher_last_run_at` older than 30 minutes while jobs are queued is an alert.
- New columns: `agent_jobs.requeued_at`, `app_settings.agents_resumed_at`, `app_settings.dispatcher_last_run_at`
  (step 11/12B migrations, not before), and the S9 trigger on `app_settings`.
- Tests (none has run; Supabase local, Anthropic `[mock]`): Vera's T4-T6; token tests (wrong key, expired, wrong step,
  replay after claim); claim order (switch on gives `attempts` unchanged); resume test (pre-stop job not claimed);
  dispatcher early exit makes zero worker invocations; S9 trigger tests (raw `UPDATE ... agents_enabled = false` cancels
  non-terminal jobs; raw `UPDATE ... = true` sets `agents_resumed_at`); S4 grant matrix (a `viewer` JWT calling
  `claim_job` or `dispatch_candidates` through the API is denied); token parse rejects four or six parts and a wrong
  `purpose`.

## Alternatives
- Keep 5 minutes: 3x the cost for at most 10 minutes faster recovery. Rejected.
- Hourly: about 74-minute worst-case stall, confusing in the UI. Rejected for now; revisit if credits are tight.
- Static shared-secret header: replayable, no expiry. Rejected (TM-K7).
- Supabase Queues (pgmq) or a cron in Supabase: possible later behind the same `claim_job` interface; not needed now.

## Sources (retrieved 2026-12-10)
- ADR-0006, ADR-0012, ADR-0017; `docs/security/kill-switch-decision-2026-12-10.md` §3.2-§3.5;
  `docs/security/threat-model-2026-12-10.md`; `docs/security/design-review-security-review-2026-12-10.md` S4, S8, S9
- `docs/plans/design-review/netlify-engineer.md` §1 rows 5-6, §3.2-§3.3; `platform-limits.md` §1
