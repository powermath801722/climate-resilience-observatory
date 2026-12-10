# ADR-0012: The global kill switch is the environment variable `AGENTS_ENABLED`, checked before authentication and fail-closed, together with the `app_settings` flags

- Status: decided by the security engineer (Vera), 2026-12-10; binding. Recorded by Rowan (software-architect) in Wave 2 of
  `docs/plans/2026-12-10-design-review-round-b.md`. Vera checks in Wave 3 that this record is faithful; the project owner
  is her reviewer. Neither the orchestrator nor the architect may change it.
- Wave 3 (2026-12-10): Vera confirmed this record faithful (`docs/security/design-review-security-review-2026-12-10.md`
  §3) and listed three omissions; Wave 4 adds them (items 6, 9 and Consequences) plus her clarification S6 (item 5) and
  conditions S9 and S10. Nothing in her decision was changed.
- Decision text: `docs/security/kill-switch-decision-2026-12-10.md` (authoritative; if this ADR and that file differ, the
  file wins and this ADR is corrected).
- Amends: ADR-0006 (step order in the worker), security-architecture.md §4, deployment-architecture.md §6.

## Context
`security-architecture.md` §4 had a database-flag kill switch (`app_settings.agents_enabled`, `proposals_enabled`) read
"first" on every request. `docs/BUILD-PLAN.md` step 12B asks for "a global kill switch environment variable". The owner
asked the security engineer whether the switch is checked before or after authentication (`docs/STATUS.md`). Verified
fact used by the decision (Netlify functions environment-variables page, read in full 2026-12-10, in
`knowledge/security-engineer/docs/netlify-env-vars.md`): "Each deploy ... uses the environment variable values that were
set at the time of deployment. To apply updated environment variable values, create a new deploy." A production deploy
costs 15 credits on Free (`platform-limits.md` §1).

## Decision (Vera's, restated)
1. **`ENV_OK` first.** Reading `AGENTS_ENABLED` is the first statement of every covered function, before authentication,
   any database call or any other I/O. If it does not allow, the function returns at once with no call to Supabase Auth,
   Postgres, Anthropic or GitHub.
2. **Both switches; both must allow.** `effective_agents = ENV_OK AND db.agents_enabled`;
   `effective_proposals = ENV_OK AND db.proposals_enabled`. Neither can re-enable what the other disabled.
3. **Fail-closed, exact match.** `ENV_OK` is true only when the value is exactly the four characters `true`. Missing,
   empty, `false`, `TRUE`, ` true`, `true\n`, `1`, `yes`, `on`, anything else, or an exception while reading means stopped.
   A failed or empty `app_settings` read also means stopped. The name `AGENTS_ENABLED` is kept (Vera allowed a rename;
   none is made).
4. **Database flags after authentication and the role check**, in the same round trip as the role read where possible, so
   no unauthenticated request causes a secret-key database query.
5. **Deny-by-default coverage.** Every function declares `killSwitch: 'agents' | 'proposals' | 'exempt' | 'public'`; a
   test fails if one declares nothing. The only `exempt` function is `admin-kill-switch` (status and database-flag toggle),
   which still requires `super_admin`. The egress wrappers `_lib/anthropic.ts` and `_lib/github.ts` (writes) re-check
   `ENV_OK` before every outbound call.
   - **`public` scope** (Vera's clarification S6 of decision §1.5, 2026-12-10; the deny-by-default intent is unchanged):
     anonymous functions that must keep working in an incident (live NWS and Open-Meteo forecast proxies) declare
     `public`, do not read `AGENTS_ENABLED`, and must meet the rules in ADR-0017 item 4 (explicit name allow-list, no
     secret-bearing imports, fixed hosts, no database write).
6. **Sync order:** (0) Netlify `config.rateLimit`; (1) `ENV_OK`, else `503 {"error":"unavailable"}`; (2) verify JWT,
   else `401`; (3) role from `user_roles`, else `403` (flag not revealed); (4) database flags, else
   `503 {"error":"disabled"}`; (5) per-user daily limit, atomic increment, else `429`; (6) schema validation, else `400`;
   (7) work, every outbound call through the wrappers. Identical status, body and headers for every caller at step 1; no
   reason, time, deploy id or `Retry-After`. Headers (`Cache-Control: no-store`, `nosniff`, JSON content type) are set
   in function code. **No `audit_log` row is written for requests rejected at step 1 or 2**; a single log line goes to the
   Netlify function log instead. A streaming chat already in progress (60 s ceiling) is not interrupted by a
   database-flag change; it finishes or reaches its next tool round, where the flag is read again. This is bounded at
   about 60 s and one model call (decision §3.1).
7. **Background entry order** (`agent-step-background`, `proposal-pr-background`): (1) `ENV_OK`, else return normally
   with no I/O; (2) invocation secret, constant-time compare, recommended as an HMAC over job id, step and expiry, else
   return normally; (3) database flags, if off mark the job `cancelled` (reason `kill_switch`), audit, return;
   (4) only then `claim_job`. During a step, re-read the database flags and budgets before every Claude call, every fetch
   and every GitHub write. On a stop: persist state, fenced status write, release the lease, audit, do not self-invoke.
   PR creation checks the switches before creating the ref and again before opening the PR. Expected conditions return
   normally and never throw, so Netlify does not retry them.
8. **Dispatcher:** `ENV_OK`, then database flags, then dispatch; nothing is dispatched if either is off.
9. **Admin endpoint:** `GET /api/admin/kill-switch` returns `env` (`ok`/`off`/`invalid`/`missing`), both database flags,
   the effective states and the deploy id, to `super_admin` only. `POST` changes database flags only, with an audit row.
   **Turning a flag off is always allowed.** Turning a flag on while the variable is off has no effect and says so.
   Recommended: recent sign-in or MFA to turn a flag on.
   - **Pre-filter (Vera S10, gate: step 12B, before `admin-kill-switch` is written).** Before any Auth call, return `401`
     for a missing or malformed bearer (not three base64url segments, or longer than a fixed length cap set in code).
     `config.rateLimit` is set on `admin-kill-switch`. No audit row is written on any failure. *Unverified:* whether the
     platform rate limit applies before the function starts.
10. **No automatic resume.** Turning agents back on must not restart jobs that were queued or running when they were
    stopped. (Mechanism: ADR-0015, including Vera's S9 trigger on `app_settings`, gate: before the step-11 migrations.)
11. **Runbook order:** database flags off; `AGENTS_ENABLED=false` and redeploy; confirm `env: off` and the new deploy id
    on the status endpoint; re-check after any rollback; revoke keys if compromise is suspected
    (deployment-architecture.md §6).

## Consequences
- An anonymous caller can tell whether agents are switched off (`503` vs `401`). Vera accepts this one-bit oracle: the
  repository is public and a stopped route has nothing to attack.
- The variable is the durable switch, not the fast one: it needs a redeploy (15 credits, build time unmeasured), and
  running background steps keep the old value for up to 15 minutes. The database flag is the fast switch.
- Rollback hazard (inference, unverified): a rollback may republish a deploy built with `true`; the database flag still
  holds, and the runbook re-checks the status endpoint after every rollback.
- A paused Supabase project means agents stop (availability cost accepted).
- Failure mode K13 (decision §6): the Lambda-compatibility limit of 4 KB across all environment variables
  (`knowledge/security-engineer/docs/netlify-env-vars.md`) could be exceeded, and a variable could then be missing.
  Fail-closed covers a missing `AGENTS_ENABLED`; keep the variable set small and list every variable in
  `deployment-architecture.md` §3.
- On Netlify Free, environment variables cannot be scoped (scopes need Pro), so the production **build** also sees every
  secret (Vera S1). The kill switch does not depend on this, but the secrets inventory and diagram 1A now say so.
- Tests T1-T10 and manual checks (a)-(d) are in the decision file §7; none has run. Anthropic and GitHub are mocked and
  labelled `[mock]`.
- Owner-only text that now conflicts (secure-development skill step 2; agent-console step-loop method) is for the
  agent-builder to propose and the owner to apply.

## Architect's dissent
None on the decision. Two notes on the mechanism, which is mine to design and does not change her decision:
(a) a stop made only with the variable writes nothing to the database, so "no automatic resume" depends on the runbook
always turning the database flags off too; ADR-0015 records that rule and the residual gap. Vera accepted the note and
added S9 (trigger plus "resume RPC always called"), which narrows the gap to an owner who restores the variable and skips
the runbook (accepted residual). (b) the exempt `admin-kill-switch` endpoint still verifies tokens while the variable is
off, so anonymous traffic to that one route can cause Auth calls; Vera accepted the note and added the S10 pre-filter
(item 9). What would make me dissent: evidence that the double check per external call (database flags before every
fetch) makes steps exceed the 12-minute work budget. Vera's mitigation, adopted in ADR-0015 item 3: read the flags and
budgets in one checkpoint RPC.

## Alternatives (from the decision file §8)
- Check after authentication: hides the state, but depends on the component that may be compromised (R1) and costs Auth
  and database calls during abuse (R2). Rejected.
- Database flag only: an attacker holding a `super_admin` session or the secret key can turn it back on (R3). Rejected.
- Environment variable only: needs a redeploy per change and leaves running jobs going (R5). Rejected.
- Fail-open on a missing value: rejected (R4).

## Sources (retrieved 2026-12-10)
- `docs/security/kill-switch-decision-2026-12-10.md`, `docs/security/threat-model-2026-12-10.md` (Vera)
- `docs/security/design-review-security-review-2026-12-10.md` §3, S1, S6, S9, S10 (Vera, Wave 3)
- `knowledge/security-engineer/docs/netlify-env-vars.md` (Netlify functions environment-variables page, read 2026-12-10)
- `docs/architecture/platform-limits.md` §1 (credits, background retries, scheduled functions)
- docs.netlify.com did not resolve in this session (ENOTFOUND); nothing was re-verified today.
