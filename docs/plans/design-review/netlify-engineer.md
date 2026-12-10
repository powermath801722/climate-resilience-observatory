<!-- Saved verbatim by Kai (orchestrator) from Nico's (netlify-engineer) Wave 1 return, W1-T5, Step 10 Round B, 2026-12-10. Not yet reviewed (reviewers: Vera, Rowan). Received after Kai's hand-back. -->

# W1-T5: Where work runs, Free-plan limits and cost (Nico, netlify-engineer)

Date: 2026-12-10. Design only: no `netlify.toml`, `_headers`, commit or push.

## 0. Evidence basis and labels

- **PL** = "from platform-limits.md, verified 2026-12-10" (`docs/architecture/platform-limits.md` section 1). Prices and credit rates come only from there, because `www.netlify.com/pricing` is not on the fetch allow-list.
- **KB** = `knowledge/netlify-engineer/` (pages read 2026-12-10, some as search excerpts; see `limitations.md`).
- **Re-check attempt today:** I tried to re-fetch the `docs.netlify.com` pages (scheduled functions, function environment variables, how credits work, publish/rollback). Every fetch failed with `getaddrinfo ENOTFOUND docs.netlify.com`. The session network does not resolve that host, although the roster lists it. **Nothing below was re-verified today.** Values are PL or KB, and the rest is marked ASSUMED, INFERRED or UNVERIFIED. Kai: the session network settings need to allow `docs.netlify.com` before W2 relies on a re-check.
- **ASSUMED** means my planning input, with no source. **INFERRED** means my reading of documented behaviour. **UNVERIFIED** means no page read says it.
- The fetch tool returned no content, so no embedded instructions were seen and none need reporting.

Netlify limits used (PL; source https://docs.netlify.com/build/functions/configuration/, same table as KB doc 01):

| Limit | Value | Configurable |
|---|---|---|
| Sync function | 60 s | no |
| Streamed response | 60 s, 20 MB | no |
| Scheduled function | 30 s | no |
| Background function | 15 min | no |
| Background payload | 256 KB | no |
| Buffered payload | 6 MB | no |
| Default memory | 1024 MB | yes (`memory` or `vcpu`) |

## 1. Placement table: workload, venue, limit, behaviour at the limit

| # | Workload | Runs where | Why | Binding limit (source, date) | What happens at the limit |
|---|---|---|---|---|---|
| 1 | Static app shell and assets (HTML, JS, CSS, icons, manifest, `sw.js`) | Netlify CDN | No compute; the service worker caches the shell for offline use | Bandwidth 20 credits/GB and 2 credits per 10k web requests (PL) | Credits drain. At 300 credits the site is paused until the next cycle, and all projects on the account pause (PL, pricing FAQ) |
| 2 | Map tiles / tract geometry (**owner decision 8, host open**) | Open. Options: (a) Netlify static, (b) Supabase Storage, (c) other object storage. I decide nothing. | ADR-0003: static versioned files, no per-request tile cost, PMTiles if a host supports HTTP Range | (a) Netlify bandwidth 20 credits/GB, and each Range request is a web request (PL). (b) Supabase Free: 50 MB/file, 1 GB storage, 5 GB egress, 5 GB cached egress (PL, https://supabase.com/pricing). (c) not researched. Range support is **UNVERIFIED** for every host (ADR-0003) | (a) Netlify pause. (b) Supabase Free egress behaviour at overage is not in PL; it must be read before choosing (ADR-0010). (c) unknown |
| 3 | Public data reads (data release JSON, evidence library index, `current_data_release` files) | Browser, from static files on the CDN. Small relational reads go browser to Supabase over RLS with the publishable key. | Same as row 1. No function in the path. | Same as row 1. Supabase Free 5 GB egress and 500 MB DB (PL) | Netlify: pause. Supabase: shared limits and idle pause after 1 week (PL, ADR-0010) |
| 4 | Agent chat (streaming, one turn) | Netlify sync function `agents-chat`, streamed response | Short turns only. It authenticates, checks role and kill switch (order is Vera's call), rate-limits, then streams. | 60 s execution and 20 MB stream (PL). Compute 10 credits/GB-h (PL). `context.waitUntil()` work counts toward limit and billing (PL) | Connection ends at 60 s with a partial answer. Mitigation: a turn expected to run longer is converted into an `agent_jobs` row (system-architecture section 4) |
| 5 | Research job steps | Netlify **background** function `agent-step-background`: one bounded step of at most about 11-12 min, then checkpoint and re-enqueue | State is in Supabase. Nothing depends on one 60 s function (BUILD-PLAN 12B item 3, ADR-0006). | 15 min, not configurable. 256 KB payload. Retry after 1 min, then 2 min later on error (PL). Compute 10 credits/GB-h | Invocation killed at 15 min. The lease (14 min, ADR-0006) expires and the job returns to `queued`. A payload over 256 KB is rejected: pass `job_id` only |
| 6 | Job dispatcher | Netlify **scheduled** function `job-dispatcher`, `*/5 * * * *`. It only dispatches. | Recovers queued and lease-expired jobs (ADR-0006) | 30 s, not configurable. Runs only on **published** deploys. Not invocable by URL. No payload (PL, scheduled-functions page, read there as a summary) | Killed at 30 s. The next run in 5 min retries. **Cost: 8,640 invocations/month even when idle (section 3).** |
| 7 | Change-proposal checks and PR creation | Checks (paths, size caps, secret scan): in the sync function `proposals-approve`. Branch, blobs, tree, commit and PR via the GitHub Git Data API: background function `proposal-pr-background`. | Checks are fast and must run synchronously for the approve click. GitHub calls are many sequential HTTP calls and benefit from retry. | Sync 60 s. Background 15 min and 256 KB payload. Proposal cap 200 KB and 20 files (secure-development skill) is close to the payload limit once JSON-wrapped, so **pass `proposal_id` only, never the diff**. GitHub secondary rate limits if content is created too fast (PL section 4) | Retry after 1 and 2 min can run twice. Use a deterministic branch name `agent/<proposal_id>`, check whether the ref and PR exist before creating, and treat a 422 "already exists" as success |
| 8 | Citation check (CI) | GitHub Actions, `scripts/verify_citations.py` from the base branch | Existing Python script; $0 on a public repo (PL section 4, ADR-0009) | Actions job 6 h; single-CPU runner 15 min (PL section 4) | Required check fails and the PR cannot merge (ruleset **D is still open**) |
| 9 | Citation check inside a research report (BUILD-PLAN 12B item 3) | **Unresolved.** The repo script is Python. Running it inside a Netlify function is **UNVERIFIED**. Options: a TypeScript port inside `agent-step-background` (I/O-bound, small batches), or a `workflow_dispatch` to Actions. | Needs the architect's call. The Crossref contact address (**open decision G**) must not be committed. | If in Netlify: 15 min and compute credits. If in Actions: nothing on Netlify | n/a |
| 10 | Data pipeline runs (LST, census, aggregation, QA) | GitHub Actions `pipeline.yml`, schedule monthly plus `workflow_dispatch` (research-pipeline.md) | ADR-0002: tens of minutes to hours, Python geospatial stack | Netlify 15 min is too short. Actions 6 h/job, 35 days/run (PL). Included compute $0 on public repo (PL) | Job fails and the run is re-dispatched. **Landing the release triggers a production deploy (15 credits) if release files are committed to `main`** (section 4). Large files go to Storage, not git |
| 11 | Scheduled data refreshes | GitHub Actions `schedule`, not Netlify. A Netlify scheduled function does only dispatch work. | 30 s cap and compute credits make Netlify wrong for refreshes | Netlify 30 s (PL). Actions schedule is subject to repo rules (not researched) | Missed or late Actions runs: monitor `dataset_versions` age |
| 12 | Auth (sign-up, sign-in, OAuth, magic link) | Supabase Auth, called from the browser. Netlify only serves the static callback page and verifies the token server-side in functions. | ADR-0007 | Auth endpoints 30 req / 5 min / IP; token 150 req / 5 min / IP; built-in email **2 per hour** (PL, https://supabase.com/docs/guides/auth/rate-limits) | 429s on Supabase. Custom SMTP is needed before real users (decision 4, deferred to step 11) |
| 13 | Server-side token verification in every privileged function | Netlify sync functions. If it makes a Supabase network call per request, it adds latency and billed duration. | Role is read from `user_roles` on every request (secure-development skill) | 60 s | Handled by timeouts. The verification method is the auth engineer's decision |
| 14 | Rate limiting | `config.rateLimit` on `agents-chat` and `jobs`, plus per-user `rate_limit_counters` in Supabase | PL: code-based rules on every plan | Whether rate-limited requests still count as web requests is **UNVERIFIED** | 429 to the client |
| 15 | Kill switch | Netlify env var (BUILD-PLAN 12B item 6 wording) **and/or** `app_settings` row (architecture documents). See section 5. | The kill-switch ADR is Vera's | n/a | n/a |
| 16 | Migrations | Manual GitHub Actions `workflow_dispatch` with a required-reviewer environment (deployment-architecture section 2) | Never the app, never agents | n/a | n/a |

Rule that keeps this table honest: no function type is asked to exceed its limit by design. Anything over 60 s is a queued background step, and anything over about 12 min is a GitHub Actions run (ADR-0002, ADR-0006).

## 2. Credit rates used (all PL, verified 2026-12-10)

| Meter | Rate |
|---|---|
| Free plan | 300 credits/month, hard limit, no add-ons; alerts at 50/75/100 % |
| Production deploy | 15 credits each |
| Compute | 10 credits per GB-hour |
| Bandwidth | 20 credits per GB |
| Web requests | 2 credits per 10,000 |
| Deploy previews, failed deploys, rollbacks | 0 (KB doc 02, search excerpt of docs.netlify.com, 2026-12-10) |
| Overrun | Site paused until the next cycle. "If one project exceeds its limits, all projects on your account will be paused." |

Not found in any page read: how GB-hours are rounded (per invocation or per millisecond), how streaming is metered, and whether a rate-limited request counts as a web request. My arithmetic assumes billed duration times memory with no rounding. Treat results as +/- unknown rounding.

## 3. Expected monthly credit use at pilot scale

Pilot assumptions are **ASSUMED**: one super_admin and low public traffic. Page weight per visit is ASSUMED at 2 MB, because the geospatial engineer's W1-T3 section will set the real figure. Memory is the 1024 MB default, so 1 GB.

### 3.1 Scenario inputs

| Driver | Low | Expected | High (stress) |
|---|---|---|---|
| Production deploys (merges to `main`, incl. agent PRs and monthly data release) | 4 | 8 | 14 |
| Dispatcher: runs/month (every 5 min = 288/day x 30) | 8,640 | 8,640 | 8,640 |
| Dispatcher: seconds per run | 0.3 | 1 | 5 |
| Background steps/month x average minutes | 5 x 2 | 20 x 8 | 60 x 11 |
| Chat turns x average seconds | 20 x 20 | 100 x 30 | 300 x 45 |
| Other sync calls x average seconds | 200 x 0.3 | 2,000 x 0.5 | 10,000 x 1 |
| Public visits x 2 MB | 200 | 1,000 | 5,000 |
| Web requests per visit (shell, assets, data files) | 30 | 30 | 30 |

Why the step counts are plausible: the $10 Anthropic cap bounds model-heavy steps. The system-architecture section 6 example step (200k input, 20k output tokens) costs about $1.20 on Opus 5.5 and $0.60 on Sonnet 5.5 (list price, no caching). So $10 buys roughly 8 Opus or 16 Sonnet steps of that size, and many more small or Haiku steps. 60 steps is a stress case.

### 3.2 Arithmetic (credits)

| Line | Formula | Low | Expected | High |
|---|---|---|---|---|
| Production deploys | n x 15 | 60 | 120 | 210 |
| Dispatcher compute | 8,640 x s / 3600 x 1 GB x 10 | 7.2 | 24.0 | 120.0 |
| Dispatcher invocations as web requests (INFERRED: function invocations count; KB doc 02) | 8,640 / 10,000 x 2 | 1.7 | 1.7 | 1.7 |
| Background steps | n x min / 60 x 10 | 1.7 | 26.7 | 110.0 |
| Chat (streaming) | n x s / 3600 x 10 | 1.1 | 8.3 | 37.5 |
| Other sync functions | n x s / 3600 x 10 | 0.2 | 2.8 | 27.8 |
| Bandwidth | visits x 2 MB / 1000 x 20 | 8.0 | 40.0 | 200.0 |
| Web requests (public) | visits x 30 / 10,000 x 2 | 1.2 | 6.0 | 30.0 |
| **Total** | | **81** | **230** | **737** |
| Share of 300 | | 27 % | 77 % | 246 % |

Worked checks: expected dispatcher is 8,640 s = 2.4 GB-h = 24 credits. Expected background steps are 20 x 8 min = 160 min = 2.67 GB-h = 26.7 credits. One full-length 15-min step is 0.25 GB-h = 2.5 credits (PL derived).

### 3.3 What the scenarios say

1. **Production deploys are the largest line in Low and Expected (60 and 120 credits).** The hard ceiling is 300 / 15 = 20 deploys a month with nothing else running. That is 5 deploys a week.
2. **The dispatcher is the largest hidden line.** It costs 24 credits expected, because the schedule fires 8,640 times a month whether or not a job exists. At 5 s per run it costs 120 credits. Levers that need no new decision from me, for the architect to weigh against ADR-0006:
   - the first statement of the dispatcher is one cheap Supabase query that returns early when no job is queued or expired;
   - a lower memory setting if allowed (the minimum is UNVERIFIED; KB open question 7);
   - a longer interval such as `*/15` (2,880 runs, a third of the cost) or hourly during the pilot; ADR-0006 says 5 min, so that is a design change for Rowan.
3. **Deploys that fit** (reserve 30 credits, i.e. plan to 270, the trigger in KB methods/02):

| Scenario | Non-deploy credits | Left for deploys (270 minus non-deploy) | Deploys that fit |
|---|---|---|---|
| Low | 21 | 249 | 16 |
| Expected | 110 | 160 | 10 (the scenario assumes 8, leaving about 40 credits spare) |
| High | 527 | negative | 0, and the cap is breached by compute and bandwidth alone |

4. **Frequent pushes to `main` and merged agent PRs.** Every merge is a production deploy. Ten small merges in one week cost 150 credits (half the month). Rules I recommend: batch changes into fewer merges, state the expected credit cost in every PR body, and check the ledger before any burst of merges. Only a merge that actually publishes a deploy costs credits; PR builds do not exist (previews are off, section 6).
5. **Docs-only and research-only merges also deploy** unless a build `ignore` rule skips them. Whether a skipped or cancelled build costs credits is **UNVERIFIED** (KB says failed deploys cost 0; skipped is not stated). I will read the build-settings page before I write `netlify.toml`.
6. **Bandwidth is the unbounded line.** 1 GB costs 20 credits, which is more than one deploy. Public traffic of 15 GB would exhaust the month. If decision 8 puts tiles on Netlify, tile traffic and Range requests add to this line. This is the strongest operational argument against (a), and the decision is the owner's.
7. **The Free plan is feasible for Low and tight for Expected (77 %, past the 75 % alert).** The Expected plan leaves no room for an incident redeploy, a key rotation, or a data release. This restates `system-architecture.md` section 6 and deployment-architecture section 5, which already recommend Personal ($9/month, 1,000 credits, PL) once agents run regularly. ADR-0009 decision 5 keeps Netlify on Free, and I am **not** reopening that. I recommend the owner sets a **trigger**: two consecutive weekly ledgers projecting more than 270 credits.

### 3.4 What pauses the site

| Cause | Effect |
|---|---|
| Credits reach 300 | Site paused until the next billing cycle (PL). Public site, functions and the dispatcher stop. All projects on the account pause. Supabase and GitHub Actions keep running. Recovery is a plan change by the owner or waiting for the cycle. |
| Nothing else pauses Netlify | Other limits fail the single invocation, not the site. |

Early warnings: email and in-app alerts at 50/75/100 % (PL). At 75 % before day 20, stop non-urgent merges and pause agent jobs through the kill switch (KB methods/02).

## 4. Environment variable changes need a redeploy

KB doc 03, from the functions environment variables page (search excerpt, 2026-12-10, **not re-fetched today**): "To apply updated environment variable values, create a new deploy." Env vars set in `netlify.toml` are not available to functions at all (PL).

Consequences for the kill switch and secrets:

| Event | Takes effect for functions | Credit cost | Note |
|---|---|---|---|
| Change a kill-switch env var (e.g. a `KILL_SWITCH` or `AGENTS_ENABLED` value) | Only after a new production deploy completes (build duration is not yet measured) | **15 credits per flip**, so 30 for off then on | Not effective immediately. Not usable at 100 % credits, because a paused site cannot redeploy (INFERRED). |
| Change `app_settings.agents_enabled` / `proposals_enabled` in Supabase (the documented kill switch, deployment-architecture section 6) | Next function call, no deploy | 0 on Netlify | SQL editor works even when the app is down. |
| Rotate `ANTHROPIC_API_KEY`, `SUPABASE_SECRET_KEY`, `GITHUB_TOKEN_AGENT` | After a redeploy | 15 credits per redeploy | **Rotate all keys, then redeploy once**, rather than once per key. Quarterly rotation is 15 credits per quarter. |
| Set a key at first deploy (BUILD-PLAN step 13) | "Deploys > Trigger deploy so functions pick up the keys" | 15 credits | Budgeted in the first month. |

Observations (not decisions):

- BUILD-PLAN 12B item 6 says "a global kill switch **environment variable**". The architecture documents use the **database** flag. These disagree, and the cost and latency above show why they differ. The security engineer decides the mechanism and whether it is checked before or after authentication; I do not.
- **UNVERIFIED and important for incidents:** after a key rotation, does a one-click rollback to an older production deploy restore the env values from build time, or use current values? If the old values return, a rollback could re-activate a revoked key. I will check this and record it in the runbook. Until then, rotate first, deploy second, and never roll back past a rotation without checking.

## 5. Deploy policy

| Topic | Policy | Basis |
|---|---|---|
| Deploy Previews | **Off for all pull requests** (decision E, ADR-0009 correction). Netlify documents only an all-new-PRs switch: Project configuration, Developer settings, Continuous deployment, Branches and deploy contexts, Configure (KB doc 03). After any build-settings change, open a test PR and confirm no preview is created; record the date. | KB doc 03; Free/Personal cannot scope env vars per deploy context (PL pricing comparison) |
| Open conflict I keep visible | The Netlify env var overview page shows no plan badge for per-context values; the pricing comparison says "not included on Free or Personal". Unresolved, and I assume secrets **cannot** be kept out of previews. It does not change decision E. | KB `open-questions.md` 1 |
| Previews and credits | 0 credits, so the policy is a secret decision, not a cost decision | KB doc 02 |
| Production deploys | Only from merges to `main`. `main` ruleset (**open decision D**) would add required CI checks and block force-push. Without it, nothing stops a bad push from deploying. | ADR-0001, STATUS |
| Fork PRs on the public repo | Follow the untrusted-deploys policy (KB). Confirm the setting in the UI. Previews being off should cover it. | KB open question 8 |
| Rollback | One-click rollback to a previous production deploy costs 0 credits (KB doc 02, search excerpt). A project locked to an older deploy: "only published production deploys will still cost 15 credits". | KB doc 02 |
| Lock auto-publishing | Part of the incident runbook (deployment-architecture section 6, step 5). The dispatcher keeps running on the locked published deploy (INFERRED from "scheduled functions run only on published deploys"). Page not re-fetched today. | PL |
| Build minutes | KB records that credit-based plans say "build minutes no longer calculated". Build duration is not measured because no build exists yet. Netlify's build timeout is **UNVERIFIED**. | KB doc 02 |
| Secrets | Netlify UI or CLI only, "Contains secret values" ticked, never in `netlify.toml` (the repo is public and functions cannot read it anyway). A `netlify.toml` variable of the same name would shadow the UI value for builds. | KB doc 03; ADR-0009 decision 2 |
| Headers on `/api/*` | `_headers` does not apply to function responses; `Cache-Control: no-store`, `nosniff` and `Content-Type` must be set in function code. | KB doc 01 (headers page) |
| Region | Default `cmh` (US East, Ohio); keep close to the chosen Supabase region (open item). Changing region needs a redeploy (15 credits). | KB doc 01 |

## 6. Dependencies, failure modes, tests and monitoring

| Failure mode | Cause and consequence | How to test | How to monitor | Mitigation |
|---|---|---|---|---|
| **Credit exhaustion pauses all projects** | Deploy burst, a dispatcher at high duration, or a bandwidth spike. The whole site, functions and any other project on the account stop. | Arithmetic in section 3; compare with the real dashboard after the first month. Cannot be tested without causing it. | Weekly ledger from **Usage & billing, Credit usage breakdown**; alerts at 50/75/100 %. Report the ledger line to Kai for `docs/STATUS.md`. | Plan to 270, batch merges, early-exit dispatcher, kill switch at 75 %. Owner trigger for Personal (section 3.3). |
| **Sync function timeout at 60 s** | Long Claude calls with tools or documents | Deployed test with a deliberately slow upstream mock (label: mocked) to confirm the client sees a clean error and the turn converts to a job | Function error rate in the dashboard (24 h only) | `max_tokens`, output limits and the turn-to-job conversion rule. Never wait on a long call in sync code. |
| **Background function killed at 15 min** | Step overran its work budget | Mocked slow step; confirm the lease expires and the job re-queues. Label mocked. | `agent_jobs.attempts` and lease expiry counts in Supabase | Work budget of 11-12 min; lease 14 min; `max_attempts` 3 (ADR-0006). |
| **Background retry duplicates** | Netlify retries on error after 1 min, then 2 min later (PL). A failure after the Claude call but before the checkpoint repeats the model call (cost) or the GitHub write (duplicate branch or PR). | Mocked: throw after the model call, assert one checkpoint row and one billed call; throw after branch creation, assert one PR. Label mocked. | Count of steps with `attempts` greater than 1; duplicate `agent/*` branches | Idempotency key `job_id + step`; write the result before returning; check-before-create in GitHub; refusals handled per decision F (**open**, I do not decide). |
| **Dispatcher overlaps a still-running step** | Both lease the same job | The lease `UPDATE ... WHERE` claim is atomic (ADR-0006); test with two concurrent claims against local Supabase | Jobs with two `lease_owner` values over time | `max_concurrent_jobs` 2 |
| **Cold starts** | First request after idle adds latency to the first streamed byte. Magnitude not in any page I read, so **UNVERIFIED**. | Measure on a deployed site: first versus warm time-to-first-byte of `agents-chat` and the dispatcher. `netlify dev` cannot show this. | Time-to-first-byte logged into `agent_messages` or `audit_log` | If material, keep dispatcher and chat code small and avoid heavy imports at module load. |
| **Log retention too short** | Function logs kept **24 h** on Free (PL). An incident found after a day has no Netlify log. | n/a | n/a | Anything needed later goes to `audit_log`, `agent_messages` or a small `job_events` table: job id, step, status, duration, error class, no secrets or prompt text. Stay inside ADR-0010 size limits (500 MB database). A weekly review is more important than any log feature. |
| **Scheduled function does not run** | It runs only on published deploys; not on previews or by URL (PL). A locked or failed deploy keeps the old one. | After the first deploy, confirm dispatcher invocations appear in the dashboard and that a deliberately queued job is picked up | Dispatcher last-run timestamp written to `app_settings` or a heartbeat row; alert if older than 15 min while jobs are queued | Heartbeat row (cheap, one write per run). |
| **Env var change not applied** | Section 4 | After any change, a deployed health call that returns the effective state (no secret values) | Deploy log shows the new deploy | Runbook step "redeploy once after all secret changes". |
| **Secret reachable from agent-authored code** | A preview building agent code with production keys | After the settings change, open a PR from an `agent/*` branch and confirm no preview; bundle secret scan in CI for `sb_secret_`, `sk-ant-`, `github_pat_` (secure-development skill) | CI scan on every PR | Previews off for all PRs (decision E) |
| **Supabase pause or limits (ADR-0010)** | Free projects pause after 1 week idle; the dev project will pause between sessions (deployment-architecture section 1). Auth email is 2 per hour (PL). | Check the project is active before a deploy test | Supabase dashboard | Not a Netlify matter; listed because functions depend on it. |
| **GitHub token expiry or secondary rate limit** | PR creation fails | Mocked GitHub API with a 403 and a 422 | `change_proposals.status` stuck at approved | Check-before-create; back off in `proposal-pr-background`; token expiry date in the runbook |
| **Bandwidth spike** | Press mention, or tiles on Netlify (decision 8) | Estimate from real payload sizes once W1-T3 reports them | Bandwidth meter in the ledger | Cache headers on versioned static files; choose the tile host with section 3.3 item 6 in view |

## 7. Open owner decisions (listed, not decided)

| ID | Decision | Netlify angle |
|---|---|---|
| D | Enable a `main` ruleset (required CI checks, code-owner review, no force-push) | Gates what deploys and so what costs 15 credits; CODEOWNERS is enforced only once the ruleset exists (CLAUDE.md) |
| F | Claude refusal retry policy (retry on another model, or never retry) | A retry inside a background step is another billed model call and more compute. It must stay idempotent under Netlify's own retries. |
| G | Contact address for Crossref's polite pool | If the citation check runs in Netlify, the address must be an env var, not committed. In Actions it must not be hard-coded in a public repo. |
| 8 | Host for large map tiles (system-architecture section 8, ADR-0003 and ADR-0009 deferred) | Section 1 row 2 and section 3.3 item 6 |
| Plan trigger | When (not whether) to move Netlify to Personal. ADR-0009 decision 5 keeps Free; I only propose the trigger in section 3.3 item 7. | Spending change, owner only |

## 8. Items for Rowan and Vera to settle in reconciliation

1. Dispatcher interval and early-exit (section 3.3 item 2). It changes ADR-0006's 5-minute cadence.
2. Kill-switch mechanism: the BUILD-PLAN 12B "environment variable" wording conflicts with the DB flag. Vera decides it; the cost and latency facts are in section 4. I take no position on before or after authentication.
3. Where the report-time citation check runs (section 1 row 9).
4. Whether data releases are committed to `main` (one deploy per release, 15 credits per month) or published to Storage with only a pointer row updated (no deploy). That is a data-architecture question I cannot settle. Without a rule, a scheduled pipeline silently becomes a monthly deploy.
5. A build `ignore` rule for docs-only merges, if Netlify confirms skipped builds cost 0 credits.

## Summary

Browser and CDN carry the app shell, public reads and (if the owner chooses) tiles. Netlify sync functions only authenticate, check, enqueue and stream short chats. Background functions run bounded agent and PR steps. The 5-minute scheduled dispatcher only dispatches, and GitHub Actions carries the pipeline, CI and citation checks. On Free at pilot scale the arithmetic gives roughly 81 credits (Low), 230 credits (Expected, past the 75 % alert) and 737 credits (High, which would pause every project). Production deploys at 15 credits and the always-on dispatcher are the two lines to control. A kill switch held in a Netlify env var costs 15 credits per flip and takes effect only after a redeploy, so the DB flag is the faster path (Vera decides).

## Uncertainty and limits

- **No fresh verification today.** `docs.netlify.com` did not resolve from this session (ENOTFOUND), so every limit is PL (verified 2026-12-10 by the architecture step) or KB (read 2026-12-10, several as search excerpts). The redeploy-for-env-var rule, rollback and skipped-build costs, and the scheduled-function rules rest on those excerpts.
- UNVERIFIED: GB-hour rounding, streaming metering, whether rate-limited and scheduled invocations count as web requests, cold-start magnitude, minimum function memory, build timeout, whether a skipped build costs credits, how rollback treats env var values, Supabase Free overage behaviour, and Range-request support on every candidate tile host.
- All usage inputs in section 3 (visits, 2 MB per visit, step counts, durations, deploy counts) are my ASSUMED planning values. The totals are only as good as those inputs.
- Netlify pricing was taken from `platform-limits.md` because the pricing page is not on the fetch allow-list. Nothing was run; no tests were executed.

## Files changed

None. No files written, nothing committed or pushed. (Kai saves this text as `docs/plans/design-review/netlify-engineer.md`.)

## Needs review by

Vera (security-engineer): kill-switch mechanism and redeploy effect, rollback and key rotation, secrets and previews, headers on `/api/*`. Rowan (software-architect): dispatcher cadence, where report-time citation checks run, data-release landing, reconciliation with the other five sections.

## Decisions for the owner

1. Tile host (decision 8): Netlify static, Supabase Storage, or other. Bandwidth costs 20 credits/GB on Netlify.
2. A trigger for moving Netlify to Personal ($9/month, 1,000 credits; PL). I propose two consecutive weekly ledgers projecting more than 270 credits. This does not change ADR-0009 decision 5.
3. Open items D (main ruleset), F (refusal retry policy) and G (Crossref contact address): still open, not decided here.
4. Whether other projects share the Netlify account. If so, one credit overrun pauses all of them (PL), which argues for a dedicated account. I do not know the answer.
5. Allow `docs.netlify.com` in the session network settings so limits can be re-verified before the Wave 2 reconciliation.
