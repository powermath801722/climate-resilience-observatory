<!-- Saved verbatim by Kai (orchestrator) from Rowan's (software-architect) Wave 1 return, W1-T1, Step 10 Round B, 2026-12-10. Not yet reviewed (reviewers: Vera, Kai). The same content is in the draft docs/architecture/design-review.md. -->

W1-T1 is done. The draft is at /home/user/climate-resilience-observatory/docs/architecture/design-review.md, marked DRAFT, Wave 1, 2026-12-10. Sections 3-10 are empty placeholders. Below are sections 1 and 2 and the component table, for you to save to docs/plans/design-review/software-architect.md.

## 1. Architecture diagram

There are three diagrams: **1A** context, trust zones and secrets; **1B** runtime request flows and where the kill switch is read; **1C** the change, data-release and deploy flow. Legend: each subgraph is a trust zone, `[[ ]]` is a secret store, a hexagon is a point where the kill switch is read, and dashed edges are configuration, secret injection or optional paths. The browser never receives `sb_secret_`, `ANTHROPIC_API_KEY` or the GitHub token.

### 1A. Context, trust zones and where secrets live
```mermaid
flowchart LR
  OWNER(("Owner = super_admin"))
  subgraph Z1["Z1 User device - UNTRUSTED"]
    PWA["Browser PWA<br/>map, evidence library, /agents"]
    SW["Service worker"]
    CA[("Caches: app shell precache,<br/>last data release with its date,<br/>basemap tiles. Never /api/* or auth")]
  end
  subgraph Z2["Z2 Netlify - trusted code, holds secrets"]
    CDN["CDN static assets: app shell, _headers CSP,<br/>data/releases/VERSION, CURRENT pointer"]
    FN["Sync Functions, 60 s"]
    BGF["Background Functions, 15 min"]
    SCF["Scheduled job-dispatcher<br/>every 5 min, 30 s"]
    NSEC[["Netlify env, runtime: SUPABASE_SECRET_KEY,<br/>ANTHROPIC_API_KEY, GITHUB_TOKEN_AGENT,<br/>DISPATCH_SECRET"]]
    NPUB[["Netlify env, build, public:<br/>SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY"]]
  end
  subgraph Z3["Z3 Supabase Free, one project - RLS boundary"]
    AUTH["Auth"]
    PG[("Postgres public schema + RLS: agent_jobs queue,<br/>change_proposals, audit_log, app_settings, user_roles,<br/>sources and claims mirror, dataset_versions, tract_metrics")]
    GIS[("PostGIS in schema extensions:<br/>simplified tract polygons")]
    STO[("Storage: opt-in only,<br/>max 50 MB per file")]
  end
  subgraph Z4["Z4 Anthropic - output UNTRUSTED"]
    CL["Claude API: Opus, Sonnet, Haiku 5.5<br/>Console cap $10/month"]
  end
  subgraph Z5["Z5 Public web - content UNTRUSTED"]
    LIT["OpenAlex, Crossref,<br/>Europe PMC, PubMed"]
    DAT["Census, NWS, NCEI,<br/>Open-Meteo, Planetary Computer"]
  end
  subgraph Z6["Z6 GitHub - public repository"]
    REPO["Repo: main + agent/* branches"]
    EV["Evidence store: _sources/*.json to bibliography.json,<br/>evidence-register.csv"]
    CI["CI on pull requests, no secrets"]
    PIPE["Actions: pipeline + evidence-sync"]
    GSEC[["GitHub secrets in Environments:<br/>SUPABASE_SECRET_KEY, CENSUS_API_KEY"]]
  end
  OWNER -->|"uses the app"| PWA
  PWA -->|"every fetch intercepted"| SW
  SW -->|"read and write cache"| CA
  SW -->|"HTTPS GET static assets"| CDN
  PWA -->|"sign-in with sb_publishable_ key"| AUTH
  AUTH -->|"JWT access + refresh token"| PWA
  PWA -->|"read published rows: sb_publishable_ key + JWT, RLS"| PG
  PWA -->|"POST /api/*: Bearer JWT, never cached"| FN
  FN -->|"role, kill switch, enqueue, audit: sb_secret_"| PG
  FN -->|"job id + DISPATCH_SECRET, gets 202"| BGF
  SCF -->|"find queued or lease-expired jobs: sb_secret_"| PG
  SCF -->|"job id + DISPATCH_SECRET"| BGF
  BGF -->|"claim_job lease, checkpoint, usage: sb_secret_"| PG
  FN -->|"short streamed turn: ANTHROPIC_API_KEY"| CL
  BGF -->|"Messages API: ANTHROPIC_API_KEY"| CL
  BGF -->|"read-only tool calls"| LIT
  BGF -->|"Git Data API + POST pulls: fine-grained PAT"| REPO
  REPO -->|"pull_request event"| CI
  OWNER -->|"reads CI, merges on GitHub"| REPO
  REPO -->|"push to main: Netlify build, 15 credits"| CDN
  EV -->|"read on push to main"| PIPE
  PIPE -->|"HTTPS GET with CENSUS_API_KEY"| DAT
  PIPE -->|"upsert candidate rows + evidence mirror: sb_secret_"| PG
  PIPE -->|"PR: release bundle + CURRENT bump"| REPO
  PG -->|"same database, extensions schema"| GIS
  PIPE -.->|"only if a file cannot live in the repo"| STO
  NSEC -.->|"runtime env, functions only"| FN
  NSEC -.->|"runtime env"| BGF
  NSEC -.->|"runtime env"| SCF
  NPUB -.->|"inlined into bundle at build"| CDN
  GSEC -.->|"only to jobs in a protected Environment"| PIPE
```

### 1B. Runtime request flows and where the kill switch is read
```mermaid
flowchart TB
  U["Browser PWA, signed in as super_admin"]
  OPS(("Owner in Supabase SQL editor<br/>when the app is down"))
  subgraph NF["Netlify Functions - secrets from Netlify env"]
    subgraph GUARD["Request guard on every sync function: both checks must pass"]
      AU["Auth check: verify JWT server-side,<br/>role from user_roles, never from JWT metadata"]
      KS1{{"Kill switch check<br/>(order: per security decision)"}}
    end
    RL["Rate limit: config.rateLimit per IP<br/>+ rate_limit_counters per user"]
    CH["agents-chat: streamed, max 60 s"]
    JB["jobs: enqueue and status"]
    KSW["admin-kill-switch: toggle flags"]
    STP["agent-step-background:<br/>one bounded step, about 12 min"]
    KS2{{"Kill switch check at step start<br/>and at every checkpoint"}}
    DI["job-dispatcher: every 5 min, 30 s cap"]
    KS3{{"Kill switch check before dispatching"}}
  end
  subgraph SBZ["Supabase - RLS boundary"]
    APS[("app_settings: agents_enabled,<br/>proposals_enabled, budgets")]
    Q[("agent_jobs: lease 14 min,<br/>max_attempts 3, max_steps 40")]
    AL[("audit_log: insert-only function")]
    RT["Realtime on own job rows"]
  end
  CL["Claude API - output untrusted"]
  LIT["Scholarly APIs - text untrusted"]
  U -->|"POST /api/*: Bearer JWT"| GUARD
  KS1 -->|"read flags: sb_secret_"| APS
  GUARD -->|"reject: status per security decision"| U
  GUARD -->|"both passed"| RL
  RL -->|"chat turn"| CH
  RL -->|"new job or status"| JB
  RL -->|"toggle request"| KSW
  CH -->|"stream: ANTHROPIC_API_KEY"| CL
  CH -->|"SSE stream; a long turn becomes a job"| U
  JB -->|"insert queued + idempotency key"| Q
  JB -->|"job.enqueue"| AL
  JB -->|"job id + DISPATCH_SECRET"| STP
  JB -->|"202 + job id"| U
  KSW -->|"admin RPC sets flags"| APS
  KSW -->|"kill_switch.on or off"| AL
  STP -->|"before any work"| KS2
  KS2 -->|"read flags"| APS
  STP -->|"claim_job: FOR UPDATE SKIP LOCKED"| Q
  STP -->|"Messages API; refusal handling = decision F, open"| CL
  STP -->|"read-only tools: search, fetch"| LIT
  LIT -->|"delimited data block + sha256"| STP
  STP -->|"checkpoint, usage, requeue or finish"| Q
  STP -->|"self-invoke next step: job id"| STP
  DI -->|"before dispatching"| KS3
  KS3 -->|"read flags"| APS
  DI -->|"find queued or lease-expired"| Q
  DI -->|"job id + DISPATCH_SECRET"| STP
  Q -->|"row change, RLS: own jobs only"| RT
  RT -->|"job status, or poll GET /api/jobs/ID"| U
  OPS -->|"UPDATE flags directly"| APS
```

### 1C. Change, data-release and deploy flow
```mermaid
flowchart LR
  ADM["super_admin in /agents"]
  HP["Build-step session<br/>(owner, CLAUDE.md)"]
  subgraph APP["Netlify Functions"]
    LEAD["Lead-agent turn, Opus 5.5:<br/>sees schema-validated summaries only"]
    AP["proposals-approve, sync:<br/>request guard as in 1B, allowlist.ts"]
    PRB["proposal-pr-background:<br/>allow-list and size caps again"]
    KS4{{"Kill switch check: proposals_enabled<br/>(order: per security decision)"}}
  end
  CP[("change_proposals:<br/>pending_review, approved, pr_open")]
  subgraph GHZ["GitHub - public repo"]
    BR["branch agent/PROPOSAL_ID"]
    PR["Pull request into main"]
    CIW["CI: build, unit, pgTAP, Playwright + axe,<br/>allow-list from main's copy, secret scan,<br/>citations, governance"]
    RS{"main ruleset:<br/>decision D, open"}
    MAIN["main"]
    PIPE2["pipeline.yml: fetch, process,<br/>QA, manifest with hashes"]
    REL["branch + PR:<br/>data/releases/VERSION + CURRENT"]
    ES["evidence-sync on push to main"]
  end
  NB["Netlify build of main: 15 credits"]
  CDN2["CDN production deploy,<br/>one-click rollback"]
  NOPRE["No Deploy Preview for any PR:<br/>decision E"]
  DB[("Supabase: dataset_versions, tract_metrics,<br/>sources and claims mirror")]
  LEAD -->|"files, diff, base_commit_sha"| CP
  CP -->|"diff shown: publishable key + JWT, RLS"| ADM
  ADM -->|"POST approve: Bearer JWT"| AP
  AP -->|"single guarded UPDATE: pending_review to approved"| CP
  AP -->|"proposal id + DISPATCH_SECRET, gets 202"| PRB
  PRB -->|"before any GitHub call"| KS4
  PRB -->|"blobs, tree with base_tree, commit, create ref: PAT"| BR
  PRB -->|"POST pulls: PAT"| PR
  PRB -->|"pr.create, PR url, status pr_open"| CP
  BR -->|"head branch"| PR
  PR -.->|"preview build suppressed"| NOPRE
  PR -->|"pull_request event: PAT trigger unverified"| CIW
  CIW -->|"status checks"| RS
  RS -->|"human review + merge"| MAIN
  HP -->|"git push to main today; D may require PRs"| MAIN
  MAIN -->|"Netlify GitHub integration"| NB
  NB -->|"atomic production deploy"| CDN2
  MAIN -->|"push event"| ES
  ES -->|"upsert mirror: sb_secret_ GitHub secret"| DB
  PIPE2 -->|"upsert candidate rows: sb_secret_"| DB
  PIPE2 -->|"workflow token opens PR"| REL
  REL -->|"pull_request event: token trigger unverified"| CIW
```

### 1D. Points the diagrams leave open (for Wave 2; not decided here)
1. **Where the kill switch is stored.** security-architecture.md §4 uses `app_settings` flags read on every request. `docs/BUILD-PLAN.md` step 12B asks for "a global kill switch environment variable". Netlify env values are fixed at deploy time (platform-limits.md), so an env-var switch only takes effect after a redeploy (15 credits). Vera (W1-T4) decides both this and whether the kill switch is checked before or after authentication. W2 records her decision in an ADR.
2. **Release bundle host: two ADRs conflict.** ADR-0002 and research-pipeline.md upload bundles to Supabase Storage. ADR-0010 is later and comes from an owner instruction: it keeps bundles in the repo or GitHub Releases and makes Storage opt-in. The diagrams follow ADR-0010. A superseding ADR needs the owner's approval, because a conflict between ADRs is one of my escalation rules.
3. **Current-release pointer.** It is either `data/releases/CURRENT` (ADR-0002) or `app_settings.current_data_release` (system-architecture.md §4). The diagrams show `CURRENT`; a W2 ADR decides.
4. **Source of truth for evidence.** The diagrams treat repo files as authoritative and the database as a read-only mirror loaded after merge. data-architecture.md principle 6 lets agents write draft rows into `sources` and `claims`. My proposal is that drafts go to `agent_job_artifacts` only.
5. **Where agent prompts live.** system-architecture.md §5 puts them in `src/agents/prompts/`, which is on the agent allow-list. BUILD-PLAN 12B loads `.claude/agents/` and `knowledge/`, which are owner-only. The choice decides whether agents can propose prompt changes.
6. **Syncing PR status back** (`pr_open` to `merged` or `closed`) is not specified. Options: poll `GET pulls/{n}` when the admin views a proposal, or use a GitHub webhook, which needs one more secret.
7. **Decision D affects build-step pushes.** A `main` ruleset that requires PRs would also block the direct pushes CLAUDE.md allows for build steps, unless the owner is on the bypass list. ADR-0001 asks for an empty bypass list.

### Components: dependencies, failure modes, tests
| Component | Depends on | Main failure modes | How to test (mocks labelled as mocked) |
|---|---|---|---|
| Browser PWA | CDN, Auth, sync functions, Postgres via RLS | No WebGL; stale release shown as current; UI hiding treated as security | Playwright on Chromium and WebKit + axe; table fallback with WebGL off; release date shown |
| Service worker + caches | CDN, release version id | Caches `/api/*` or auth responses; stale shell after deploy; storage eviction | Playwright offline reload; assert Cache Storage holds no `/api/` or auth URLs; version-bump test |
| CDN static assets | Netlify build of `main` | Bad deploy; CSP blocks the Supabase host; secret inlined into the bundle | Bundle grep for `sb_secret_`, `sk-ant-`, `github_pat_`; header test; rollback drill |
| Sync functions | Auth, Postgres, Claude, Netlify env | 60 s cut-off mid-stream; role read from JWT; kill switch skipped on one route | Non-admin token gets 401/403 on every endpoint; flag off means no Claude or GitHub call; mocked Supabase and Claude |
| agent-step-background | Queue, Claude, scholarly APIs | 15 min cut-off; Netlify retry repeats a step; budget overrun; injection via fetched text | Same `job_id + step` twice gives one effect; time-budget stop test; injected-document set (mocked Claude) |
| proposal-pr-background | change_proposals, GitHub PAT | Missing `base_tree` deletes files; duplicate PR; PAT expired; secondary rate limit | Mocked GitHub API + test repository; assert `base_tree` sent; 422 on existing ref handled |
| job-dispatcher (scheduled) | Queue, published deploy | Runs only on published deploys; 30 s overrun; dispatches while the switch is off | Unit test with mocked queue; production log check (24 h retention on Free) |
| Supabase Auth | SMTP (deferred to step 11), Google OAuth | Built-in sender allows 2 emails/hour; redirect URL mismatch | Sign-in e2e on the dev setup; redirect list checklist |
| Postgres + RLS | Free plan: 500 MB, pause after 1 idle week | Policy gap; growth; paused project; HTTP 402 over fair use; read-only at 95% disk | pgTAP policy tests; `pg_database_size` after each load (ADR-0010); restore-project runbook |
| PostGIS (`extensions`) | Postgres | Installed in `public` (advisor warning); heavy query on 500 MB RAM | Migration test checks the schema; `EXPLAIN` on `tracts_in_bbox` |
| Storage (opt-in) | Free: 1 GB, 50 MB per file | Upload over 50 MB fails; public bucket exposes drafts | Pre-upload size check in pipeline; bucket policy test |
| Job queue (`agent_jobs`) | Postgres, dispatcher | Lease never expires; double claim; runaway steps | Two concurrent `claim_job` sessions get different rows; `max_steps` and `max_attempts` tests |
| Kill switch | `app_settings`, every function | One path never reads it; flag cached; env-var variant needs redeploy | Per-function test: flag off, no Claude or GitHub call; SQL-editor drill |
| Evidence store + DB mirror | `build_bibliography.py`, `verify_citations.py`, evidence-sync | Mirror drifts from repo; agent writes bypass PR; Crossref contact (G, open) | `citations.yml` (exists); sync test: row counts and hashes match the repo files |
| Data pipeline (Actions) | Data APIs, GitHub secrets, 10 GB cache | 6 h job cap; API schema change; environment drift; key leaked into `request_urls` | `verify` job re-runs 5%; manifest schema check; grep manifests for `key=`, `sig=`, `token` |
| CI | Actions, checkers from the base branch | PR opened by PAT or workflow token may not trigger CI (unverified); PR edits its own workflow; secrets reach PR jobs | Open a PAT PR on a test repository and confirm checks report; assert `ci.yml` references no secrets |
| GitHub REST path | PAT acting as the owner | Expiry; same identity as merger, so required reviews cannot apply (ADR-0009) | Expiry reminder; dry run on a test repository |
| Human merge + ruleset | Decision D | Without a ruleset, a red PR can be merged | After D: try merging a failing test PR; expect a block |
| Netlify production deploy | Netlify GitHub integration, credits | 15 credits per deploy; overrun pauses all projects; env changes need redeploy | Credit alerts at 50/75/100%; rollback drill |
| Claude API | Key, $10 cap, ADR-0005 tiers | Cap reached returns HTTP 400; `stop_reason: "refusal"` (F); model retirement from 2027-09 | Contract tests with mocked responses for 400, refusal, `max_tokens`; budget stop test |

## 2. Folder layout
`[A]` = inside the initial agent-proposal allow-list (security-architecture.md §5; the final list is deferred to step 12B). `[D]` = always denied to agent proposals, or owner-only. "never" names what the folder must never contain. "exists" was checked with `ls` on 2026-12-10.
```text
climate-resilience-observatory/
  CLAUDE.md, README.md, .gitignore   exists    never: secrets, tokens, personal contact data
  .claude/  agents/ skills/ hooks/ settings.json   exists [D]  never: hand edits to agents/ (generated), settings.local.json
  .github/                           exists [D]  never: secrets in YAML; never writable by the agent PAT (no Workflows permission)
    CODEOWNERS                       exists
    workflows/citations.yml          exists
    workflows/ci.yml, pipeline.yml, evidence-sync.yml, migrate.yml   proposed  never: secrets in any pull_request job
  analysis/round_a/                  exists      never: person-level or identifiable health data
  data/                              exists
    raw/open-meteo/step10/           exists      never: raw responses in git (gitignored; only *.meta.json committed)
    regions/REGION.yaml              proposed [A]  never: code, keys, credentials in URLs
    releases/VERSION/ + CURRENT      proposed    never: rasters, raw scenes, unhashed files; size cap set in W2
  docs/                              exists
    STATUS.md, BUILD-PLAN.md, roster docs   exists  never: hand edits to generated roster docs
    architecture/ + decisions/       exists      never: a limit without source URL and date, or not marked "not verified"
    architecture/design-review.md    exists (this draft)
    plans/                           exists      never: decisions not recorded in an ADR or STATUS.md
    plans/design-review/             proposed (Kai saves Wave 1 sections)
    research/ _sources/ _claims/ samples/ audits/ interviews/   exists [A: *.md, _sources/*.json, _claims/*.csv]
                                                 never: copyrighted full text; hand edits to bibliography.json (generated)
    roster/                          exists [D]  never: edits without owner approval
    security/                        proposed (Vera, W1-T4, in parallel)  never: live secrets or working exploits
  knowledge/AGENT-ID/, _shared/      exists      never: secrets, unverified sources presented as verified
  scripts/                           exists [D]  never: credentials, network tokens
  pipeline/                          exists [D in phase 1]
    fetch/open_meteo_miami_step10.py exists      (moves under src/ at step 11, proposed)
    pyproject.toml, uv.lock          proposed    never: unpinned dependencies
    src/observatory_pipeline/        proposed    fetch, lst, census, aggregate, qa, publish; never: keys in code
    tests/                           proposed    never: live API calls unless labelled; fixtures marked as fixtures
  netlify.toml                       proposed [D]  never: secrets (functions cannot read them there anyway)
  netlify/functions/                 proposed [D]  never: secrets in code; work longer than the 60 s sync limit
    agents-chat.mts, jobs.mts, proposals-approve.mts, admin-kill-switch.mts   proposed
    agent-step-background.mts, proposal-pr-background.mts, job-dispatcher.mts   proposed
    _lib/ auth, killSwitch, rateLimit, allowlist, github, anthropic, audit   proposed
  supabase/migrations/, supabase/tests/ (pgTAP)   proposed [D]  never: tables before step 11; real user data or seeds
  src/                               proposed    never: any key except the URL and sb_publishable_ key
    content/                         proposed [A]
    agents/prompts/                  proposed [A]  (location disputed, see 1D item 5)
    map/, charts/, evidence/, agents/   proposed
  public/ manifest.webmanifest, icons/, _headers   proposed  never: a placeholder Supabase host in CSP at deploy
    sw.js                            proposed [D]  never: cache rules for /api/* or authenticated responses
  tests/e2e/, tests/unit/            proposed [A: new e2e tests only]  never: real credentials; unlabelled mocks
  package.json, lockfile             proposed [D]
```

---

**Summary:** Three Mermaid diagrams cover every component in the brief and label every edge with what crosses it. 1A shows the trust zones and where secrets live, 1B the request flows with four points where the kill switch is read, and 1C the PR, CI, merge, deploy and data-release path. The kill switch is shown as "(order: per security decision)" and left for Vera. The folder tree marks each path as exists or proposed, and the component table gives dependencies, failure modes and tests. Section 1D lists seven inconsistencies for Wave 2. One of them is a conflict between two ADRs (ADR-0002 vs ADR-0010 on where release bundles are hosted), which goes to the owner.

**Uncertainty and limits:**
- **Mermaid not rendered.** No renderer is installed here, and installing one needs network access. I only checked the structure with a script: subgraph/end pairs balance, all 83 edges have labels, and all quotes are balanced. The diagrams still need to be rendered on GitHub before they are screenshotted. 1B draws edges to and from a subgraph (`GUARD`); older Mermaid versions may not render that.
- **docs.github.com could not be fetched.** WebFetch failed with "host not resolvable" on 2026-12-10. As the tool instructed, I did not try other hosts, so nothing new was web-verified in this task. docs.github.com has to be allowed in the session's network settings before it can be fetched. All limits come from `platform-limits.md` (verified 2026-12-10).
- **GitHub behaviour still unverified:**
  - whether PRs opened by the PAT, or by the pipeline's workflow token, trigger `pull_request` CI. If they do not, the agent and data-release PRs never get status checks.
  - how Actions secrets reach same-repo PR jobs.
  - the permission needed to dispatch a workflow.
  - the GitHub file-size limits that would cap `data/releases/`.
- **Inputs from me, not from the specialists:** branch-deploy settings for `agent/*` (separate from Deploy Previews; Nico to confirm), Supabase Realtime Free-plan limits, and Netlify deploy-size limits are not in `platform-limits.md`. The env-var names `DISPATCH_SECRET`, the evidence-sync and migrate workflows, `admin-kill-switch.mts` and `_lib/killSwitch` are my proposals, not existing names.
- **No prompt injection** was found in anything I read.

**Files changed:** /home/user/climate-resilience-observatory/docs/architecture/design-review.md (new, draft; not committed or pushed).

**Needs review by:** Vera (security-engineer) and Kai (orchestrator), on the reconciled Wave 2 version.

**Decisions for the owner:**
- Listed, not decided: D (`main` ruleset), F (whether to retry when Claude refuses), G (Crossref contact address).
- New escalation, an ADR conflict: ADR-0002 hosts release bundles in Supabase Storage, while ADR-0010 keeps them in the repo or GitHub Releases with Storage opt-in. The owner needs to approve a superseding ADR in Wave 2. My recommendation is to follow ADR-0010.
- Related to D: a ruleset that requires PRs with an empty bypass list (ADR-0001) would also stop build-step pushes to `main`. The owner should decide both together.
