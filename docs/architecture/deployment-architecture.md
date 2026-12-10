# Deployment architecture

Status: proposed (2026-12-10). Limits and prices: [platform-limits.md](platform-limits.md).

## 1. Environments

| Environment | Front end + functions | Database | Trigger |
|---|---|---|---|
| Local | `netlify dev` | Supabase local (CLI) or a dev project | developer |
| Preview | Netlify deploy preview per PR (**disabled for all pull requests until secrets can be scoped per context; decided 2026-12-10, ADR-0009**) | dev Supabase project, publishable key only | PR opened |
| Production | Netlify production deploy of `main` | production Supabase project | merge to `main` |

Branch deploys are a separate Netlify setting from Deploy Previews. They must be **production branch only**, so a push to
`agent/*` never builds with production secrets (threat model TM-F2). The default is not verified; the owner confirms the
setting in the Netlify UI (design-review.md §10 item 6).

Supabase Free allows 2 active projects, which covers dev + prod during the build phase; Free projects pause after a week of
inactivity, so the dev project will pause between sessions.

## 2. Change path (the only way code reaches production)

```
agent proposal --(super_admin approves in app)--> branch agent/<id> + PR (GitHub REST, fine-grained token)
human commit   --------------------------------> branch + PR
                                   |
                                   v
                 CI (GitHub Actions, no secrets):
                   build, typecheck, unit tests, pgTAP RLS tests (local Supabase),
                   Playwright e2e + @axe-core/playwright (WCAG 2.0/2.1 A/AA tags),
                   allow-list check on diff, bundle secret scan, data contract tests
                                   |
                  ruleset on main: PR required, required status checks, no force push,
                  no deletion, empty bypass list
                                   |
                         human reviews + merges
                                   v
                     Netlify builds main -> production deploy
                     (each production deploy = 15 Netlify credits)
```

Database migrations are applied by a separate manual GitHub Actions workflow (`workflow_dispatch`, environment with required
reviewer) using the Supabase CLI, never by the app and never by agents (`supabase/**` is on the deny-list).

## 3. Secrets inventory

**Scope on Netlify Free (corrected 2026-12-10, Vera S1).** Netlify environment variables can be given specific scopes only
on Pro and above (`knowledge/security-engineer/docs/netlify-env-vars.md`, Netlify page read 2026-12-10: "On the Pro plan
and above, you can set specific scopes."). On Free every variable below is **available to builds and functions**; the
front-end bundler exposes only variables with its public prefix, but any code that runs during the production build can
read every value. Controls: the extension allow-list for proposals (ADR-0016 item 7), the in-build secret scan (§4) and
human review of every merged diff. Moving to Pro for scopes is an owner spending decision (design-review.md §10).

| Secret | Stored in | Used by | Rotation | Expiry (TM-K8: record the date when set) |
|---|---|---|---|---|
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Netlify env (builds and functions; inlined into the bundle by design) | browser | not secret | n/a |
| `SUPABASE_SECRET_KEY` (`sb_secret_...`) | Netlify env (builds and functions on Free); GitHub Actions secrets in the `db-sync` and `migrate` Environments only, deployment branches `main` only (ADR-0014 item 3, Vera S2). Never in `pipeline.yml` | server only | on incident; quarterly | no provider expiry known (not verified); record rotation date |
| `ANTHROPIC_API_KEY` | Netlify env (builds and functions on Free) | agent functions | quarterly; Console spend limit set | record rotation date |
| `GITHUB_TOKEN_AGENT` (fine-grained PAT, 1 repo, Contents + Pull requests only, no Workflows/Actions/Administration) or GitHub App id + private key | Netlify env (builds and functions on Free) | `proposal-pr-background` (writes), PR-status route (one `GET pulls/{n}`, ADR-0017 item 5) | at expiry, and on incident | **at most 90 days** (TM-K3); date to be recorded here when the token is created (not created yet) |
| `INVOCATION_HMAC_KEY` (signs 5-minute invocation tokens for background functions, ADR-0015) | Netlify env (builds and functions on Free) | `jobs`, `proposals-approve`, `job-dispatcher` (sign); background functions (verify) | quarterly and on incident; needs a redeploy | record rotation date |
| `CENSUS_API_KEY` | GitHub Actions secret, `pipeline` Environment only (deployment branches `main` only), `build` job only (ADR-0014 item 3) | `pipeline.yml` `build` job | on leak; never in a URL that is logged (`key=REDACTED`) | record rotation date |
| `CROSSREF_MAILTO` (config, not secret; empty until decision G) | Netlify env; Actions variable | worker citation pre-check (ADR-0019), citation checker | n/a | n/a |
| `AGENTS_ENABLED` (config, not secret; kill switch, ADR-0012) | Netlify env; never in `netlify.toml` or front-end code | every `agents`/`proposals`-scoped function | n/a; a change needs a redeploy (15 credits) | n/a |
| SMTP credentials | Supabase Auth settings | Auth emails | provider policy | record when set |

Keep the variable set small: the Lambda-compatibility limit of 4 KB across all variables applies (ADR-0012, K13).
Rotation order (TM-K8): create the new key, set it, redeploy, verify, then revoke the old one.

Rotation takes effect only after a new production deploy (each deploy keeps the values set when it was built). Rotate all
changed keys, then redeploy once; never roll back past a rotation without re-checking (rollback behaviour not verified).

Legacy `anon`/`service_role` keys must not be used; Supabase is deprecating them in early 2027.

## 4. Netlify configuration notes

- Functions in `netlify/functions/`; background functions via `config.background = true`; dispatcher via `config.schedule`.
- `config.rateLimit` on `agents-chat` and `jobs` (e.g. `windowSize: 60, windowLimit: 20, aggregateBy: ['ip','domain']`).
- Region: default `cmh` (US East, Ohio) is close to Supabase US-East regions; choose the Supabase region accordingly (open item).
- Headers: strict CSP (`connect-src` limited to the Supabase project, Anthropic not needed client-side), `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`.
- Service worker: default-deny allow-list (design-review.md §7): cache the app shell, the current release and its geometry;
  `/api/*`, auth, the Supabase origin, basemap tiles and `Range` requests are network-only and never stored.
- Function responses set `Cache-Control: no-store`, `X-Content-Type-Options: nosniff` and a JSON content type in code;
  `_headers` rules do not reach function responses.
- **In-build secret scan** (Vera S1 fix 2; gate: before the first production build that has secrets set, step 12A/13):
  a post-build step inside the Netlify production build fails the deploy if the published output contains `sb_secret_`,
  `sk-ant-`, `github_pat_`, a JWT pattern, or the exact value of any secret variable (compared in-process, never
  printed). The CI bundle scan stays, but it builds with no secrets and so cannot detect inlining (ADR-0008).
- `tests/**` is never imported by the Netlify build (Vera S1 fix 4).
- Dispatcher schedule `*/15 * * * *` with an early exit (ADR-0015, proposed; was every 5 minutes in ADR-0006).

## 5. Plan sizing

- **Netlify:** Free gives 300 credits/month; 20 production deploys alone consume it, and overrun pauses all projects on the account.
  Recommend Personal ($9/month, 1,000 credits) once agent jobs and frequent merges start; Pro ($20) if deploy previews with scoped
  secrets are wanted. A pause during a heat event, and what the site shows then: §7.
- **Supabase:** Free for build phase; Pro (from $25/month) before public launch.
- **GitHub:** Free. Public repo keeps Actions at $0 on standard runners.
- **Anthropic:** pay-as-you-go with a Console spend limit (tier caps: Start $500, Build $1,000, Scale $200,000 per month).

## 6. Incident runbook (kill switch)

Order decided by the security engineer (ADR-0012, `docs/security/kill-switch-decision-2026-12-10.md` §5). Every step works
while the app is down. "Owner" means the project owner signed in to the named console.

The Supabase SQL editor runs as the database owner (*unverified*, Vera F1): it is outside every in-database control,
including the ADR-0020 publication trigger. It is an owner root of trust, like the Netlify account; owner MFA on both
(TM-K6) is its only protection.

**Stop**

1. **Turn the database flags off and cancel unfinished work (seconds).** Owner, Supabase SQL editor (or the `/agents`
   admin page if it loads): `select admin_stop_agents('incident');` (planned RPC, ADR-0015: both flags off, every
   unfinished job `cancelled`, approved proposals without a PR `failed`, audit rows). Until that RPC exists, run
   `update app_settings set agents_enabled = false, proposals_enabled = false;` and then cancel non-terminal rows in
   `agent_jobs`. Once the step-11 trigger exists (ADR-0015 item 3, Vera S9), a raw `UPDATE` that turns
   `agents_enabled` off also cancels non-terminal jobs. Confirm: `select agents_enabled, proposals_enabled from app_settings;` returns `false, false`. Always do
   this step, even when step 2 is also done: a stop made only with the variable does not cancel queued jobs.
2. **Set `AGENTS_ENABLED=false` and redeploy (minutes, 15 credits).** Owner, Netlify UI: change the variable (in the UI or
   CLI, never `netlify.toml`; on Free it cannot be scoped), then Deploys, Trigger deploy. The variable does nothing until the new deploy is published.
   If the account is paused for credits, this may be impossible (inferred); step 1 still holds.
3. **Confirm both layers.** Owner, signed in as `super_admin`: `GET /api/admin/kill-switch` must show `env: "off"`,
   both database flags `false`, effective states `false`, and the **new** `deploy_id`. Anonymous calls to agent routes
   now return `503 {"error":"unavailable"}`.
4. **After any rollback, confirm again.** Owner: a one-click rollback may republish a deploy built with `true` (not
   verified). Repeat step 3 after every rollback or publish lock.
5. **Revoke keys if compromise is suspected.** Owner: revoke the GitHub token at GitHub; disable the Anthropic key or lower
   the spend limit in the Console; rotate the Supabase secret key and `INVOCATION_HMAC_KEY`. Provider-side revocation
   takes effect at once; new values reach functions only after one redeploy (rotate all, then redeploy once). Confirm: the
   provider shows the key revoked; the status endpoint still works after the redeploy.
6. **Clean up GitHub.** Owner: close open `agent/*` PRs and delete their branches, including any stray `agent/<id>` ref
   left by a PR worker stopped between ref and PR. Confirm: no open `agent/*` PR remains.
7. **If production content is affected:** Netlify one-click rollback (0 credits) to the last known-good deploy and lock
   auto-publishing; then repeat step 3.
8. **Investigate.** Review `audit_log`, `agent_messages` and `fetched_documents` for the triggering content; add it to the
   injection test set. Netlify function logs are kept only 24 hours on Free.

**Resume (never automatic)**

1. Owner sets `AGENTS_ENABLED=true` and redeploys; confirms `env: "ok"` and the new `deploy_id`.
2. Owner, with a recent sign-in (MFA recommended), calls `admin_resume_agents()` **even if the flags were never turned
   off** (Vera S9): it turns the flags on and records `agents_resumed_at`, so jobs created before that time are not
   claimed, including after a stop made only with the variable. Confirm: the status endpoint shows both flags `true`.
3. Owner re-queues, one by one, only the jobs that should run again.

## 7. Availability when Netlify credits run out during a heat event (red-team item 1)

Source of the risk: `docs/research/audits/red-team.md` item 1 (second path). Limits are Nico's, from
[platform-limits.md](platform-limits.md) §1 and `docs/plans/design-review/netlify-engineer.md` §3.4 (read 2026-12-10).
Status: proposed; nothing is built and no test has run. Security review (Vera, 2026-12-10,
`docs/security/step10-followup-review-2026-12-10.md` §2): **accepted with conditions D1-D4**, written into the items below.

**Two paths to exhaustion (D1).** (a) Our own usage: merges, agent jobs, data releases. (b) **Deliberate abuse:** anyone
can burn credits with requests or bandwidth and pause every project on the account during a heat wave (threat model
`security-architecture.md` T8; TM-J8). Controls for (b): `config.rateLimit` on every `public` function; `Cache-Control`
on public proxies; no large unauthenticated downloads served from Netlify (release assets are on GitHub Releases,
ADR-0013); and a plan-upgrade trigger agreed in advance (item 5). Whether Netlify counts rate-limited requests against
credits is *unverified* (Vera S10).

**What is known (PL, verified 2026-12-10 from the Netlify pricing page and docs excerpts).** Free has 300 credits a month,
a hard limit and no add-on credits. At the limit the site is paused until the next billing cycle, and "if one project
exceeds its limits, all projects on your account will be paused". Netlify sends email and in-app alerts at 50, 75 and
100 %. A production deploy costs 15 credits; a rollback costs 0. Personal ($9/month, 1,000 credits) allows add-ons
($5 per 500). Nico's High case is about 219 % of the allowance after ADR-0015 (arithmetic on assumed inputs, §6 of
design-review.md).

**What is not verified.** What a visitor receives from a paused site (status code, page, whether `sw.js` requests fail
or return HTML); whether an installed service worker keeps serving its cached shell while the origin is paused (expected
from our cache-first shell rule, but not tested against a paused site); how soon a plan upgrade un-pauses the site;
whether the CDN caches `public` function responses that send `Cache-Control`; whether a redeploy is possible while
paused (INFERRED no). None of these can be tested without causing a pause; they are checked at step 13 (red-team).

**Design (what the resident sees).**

1. **Every alert state links out to NWS directly.** Live alert, "no active alerts", stale (S-stale) and "Can't check
   alerts now" all carry a plain link to the official NWS alert page for the area. The link is static HTML in the
   precached shell and the offline page; it needs no function, no Supabase call and no live data. The exact URLs and the
   "no alert does not mean safe" line are sourced by the heat-stress scientist from official pages (red-team fix 1);
   none is chosen here. **Privacy (D3):** links are fixed per county or zone and written into the shell at build time,
   never built from a user's point, GPS fix or typed place (a point-forecast URL would send the location, and the
   `Referer`, to NWS). Every outbound link carries `rel="noopener noreferrer"`.
2. **Offline and paused behaviour (installed PWA).** The cache-first shell loads (design-review.md §7); the alert proxy
   call fails, so the strip shows "Can't check alerts now. Check weather.gov for current heat alerts" with the link.
   It never shows "No active alerts", and never shows a cached alert as current (alerts are network-only, never stored).
   The offline page carries the same text and link. Saved data releases keep their offline banner.
3. **First visit while paused.** We control nothing: the visitor sees whatever Netlify serves (*unverified*). This is a
   residual risk; only staying under the limit (items 4-6) addresses it.
4. **Credit alarm.** The owner confirms the 50/75/100 % alerts reach an address read daily (owner evidence, like the
   Environment branch policies). Nico's weekly ledger (Usage & billing, Credit usage breakdown) goes to Kai for
   `docs/STATUS.md`.
5. **Heat-event rule.** While an NWS heat product is active for any pilot county, or usage passes 50 % before day 15 of
   the cycle: no merges that are not safety fixes (each is 15 credits), agent jobs stopped by the **database flag**
   (runbook §6 step 1, 0 credits; never the env var, 15 credits per flip), no data release. **"Safety fix" includes
   security fixes and key rotation (D2).** Keep a reserve of at least 45 credits (3 production deploys) for them at all
   times (Vera's condition); adopting the reserve is open owner decision D2. Rotation that matters during a pause is done at the provider
   (revoke, §6 stop step 5), which needs no deploy. At 75 % the owner decides on Personal; that is a
   spending decision (ADR-0009 decision 5 keeps Free today), so the owner should decide the trigger in advance, not
   during the event.
6. **Keep the public proxies cheap.** `config.rateLimit` and `Cache-Control` on every `public` function (ADR-0017
   item 4); no polling (`docs/product/page-specs.md` 1.2.1); a dedicated Netlify account so no other project shares the limit (Nico's open
   question 4). **D4:** that account gets owner MFA (TM-K6) and its own credit-alert address; both are owner evidence.
7. **Not adopted: browser calls to `api.weather.gov` when the proxy fails.** It would keep alerts working for an
   installed PWA during a pause, but needs `connect-src` for that host and NWS `User-Agent` and CORS behaviour, all
   *unverified*. Nico and Pip may propose it after reading the NWS API documentation; Vera reviews the CSP change. If
   proposed (D3), requests use zone or county codes, never a point parameter (NWS parameter names *unverified*), and add
   exactly one `connect-src` host.

**Runbook: credit alert during a heat event.** Owner, Netlify UI and Supabase SQL editor.

1. On a 50 % or 75 % alert, open Usage & billing, Credit usage breakdown; note the largest line. Confirm: the figure
   is in the next ledger.
2. Stop agent jobs with the database flag (§6 stop step 1). Do not change `AGENTS_ENABLED`. Confirm: both flags `false`.
3. Hold every merge to `main` that is not a safety fix (security fixes and key rotation count as safety fixes; keep the
   45-credit reserve, D2). Confirm: no production deploy other than a safety fix in Deploys.
4. If the projection still exceeds 300 credits before the cycle ends, decide the plan upgrade (owner only).
5. If abuse is suspected (a usage line out of proportion to real visitors, D1): check `config.rateLimit` is on every
   `public` function and the public proxies send `Cache-Control`; record the finding for Vera. Confirm: the line stops
   growing in the next Credit usage breakdown.
6. If a key must be rotated while paused: revoke it at the provider (§6 stop step 5); the new value waits for the next
   deploy. Confirm: the provider shows the old key revoked.
7. If the site is already paused: post the NWS link on the Observatory's other channels, if any (owner decision; none
   exists today); after an upgrade or the cycle reset, confirm the site loads and the alert strip shows a live state.
