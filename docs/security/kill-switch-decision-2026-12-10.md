# Security decision: global kill switch is checked BEFORE authentication

- Decider: Vera (security engineer). Date: 2026-12-10. Task W1-T4, Step 10 Round B.
- Authority: the owner's question to the security engineer (docs/STATUS.md, "For agents (step 10 interviews)"). Neither the
  orchestrator nor the software architect may change this decision. The architect records it in an ADR (Wave 2) and may
  record disagreement there; I check in Wave 3 that the ADR states it faithfully.
- Status: decided, design only. Nothing is built and **no test in this document has run**.
- Reviewed by: the project owner.
- Amended: A1 (`public` scope, §1 item 5 and T7), Vera, 2026-12-10, after the Round B re-check.

## 1. Decision

1. **The environment-variable kill switch is the first statement of every covered function, before any authentication,
   database call, or other I/O.** When it is on, the function returns at once and makes no call to Supabase Auth, Postgres,
   Anthropic or GitHub.
2. **Both switches exist; either one can stop, and both must agree to run.**
   `effective_agents = ENV_OK AND db.agents_enabled`; `effective_proposals = ENV_OK AND db.proposals_enabled`.
   The environment variable "wins" only in the safe direction: the database flag can never re-enable what the variable
   disabled, and the variable can never re-enable what the flag disabled.
3. **Fail-closed, exact match, positive form.** Variable name `AGENTS_ENABLED` (the architect may rename it; the semantics
   below are part of the decision). `ENV_OK` is true **only** when the value is exactly the four characters `true`.
   Missing, empty, `false`, `TRUE`, ` true`, `true\n`, `1`, `yes`, `on` or anything else means the switch is **on**
   (agents stopped). A failed or empty `app_settings` read also means stopped.
4. **The database flag is checked after authentication and authorisation**, in the same round trip as the role read where
   possible, so that no unauthenticated request causes a secret-key database query.
5. **Coverage is deny-by-default.** Every Netlify function declares `killSwitch: 'agents' | 'proposals' | 'exempt'`; a test
   fails if a function declares nothing. The only `exempt` function is the admin kill-switch endpoint (status read and
   database-flag toggle), which still requires `super_admin`. In addition, the egress wrappers `_lib/anthropic.ts` and
   `_lib/github.ts` (write calls) refuse to send any request when `ENV_OK` is false, so a function that forgets the check
   still cannot spend money or write to GitHub (complete mediation, OWASP LLM06 as summarised in
   `knowledge/security-engineer/docs/owasp-llm-top10-2025.md`).
   - **Amendment A1 (Vera, 2026-12-10, Round B re-check; clarifies, does not weaken, the deny-by-default rule).** The
     declared scopes are `'agents' | 'proposals' | 'exempt' | 'public'`. `public` is for anonymous functions that must keep
     working during an agent incident (live NWS and Open-Meteo forecast proxies). A `public` function does not read
     `AGENTS_ENABLED`, and may declare `public` only if: its name is in an explicit allow-list in code; it imports none of
     `_lib/anthropic`, `_lib/github` or any secret-key Supabase client (static test); it calls only upstream hosts fixed in
     code and validates every parameter (bbox, enums), never reading a URL or host from the request; it sets
     `config.rateLimit` and `Cache-Control` in code; it makes no database write. `exempt` remains exactly
     `{admin-kill-switch}`. Source: `docs/security/design-review-security-review-2026-12-10.md` S6; recorded in ADR-0012
     item 5 and ADR-0017 item 4. This file is authoritative for the rule.

Terminology used below: "switch ON" = agents stopped; "switch OFF" = agents allowed.

## 2. Reasons

| # | Reason | Evidence |
|---|---|---|
| R1 | The switch exists for incidents, and in several plausible incidents the authentication path is the thing in doubt: a stolen `super_admin` session, a bug in `_lib/auth.ts`, a tampered `user_roles` row, a leaked `sb_secret_` key. A switch that runs only after authentication succeeds depends on the component that may be compromised. A pre-auth check depends on nothing but the deployed code and its environment snapshot. | security-architecture.md T1, §4; ADR-0007 |
| R2 | During an incident or abuse, a pre-auth check costs no Supabase Auth call, no database query and almost no compute. That protects the Free-plan database (500 MB, shared CPU) and Netlify credits (300 per month, account-wide pause on overrun) from being consumed by traffic to agent routes. | platform-limits.md §1-§2; ADR-0010 |
| R3 | The variable lives in a different trust domain (the Netlify account) from the database flag (Supabase). An attacker holding a `super_admin` session or the secret key can flip `app_settings.agents_enabled` back on, but cannot touch the Netlify variable. Only "both must agree" gives that independence. | deployment-architecture.md §3; netlify-env-vars.md (variables set in UI/CLI/API; changes appear in the team audit log, per knowledge/netlify-engineer/docs/03) |
| R4 | Fail-closed matches the project's deny-by-default rule and the guard's own design (every error exits 2). Fail-open on a missing variable would mean that a misconfigured deploy, or a variable accidentally put in `netlify.toml` (not visible to functions), silently enables agents. Fail-closed costs only availability, which the owner will notice. | secure-development skill, quality bar; ADR-0011 item 3; platform-limits.md §1 (`netlify.toml` variables not visible to functions) |
| R5 | The database flag is instant (next request, next checkpoint); the variable is not (needs a redeploy, see §5). Using only the variable would leave running jobs going for up to 15 minutes and would cost 15 credits per toggle; using only the flag would leave R1 and R3 open. Hence both. | netlify-env-vars.md ("To apply updated environment variable values, create a new deploy."); knowledge/netlify-engineer/docs/02 (production deploy 15 credits) |
| R6 | Repeating the check in the egress wrappers means one forgotten check in one function is not a hole. | OWASP LLM06 "complete mediation" (knowledge summary) |

### The cost I accept, and why

Checking before authentication creates a **state oracle**. While the switch is off, an anonymous caller gets `401`; while it
is on, the same caller gets `503`. Anyone can therefore learn that agents are switched off. The supabase-auth-engineer's
method authenticates first for exactly this reason (knowledge/supabase-auth-engineer/open-questions.md item 3). I accept the
oracle because:

- The repository is public (ADR-0009 decision 2). The existence of the Agents page, the kill switch and its code are
  already public. The only new information is "agents are off right now".
- That information does not help an attacker reach any asset. While the switch is on there is nothing to attack on these
  routes, because they do nothing.
- Hiding it would require authenticating first, which gives up R1 and R2. Both protect assets; the oracle protects none.

The oracle is kept minimal: same status, same body and same headers for every caller; no reason, no timestamp, no
`Retry-After`, no deploy id (§4).

## 3. Order of checks per function type

### 3.1 Synchronous functions (`agents-chat`, `jobs`, `proposals-approve`, any future agent route)

| Order | Check | I/O | On failure |
|---|---|---|---|
| 0 | Netlify `config.rateLimit` (platform, before our code; whether it runs before function start-up is unverified) | none of ours | platform response |
| 1 | **`ENV_OK`** (first statement, wrapped in `try`; any exception = ON) | none | `503` generic (§4) |
| 2 | Bearer token verified server-side (`auth.getUser` or the method Sol settles; does not change this decision) | Supabase Auth | `401` |
| 3 | Role read from `user_roles` | Postgres | `403` |
| 4 | `app_settings` flags for the function's scope (combine with step 3 in one RPC) | Postgres | `503` `{"error":"disabled"}` (only `super_admin` reaches this) |
| 5 | Per-user daily limit (atomic increment, keyed by `user_id`) | Postgres | `429` |
| 6 | Input schema validation | none | `400` |
| 7 | Work; every Anthropic or GitHub write goes through the egress wrapper, which checks `ENV_OK` again | external | wrapper throws `KillSwitchError`, mapped to `503` |

No `audit_log` row is written for requests rejected at step 1 or step 2. Anonymous traffic must not be able to grow the
database (ADR-0010); a single log line goes to Netlify function logs instead.

A streaming chat already in progress (60 s ceiling) is not interrupted by a database-flag change; it finishes or reaches its
next tool round, where the flag is read again. This is bounded at about 60 s and one model call.

### 3.2 Background functions (`agent-step-background`, `proposal-pr-background`)

Background functions are invoked by URL with a shared-secret header (ADR-0006), and the client always gets `202`
immediately (platform-limits.md §1), so there is no response oracle.

1. **`ENV_OK`**. If ON: return normally with no I/O. The job is cleaned up by the database toggle RPC or on resume (§3.5).
2. Verify the invocation secret (constant-time compare; preferably an HMAC over `job_id`, `step` and an expiry, so a
   captured header cannot be replayed). On failure: return normally, never throw.
3. Read the `app_settings` flags. If off: mark the job `cancelled` (reason `kill_switch`), audit, return normally.
4. Claim the lease (`claim_job`). **The switch checks come before the claim.** The current method
   (knowledge/agent-console-engineer/methods/02-agent-step-loop.md steps 1-2) claims first; that increments `attempts`
   and takes a lease for a job that will not run. The order needs to change.
5. **Checkpoint rule:** re-read the database flags and the budgets before **every** Anthropic call, every fetch tool call and
   every GitHub write. The egress wrapper re-checks `ENV_OK` on every call. Inside one invocation the environment does not
   change, so the database flag is what stops a running step.
6. On stop at a checkpoint: persist `state`, set `cancelled` with fencing (`WHERE lease_owner = $me`), release the lease,
   audit `job.cancel.kill_switch`, **return normally, do not self-invoke**.
7. `proposal-pr-background`: check before `POST git/refs` and again before `POST pulls`. If it stops after blobs, trees or a
   commit, only unreferenced objects exist. If it stops after the ref but before the PR, a stray `agent/<id>` branch exists
   that cannot reach `main` without a PR, CI and a human merge; the runbook deletes it.

**Retries.** Netlify retries a background invocation that errors after 1 minute and again 2 minutes later
(platform-limits.md §1). Each retry runs the full entry sequence, so a retry while the switch is on does nothing. Expected
conditions (switch on, bad secret, budget exhausted, Anthropic `400` at the $10 spend limit, lost lease) **must return
normally and never throw**, so that they do not cause retries. **Unverified:** whether Netlify treats a non-2xx return as
an error for retry purposes, or only an uncaught exception; and whether a retry runs on the deploy that was published when
the original invocation started or on the current one. The design must be correct either way, and with these rules it is.

### 3.3 Scheduled function (`job-dispatcher`)

It cannot be invoked by URL and runs only on published deploys (platform-limits.md §1, page summary). Order: `ENV_OK`, then
database flags, then dispatch. If either switch is on, it dispatches nothing and returns within the 30 s limit. Note that it
reads the **published deploy's** environment snapshot (§5, rollback hazard).

### 3.4 Admin UI and the exempt endpoint

- `GET /api/admin/kill-switch` (exempt from `ENV_OK`; requires `super_admin`) returns `{env: "ok" | "off" | "invalid" |
  "missing", db_agents_enabled, db_proposals_enabled, effective_agents, effective_proposals, deploy_id}`. The deploy id is
  shown only here, to `super_admin`, so the owner can confirm that the deploy which picked up the new value is live.
- `POST /api/admin/kill-switch` (exempt; requires `super_admin`) changes only the **database** flags, through the
  RPC that writes `audit_log`. Turning a flag **off** is always allowed. Turning a flag **on** while the environment
  variable is off is allowed but has no effect, and the response says so. Recommendation, not a blocker: require a recent
  sign-in (or MFA, T1) to turn flags on.
- The `/agents` page shows a banner to `super_admin` naming which switch is on, and disables chat, enqueue and approve
  controls. Job and proposal **history** stays readable directly through Supabase with RLS (`super_admin` select,
  data-architecture.md §5), so incident review does not need any covered function.
- Non-admins never see the banner. To them the Agents routes return `401`/`403` when the switch is off and the generic
  `503` when it is on (the accepted oracle).

### 3.5 No automatic resume

Turning the switches back off (agents allowed again) must **not** resume jobs that were queued or running when they were
turned on; the job that triggered the incident may be one of them. Requirement: the database toggle RPC that stops agents
cancels every non-terminal job in the same transaction. Because a stop made only through the environment variable writes
nothing to the database, `claim_job` and the dispatcher must also skip jobs created before the last resume time unless a
`super_admin` explicitly re-queues them (for example `app_settings.agents_resumed_at` compared with
`created_at`/`requeued_at`). The mechanism is for the architect and Ezra to design; the requirement is mine.

## 4. What the client receives

| Situation | Status | Body | Headers |
|---|---|---|---|
| Environment switch ON, any caller, covered sync route | `503` | `{"error":"unavailable"}` (identical bytes every time) | `Content-Type: application/json`, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`; **no** `Retry-After`; nothing reveals deploy, reason or time |
| No, invalid or expired token | `401` | `{"error":"unauthenticated"}` | same |
| Valid token, wrong role | `403` | `{"error":"forbidden"}` (database flag not revealed) | same |
| `super_admin`, database flag off | `503` | `{"error":"disabled"}` | same |
| `super_admin`, `app_settings` unreadable (for example a paused Free project) | `503` | `{"error":"unavailable"}` | same |
| Per-user daily limit reached | `429` | `{"error":"limit"}` | same |
| Background function, any case | `202` (platform) | n/a | n/a |

Headers for function responses must be set in function code, because `_headers` rules do not reach function responses
(knowledge/netlify-engineer/docs/01, headers page, read 2026-12-10). The service worker must never cache these responses
(deployment-architecture.md §4).

## 5. Redeploy requirement, response time and the rollback hazard

- **Verified (knowledge/security-engineer/docs/netlify-env-vars.md, Netlify functions environment-variables page, read in
  full 2026-12-10):** "Each deploy, including Deploy Previews and branch deploys, uses the environment variable values that
  were set at the time of deployment. To apply updated environment variable values, create a new deploy."
- **Consequence for response time.** Changing the variable has no effect until a new production deploy is built and
  published. Each production deploy costs 15 credits on Free (knowledge/netlify-engineer/docs/02). The build duration is
  **unmeasured** because nothing is built yet. Invocations already running on the old deploy keep the old value until they
  end, up to 15 minutes for a background step. So the environment variable is the **durable** switch, not the **fast** one.
- **Fastest stops, in order:** (1) the database flag: seconds for new requests and next checkpoint for running steps; (2)
  provider-side revocation (disable the Anthropic key, revoke the GitHub token): takes effect at the provider without a
  deploy, but is destructive; (3) the environment variable plus a redeploy: minutes, and survives database compromise.
- **Rollback hazard (inference, unverified).** If each deploy keeps the environment snapshot taken when it was built, then
  a one-click rollback (runbook step 5) publishes an older deploy that may carry `AGENTS_ENABLED=true`, which re-enables the
  environment layer. The database flag still holds, which is one more reason to keep both. The runbook must re-check
  `GET /api/admin/kill-switch` after any rollback. Verify at step 13 on a throwaway deploy.
- **Credit exhaustion.** If Netlify credits run out, the account pauses (platform-limits.md §1). Whether a paused site
  still runs functions, and whether you can still deploy, is unverified. Either way agents stop, but the owner may then be
  unable to deploy a variable change.
- **Runbook change requested** (deployment-architecture.md §6 and security-architecture.md §4 belong to the architect):
  1. Set the database flags off (instant).
  2. Set `AGENTS_ENABLED=false` in the Netlify UI and trigger a production deploy.
  3. Confirm `env: "off"` and the new `deploy_id` on the status endpoint.
  4. After any rollback, confirm again.
  5. Revoke keys if compromise is suspected.

## 6. Failure modes

| # | Failure | Effect | Control |
|---|---|---|---|
| K1 | Variable changed, no redeploy | No effect | Runbook step; status endpoint shows the running deploy's value |
| K2 | Rollback publishes an older snapshot with `true` | Environment layer re-enabled | Database flag still off; post-rollback check |
| K3 | Database flag flipped back on by a stolen `super_admin` session or a leaked `sb_secret_` | Database layer re-enabled | Environment layer in a separate trust domain (R3); MFA on Netlify and `super_admin` |
| K4 | Netlify account compromised | Variable flipped back on; attacker can also redeploy code | Out of scope for the switch: the Netlify account is a root of trust. Owner MFA (threat model TM-K6) |
| K5 | A function forgets the wrapper | Route not covered | Declared-scope test (§7 T7); egress wrapper re-check (R6) |
| K6 | The check itself throws | Unknown state | `try`/`catch` maps to ON (fail-closed) |
| K7 | Value has a typo or whitespace | Agents stop unexpectedly | Fail-closed by design; status endpoint shows `invalid` |
| K8 | Supabase paused or unreachable | Database layer unreadable | Fail-closed (`503`); availability cost accepted |
| K9 | A background function throws when stopped | Up to two retries, extra compute | "Return normally" rule; test T5 |
| K10 | A Claude call is already in flight | Cannot be cancelled mid-call | Bounded by per-call `max_tokens` and the per-job budget; the $10 Console cap is the last backstop |
| K11 | Queued jobs resume when the switch is turned off again | Malicious job re-runs | No automatic resume (§3.5) |
| K12 | `AGENTS_ENABLED` read in front-end code and inlined by the bundler | Client-side bypass is cosmetic, but it confuses ownership | Rule: front-end code never reads it; a test greps `src/` |
| K13 | Lambda-compatibility 4 KB limit on all variables exceeded (knowledge netlify-env-vars.md) | Unknown | Fail-closed covers a missing value; keep the variable set small |

## 7. Tests (none has run; all to be written at step 12B; Anthropic and GitHub calls are **[mock]**)

- **T1 Unit `parseAgentsEnabled`:** `"true"` gives allowed. `undefined`, `""`, `"false"`, `"TRUE"`, `" true"`, `"true\n"`,
  `"1"`, `"yes"`, `"on"`, `"null"` give stopped. A getter that throws gives stopped.
- **T2 Integration matrix** (local Supabase stack with real Auth, Anthropic and GitHub **[mock]**), for each covered sync route:
  callers {anonymous, malformed token, expired token, viewer, editor, `super_admin`} x environment {`true`, `false`,
  missing, malformed set from T1} x database flag {on, off, unreachable}. Expected results:
  - Environment not exactly `true`: `503` with identical body bytes for every caller, **zero** calls to the Auth spy, the
    database spy, Anthropic and GitHub.
  - Environment `true`: anonymous, malformed and expired give `401`; viewer and editor give `403` whatever the database flag
    says; `super_admin` gets `200`/`202` (flag on), `503 disabled` (flag off) or `503 unavailable` (unreachable).
  - Byte-compare the generic `503` across callers so the oracle carries one bit and no more.
- **T3 Exempt endpoint:** anonymous `401`, viewer `403`, `super_admin` `200` in every environment state; turning a flag on
  while the environment is off reports `effective: false`.
- **T4 Background mid-run:** a running job, flip the database flag between two **[mock]** Claude calls. Expected: no further
  Anthropic call, job `cancelled`, lease released, one audit row, no self-invocation.
- **T5 Retry after error:** first invocation throws (**[mock]** Anthropic `500`); the switch goes on; the simulated retry
  makes no Anthropic call, returns normally, and `attempts` is not incremented (the switch is checked before the claim).
- **T6 Dispatcher:** switch on gives zero worker invocations; switch off with pre-kill jobs gives zero claims of those jobs
  (§3.5).
- **T7 Coverage (static):** enumerate `netlify/functions/*.mts`; each must declare a scope; `exempt` must equal the
  allow-list `{admin-kill-switch}`; `public` must equal its explicit name allow-list and those files import none of
  `_lib/anthropic`, `_lib/github` or a secret-key Supabase client (Amendment A1); the first statement of each `agents` or
  `proposals` handler is the guard.
- **T8 Egress:** with `ENV_OK` false, `anthropic.ts` and `github.ts` writes throw before `fetch` (fetch spy count 0).
- **T9 PR background:** stopped before create-ref gives no ref and no PR; stopped between ref and PR gives a ref but no PR
  and a `failed` status with reason `kill_switch` (**[mock]** GitHub with recorded responses).
- **T10 Bundle:** `AGENTS_ENABLED` does not appear in `src/` or in the built client bundle.
- **Manual at step 13 (owner, on the deployed site):**
  - (a) Change the variable without redeploying; expect no change, which documents K1.
  - (b) Redeploy; time it; expect `503`.
  - (c) Roll back to a deploy built with `true` and record whether the environment layer re-enables (K2).
  - (d) Pause behaviour, if testable.
  - Record results in `docs/security/`.

## 8. What would change my mind

- **Toward checking after authentication:** evidence that the switch state is itself sensitive, for example if switches
  become per-region or per-tenant with outside users, so that "off" reveals something about a specific party; or an
  incident in which attackers timed actions to known response windows. In that case I would keep a pre-auth, no-I/O short
  circuit and accept the authentication cost.
- **Toward a single switch:** Netlify documentation, or a step-13 test, showing that variable changes reach running functions
  without a redeploy (the environment layer would then also be the fast one), together with an owner decision to accept
  the database-compromise case; or the reverse, evidence that the database flag cannot be tampered with by a stolen
  `super_admin` session. I have neither today.
- **Toward fail-open:** none that I can foresee for this switch. The cost of fail-closed is availability only.
- **Not a reason to change:** moving token verification to a local JWT check (`getClaims`). It removes the Auth round trip
  but not R1, R3 or R4.
- **Break-glass** (a `super_admin` running agents while the switch is on): I would oppose it. It needs an explicit owner
  decision and a separate review.

## 9. Consequences for owner-only files (for the agent-builder to propose and the owner to apply)

- `.claude/skills/secure-development/SKILL.md` procedure step 2 says to check the database kill switch "first". It should
  say: environment switch first (before authentication); database flags after the role check; both must allow.
- `knowledge/agent-console-engineer/methods/02-agent-step-loop.md`: check the switches before `claim_job`; read the
  database flag before every external call.
- `knowledge/supabase-auth-engineer/open-questions.md` item 3: resolved by this decision.
