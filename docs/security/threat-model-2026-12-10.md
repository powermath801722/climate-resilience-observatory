# Threat model: technical design review (Step 10 Round B)

- Author: Vera (security engineer). Date: 2026-12-10. Task W1-T4. Reviewer: the project owner.
- Scope: accounts and roles, keys, agent jobs, prompt injection from fetched documents, and the PR-based approval flow, as
  designed in `docs/architecture/` (system, data, deployment, security), ADR-0001, 0005, 0006, 0007, 0009, 0010, 0011, and
  BUILD-PLAN step 12B. This extends `docs/architecture/security-architecture.md` (T1-T14), which the architect maintains;
  new items here are `TM-*`, with cross-references to T-numbers.
- Method: assets, boundaries, actors, then STRIDE per area plus OWASP LLM01/LLM06 (summaries in
  `knowledge/security-engineer/docs/`). Likelihood (L) and impact (I) are rated Low/Med/High. They are judgements for a
  single-owner pilot, not measurements.
- **Nothing is built.** Every control below is a design. **No tests have run.** Vera has no web access; facts come from
  repository files verified on 2026-12-10, and anything else is marked *unverified*.
- Not reopened (decided): PR-based approval, public repository, Deploy Previews off for all PRs (decision E), $10
  Anthropic cap, Supabase Free plan, model tiers. Kill-switch design: `kill-switch-decision-2026-12-10.md`.
- Prompt-injection scan of saved samples: `docs/research/samples/` grepped for common injection phrasing on 2026-12-10;
  no matches. (This is a weak check, not a guarantee.)

## 1. Assets

| Id | Asset | Where it lives | Impact if lost |
|---|---|---|---|
| A1 | `ANTHROPIC_API_KEY` | Netlify function environment | Spend up to the $10 Console cap; data sent to models |
| A2 | `GITHUB_TOKEN_AGENT` (the owner's fine-grained PAT) | Netlify function environment | Contents and PR write on this repository **as the owner**; can write `main` unless a ruleset blocks it (TM-F1) |
| A3 | `SUPABASE_SECRET_KEY` (`sb_secret_`) | Netlify function environment; Actions secret | Bypasses RLS: full read and write of the database, including `user_roles`, `app_settings` and `audit_log` |
| A4 | `CENSUS_API_KEY` | Actions secret (pipeline only) | Low: quota abuse; key sits in query strings (TM-K5) |
| A5 | Background-invocation secret (ADR-0006 "shared-secret header") | Netlify function environment (**missing from the secrets inventory**) | Anyone can trigger job steps (cost) |
| A6 | Owner accounts: GitHub, Netlify, Supabase, Anthropic Console, Google | Platforms | Root of trust; every other control can be undone |
| A7 | `main` and the production deploy | GitHub, Netlify | Malicious code or content served to users |
| A8 | Evidence integrity (sources, claims, grades) | Postgres and repository | Scientific credibility |
| A9 | `audit_log` | Postgres | Accountability |
| A10 | Netlify credits (300 per month), Supabase Free quotas | Platforms | Account-wide pause; database read-only at 95 % disk (ADR-0010 amendment) |
| A11 | User sessions (Supabase JWT in browser storage) | Browser | Account takeover |

## 2. Trust boundaries

| Id | Boundary | Rule |
|---|---|---|
| B1 | Browser to Netlify functions | Everything from the browser is untrusted; roles are checked server-side on every request |
| B2 | Functions to Supabase | The secret key is used only after authentication (kill-switch decision §1.4) |
| B3 | Functions to Anthropic | **Model output is untrusted input** |
| B4 | Functions to the internet (fetch tool) | **Fetched content is untrusted data and may contain instructions** |
| B5 | Functions to GitHub | Branch and PR creation only; `main` protected by a ruleset (**not yet enabled, decision D**) |
| B6 | PR branch to CI | Agent-written code (for example `tests/e2e/**`) runs here, with no secrets |
| B7 | `main` to the Netlify production build | Runs with production secrets; the only path is a human merge |
| B8 | Owner to platform consoles | Root of trust (A6) |

## 3. Actors

| Actor | Can do (by design) | Must never get |
|---|---|---|
| Anonymous visitor | Read public pages and published data; call any URL, including function URLs | Any agent action; any secret-key I/O; any database write (not even an audit row) |
| User (signed in, `viewer`) | Read published content; later the research workspace (12B item 5) | Agent routes (`403`); other users' rows |
| Researcher, reviewer | **Undefined.** `data-architecture.md` has only `super_admin`, `editor`, `viewer`; BUILD-PLAN 12B item 5 adds researchers and reviewers | Agent rights unless an ADR grants them; deny-by-default (TM-A4) |
| `super_admin` (owner) | Chat, jobs, approve proposals, kill-switch flags | Ability to bypass CI on `main` from the app |
| Compromised agent output | Text and tool calls inside the tool schemas | Write to `main`; paths outside the allow-list; secrets; HTML execution |
| Malicious fetched page | Text that reaches a reader agent as a data block | Any write tool; any influence on proposals except through schema-validated summaries |
| Malicious PR content (agent or fork) | Code that runs in CI | Secrets; write access to the repository from CI; a merge without a human |
| CI (GitHub Actions) | Run checks on PR code; base-branch checkers | Production secrets; a write-capable token on PR runs |

## 4. Threats and controls

Status: **D** = designed (in an existing document), **N** = new requirement from this review, **U** = depends on something
unverified or an open decision.

### 4.1 Accounts and roles

| Id | Threat | L | I | Controls | St |
|---|---|---|---|---|---|
| TM-A1 (T1) | Non-admin calls agent APIs, or the role is read from a client flag or `user_metadata` | M | H | JWT verified server-side; role read from `user_roles` on every request; RLS denies agent tables to non-admins; pgTAP tests | D |
| TM-A2 | Privilege escalation by writing `user_roles` | L | H | Not writable by `authenticated`; grant only by migration or audited admin RPC; `security definer` functions set a fixed `search_path` and re-check the role | D |
| TM-A3 | `super_admin` session stolen (XSS reads token from storage; phished Google account) | M | H | Strict CSP; Markdown with HTML disabled (T12); MFA for `super_admin` (recommend: required, not optional); re-auth to turn kill-switch flags on; owner MFA on Google | D/N |
| TM-A4 | New roles (researcher, reviewer) silently gain agent or approval rights | M | M | Every role must be listed per route in an ADR; unknown roles get `403`; per-user daily limits apply to every role that can trigger spend | N |
| TM-A5 | Supabase Realtime pushes `agent_jobs` rows to non-admins | L | M | Realtime must respect RLS; test with a viewer subscription (*unverified* that postgres_changes applies RLS; test before relying on it) | U |
| TM-A6 | Auth email abuse or lockout (2 emails per hour built-in) | M | L | Custom SMTP before invites (ADR-0007); rate limits shown, not silent | D |

### 4.2 Keys

| Id | Threat | L | I | Controls | St |
|---|---|---|---|---|---|
| TM-K1 (T2) | A secret key reaches the browser bundle | L | H | Only URL and `sb_publishable_` at build; never use bundler-exposed prefixes for secrets; CI scans the bundle for `sb_secret_`, `sk-ant-`, `github_pat_` | D |
| TM-K2 | A secret is placed in `netlify.toml` (public repository) | L | H | `netlify.toml` on the agent deny-list; CI secret scan of the repository; toml values are not visible to functions anyway | D |
| TM-K3 | The PAT acts as the owner: anything the owner can do on this repository, it can do with Contents and PR write, including updating `refs/heads/main` if no ruleset blocks it | M | H | Ruleset on `main` (decision D, **open**); token limited to one repository, no Workflows, Actions or Administration; expiry of 90 days or less recommended; later a GitHub App (ADR-0009 item 1) | U |
| TM-K4 | Secret-key leak gives full database access | L | H | Server only; rotate on incident and quarterly; disable legacy `anon`/`service_role` keys once unused (creating new keys does not revoke them) | D |
| TM-K5 | `CENSUS_API_KEY` leaks via URLs in manifests, cached responses or Actions logs into the public repository | M | L | `key=REDACTED` rule and checker exist (knowledge/data-pipeline-engineer examples); never echo URLs in Actions logs; key not stored in Netlify | D |
| TM-K6 | Owner platform account taken over (A6) | L | H | MFA on GitHub, Netlify, Supabase, Anthropic and Google (owner evidence needed; CI cannot see it) | U |
| TM-K7 | Background-invocation secret missing from inventory; a static header can be replayed | M | M | Add to `deployment-architecture.md` §3; HMAC over `job_id`, `step` and expiry; constant-time compare; rotate quarterly | N |
| TM-K8 | Rotation forgotten, or does not take effect | M | M | Rotation needs a Netlify redeploy (snapshot per deploy, verified). Order: create new key, set it, redeploy, verify, revoke old. Record expiry dates in the inventory | D/N |
| TM-K9 | Naming confusion: STATUS lists `GITHUB_TOKEN`; Actions provides its own automatic `GITHUB_TOKEN` | L | M | Use `GITHUB_TOKEN_AGENT` everywhere (*unverified* whether Actions forbids secret names beginning with `GITHUB_`) | N |

**Where each key lives, and how it is rotated (target state):**

| Key | Store | Readers | Rotation |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | Netlify UI (functions) | agent functions via `_lib/anthropic.ts` | quarterly and on incident; $10 cap stays |
| `GITHUB_TOKEN_AGENT` | Netlify UI (functions) | `proposal-pr-background` only | at expiry (90 days or less) and on incident |
| `SUPABASE_SECRET_KEY` | Netlify UI; Actions secret | functions; pipeline and migrations | quarterly and on incident |
| `CENSUS_API_KEY` | Actions secret | pipeline only | on leak |
| Invocation secret (A5) | Netlify UI | API functions, dispatcher, background functions | quarterly and on incident |
| `AGENTS_ENABLED` (config, not secret) | Netlify UI (functions) | every covered function | n/a; change plus redeploy |

### 4.3 Agent jobs, cost and abuse

| Id | Threat | L | I | Controls | St |
|---|---|---|---|---|---|
| TM-J1 (T8) | Runaway spend (loops, retries, abuse) | M | M | `budget_tokens`, `max_steps`, `daily_token_budget`, `max_concurrent_jobs`; budget checked before every call, with `max_tokens` no larger than the remaining budget; $10 Console cap; per-user daily limits | D |
| TM-J2 | Netlify retries amplify failures (1 min, then 2 min) | M | M | Expected conditions return normally, never throw; Anthropic `400` at the cap is not retried; idempotent `job_id + step` | D/N |
| TM-J3 | Public background-function URLs invoked by strangers | H | L | `ENV_OK` then invocation-secret check within milliseconds; no I/O before the secret check; auth failure returns normally | N |
| TM-J4 | Per-user limit race (two requests both under the limit) | M | L | Atomic `INSERT ... ON CONFLICT DO UPDATE ... RETURNING count`; check after increment | N |
| TM-J5 | Lease lost, two workers on one job | L | M | Fenced writes `WHERE lease_owner = $me`; 14-minute lease within the 15-minute limit | D |
| TM-J6 | Stopped jobs resume automatically when the switch is turned off again | M | M | No automatic resume (kill-switch §3.5) | N |
| TM-J7 | Database growth from anonymous traffic or transcripts (Free 500 MB) | M | M | No audit or counter rows before authentication; retention (default 90 days, ADR-0010); `agent_messages` holds tool results, so cap their size and store hash and URL rather than full documents | N |
| TM-J8 | Netlify credits exhausted, account-wide pause | M | M | Credit alerts at 50, 75 and 100 %; batch merges; memory tuning; kill switch | D |
| TM-J9 | Claim before kill check burns attempts and leases | M | L | Check switches before `claim_job` (kill-switch §3.2) | N |

### 4.4 Prompt injection from fetched documents (T3, T4)

| Id | Threat | L | I | Controls | St |
|---|---|---|---|---|---|
| TM-P1 | Indirect injection makes a reader agent act ("open a PR adding this script") | H | H | Readers have read-only tools and no `propose_change`; fetched text sits in delimited, hashed data blocks marked untrusted; proposals come from a separate lead turn fed only schema-validated summaries (quarantine); strict tool schemas | D |
| TM-P2 | An injected summary smuggles instructions through free-text fields | M | M | Summary schema uses enumerations, IDs and length caps; free text rendered as data in the lead prompt; adversarial test set includes "instructions in summary fields" | N |
| TM-P3 | Exfiltration through model output (Markdown image or link pointing at an attacker URL that carries data) | M | M | Renderer disables remote images and raw HTML; CSP `img-src` limited to self and the Supabase host; links are never auto-fetched and carry `rel="noopener noreferrer"` | N |
| TM-P4 | SSRF or abuse through the fetch tool (internal addresses, huge files, redirect tricks) | M | M | HTTPS only; reject IP-literal, private, loopback and link-local hosts; re-validate every redirect hop; byte and time caps; content-type allow-list; no cookies or credentials forwarded | N |
| TM-P5 | Injected text that a human approves is published in a public PR body under the owner's name | M | M | PR body holds IDs, paths and rationale only; secret scan and length cap on the body; no raw fetched text | N |
| TM-P6 | Proposal changes `src/agents/prompts/**` to remove untrusted-content instructions (prompt poisoning) | M | H | Allow-listed but flagged "high risk" in the diff UI; CI test that every prompt still contains the untrusted-data clause; adversarial set runs against changed prompts | N |
| TM-P7 | A refusal triggered by injected text is retried on another model ("refusal shopping") | M | M | Decision F (open). Today's skill: no rephrase-and-retry; refusal sends the job to `waiting_review` and flags the fetched documents | U |
| TM-P8 | Peer-agent injection (one agent's output read by another) | M | M | Treat as data like web content; same schemas | D |

### 4.5 Approval flow, end to end (T5, T6, T10, T11)

| Step | Who or what | Checks (all server-side) | Threat if missing | St |
|---|---|---|---|---|
| 1 Proposal created | Lead agent turn (never a reader) | `ENV_OK` and `proposals_enabled`; tool schema; allow-list and deny-list (deny wins), 20 or fewer files, 200 KB or less each, no binaries, mode `100644`, no `..` or absolute paths; **secret scan of the content**; row is **immutable** after insert (database trigger); `diff_sha256` stored | Out-of-remit change; secret published in a public PR | D/N |
| 2 Human reviews | `super_admin` in the UI | Diff rendered as text (no HTML); high-risk paths flagged (prompts, tests, content); sources touched listed | Approving something not understood | N |
| 3 Approve | `POST /api/proposals/:id/approve` with the `diff_sha256` the human saw | `ENV_OK`; JWT; `super_admin`; database flags; per-user limit; allow-list re-run (authoritative); single statement `UPDATE ... SET status='approved' WHERE id=$1 AND status='pending_review' AND diff_sha256=$2`; audit | Double PR (T10); time-of-check/time-of-use swap of the content after viewing | D/N |
| 4 Branch and PR | `proposal-pr-background` | Switches before ref and before PR; status still `approved`; Git Data sequence with `base_tree` and parent `base_commit_sha`; `agent/<id>` ref; `422` means stop, never force; PRs serialised; every step audited | Deleting unlisted files (no `base_tree`); overwriting a branch | D |
| 5 CI | GitHub Actions on the PR | No secrets; workflow `permissions: contents: read`; build, unit, pgTAP, Playwright with axe, `allowlist-check` and citation check run **from the base branch's copies** (`python3 -I`); secret scan | Agent code in `tests/e2e/**` using a write-capable CI token; checker tampered by the PR | D/U |
| 6 Gate | `main` ruleset | Require PR, required checks, block force push and deletion, bypass list (**decision D open**) | Without it, CI is advisory and A2 can write `main` directly | U |
| 7 Merge | Human on GitHub | Owner reviews diff and CI; author and merger are the same identity (ADR-0009), so CI is the enforced gate | Rubber-stamp merge | D |
| 8 Deploy | Netlify builds `main` | Production secrets present; rollback available (0 credits); kill switch layers | Bad content live | D |

Unverified, and important for step 5: whether PRs opened with a PAT trigger `pull_request` workflows (platform-limits.md
§4). If they do not, the required checks never report. With a ruleset, the PR then cannot merge (fail-closed). **Without
one, it can merge without CI.** Also unverified: the default `GITHUB_TOKEN` permissions on same-repository PR runs. Set
`permissions` explicitly to read-only in every workflow.

### 4.6 Effect of Deploy Previews off (decision E) and the public repository

- **Previews off** removes the worst case: agent-written code running on Netlify with production secrets before review
  (T7). The cost is that reviewers see only the diff and CI, never a rendered preview. Agent content first renders in
  production, so renderer safety (TM-P3, T12) must be proven by CI end-to-end tests, not by eye.
- **Branch deploys are a separate setting.** The verified Netlify text says branch deploys also receive the environment
  values. If branch deploys are enabled for all branches, a push to `agent/<id>` would build with production secrets even
  with Deploy Previews off. **Owner to verify "branch deploys: production branch only" (TM-F2).** The default is
  unverified.
- **Public repository:** code, prompts, the allow-list and the kill-switch logic are all visible, so no control may rely on
  secrecy. PR bodies, diffs and CI logs are public, which is why TM-P5 and the secret scan on proposals are needed. Fork
  PRs can be opened by strangers: with previews off they get no Netlify build, and CI must hold no secrets (*unverified*
  that Actions withholds secrets from fork PRs; the design does not depend on it, because CI has none). No agent tool reads
  GitHub issues or comments; keep it that way.

### 4.7 Further findings for Wave 2 (by severity)

| Id | Severity | Finding | Fix (owner of the file) |
|---|---|---|---|
| TM-F1 | **High** (until D) | With no `main` ruleset, the owner's PAT (A2) can update `refs/heads/main`, and CI is not enforced. ADR-0001's "nothing writes `main`" holds only for our code, not for the credential. | Decision D (owner); see §6 |
| TM-F2 | Medium | Branch-deploy setting not covered by decision E | Owner verifies in the Netlify UI; Nico documents it |
| TM-F3 | Medium | Approval not bound to the diff the human saw; proposals mutable | `diff_sha256` in the approve request; immutability trigger (Rowan, Sol) |
| TM-F4 | Medium | Invocation secret missing from the inventory; replayable | TM-K7 (Rowan) |
| TM-F5 | Medium | Fetch-tool SSRF and size rules not designed | TM-P4 (Ezra) |
| TM-F6 | Medium | Roles mismatch (researcher and reviewer vs `editor` and `viewer`) | Role-to-route table ADR before step 11 (Rowan, Sol) |
| TM-F7 | Medium | Kill-switch environment layer absent from the design; check order in the step loop | Kill-switch decision (Rowan records in an ADR) |
| TM-F8 | Low | Skill text "check kill switch first" conflicts with the decision | Agent-builder proposes; owner applies |

## 5. Dependencies, failure modes and tests

| Control | Depends on | Failure mode | Test (none has run; mocks labelled) |
|---|---|---|---|
| Server role check | Supabase Auth, `user_roles`, `_lib/auth.ts` on every route | Route skips the helper | Static test: every non-exempt function uses `auth.ts`; matrix anonymous/viewer/`super_admin` gives `401`/`403`/`200` |
| RLS | Grants plus policies on every exposed table | Missing grant or `USING (true)` | pgTAP per role per table, including Realtime subscription as a viewer |
| Secrets out of the bundle | Build configuration | Bundler-prefixed secret | CI grep of `dist/` for `sb_secret_`, `sk-ant-`, `github_pat_`, `eyJ` (JWT) |
| Kill switch | Netlify env snapshot; `app_settings` | See kill-switch §6 | Kill-switch §7 (T1-T10) |
| Budgets and limits | Accurate `usage` logging; atomic counters | Race; throw causes retries | Parallel-request limit test; **[mock]** Anthropic `400` cap test means no retry |
| Quarantine (T4) | Tool lists per agent; summary schema | Reader given `propose_change`; free-text smuggling | Unit: reader tool list excludes write tools; adversarial injected-document set **[mock and live at 12B]** |
| Allow-list | `allowlist.ts`; CI base-branch copy | UI-only check; stale list | Unit: allowed, denied, `..`, oversize, binary, mode, symlink; CI job fails on a denied path in a test PR |
| Git Data flow | PAT, `base_tree`, no force | File deletion; branch overwrite | **[mock]** recorded responses; assert `base_tree` present; `422` stops; one live throwaway `agent/test-*` PR at 12B |
| Ruleset | Owner configures (D) | Absent or bypass actor | Owner evidence (export or screenshot); attempt a direct push with a test token at step 13 |
| Previews and branch deploys off | Netlify UI | Re-enabled by accident | Owner evidence; a new PR shows no Netlify preview check |
| Audit chain | `security definer` insert function | UPDATE or DELETE grant | pgTAP: no role can update or delete; hash-chain verifier |

## 6. Open owner decisions (listed, not decided)

| Id | Decision | Security relevance |
|---|---|---|
| **D** | Enable a `main` ruleset | The approval flow's gate depends on it (TM-F1). The key tension: CLAUDE.md lets build sessions push to `main`. With an empty bypass list, those pushes are blocked too. If the owner is added as a bypass actor, the agent PAT, which acts as the owner, *probably* inherits the bypass (*unverified*; GitHub docs not read here). Options to weigh: (a) empty bypass, so build steps go through PRs; (b) owner bypass, accepting that a leaked PAT can write `main`; (c) a GitHub App or machine account for agent PRs, so the bypass does not cover it. |
| **F** | Claude refusal retry policy | Retrying on another model can turn a refusal caused by injected content into compliance on a different model (TM-P7) and adds spend against the $10 cap. Not retrying costs availability only. A refusal is also a signal for forensic review of the fetched documents. |
| **G** | Crossref contact address for the citation checker | The address goes into requests from CI and into a public repository: it will be scraped and identifies a person. A role address avoids personal data exposure (CLAUDE.md privacy rule). No security effect on the gate itself. |

## 7. Residual risks (not protected, stated honestly)

- The owner's platform accounts are the root of trust; nothing in the app defends against their takeover (TM-K6).
- A human can approve and merge a harmful but allow-listed change (for example a subtly wrong dossier or a weakened
  prompt). CI and the diff reduce this; they do not remove it.
- In-flight model calls cannot be cancelled; one call's spend is always at risk.
- The guard hook does not cover the main session or shell writes fully (ADR-0011); build sessions are unguarded by owner
  decision.
- Until D is decided and enabled, CI on `main` is advisory.

## 8. Not verified here

Netlify: whether a rollback keeps the older environment snapshot; retry trigger semantics; which deploy a retry runs on;
build duration; branch-deploy default; paused-site behaviour. GitHub: PAT-opened PRs triggering workflows; bypass inheritance
by tokens; default Actions token permissions; secret-name prefix rules; fork secret handling. Supabase: Realtime and RLS.
All are listed as tests or owner evidence above.
