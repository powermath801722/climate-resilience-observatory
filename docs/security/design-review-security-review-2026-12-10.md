# Security review: reconciled technical design (Step 10 Round B, Wave 3)

- Reviewer: Vera (security engineer, independent). Date: 2026-12-10. Reviewer of this review: the project owner.
- **Verdict: APPROVE WITH CONDITIONS.** Nothing is built, so nothing here can leak a secret or change `main` today. Each
  condition below must be written into the named ADR or document **before the build step it names**. If it is not, I will
  block that build step. TM-F1 (no `main` ruleset, decision D) is still the highest open risk and is not fixed by this design.
- Finding #13 (database loaded only after merge): **confirmed as an improvement and accepted**, subject to conditions S2
  and S3.
- ADR-0012: **a faithful record** of my kill-switch decision. Both of the architect's build notes are correct and accepted;
  S9 and S10 tighten them.

## 1. Scope

Reviewed in full:

- `docs/architecture/design-review.md` (630 lines);
- ADR-0012 to ADR-0019;
- the "Amended by" lines in ADR-0001/0002/0003/0004/0006/0007/0010;
- `git diff docs/architecture` for deployment-, security-, system-, data-architecture.md and research-pipeline.md.

Checked against:

- `docs/security/kill-switch-decision-2026-12-10.md`;
- `docs/security/threat-model-2026-12-10.md`;
- my Wave 1 section (`docs/plans/design-review/security-engineer.md`);
- the Netlify, data-pipeline and architect Wave 1 sections, where they bear on security;
- `security-architecture.md` §1-§7, `data-architecture.md` §3-§5, `platform-limits.md`;
- `.github/workflows/citations.yml`;
- `knowledge/security-engineer/docs/netlify-env-vars.md`.

Out of scope: geospatial and PWA method choices (those reviews belong to Priya, Sable and Quinn), and the credit
arithmetic.

## 2. Tests and commands run

No design test exists yet, so **no security test has run.** I ran only the commands below, all read-only:

- `git status --short`, `git diff --stat docs/architecture`, `git diff docs/architecture/...`: the change set under review.
- `grep` over `docs/architecture/*.md` and the ADRs for `execute|revoke|security definer|search_path`. This found no
  EXECUTE-grant rule for any RPC (S4).
- `grep` over `docs/architecture/platform-limits.md` for scopes, rate limits, rulesets and Actions secrets.
- `grep` over `.github/workflows/*.yml` for triggers and permissions. `citations.yml` runs on `pull_request` with
  `permissions: contents: read`, which is good.

I have no web access. Every platform fact is taken from repository knowledge files dated 2026-12-10, and anything else is
marked *unverified*.

## 3. ADR-0012 faithfulness (item 1 of the brief)

| Decision item | ADR-0012 | Result |
|---|---|---|
| §1.1 env check first, no I/O | item 1 | Faithful |
| §1.2 both switches; either stops; neither re-enables | item 2 | Faithful |
| §1.3 exact `true`, fail-closed, exception = stopped, unreadable DB = stopped | item 3 | Faithful |
| §1.4 DB flags after role, same round trip | item 4 | Faithful |
| §1.5 declared scope, only `admin-kill-switch` exempt, egress re-check | item 5 | Faithful. The ADR re-checks before every GitHub call, not only writes, which is stricter and acceptable |
| §3.1 sync order, response bytes, headers, no audit rows before auth | item 6 | Faithful. Omits the "single log line" (it is in design-review 11d) and the 60 s stream bound; both minor |
| §3.2 background order, check before claim, never throw, ref/PR re-checks | item 7 | Faithful |
| §3.3 dispatcher | item 8 | Faithful |
| §3.4 admin endpoint | item 9 | Faithful. Omits "turning a flag off is always allowed"; add it |
| §3.5 no automatic resume | item 10 + ADR-0015 | Faithful as a requirement; the mechanism has gaps (S9) |
| §5 runbook order, rollback re-check | item 11; deployment §6 | Faithful and well written |
| §6 K13 (4 KB variable limit) | not stated | Minor omission; fail-closed covers it |
| Authority clause, "file wins" | header | Correct |

The architect's two notes:

- **(a) A stop made only with the environment variable writes nothing to the database.** Correct. My §3.5 already required
  `claim_job` to skip jobs older than the last resume, but no resume time is recorded unless the resume RPC runs. Accepted
  with the fix in S9.
- **(b) The exempt endpoint calls Supabase Auth while the variable is off.** Correct, and it follows from my decision,
  because the exempt route must still authenticate. Accepted with the pre-filter in S10.
- **The architect's stated reason to dissent** (double checks pushing a step past its time budget) is reasonable. Mitigation:
  read the flags and budgets in one checkpoint RPC.

## 4. Findings by severity

The list is ordered by severity. Each finding gives location, evidence, impact and fix, and names the build step its
condition must be met before.

### S1. HIGH: On Netlify Free, secrets are not "functions only"; allow-listed agent paths could run code in the production build or in functions, and the CI bundle scan cannot see it

- **Location:** design-review.md diagram 1A (`NSEC` "Netlify env, functions only"); deployment-architecture.md §3
  ("Netlify env (functions)"); security-architecture.md §5 allow-list (`src/content/**`, `src/agents/prompts/**`).
- **Evidence:**
  - `knowledge/security-engineer/docs/netlify-env-vars.md`, Netlify page read 2026-12-10: "On the Pro plan and above, you
    can set specific scopes."
  - The plan is Free (ADR-0009). Variables therefore cannot be kept out of the **build** of `main`.
  - CI runs with no secrets (ADR-0008), so the CI "bundle secret scan" builds a bundle that has nothing to inline.
- **Impact:**
  - An approved and merged agent file in an allow-listed path could read `process.env.*` during the production build and
    inline a secret into the public bundle. Examples: an MDX or TS file under `src/content/`, or a prompt written as a
    `.ts` module under `src/agents/prompts/`.
  - A prompt module imported by a function would also run with every secret in that function's process.
  - The only control left is the human reading the diff. This is an approval-flow bypass path, so I escalate it to the owner.
- **Fix (before step 12B):**
  1. Allow-list by extension as well as by path. `src/content/**` and `src/agents/prompts/**` may hold only `.md`, `.txt`,
     `.json`, `.yaml` and `.csv`. Prompts are loaded as text data and never imported as modules. MDX, JS, TS, Svelte and
     JSX are denied.
  2. Add a post-build secret scan **inside the Netlify production build** that fails the deploy. It checks for the prefixes
     `sb_secret_`, `sk-ant-` and `github_pat_`, a JWT pattern, and the exact values of the secret variables (compared
     in-process and never printed).
  3. Correct diagram 1A and deployment §3. They should read: "available to builds and functions on Free (scopes need Pro);
     the bundler exposes only prefixed variables."
  4. `tests/e2e/**` must never be imported by the Netlify build.

### S2. HIGH: `db-sync.yml` holds `SUPABASE_SECRET_KEY`, but its "protected Environment" is not specified

- **Location:** ADR-0014 item 3; diagram 1A `GSEC`; design-review §2 (`db-sync.yml` "push to main only").
- **Evidence:**
  - The agent PAT can create `agent/*` branches (ADR-0001).
  - `platform-limits.md` line 103 lists "how Actions handles secrets for PRs from same-repo branches" as unverified.
  - The design does not state the Environment's branch policy.
- **Impact:** if the trigger filter or the Environment branch policy is missing, a push to an `agent/*` or release branch
  runs `db-sync`. That loads unreviewed files into the public database with a key that bypasses RLS and can write
  `user_roles` and `app_settings`.
- **Fix (before the first `db-sync.yml` is written):**
  - Trigger: `on: push: branches: [main]` only. No `pull_request_target`, no `workflow_run`, and no `workflow_dispatch`
    that can choose a ref.
  - Environment deployment branches: `main` only. Apply the same rule to the pipeline (`CENSUS_API_KEY`) and migrate
    Environments.
  - `permissions: contents: read`, and `concurrency: db-sync` with `cancel-in-progress: false`.
  - Before loading, verify `CURRENT.manifest_sha256` and every per-file SHA-256, so the database mirrors exactly what was
    reviewed.
  - Schema-validate every row and use parameterised inserts only. Write only to `dataset_versions`, `tract_metrics` and
    the evidence mirror tables.
  - Install dependencies from a hash-pinned lockfile **before** the secret enters the environment; expose the secret only
    on the load step.
  - Prefer a dedicated least-privilege Postgres role with grants on the mirror tables only, instead of `sb_secret_`.
    Whether that is possible on Free is *unverified*; Sol checks at step 11.
- **On finding #13:** accepted. It removes the database key from the job that parses untrusted upstream data. The files
  `db-sync` loads still come from untrusted upstream data, so the loader must treat them as untrusted input.

### S3. HIGH (until decision D is enabled, then MEDIUM): the pipeline job still holds a write-capable repository token while it parses untrusted data

- **Location:** ADR-0014 item 3 ("opens the release PR"); ADR-0013 item 2 and Consequences (Releases need
  `contents: write`); diagram 1C `PIPE2`.
- **Evidence:**
  - Opening a branch and a PR, and creating a Release, need a token with write access to contents and pull requests
    (ADR-0013 says so; the exact permissions are *unverified*).
  - With no `main` ruleset (TM-F1), a contents-write token can update `main` directly.
- **Impact:** a compromised geospatial dependency, or a parser bug triggered by hostile upstream data, could push to `main`.
  Netlify would then deploy it with production secrets. Finding #13 moved the database key out of this job but left the
  repository-write credential in it.
- **Fix (before `pipeline.yml` is written):**
  - Split the workflow into two jobs.
    - `build`: `permissions: contents: read`, `CENSUS_API_KEY` only. It fetches, processes and uploads an artifact.
    - `publish`: `contents: write`, `pull-requests: write`, no secrets, no install of the pipeline package. It downloads
      the artifact, validates schema, size and hashes, runs nothing from the artifact, and opens the PR.
  - Create the GitHub Release as a draft until the PR merges, or create it in a post-merge job. Unreviewed archives
    should not be published under the owner's name.
  - The ruleset for D must not list GitHub Actions as a bypass actor.
- **Note:** PRs opened by the workflow token may not trigger `pull_request` CI (*unverified*, design-review §11). With a
  ruleset the release PR then cannot merge (fail-closed); without one it merges unchecked. This couples to decision D,
  option (c).

### S4. HIGH: the new RPCs have no EXECUTE-grant rule, so a signed-in browser may call queue and admin functions directly

- **Location:** ADR-0015 (`claim_job`, `dispatch_candidates`, `admin_stop_agents`, `admin_resume_agents`); ADR-0016 (status
  RPCs, bound approval); data-architecture §5 ("update via RPC").
- **Evidence:** a repository grep for `execute|revoke` found nothing. In PostgreSQL, new functions are executable by
  `PUBLIC` by default, and Supabase exposes functions in exposed schemas through its API. Both facts are from memory of
  the PostgreSQL GRANT documentation and the Supabase API docs, **not re-read today; verify at step 11**. TM-A2
  ("re-check the role, fixed `search_path`") was not carried into the new ADRs.
- **Impact:**
  - Any `viewer` with a valid JWT could call `claim_job` (stealing leases, causing denial of service for jobs) or
    `dispatch_candidates` (writing `app_settings`).
  - A stolen `super_admin` JWT could call `admin_resume_agents` directly. That skips the recent-sign-in check if the check
    lives in the Netlify function.
  - This is the "role trusted from the client" class of fault.
- **Fix (before step 11 migrations):**
  - Worker and queue RPCs go in a non-exposed schema, or use `REVOKE EXECUTE ... FROM PUBLIC, anon, authenticated`
    followed by `GRANT` to the server role only.
  - Any RPC the browser may call (`super_admin` actions) checks `is_super_admin()`, and where required recent
    authentication, **inside** the function. It is `SECURITY DEFINER` with `SET search_path = ''`.
  - pgTAP test: every RPC × {anon, viewer, editor, unknown role, `super_admin`} gives the expected allow or deny.
  - Sol specifies how "recent sign-in" is read from the JWT (*unverified* which claim carries it).

### S5. MEDIUM: the diff the human sees is not bound to the content that is hashed

- **Location:** ADR-0016 items 1 and 3; data-architecture §3 `change_proposals.files` ("new content **or patch**"),
  `diff_text`.
- **Evidence:** `diff_sha256` hashes `files`, but the UI renders `diff_text`. Nothing states who produces `diff_text`.
- **Impact:** a lead-agent turn steered by injected content could supply a harmless-looking `diff_text` while `files` holds
  something else, and the approval binds to the wrong thing. Because the owner sees GitHub's real diff before merging, a
  second check remains, so the severity is Medium.
- **Fix (before step 12B):**
  - `files` holds full new content only, never patches.
  - The server computes `diff_text` at insert from the `base_commit_sha` contents and the new content. A model-supplied diff
    is never stored or shown.
  - Enforce "`tests/e2e/**` new tests only" at insert and at approval: the path must be absent at `base_commit_sha`, and no
    delete or modify of an existing test is allowed.
  - Add a test that a proposal whose stored diff text differs from the server-computed diff is rejected.

### S6. MEDIUM: public functions and the PR-status route are not listed in the scope or route model

- **Location:**
  - design-review §3 ("Netlify functions only proxy live NWS alerts and forecasts and Open-Meteo forecasts");
  - §2 folder layout (these functions are not listed);
  - ADR-0017 table;
  - kill-switch decision §1.5 (exempt set = `{admin-kill-switch}`);
  - ADR-0016 item 6 (status polling with `GITHUB_TOKEN_AGENT` from a sync function).
- **Impact:**
  - The anonymous weather proxies would either be agent-scoped, so the public heat-alert feed goes dark in an incident, or
    fail my coverage test T7.
  - Status polling widens the readers of the GitHub token from `proposal-pr-background` to a sync function that is in no
    role table.
- **Fix (clarification of my decision §1.5; the deny-by-default intent is unchanged):**
  - Add a fourth declared scope, `public`, held in an explicit allow-list of function names. Each `public` function:
    - must not import `_lib/anthropic`, `_lib/github` or any secret-key Supabase client (static test);
    - uses fixed upstream hosts in code, with parameters validated (latitude and longitude inside the region bbox, enums);
    - sets `config.rateLimit` and `Cache-Control` from code;
    - makes no database write.
  - On Free these functions still run with every secret in their environment (S1), so keep them small.
  - Add the PR-status route to ADR-0017 as `super_admin` only, scope `proposals`, GET only, with the PR number read from
    the database row and never from the request. Store only the mapped state enum; never store PR bodies or comments
    (threat model §4.6).

### S7. MEDIUM: prompt poisoning (TM-P6) is not carried into the design while prompts stay on the allow-list

- **Location:** design-review §2 (`agents/prompts/ [A, location open]`), §1D item 5; security-architecture §5.
- **Impact:** an approved proposal could weaken the "fetched content is untrusted" instruction in a prompt. That is
  high-impact, and a reviewer can easily miss it.
- **Fix:** deny `src/agents/prompts/**` to proposals until owner decision 10. If the owner later allows it, carry the TM-P6
  controls: high-risk flag in the diff UI, a CI test that every prompt keeps the untrusted-data clause, and the adversarial
  set run against changed prompts.

### S8. MEDIUM: some threat-model requirements have no home in the design (traceability, §5 below)

TM-A3, TM-A5, TM-J7, TM-K3, TM-K8, TM-K9, the CI `permissions` and `python3 -I` rule, and the TM-P2/P3/P4 acceptance
tests. **Fix:** Rowan adds the rows in §5 to `security-architecture.md` (or to an ADR) and marks each "designed" or "open",
with an owner.

### S9. LOW: there are two ways around "no automatic resume"

- **Evidence:**
  - Diagram 1B has `OPS -->|"SQL: admin_stop_agents or UPDATE"|`, and runbook §6 step 1 has an interim raw `UPDATE`. A
    raw-SQL resume never sets `agents_resumed_at`.
  - The architect's note (a) covers a stop made only with the environment variable.
- **Fix (step 11):**
  - Add a trigger on `app_settings`. When `agents_enabled` changes from false to true, it sets `agents_resumed_at = now()`.
    When it changes from true to false, it cancels non-terminal jobs. The rule then holds for every write path, not only
    the RPC.
  - Runbook "Resume" step 2: call `admin_resume_agents()` **even if the flags were never turned off**. This closes the
    env-only gap whenever the runbook is followed.
- **Accepted residual:** an owner who restores the variable and skips the runbook.

### S10. LOW: the exempt endpoint makes Auth calls while agents are stopped (architect's note b)

- **Fix (step 12B):**
  - Before any Auth call, return `401` for a missing or malformed bearer: not three base64url segments, or over a length
    cap.
  - Put `config.rateLimit` on `admin-kill-switch`.
  - Write no audit row on failure.
  - *Unverified:* whether the rate limit applies before the function starts.

### S11. LOW: the allow-listed region YAML feeds the job that holds `CENSUS_API_KEY`

- **Location:** design-review §2 `data/regions/REGION.yaml [A]`. The Wave 1 note "never: code, credentials in URLs" was
  dropped.
- **Fix:**
  - The fetch client binds each key to its fixed host in `pipeline/**` (a denied path) and never reads a host or URL from
    region YAML.
  - A schema test rejects URL fields in region files.
  - Restore the dropped note.

### S12. LOW (information): release assets

Release assets are public before review and can be replaced afterwards. The SHA-256 values in the manifest protect
integrity only if every consumer (`db-sync`, `verify`) checks them. Make that check explicit (S2 covers `db-sync`). The draft
release in S3 also closes the publication point.

## 5. Threat-model traceability (item 2 of the brief)

| Requirement | Where it is now | Status |
|---|---|---|
| TM-A1 server role check, never metadata | ADR-0017 item 3 | Carried |
| TM-A2 `user_roles` not writable; definer RPCs re-check the role, fixed `search_path` | data-architecture §3 (writes) | **Partly**: the grant and `search_path` rule is missing (S4) |
| TM-A3 MFA for `super_admin` (recommended required); re-auth to turn on | ADR-0015 item 3 (recent sign-in); owner item 7 says "optional" | Partly: owner decision |
| TM-A4 / F6 role-to-route, unknown roles denied | ADR-0017 | Carried (add the S6 routes) |
| TM-A5 Realtime and RLS | design-review §11 only | **Open**: needs a viewer-subscription pgTAP or integration test before Realtime is used |
| TM-K1 bundle secret scan | CI | Carried, **insufficient on Free** (S1) |
| TM-K2 `netlify.toml` denied | allow-list | Carried |
| TM-K3 PAT one repo, no Workflows, expiry ≤ 90 days | inventory "at expiry" | **Partly**: state the ≤ 90-day maximum |
| TM-K4 legacy keys disabled | deployment §3 | Carried |
| TM-K5 Census key redaction | design-review §3 | Carried |
| TM-K6 owner MFA | owner item 7 | Open (owner evidence) |
| TM-K7 / F4 HMAC invocation token | ADR-0015 item 2, inventory | Carried. Parse strictly: exactly 5 parts, purpose equals this function |
| TM-K8 rotation order; expiry dates in inventory | deployment §3 note | **Partly**: add an expiry-date column |
| TM-K9 `GITHUB_TOKEN_AGENT` name | inventory | Carried (STATUS still says `GITHUB_TOKEN`; Kai) |
| TM-J1-J9 cost and queue | ADR-0012/0015, design-review §6 | Carried, except TM-J7 (`agent_messages` size cap, store hash and URL): **open** |
| TM-P1 quarantine | security-architecture T4 | Carried |
| TM-P2 / P3 / P4 | "Ezra at 12B" | **Open**: list as 12B acceptance tests (summary-field smuggling, CSP `img-src` without remote images, SSRF rules with redirect re-validation) |
| TM-P5 PR body | ADR-0016 item 5 | Carried |
| TM-P6 prompt poisoning | not carried | **Open** (S7) |
| TM-P7 refusal shopping | decision F | Open (owner) |
| Approval flow steps 1-8 | ADR-0016, ADR-0012, §5 | Carried, except S5 and CI `permissions: contents: read` plus base-branch checkers run with `python3 -I` (only "main's copy" is stated): **add** |
| TM-F1 ruleset | decision D | **Open, HIGH** |
| TM-F2 branch deploys | deployment §1, owner item 6 | Carried (owner evidence) |

## 6. Specific checks (item 4 of the brief)

- **Secrets reaching the browser:**
  - The design ships only the URL and `sb_publishable_` to the browser.
  - `AGENTS_ENABLED` is banned from `src/`. `INVOCATION_HMAC_KEY` is server-only.
  - **Gap: S1.** On Free the production build can read every secret, and the CI scan cannot detect inlining.
- **An agent writing to `main`:**
  - The app's code path cannot: it creates `agent/*` refs only and never force-updates.
  - **The credentials can**, until D: the owner's PAT (TM-F1) and, new in this design, the pipeline's workflow token (S3).
  - `db-sync` needs read-only repository access only.
- **A role trusted from the client:**
  - Functions read the role from `user_roles` against an explicit allow-set (ADR-0017).
  - **Gap: S4.** The RPCs are reachable from the browser through the Supabase API unless their grants are revoked.
  - Realtime is unverified (TM-A5).

## 7. Residual risks (not protected, stated honestly)

- Until D is enabled, CI is advisory and two credentials can write `main`.
- On Netlify Free, every function, including any anonymous public function, runs with every secret in its environment.
  Only the code limits what it reads.
- A human can approve and merge a harmful allow-listed change. Extension limits (S1) and server-rendered diffs (S5) narrow
  this; they do not remove it.
- `db-sync` loads data derived from untrusted upstream sources with a powerful key. Validation and least privilege (S2)
  reduce this, and the residual remains.
- Owner platform accounts are the root of trust. An in-flight model call cannot be cancelled. The guard does not cover the
  main session.

## 8. Owner decisions

1. **D (open; advice only).** I recommend option (a), an empty bypass list, or option (c), a GitHub App for agent and release
   PRs. The latter also answers the open question of whether workflow-token PRs trigger CI. Whichever is chosen:
   - GitHub Actions and the PAT identity must not be bypass actors;
   - consider a ruleset file-path restriction on `.github/**` (rulesets support file-path rules; `platform-limits.md`
     row 100).
2. **F (open; advice only).** Do not retry a refusal on another model. Keep `waiting_review` and flag the fetched documents.
3. **G (open; advice only).** Use a role address or leave it empty. Never commit a personal address.
4. **Escalated (approval-flow bypass path, S1):** accept that on Free the production build holds every secret, and require
   the extension allow-list plus the in-build secret scan. The alternative is the Pro plan for variable scopes, which is a
   spending decision.
5. **Owner evidence needed:**
   - Environment branch policies for `pipeline`, `db-sync` and `migrate` (S2);
   - Netlify branch deploys set to "production branch only" (TM-F2);
   - MFA on all platform accounts. I recommend making it **required** for `super_admin`.
6. **ADR-0013:** no security objection to approving it, provided S3's draft-release rule is added.

## 9. Sign-off

- **Design (Round B): approved with conditions S1-S11.**
- **Build gates:** S4 and S9 before step 11 migrations. S1, S2, S3, S5, S6, S7, S10 and S11 before the matching step-12B
  work. S8 rows before the 12B security sign-off.
- **Not signed off:** any implementation. Nothing is built, and no test in any of these documents has run.

## 10. Re-check (Round B, Wave 4 revision), 2026-12-10

Reviewer: Vera. Scope, limited to what the brief asked for: (1) whether S1-S12 and the three ADR-0012 omissions are written
in faithfully, with the right gates; (2) R-1; (3) U-2. Inputs: design-review.md §5 gate table and §12; ADR-0012 to
ADR-0019 (ADR-0012/0015/0016/0017 read in full; ADR-0013 items 5-6, ADR-0014 items 3 and 9, ADR-0018 item 4 and ADR-0019
item 2 read at the cited items); `security-architecture.md` §1, §5, §8; `deployment-architecture.md` §3, §4, §6; diagrams
1A and 1B; §2 folder layout. Commands: `grep`, `sed` and `awk` reads only. **No test has run. Nothing is built.**

### 10.1 Conditions

| Id | Written where (checked) | Gate | Result |
|---|---|---|---|
| S1 | 1A; deployment §3 and §4 (in-build scan, `tests/**`); security-arch §1, §5; ADR-0016 item 7; §10 item 4 | allow-list before `allowlist.ts`; scan before the first production build with secrets set | Faithful. The scan gate is earlier than I asked for, which is acceptable |
| S2 | ADR-0014 item 3; deployment §3; §10 item 5 | first `db-sync.yml` | Faithful; all eight sub-rules present |
| S3 | ADR-0014 item 3; ADR-0013 item 5 | `pipeline.yml` | Faithful; adds deletion of the draft if the PR closes unmerged |
| S4 | ADR-0017 item 6; ADR-0015 item 6; ADR-0016 item 8; ADR-0018 item 4 | step-11 migrations | Faithful |
| S5 | ADR-0016 item 0 | 12B insert code | Faithful |
| S6 | ADR-0017 items 1, 4, 5; ADR-0012 item 5; ADR-0016 item 6; deployment §3 (token reader) | first `public` function (12A or 12B); PR-status route at 12B | Faithful. The gate is earlier than I asked for, which is acceptable |
| S7 | ADR-0016 item 7; security-arch §5; §1D row 5 | 12B allow-list | Faithful |
| S8 | security-arch §8 (every row has a status and an owner); ADR-0015 item 7; ADR-0017 item 7; ADR-0019 item 2 | 12B security sign-off | Faithful |
| S9 | ADR-0015 item 3; ADR-0012 item 10; deployment §6 Stop 1 and Resume 2; 1B | step-11 migrations | Faithful |
| S10 | ADR-0012 item 9 | 12B `admin-kill-switch` | Faithful |
| S11 | ADR-0014 item 9; §2 note restored | fetch client | Faithful |
| S12 | ADR-0013 item 6; ADR-0014 item 3 | `db-sync.yml`, `verify` | Faithful |
| ADR-0012 omissions | single log line and 60 s bound (item 6); "turning a flag off is always allowed" (item 9); K13 (Consequences, deployment §3) | n/a | All three present |

Minor editorial issue (not a condition): ADR-0017 item 2 says "any RPC in item 5", but the RPCs are in item 6. Rowan
should fix it the next time the ADR is edited.

### 10.2 R-1 (ADR-0017 item 2: step 11 may create `user`, `researcher` and `reviewer` with no rights)

**Accepted with conditions.** Creating a role that has no rights does not add attack surface, provided that "no rights" is
enforced in the database as well as on the routes. Item 3 (explicit allow-sets) covers routes only. Conditions R1-a to
R1-c below have their gate **before the step-11 migrations**:

- **R1-a.** Every RLS policy and RPC check that grants anything beyond public read names an explicit role allow-set. No
  policy may use `role <> 'viewer'`, and no write policy may use `authenticated` without a role check. The pgTAP matrix
  covers every table and every RPC × every role created at step 11, plus an unknown role.
- **R1-b.** The default role (`user`) is set server-side, either as a literal in a `SECURITY DEFINER` trigger with
  `search_path = ''` or as a column default. It is never read from `raw_user_meta_data` or `user_metadata`, because those
  are client-supplied at sign-up. `profiles` has no role column. A pgTAP test signs up with
  `{"role":"super_admin"}` in the metadata and checks that the user gets `user`.
- **R1-c.** The `CHECK` constraint on `user_roles.role` lists exactly the roles that exist.

### 10.3 U-2 (where the `public` scope is authoritative)

My decision file needed to be amended, and I have amended it. A review file cannot amend a decision file that ADR-0012
says wins on conflict. `docs/security/kill-switch-decision-2026-12-10.md` now has **Amendment A1** in §1 item 5, test T7
is extended to `public`, and a header line records the amendment. The amendment matches ADR-0012 item 5 and ADR-0017
item 4, and `exempt` is still exactly `{admin-kill-switch}`. U-2 is closed.

### 10.4 Verdict

**Every condition is satisfied in the design (S1-S12 and the three omissions).** Outstanding items:

- R1-a to R1-c, gate step-11 migrations;
- the ADR-0017 cross-reference fix (editorial);
- decision D / TM-F1 (open, HIGH, owner);
- owner decision 4 (Netlify Free vs Pro), owner evidence (§10 item 5) and MFA (§10 item 7).

The design sign-off in §9 stands. Implementation is not signed off: nothing is built, and no test has run.
