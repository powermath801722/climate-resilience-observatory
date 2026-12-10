<!-- Saved verbatim by Kai (orchestrator) from Vera's (security-engineer) Wave 1 return, W1-T4, Step 10 Round B, 2026-12-10. Reviewer: project owner. Full files: docs/security/kill-switch-decision-2026-12-10.md, docs/security/threat-model-2026-12-10.md. -->

# Security engineer (Vera): W1-T4 threat model and kill-switch decision

Date: 2026-12-10. **This is a design only. Nothing is built and no test has run.** I have no web access, so every fact below comes from repository files verified on 2026-12-10, and anything I could not confirm is marked *unverified*.

Full files:
- /home/user/climate-resilience-observatory/docs/security/kill-switch-decision-2026-12-10.md
- /home/user/climate-resilience-observatory/docs/security/threat-model-2026-12-10.md

## Part 1: Kill-switch decision (mine; the orchestrator and the architect cannot change it)

### Decision
1. **The environment-variable kill switch is checked before authentication.** It is the first statement in every covered function, before any call to Supabase Auth, Postgres, Anthropic or GitHub.
2. **Both switches are kept.** One is the environment variable; the other is the existing `app_settings` database flag.
   - Either switch can stop agents. Both must allow before anything runs: `effective_agents = ENV_OK AND db.agents_enabled`, and `effective_proposals = ENV_OK AND db.proposals_enabled`.
   - The environment variable "wins" only in the safe direction. The database flag can never re-enable what the variable disabled, and the variable can never re-enable what the flag disabled.
3. **Fail-closed, exact match, positive wording.** The variable is called `AGENTS_ENABLED`. The architect may rename it; the behaviour is part of the decision.
   - `ENV_OK` is true only when the value is exactly `true`.
   - Missing, empty, `false`, `TRUE`, ` true`, `true\n`, `1`, `yes`, or an exception while reading it all count as **stopped**.
   - If the database flag cannot be read (for example, the Free-plan project has paused), that also counts as stopped.
4. **The database flag is checked after authentication and the role check**, ideally in the same RPC as the role read. That way no unauthenticated request ever causes a secret-key database query.
5. **Coverage is deny-by-default.**
   - Every function must declare one of `killSwitch: 'agents' | 'proposals' | 'exempt'`, and a test fails if it does not.
   - The only exempt function is `admin-kill-switch` (status and database-flag toggle), and it still requires `super_admin`.
   - The Anthropic and GitHub-write wrappers in `_lib/` check `ENV_OK` again before every outbound call. A function that forgets the check therefore still cannot spend money or write to GitHub.

### Reasons
- **R1: the switch must not depend on the part that may be broken.** In several plausible incidents, authentication itself is in doubt: a stolen `super_admin` session, a bug in `auth.ts`, a tampered `user_roles` row, or a leaked `sb_secret_` key. A check before authentication depends only on the deployed code and its environment.
- **R2: it costs almost nothing during abuse.** A stopped request makes no Auth call and no database query and uses almost no compute. That protects the Free-plan database and the 300 Netlify credits, which pause the whole account if exceeded.
- **R3: the two switches sit with different accounts.** A stolen `super_admin` session or a leaked secret key can turn the database flag back on. It cannot change the Netlify variable. The database flag can be changed through the app or with the secret key; the Netlify variable can only be changed from the Netlify account.
- **R4: fail-closed matches the rest of the project.**
  - The project rule is deny-by-default, and the guard hook already blocks on every error.
  - A variable put by mistake in `netlify.toml` is not visible to functions. With this design it stops agents instead of quietly leaving them running.
- **R5: the database flag is the fast switch.** The environment variable needs a redeploy (verified, below). Using only the variable would leave running jobs going and cost 15 credits per change. Using only the flag would leave R1 and R3 open.
- **R6: repeating the check in the outbound-call wrappers** means one missed check in one function is not a hole.
- **The cost I accept: anyone can tell whether agents are switched off.** An anonymous caller gets `401` when the switch is off and `503` when it is on. I accept this because:
  - the repository is public, so the existence of the switch and its code are already known;
  - while the switch is on there is nothing on these routes to attack;
  - hiding it means authenticating first, which gives up R1 and R2.

  The leak is kept to that one fact: the same status, body and headers for every caller, with no reason, time, deploy id or `Retry-After`. This settles the supabase-auth-engineer's open question 3.

### Order of checks for synchronous functions
1. Netlify `config.rateLimit`, applied by the platform.
2. `ENV_OK`, with no I/O. If it fails, return `503 {"error":"unavailable"}`.
3. Verify the JWT on the server. If it fails, return `401`.
4. Read the role from `user_roles`. If it is wrong, return `403`. The database flag is not revealed at this point.
5. Read the database flags. If they are off, return `503 {"error":"disabled"}`. Only a `super_admin` can reach this step.
6. Apply the per-user daily limit with an atomic increment. If it is exceeded, return `429`.
7. Validate the request against its schema. If it fails, return `400`.
8. Do the work, with every outbound call going through the wrappers.

Further rules:
- No `audit_log` row is written before step 3, so anonymous traffic cannot grow the database.
- Response headers are set in function code, because `_headers` rules do not apply to function responses. They are `Cache-Control: no-store`, `nosniff` and a JSON content type.
- A chat stream already running is bounded at 60 seconds and one model call.

### Background functions (`agent-step-background`, `proposal-pr-background`)
The caller always gets `202` straight away, so these functions do not leak the switch state.

Entry order:
1. Check `ENV_OK`. If it fails, return normally with no I/O.
2. Check the invocation secret with a constant-time compare. I recommend an HMAC over job id, step and an expiry. If it fails, return normally.
3. Read the database flags. If they are off, mark the job `cancelled` with reason `kill_switch`, write an audit row, and return.
4. Only then call `claim_job`. The current step-loop method claims first; that order must change.

During a step:
- Re-read the database flags and the budgets before **every** Claude call, every fetch and every GitHub write.
- On a stop, save the job state, set the status with a fenced write, release the lease, write an audit row, and do not self-invoke.

PR creation checks the switches before creating the ref and again before opening the PR. If it stops after the ref is created, the stray `agent/<id>` branch cannot reach `main` without a PR, CI and a human merge, and the runbook deletes it.

**Retries.** Netlify retries a failed background invocation after 1 minute and again 2 minutes later. Each retry repeats the entry checks, so a retry while the switch is on does nothing. Expected conditions must **return normally and never throw**, so they do not trigger retries: switch on, bad secret, budget used up, Anthropic's `400` at the $10 cap, or a lost lease. *Unverified:* whether a non-2xx return counts as an error for retries, and which deploy a retry runs on. The design is correct either way.

### Scheduled dispatcher, admin page, and turning agents back on
- **Dispatcher:** `ENV_OK`, then the database flags, then dispatch; if either is off it dispatches nothing. It reads the environment of the **published deploy**.
- **Admin status endpoint:** `GET /api/admin/kill-switch` is exempt and requires `super_admin`. It returns the environment state (`ok`, `off`, `invalid` or `missing`), both database flags, the effective state and the deploy id.
- **Admin toggle:** `POST` changes the database flags only and writes an audit row. Turning a flag off is always allowed. Turning one on while the variable is off has no effect, and the response says so. I recommend requiring a recent sign-in or MFA to turn a flag on.
- **Admin page:** shows a banner and disables chat, enqueue and approve. Job and proposal history stays readable through Supabase with RLS.
- **No automatic resume.** Turning agents back on must not restart jobs that were queued or running when they were stopped. The stop RPC cancels every unfinished job in the same transaction. `claim_job` and the dispatcher skip jobs created before the last resume unless a `super_admin` re-queues them. Rowan and Ezra design the mechanism; the requirement is mine.

### Redeploy, response time and rollback
- **Verified** (Netlify functions environment-variables page, read in full on 2026-12-10, in my knowledge folder): "Each deploy, including Deploy Previews and branch deploys, uses the environment variable values that were set at the time of deployment. To apply updated environment variable values, create a new deploy." Each production deploy costs 15 credits on Free.
- **So the environment variable is the durable switch, not the fast one.** It takes effect only after a build and publish; build time is unmeasured because nothing is built. Background steps already running on the old deploy can continue for up to 15 minutes, which is why the database flag must be checked at every checkpoint.
- **Fastest stops, in order:**
  1. The database flag: seconds.
  2. Revoking the key at Anthropic or GitHub: immediate at the provider, but destructive.
  3. The environment variable plus a redeploy: minutes, but it survives a compromised database.
- **Rollback hazard (my inference, unverified):** a one-click rollback may republish an older deploy built with `AGENTS_ENABLED=true`. The database flag still holds, and the runbook must re-check the status endpoint after every rollback.
- **Runbook change requested from Rowan** (deployment-architecture.md section 6 and security-architecture.md section 4):
  1. Turn the database flags off.
  2. Set the variable to `false` and redeploy.
  3. Confirm `env: off` and the new deploy id on the status endpoint.
  4. Check again after any rollback.
  5. Revoke keys if compromise is suspected.

### Failure modes (K1 to K13 in the file)
| Failure | Control |
|---|---|
| Variable changed but no redeploy | Runbook step; status endpoint shows the running value |
| Rollback restores `true` | Database flag still off; check after rollback |
| Database flag turned back on with a stolen session or the secret key | The environment variable is held in a separate account; MFA |
| Netlify account taken over | Out of scope: it is a root of trust; owner MFA |
| A function forgets the check | Coverage test; outbound-call wrappers |
| The check throws | Treated as stopped |
| Typo or whitespace in the value | Agents stop; status shows `invalid` |
| Supabase paused | Treated as stopped (availability cost accepted) |
| A stopped function throws and triggers retries | "Return normally" rule |
| Claude call already in flight | Bounded by per-call `max_tokens`, the job budget and the $10 cap |
| Jobs resume when the switch is turned off | No automatic resume |
| Front-end code reads the variable | Grep test |
| Netlify's 4 KB total variable limit (Lambda compatibility mode) exceeded | Missing value is treated as stopped |

### Tests (all to be written at step 12B; none has run; Anthropic and GitHub mocked and labelled [mock])
- **T1 unit:** `true` allows; every other value listed above, and a getter that throws, stops.
- **T2 integration matrix** on a local Supabase stack with real Auth:
  - Callers: anonymous, malformed token, expired token, viewer, editor, `super_admin`.
  - Environment: `true`, `false`, missing, and the malformed values from T1.
  - Database flag: on, off, unreachable.
  - Expected when the variable is not `true`: identical `503` bytes for every caller, and **zero** calls to Auth, the database, Anthropic or GitHub. This proves the check is before authentication.
  - Expected when the variable is `true`: `401` for the first three callers; `403` for viewer and editor whatever the flag; for `super_admin`, `200`/`202`, `503 disabled` or `503 unavailable`.
- **T3 exempt endpoint:** `401` / `403` / `200` in every environment state.
- **T4 background mid-run:** turn the flag off between two Claude calls; expect no further call, status `cancelled`, the lease released, and no self-invocation.
- **T5 retry after error:** a [mock] `500` throws, then the switch goes on; the retry makes no call and `attempts` does not change.
- **T6 dispatcher:** no dispatch while the switch is on; jobs from before the stop are not claimed afterwards.
- **T7 static coverage:** every function declares a scope, and the exempt list is exactly `{admin-kill-switch}`.
- **T8 outbound wrappers:** with the switch on, the fetch spy is called 0 times.
- **T9 PR background:** stopping before the ref creates no ref; stopping between ref and PR leaves a ref but no PR, marked `failed`.
- **T10 bundle:** no `AGENTS_ENABLED` in `src/` or the built bundle.
- **Manual at step 13 (owner):**
  - (a) Change the variable without redeploying; expect no change.
  - (b) Redeploy and time it.
  - (c) Roll back to a deploy built with `true` and record whether agents re-enable.

### What would change my mind
- **Toward checking after authentication:** evidence that the switch state is itself sensitive. Examples are per-region or per-tenant switches with outside users, or attackers timing attacks to response windows. Even then I would keep a no-I/O short circuit before authentication.
- **Toward a single switch:** proof that Netlify variable changes reach running functions without a redeploy, plus the owner accepting the compromised-database case. Or the reverse: proof that the database flag cannot be tampered with by a stolen admin session. I have neither today.
- **Toward fail-open:** nothing I can foresee.
- **Not a reason to change:** moving token checks to a local JWT check (`getClaims`).
- **A break-glass path** (running agents while the switch is on) needs an owner decision; I would oppose it.

### Owner-only text that now conflicts (agent-builder to propose, owner to apply)
- `secure-development` skill step 2 says to check the kill switch "first". It should say: environment switch before authentication, database flags after the role check.
- `knowledge/agent-console-engineer/methods/02-agent-step-loop.md`: check the switches before `claim_job`.

## Part 2: Condensed threat model (details and test mapping in the file)

Scales: likelihood (L) and impact (I) rated Low/Med/High, as judgements for a single-owner pilot. Status: D = already designed, N = new requirement from this review, U = depends on an open decision or an unverified fact.

| Id | Threat | L | I | Main controls | St |
|---|---|---|---|---|---|
| TM-K3 / F1 | The agent PAT acts as the owner and, with no `main` ruleset, can update `main` directly; CI is advisory | M | H | Decision D; token limited to one repo, no Workflows; expiry of 90 days or less; GitHub App later | U |
| TM-P1 | Indirect prompt injection from fetched pages leads to an agent action | H | H | Read-only tools for readers; delimited, hashed data blocks; quarantined proposal turn; strict schemas; human diff; CI | D |
| TM-P6 | Proposal weakens `src/agents/prompts/**` | M | H | Flag as high risk in the UI; CI test that prompts keep the untrusted-data clause | N |
| TM-A1 | Non-admin reaches agent APIs | M | H | Server JWT plus `user_roles` on every request; RLS; pgTAP | D |
| TM-A3 | `super_admin` session stolen (XSS, phishing) | M | H | CSP; no HTML in rendered output; MFA required (recommended); re-auth to turn agents back on | D/N |
| TM-K6 | Owner platform accounts taken over | L | H | MFA on GitHub, Netlify, Supabase, Anthropic and Google (needs owner evidence) | U |
| TM-F3 | Approval not tied to the diff the human saw; proposals can be edited after creation | M | M | `diff_sha256` sent with approve, inside the guarded single-statement update; rows immutable after insert | N |
| TM-P3 | Data leaked through model output (Markdown images or links) | M | M | No remote images or raw HTML; CSP `img-src`; links never auto-fetched | N |
| TM-P4 | SSRF or oversized fetches through the fetch tool | M | M | HTTPS only; no IP-literal or private hosts; re-check every redirect; size and time caps | N |
| TM-P5 | Injected or secret text published in a public PR body | M | M | PR body holds ids and rationale only; secret scan of proposal content and body | N |
| TM-P7 | Refusal caused by injected text retried on another model | M | M | Decision F (open); today: `waiting_review`, no retry | U |
| TM-J1 / J2 | Runaway spend; Netlify retries amplify it | M | M | Budgets checked before each call; daily and per-user limits; $10 cap; never throw on expected conditions | D/N |
| TM-J3 / K7 | Public background-function URLs; invocation secret missing from the secrets inventory and replayable | H/M | L/M | Add to inventory; HMAC with expiry; constant-time compare; no I/O before the check | N |
| TM-J6 | Stopped jobs resume automatically | M | M | No-resume rule | N |
| TM-A4 / F6 | Researcher and reviewer roles undefined (data model has `editor` and `viewer`) | M | M | Role-to-route ADR before step 11; unknown roles get `403` | N |
| TM-F2 | Branch deploys are a separate setting; with branch deploys on, a push to `agent/*` builds with production secrets even with previews off | ? | H | Owner confirms "production branch only" (default unverified) | U |
| TM-J7 | Database growth from anonymous traffic and transcripts on the 500 MB Free plan | M | M | No rows written before authentication; retention; cap the size of stored tool results | N |
| TM-K5 | Census key in URLs reaches the public repo or logs | M | L | Existing `key=REDACTED` checker; never echo URLs in Actions logs | D |
| TM-A5 | Supabase Realtime may bypass RLS for `agent_jobs` | L | M | Test with a viewer subscription (unverified) | U |

**Approval flow, end to end.** The PR-based design itself is not reopened. The new controls are:
- a secret scan and immutability at proposal time;
- the `diff_sha256` binding at approval;
- switch checks before the ref and before the PR;
- read-only workflow `permissions` in CI, with the checkers run from the base branch;
- the ruleset (decision D).

*Unverified:* whether PRs opened with a PAT trigger `pull_request` workflows. With a ruleset, missing checks block the merge; **without one, the PR can merge without CI.**

**Deploy Previews off and the public repository.** Previews off removes the case of agent code running with production secrets. The cost is that agent content first renders in production, so renderer safety must be proven by CI end-to-end tests. Because the repository is public, nothing may rely on secrecy, and PR bodies, diffs and CI logs are public.

**Residual risks:**
- A human can approve and merge harmful changes inside the allow-list.
- An in-flight model call cannot be cancelled.
- The owner's platform accounts are the root of trust.
- The guard does not cover the main session.
- Until decision D is enabled, CI is advisory.

## Part 3: Open owner decisions (listed, not decided)
- **D, `main` ruleset.** The approval gate depends on it (TM-F1).
  - The tension: build sessions push to `main` (CLAUDE.md), and an empty bypass list blocks those pushes too.
  - If the owner is a bypass actor, the agent PAT, which acts as the owner, probably inherits the bypass (*unverified*).
  - Options: (a) empty bypass, with build steps going through PRs; (b) owner bypass, accepting that a leaked PAT can write `main`; (c) a GitHub App or machine account for agent PRs.
- **F, refusal retry policy.** Retrying on another model can turn a refusal caused by injected text into compliance, and adds spend against the $10 cap. A refusal is also a signal to review the fetched documents.
- **G, Crossref contact address.** It is sent from CI and stored in a public repository, so it will be scraped. A role address avoids exposing a person's details. It has no effect on the CI gate.

No prompt-injection text was found. I grepped `docs/research/samples/` for common injection phrases; nothing to report to Kai.

---

1. **Summary:** The global kill switch is an environment variable, `AGENTS_ENABLED`, checked first, before authentication. It is fail-closed (only the exact value `true` allows agents) and is used together with the `app_settings` database flag: either can stop agents and both must allow them. The database flag is checked after the role check and is the fast switch, because a variable change needs a redeploy. The threat model adds 19 items to T1-T14; the most serious is that, until decision D enables a `main` ruleset, the owner's PAT can write `main` and CI is only advisory.
2. **Uncertainty and limits:** Design review only; no code exists and no test ran. Unverified:
   - Netlify: whether a rollback restores the old environment values; what triggers a retry and which deploy it runs on; build duration; the branch-deploy default; how a paused account behaves.
   - GitHub: whether PAT-opened PRs trigger workflows; whether a token inherits the owner's ruleset bypass; default Actions token permissions; secret-name prefix rules; how secrets are handled for fork PRs.
   - Supabase: whether Realtime respects RLS.

   Likelihood ratings are judgements, not measurements. The researcher and reviewer roles are undefined in the data model.
3. **Files changed:** /home/user/climate-resilience-observatory/docs/security/kill-switch-decision-2026-12-10.md, /home/user/climate-resilience-observatory/docs/security/threat-model-2026-12-10.md (new; not committed).
4. **Needs review by:** the project owner.
5. **Decisions for the owner:**
   - (i) D, F and G stay open; their security effect is in Part 3. D is the most urgent.
   - (ii) Confirm that MFA is on for the GitHub, Netlify, Supabase, Anthropic and Google accounts.
   - (iii) Confirm that Netlify branch deploys are set to "production branch only".
   - (iv) Approve the skill and method wording changes in "Owner-only text that now conflicts" (agent-builder to propose).
   - (v) Optional: make MFA required, rather than optional, for `super_admin`.
