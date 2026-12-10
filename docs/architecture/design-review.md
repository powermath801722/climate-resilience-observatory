# Technical design review (Step 10 Round B)

> **Status: revised after Wave 3 (Wave 4, the one revision).** Date: 2026-12-10. Reconciled by Rowan (software-architect),
> task W2-T1 of `docs/plans/2026-12-10-design-review-round-b.md`; revised in Wave 4 from four reviews: Vera
> (`docs/security/design-review-security-review-2026-12-10.md`, APPROVE WITH CONDITIONS, binding), Priya
> (`docs/plans/design-review/reviews/remote-sensing-specialist.md`), Sable (`.../reviews/ui-designer-apple-liquid-glass.md`)
> and Quinn (`.../reviews/qa-accessibility-engineer.md`). Every finding and what changed: section 12. Next: Vera
> re-checks; Kai reviews.
>
> **Section authors (Wave 1, saved verbatim in `docs/plans/design-review/<agent-id>.md`):**
> diagrams and folder layout: Rowan (`software-architect.md`); data pipeline: Dev (`data-pipeline-engineer.md`);
> geospatial: Juno (`geospatial-viz-engineer.md`); security and kill switch: Vera (`security-engineer.md`,
> `docs/security/kill-switch-decision-2026-12-10.md`, `docs/security/threat-model-2026-12-10.md`); where work runs and cost:
> Nico (`netlify-engineer.md`); PWA and offline: Pip (`pwa-mobile-engineer.md`).
>
> **Design only. Nothing here is built and no test has run.** Paths are marked `exists` (checked with `ls` on 2026-12-10)
> or `proposed`. Limits come from `platform-limits.md` (verified 2026-12-10). No web host could be reached in this round,
> so nothing was re-verified today (section 11).
>
> **Not reopened:** PR-based approval, public repository, Deploy Previews off for all PRs (decision E), $10 Anthropic
> cap, Supabase Free with no tables before step 11, model tiers. **Still open, not decided here:** D, F, G (section 10).

New ADRs from this review (all in `docs/architecture/decisions/`):

| ADR | Decision | Status |
|---|---|---|
| 0012 | Kill switch: `AGENTS_ENABLED` checked before authentication, fail-closed, AND the `app_settings` flags | Vera's decision, binding; confirmed faithful in Wave 3; omissions added in Wave 4 |
| 0013 | Release files served from the repo via Netlify, archived as GitHub Release assets (draft until merge); Storage opt-in | proposed, **owner to approve** (ADR conflict); no security objection with S3 |
| 0014 | `CURRENT` pointer; geometry per vintage; split pipeline jobs; `db-sync` after merge on `main` only; `tract_metrics` budget with LST uncertainty rows; provenance vocabulary; LST layer contract | proposed (revised W4) |
| 0015 | Switches before `claim_job`; HMAC tokens; no automatic resume with an `app_settings` trigger; dispatcher every 15 min; RPC grants | proposed (revised W4) |
| 0016 | Immutable full-content proposals; server-computed diff; approval bound to `diff_sha256`; allow-list by extension; prompts denied | proposed (revised W4) |
| 0017 | Agent and approval routes `super_admin` only; unknown roles denied; `public` scope; PR-status route; RPC grants; no Realtime yet | proposed (revised W4) |
| 0018 | PostGIS holds lookup-grade geometry; lookups report `near_boundary`; lookup RPCs the only `anon` RPCs | proposed |
| 0019 | Report citation pre-check in the worker; CI stays authoritative (base-branch checkers, `python3 -I`, read-only); no `workflow_dispatch` | proposed |

## 1. Diagrams

Three Mermaid diagrams. **1A** trust zones and where secrets live; **1B** request flows with the decided kill-switch order;
**1C** proposal, data-release and deploy flow. Legend: a subgraph is a trust zone or an ordered stage; `[[ ]]` is a
secret store; a hexagon is a kill-switch read point; dashed edges are configuration, secret injection or optional paths.
The browser never receives `sb_secret_`, `ANTHROPIC_API_KEY`, the GitHub token or `INVOCATION_HMAC_KEY`. **Corrected in
Wave 4 (Vera S1):** on Netlify Free those secrets are readable by the production build as well as by functions (scopes need
Pro); only the bundler's prefixed variables are inlined, and an in-build secret scan fails the deploy if a secret appears in
the output. Rendering was not checked (no Mermaid renderer here); render on GitHub before screenshotting.

### 1A. Context, trust zones and where secrets live

```mermaid
flowchart LR
  OWNER(("Owner = super_admin"))
  subgraph Z1["Z1 User device - UNTRUSTED"]
    PWA["Browser PWA<br/>table first, then map; evidence library; /agents"]
    SW["Service worker: default-deny allow-list"]
    CA[("Caches: shell per build, release per version,<br/>geometry per vintage, CURRENT, evidence JSON.<br/>Never /api/*, auth, Supabase, basemap or Range")]
  end
  subgraph Z2["Z2 Netlify - trusted code, holds secrets"]
    CDN["CDN, same origin: app shell, data/releases/VERSION,<br/>data/geometry/VINTAGE, data/releases/CURRENT"]
    FN["Sync functions, 60 s"]
    PUBF["Public proxies, scope public:<br/>NWS alerts and forecast, Open-Meteo forecast"]
    BGF["Background functions, 15 min"]
    SCF["Scheduled job-dispatcher<br/>every 15 min, 30 s cap"]
    NSEC[["Netlify env, available to builds and functions on Free,<br/>scopes need Pro; bundler exposes only prefixed variables:<br/>SUPABASE_SECRET_KEY, ANTHROPIC_API_KEY, GITHUB_TOKEN_AGENT,<br/>INVOCATION_HMAC_KEY; config: AGENTS_ENABLED"]]
    NPUB[["Netlify env, public by design, inlined at build:<br/>SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY"]]
  end
  subgraph Z3["Z3 Supabase Free, one project - RLS boundary"]
    AUTH["Auth"]
    PG[("Postgres + RLS: agent_jobs, change_proposals,<br/>audit_log, app_settings, user_roles, evidence mirror,<br/>dataset_versions, displayed tract_metrics only")]
    GIS[("PostGIS in schema extensions:<br/>lookup-grade tract geometry")]
    STO[("Storage: opt-in only, max 50 MB per file;<br/>unused by the pilot")]
  end
  subgraph Z4["Z4 Anthropic - output UNTRUSTED"]
    CL["Claude API: Opus, Sonnet, Haiku 5.5<br/>Console cap $10/month"]
  end
  subgraph Z5["Z5 Public web - content UNTRUSTED"]
    LIT["OpenAlex, Crossref,<br/>Europe PMC, PubMed"]
    DAT["Census, CDC, FEMA, NWS, NCEI,<br/>Open-Meteo, NASA POWER, Planetary Computer"]
  end
  subgraph Z6["Z6 GitHub - public repository"]
    REPO["Repo: main + agent/* + data release branches"]
    CI["CI on pull requests: no secrets, read-only token"]
    PIPE["pipeline.yml build job: read-only token, CENSUS_API_KEY;<br/>publish job: write token, no secrets"]
    SYNC["db-sync.yml on push to main only:<br/>verifies hashes, evidence mirror + release load"]
    RA[("GitHub Release assets data-VERSION:<br/>draft until the PR merges; Parquet layers, raw archive")]
    GSEC[["GitHub secrets in Environments, deployment branch main only:<br/>SUPABASE_SECRET_KEY for db-sync and migrate,<br/>CENSUS_API_KEY for the pipeline build job"]]
  end
  OWNER -->|"uses the app"| PWA
  PWA -->|"every fetch intercepted"| SW
  SW -->|"cache-first only for allow-listed public GETs"| CA
  SW -->|"HTTPS GET static assets"| CDN
  PWA -->|"sign-in with sb_publishable_ key"| AUTH
  AUTH -->|"JWT access + refresh token"| PWA
  PWA -->|"read published rows: publishable key + JWT, RLS"| PG
  PWA -->|"POST /api/*: Bearer JWT, never cached"| FN
  PWA -->|"GET /api/public/*: anonymous, rate-limited"| PUBF
  PUBF -->|"fixed hosts in code, validated params, no DB write"| DAT
  FN -->|"role, DB flags, enqueue, audit: sb_secret_"| PG
  FN -->|"job id + HMAC token, gets 202"| BGF
  SCF -->|"one RPC: flags + eligible jobs"| PG
  SCF -->|"job id + HMAC token"| BGF
  BGF -->|"claim_job after switch checks, checkpoint: sb_secret_"| PG
  FN -->|"short streamed turn: ANTHROPIC_API_KEY"| CL
  BGF -->|"Messages API: ANTHROPIC_API_KEY"| CL
  BGF -->|"read-only tool calls"| LIT
  BGF -->|"Git Data API + POST pulls: fine-grained PAT"| REPO
  REPO -->|"pull_request event"| CI
  OWNER -->|"reads CI, merges on GitHub"| REPO
  REPO -->|"push to main: Netlify build, 15 credits"| CDN
  REPO -->|"push to main"| SYNC
  SYNC -->|"upsert mirror, load release: sb_secret_"| PG
  PIPE -->|"HTTPS GET, key redacted in records"| DAT
  PIPE -->|"PR: release files + CURRENT bump"| REPO
  PIPE -->|"publish job: draft Release, archives with SHA-256"| RA
  PG -->|"same database, extensions schema"| GIS
  PIPE -.->|"only if a served file cannot live in the repo"| STO
  NSEC -.->|"runtime env"| FN
  NSEC -.->|"readable during the production build on Free;<br/>in-build secret scan fails the deploy"| CDN
  NSEC -.->|"present on Free, never imported"| PUBF
  NSEC -.->|"runtime env"| BGF
  NSEC -.->|"runtime env"| SCF
  NPUB -.->|"inlined into bundle at build"| CDN
  GSEC -.->|"only to jobs in a protected Environment"| SYNC
  GSEC -.->|"Census key, build job only"| PIPE
```

### 1B. Request flows and the decided kill-switch order (ADR-0012)

Order is Vera's decision, unchanged: environment switch first with no I/O, then authentication and role, then database
flags. Background functions: environment switch, invocation token, database flags, then claim. Both switches must allow.

```mermaid
flowchart TB
  U["Browser: any caller, signed in or not"]
  OPS(("Owner: Supabase SQL editor,<br/>Netlify UI"))
  subgraph SYNC["Sync function guard, in this order"]
    S0["0 Netlify config.rateLimit, platform"]
    S1{{"1 ENV_OK: AGENTS_ENABLED is exactly true<br/>no I/O; else 503 unavailable, same bytes for all"}}
    S2["2 Verify JWT server-side; else 401<br/>no audit row before this step passes"]
    S3["3 Role from user_roles; else 403"]
    S4{{"4 DB flags for the route scope,<br/>same RPC as step 3; else 503 disabled"}}
    S5["5 Per-user daily limit, atomic; else 429"]
    S6["6 Schema validation; else 400"]
  end
  subgraph WORK["Route handlers"]
    CH["agents-chat: stream, max 60 s"]
    JB["jobs: enqueue and status"]
    AP["proposals-approve: see 1C"]
  end
  ADM["admin-kill-switch: EXEMPT from step 1;<br/>bearer pre-filter + rateLimit, then JWT + super_admin;<br/>DB flags only, turning off always allowed"]
  EW{{"Egress wrappers anthropic.ts, github.ts:<br/>ENV_OK re-checked before every outbound call"}}
  subgraph BG["agent-step-background entry, in this order"]
    B1{{"1 ENV_OK; else return, no I/O"}}
    B2["2 HMAC token: constant-time, not expired,<br/>matches job and step; else return"]
    B3{{"3 DB flags; off: cancel job, audit, return"}}
    B4["4 claim_job: named job, expected step,<br/>skips jobs older than agents_resumed_at"]
    B5{{"5 Before every Claude call, fetch, GitHub write:<br/>re-read DB flags and budgets"}}
  end
  subgraph DSP["job-dispatcher every 15 min, ADR-0015"]
    D1{{"1 ENV_OK; else return"}}
    D2{{"2 One RPC: DB flags + eligible jobs +<br/>heartbeat; off or none: return"}}
    D3["3 Invoke worker per job with HMAC token"]
  end
  subgraph SB["Supabase"]
    APS[("app_settings: agents_enabled, proposals_enabled,<br/>agents_resumed_at, budgets, dispatcher_last_run_at")]
    Q[("agent_jobs: lease 14 min,<br/>max_attempts 3, max_steps 40")]
    AL[("audit_log: insert-only function")]
  end
  CL["Claude API - output untrusted"]
  LIT["Scholarly APIs - text untrusted"]
  U -->|"POST /api/*: Bearer JWT"| S0
  S0 -->|"under the IP limit"| S1
  S1 -->|"switch allows"| S2
  S2 -->|"valid token"| S3
  S3 -->|"super_admin, ADR-0017"| S4
  S4 -->|"read flags: sb_secret_"| APS
  S4 -->|"flags allow"| S5
  S5 -->|"under the user limit"| S6
  S6 -->|"chat turn"| CH
  S6 -->|"new job or status"| JB
  S6 -->|"approve"| AP
  CH -->|"model call"| EW
  EW -->|"ANTHROPIC_API_KEY"| CL
  CH -->|"SSE stream; a long turn becomes a job"| U
  JB -->|"insert queued + idempotency key"| Q
  JB -->|"job.enqueue"| AL
  JB -->|"job id + step + HMAC token"| B1
  B1 -->|"switch allows"| B2
  B2 -->|"token valid"| B3
  B3 -->|"read flags"| APS
  B3 -->|"flags allow"| B4
  B4 -->|"FOR UPDATE SKIP LOCKED"| Q
  B4 -->|"lease held"| B5
  B5 -->|"model call"| EW
  B5 -->|"read-only tools, delimited data + sha256"| LIT
  B5 -->|"checkpoint, usage, requeue or finish"| Q
  B5 -->|"next step: self-invoke with new token"| B1
  D1 -->|"switch allows"| D2
  D2 -->|"read flags and candidates"| APS
  D2 -->|"jobs eligible"| D3
  D3 -->|"job id + HMAC token"| B1
  U -->|"GET or POST /api/admin/kill-switch"| ADM
  ADM -->|"stop RPC: flags off + cancel jobs;<br/>resume RPC sets agents_resumed_at"| APS
  ADM -->|"kill_switch.on or off"| AL
  OPS -->|"SQL: admin_stop_agents or UPDATE;<br/>trigger cancels jobs or stamps agents_resumed_at"| APS
  OPS -->|"AGENTS_ENABLED=false + redeploy, 15 credits"| S1
```

### 1C. Proposal, data-release and deploy flow

```mermaid
flowchart LR
  ADM["super_admin in /agents"]
  HP["Build-step session<br/>(owner, CLAUDE.md)"]
  subgraph APP["Netlify Functions"]
    LEAD{{"Lead-agent turn, Opus 5.5: ENV_OK +<br/>proposals_enabled; schema-validated summaries only"}}
    AP["proposals-approve: 1B guard steps 0-6,<br/>allow-list re-run, bound UPDATE"]
    PR1{{"proposal-pr-background entry:<br/>ENV_OK, HMAC token, proposals flag"}}
    PR2["blobs, tree with base_tree, commit;<br/>recompute diff_sha256"]
    PR3{{"Switch re-check before ref"}}
    PR4{{"Switch re-check before PR"}}
  end
  CP[("change_proposals: immutable full content,<br/>server-computed diff, diff_sha256 at insert, secret-scanned")]
  subgraph GHZ["GitHub - public repo"]
    BR["branch agent/PROPOSAL_ID"]
    PR["Pull request into main"]
    CIW["CI: build, unit, pgTAP, Playwright + axe,<br/>allow-list and citations from main's copy,<br/>secret scan, release size and schema checks"]
    RS{"main ruleset:<br/>decision D, open"}
    MAIN["main"]
    PIPE2["pipeline.yml build job: fetch, process, QA,<br/>manifest with hashes; read-only token, no DB key"]
    PUB2["pipeline.yml publish job: no secrets,<br/>validates artifact, runs nothing from it"]
    REL["branch + PR: data/releases/VERSION<br/>+ CURRENT bump"]
    RA2[("Release assets data-VERSION")]
    DBS["db-sync.yml on push to main only,<br/>Environment branch main; verifies hashes"]
  end
  NB["Netlify build of main: 15 credits"]
  CDN2["CDN production deploy,<br/>one-click rollback"]
  NOPRE["No Deploy Preview for any PR (E);<br/>branch deploys: production only, owner to confirm"]
  DB[("Supabase: dataset_versions current,<br/>tract_metrics, evidence mirror")]
  LEAD -->|"files, base_commit_sha"| CP
  CP -->|"diff and diff_sha256 shown: publishable key + JWT, RLS"| ADM
  ADM -->|"POST approve with diff_sha256: Bearer JWT"| AP
  AP -->|"UPDATE WHERE pending_review AND diff_sha256 matches"| CP
  AP -->|"proposal id + HMAC token, gets 202"| PR1
  PR1 -->|"all allow"| PR2
  PR2 -->|"objects written: PAT"| PR3
  PR3 -->|"POST git/refs agent/ID, never force"| BR
  BR -->|"head branch"| PR4
  PR4 -->|"POST pulls: ids and rationale only"| PR
  PR -->|"pr_open; status later by polling"| CP
  PR -.->|"preview build suppressed"| NOPRE
  PR -->|"pull_request event: PAT trigger unverified"| CIW
  CIW -->|"status checks"| RS
  RS -->|"human review + merge"| MAIN
  HP -->|"git push to main today; D may require PRs"| MAIN
  PIPE2 -->|"workflow artifact"| PUB2
  PUB2 -->|"workflow token opens PR"| REL
  PUB2 -->|"draft Release: Parquet + raw archive, hashes in manifest"| RA2
  MAIN -->|"post-merge job publishes the draft"| RA2
  REL -->|"pull_request event: token trigger unverified"| CIW
  MAIN -->|"Netlify GitHub integration"| NB
  NB -->|"atomic production deploy"| CDN2
  MAIN -->|"push event"| DBS
  DBS -->|"load release, mirror evidence: sb_secret_"| DB
```

### 1D. Status of the Wave 1 open points

| # | Point (W1 section 1D) | Now |
|---|---|---|
| 1 | Where the kill switch is stored; before or after auth | Decided by Vera: both, env first (ADR-0012) |
| 2 | Release bundle host, ADR-0002 vs ADR-0010 | ADR-0013, proposed, owner to approve |
| 3 | Current-release pointer | ADR-0014: `CURRENT` on `main`; DB mirror after merge |
| 4 | Evidence source of truth | Proposal kept: repo files authoritative, database a mirror; agent drafts go to `agent_job_artifacts`, not `sources`/`claims`. Open for Kai and Miriam (it changes data-architecture principle 6) |
| 5 | Where agent prompts live | Open: owner decision 10 (step 12B). Until then `src/agents/prompts/**` is **denied** to proposals (Vera S7); TM-P6 controls apply if the owner later allows it |
| 6 | PR status sync | ADR-0016 item 6: poll on view, no webhook; route `GET /api/proposals/:id/pr-status` per ADR-0017 item 5 (Vera S6) |
| 7 | Decision D vs build-step pushes | Open, owner (section 10 item 1) |

## 2. Folder layout

`[A]` = inside the initial agent-proposal allow-list (security-architecture.md §5; final list at step 12B). `[D]` = always
denied to proposals or owner-only. "never" names what must never be there. Changes since Wave 1 are marked **new**.

```text
climate-resilience-observatory/
  CLAUDE.md, README.md, .gitignore          exists      never: secrets, tokens, personal contact data
  .claude/  agents/ skills/ hooks/ settings.json   exists [D]  never: hand edits to agents/ (generated)
  .github/                                  exists [D]  never: secrets in YAML; never writable by the agent PAT
    CODEOWNERS, workflows/citations.yml     exists
    workflows/ci.yml, migrate.yml           proposed  never: secrets in any pull_request job; checkers from base branch,
                                                        python3 -I, permissions contents: read (ADR-0019)
    workflows/pipeline.yml                  proposed  jobs build (read-only, CENSUS_API_KEY) and publish (write, no
                                                        secrets, draft Release) (ADR-0014 item 3, Vera S3)
    workflows/db-sync.yml                   proposed new  push to main only; Environment branch main only (Vera S2)
  analysis/round_a/                         exists      never: person-level or identifiable health data
  data/                                     exists
    raw/open-meteo/step10/                  exists      never: raw responses in git (only *.meta.json)
    regions/REGION.yaml                     proposed [A]  bbox, counties, vintages, tract_metrics.published[];
                                                        never: code, keys, credentials in URLs, any URL or host field (S11)
    geometry/VINTAGE/*.display.SHA8.geojson proposed new  immutable per geography vintage (ADR-0014)
    releases/VERSION/                       proposed    manifest.json, qa_report.json, README.md, layers/*.json,
                                                        layers/*.provenance.json; never: Parquet, rasters, files > 5 MB
    releases/CURRENT                        proposed    {"version", "manifest_sha256"}; changed only by a merged PR
  docs/                                     exists
    architecture/ + decisions/ (ADR-0001 to 0019)   exists   never: a limit without source and date or "not verified"
    plans/, plans/design-review/            exists      the six Wave 1 sections, verbatim
    security/                               exists new  Vera's decision and threat model; never: live secrets, exploits
    research/ ...                           exists [A: *.md, _sources/*.json, _claims/*.csv]  never: copyrighted full text
    roster/                                 exists [D]
  knowledge/                                exists      never: secrets, unverified sources presented as verified
  scripts/                                  exists [D]
  pipeline/                                 exists [D in phase 1]
    fetch/open_meteo_miami_step10.py        exists
    pyproject.toml, uv.lock                 proposed    never: unpinned dependencies
    src/observatory_pipeline/               proposed    fetch (one client, fetch_record), census, places, lst, aggregate,
                                                        qa, package, publish; never: keys in code or in request_url
    tests/                                  proposed    fixtures from docs/research/samples, labelled mock_
  netlify.toml                              proposed [D]  never: secrets
  netlify/functions/                        proposed [D]
    agents-chat, jobs, proposals-approve, proposal-pr-status, admin-kill-switch (.mts)   sync
    public-nws-alerts, public-nws-forecast, public-openmeteo-forecast (.mts) sync, scope public (ADR-0017 item 4)
    agent-step-background, proposal-pr-background (.mts)               background
    job-dispatcher.mts                      schedule */15 (ADR-0015)
    _lib/ killSwitch (parseAgentsEnabled), invocationToken, auth, rateLimit, allowlist,
          github, anthropic (egress wrappers), audit                    proposed
  supabase/migrations/, supabase/tests/     proposed [D]  never: tables before step 11
  src/                                      proposed    never: any key except URL and sb_publishable_; never AGENTS_ENABLED
    content/ [A: .md .txt .json .yaml .csv only, S1], agents/prompts/ [D until owner decision 10, S7],
    map/, charts/, evidence/, agents/
  public/ manifest.webmanifest, icons/, _headers, offline.html   proposed
    sw.js                                   proposed [D]  never: cache rules for /api/*, auth or Supabase
  tests/e2e/ (incl. offline/), tests/unit/ (incl. sw/), tests/perf/, tests/visual/
                                            proposed [A: new e2e files only]  never: real credentials, unlabelled mocks;
                                            never imported by the Netlify build (S1). Owner: Quinn. Geometry and data
                                            contract tests (Juno T1-T8) live in pipeline/tests/, not here (Q-3)
  package.json, lockfile                    proposed [D]
```

Not in the repository: Parquet layers and raw archives (GitHub Release assets, ADR-0013); Landsat scenes (never stored).

## 3. Data pipeline

Source: Dev, `docs/plans/design-review/data-pipeline-engineer.md` (full per-source tables there). Reviewers: Priya, Vera.

**Runner rule (ADR-0002).** Every bulk or historical pull runs in GitHub Actions `pipeline.yml` (monthly schedule and
`workflow_dispatch`). Netlify functions only proxy live NWS alerts and forecasts and Open-Meteo forecasts, as `public`-scope
functions under ADR-0017 item 4 (Vera S6: name allow-list, fixed hosts, validated parameters, no secret-bearing imports,
no database write). The agent worker
calls only the literature APIs. The browser never calls an upstream host and never holds a key.

**One fetch client.** Retry 429, 5xx and resets with exponential backoff (base 2 s, cap 60 s, full jitter, 5 attempts,
`Retry-After` wins); other statuses are permanent. Open-Meteo daily-quota 429 stops that source until the next run. A
redirect on a key-gated host is a hard failure (Census 302 to `missing_key.html`). Sequential per host.
`User-Agent: climate-observatory-research/0.1 (+CONTACT_URL)`, a project URL, never a personal email. Every request writes
a `fetch_record` (ADR-0014 item 6) with a redacted URL and a SHA-256 of the bytes as received.

| Source | Runner | Auth | Cache | Hard checks |
|---|---|---|---|---|
| Census ACS 5-year | Actions | `CENSUS_API_KEY` (owner action) | permanent per vintage | 302 = key missing; GEOID set equals geometry; `_M` paired with every `_E`; label "ACS 2020-2024", never "2024" |
| TIGER/Line, cartographic boundaries | Actions | none | per release, hash checked | vintage assert; 2020 tracts for ACS 2020-2024 |
| CDC PLACES (Socrata) | Actions | optional app token | per release; weekly last-modified check opens an issue | label "PLACES 2025 release", `data_year` separate; flags `model-based` |
| FEMA NRI, CDC SVI | Actions | none | per release; raw archived (only current NRI served upstream) | 301 = source moved; changed hash with same label = QA failure |
| NWS alerts, forecast | Netlify live proxy; alert archive in Actions every 3 days | none; `User-Agent` required | alerts 60 s, forecasts 15-60 min | both "Excessive" and "Extreme Heat" names; `/alerts` `start`/`end` **not verified** |
| NCEI ADS (CDO optional) | Actions | none (CDO token optional) | permanent after 2 weeks | station is a point, never painted on a tract |
| Open-Meteo ERA5, CMIP6 | Actions | none (non-commercial terms) | permanent after the delay window | `models=` always pinned, never `best_match`; ERA5 local days vs CMIP6 UTC days unresolved (climatologist) |
| NASA POWER | Actions | none | immutable once final | covariate only; kWh/m2/day never mixed with MJ/m2 |
| Landsat C2 L2 via Planetary Computer | Actions only, matrix by county | anonymous SAS, never logged, stripped from hrefs | composites keyed by sorted item-id hash; scenes never stored | LST is never air temperature; zero scenes is a flag, never 0 |
| OpenAlex, Crossref, Europe PMC, PubMed | agent worker | Crossref `mailto` and PubMed `email` empty by default (decision G) | 30 days | retraction via `update-to`/`relation` |

**Release contract (ADR-0013, ADR-0014).** Release id `YYYY.MM.N`, an atomic set of layers, append-only; a correction is a
new version that `supersedes` the old one. `pipeline.yml` has two jobs (Vera S3): `build` (read-only token,
`CENSUS_API_KEY`) fetches and processes; `publish` (contents and PR write, no secrets, runs nothing from the artifact)
validates the artifact, opens a PR with the served files and the `CURRENT` bump, and creates the `data-<version>` Release as
a draft, published after merge. After a human merge, `db-sync.yml` (push to `main` only, Environment branch `main` only,
hash-verified, schema-validated, parameterised inserts; Vera S2) loads the database. Every consumer checks the manifest
hashes (S12). **This differs from Dev's W1 design** (candidate rows upserted by the pipeline); Vera accepted it (finding
#13) subject to S2 and S3. Dev has not yet confirmed.

**Provenance additions (ADR-0014 item 6).** Dev's §0.3 gaps are accepted against `data-architecture.md` §2: the wider
`retrieval_method` vocabulary; per-layer `dataset_versions` columns (`release_version`, `source_version`,
`source_last_modified`, `licence`, `attribution`, `variable_kind`, `quantity_kind`, `spatial_support`, `geography_vintage`,
`status_flags[]`, and, new, a required `uncertainty_text`); sidecar `requested_coordinates`, `returned_coordinates`;
manifests and `fetch_record`s stay in the bundle, not Postgres. `checksum_scope` closes the trimmed-fixture hash gap and
gains `not_stored` for Landsat pixel reads. `variable_kind` is a controlled vocabulary (Priya M1): `observation`,
`satellite_retrieval`, `reanalysis_model_estimate`, `projection`, `survey_estimate`, `model_based_estimate`; LST is
`satellite_retrieval`, `quantity_kind = land_surface_temperature`, with Priya's RMSE wording as `uncertainty_text`.

**`tract_metrics` budget (ADR-0014 item 4).** Dev's estimate is 200k-300k rows per release if everything loads
(estimate, not measured). Decision: load only `tract_metrics.published[]`, keep two releases, budget 25 MB including
indexes, measured at step 11. **LST rows carry their uncertainty (Priya B1, blocking for LST):** each LST layer loads as
long-format rows `lst_mean_degC`, `lst_p90_degC`, `clear_frac`, `st_unc_mean_K`, `n_valid_px` per tract, each with
`n_obs`; no `lst_*` row loads without its `clear_frac` and `n_valid_px` rows (checked in `qa.py` and `db-sync`).

**LST zonal-statistics contract (point 4 in section 8): settled by Priya, 2026-12-10** (ADR-0014 item 8). Tract vectors
are transformed to the raster's native EPSG:32617; the LST raster is **not resampled** for any published tract statistic;
areas, `ALAND`/`AWATER` checks and area-weighted reporting use EPSG:5070; the NAD83 to WGS 84 datum transformation is
recorded in `processing_steps[]`. Dev's "zonal mean in EPSG:5070 (native EPSG:32617)" is retired. Resampling only for
hexagon/MAUP sensitivity grids and display. Method: coverage-fraction-weighted mean (primary) plus median, P90, SD;
`qa_pixel` bits 0-5 and 7, DN 0 null; static land mask as the denominator; at least 3 clear observations per pixel per
season and suppression below 50% valid land (proposals for Theo, with the `cdist` buffer and ST_QA cut-off). Also in
ADR-0014 item 8: per-item `proj:epsg` and grid asserts (m1); per-pixel compositing before aggregation, unique-date counts
(m2); the M2 field set; the M3 cache key; `single_season_snapshot` and `atmospheric_input_break` flags with no ranking
from one season (M4); observed overpass times in the label (M5); Tier 2 excluded by default (m3); vintage and
temporal-mismatch rules (m4); sensitivity run modes (m5).

**Open for others:** NWS archive `start`/`end` support (contract test first); STAC `updated`, asset ETag and `proj:epsg`
presence (contract test, Priya M3, m1; not verified); number of summers before an LST ranking, `cdist` buffer, ST_QA
cut-off (Theo); the 5% `verify` tolerance (Rowan with the statistician); ERA5 vs CMIP6 day definition
(climatologist); CMIP6 scenario (climatologist).

## 4. Geospatial

Source: Juno, `docs/plans/design-review/geospatial-viz-engineer.md`. Reviewers: Sable (approve with changes), Quinn
(revise). Wave 4 restores the encodings Sable found suppressed in reconciliation and adds Quinn's test design (section 9).

| Purpose | CRS | Where it is applied |
|---|---|---|
| Source TIGER/Line | EPSG:4269, recorded in provenance | pipeline |
| Storage and exchange (release files, `geographies`) | EPSG:4326 | pipeline, once |
| Display | EPSG:3857 inside MapLibre only | browser |
| Areas, buffers, multi-region default | EPSG:5070 | pipeline |
| Pilot Landsat zonal statistics | raster native EPSG:32617; vectors move, raster is not resampled (**settled by Priya**, section 3, ADR-0014 item 8) | pipeline |

**Boundaries.** Analysis geometry is TIGER/Line 2020-vintage tracts (full polygons with `ALAND`, `AWATER`). Display
geometry is the cartographic boundary file of the same vintage (shoreline-clipped). They join only by GEOID (11-character
string, never numeric); the build asserts identical GEOID sets. Water-only and low-population tracts are kept and flagged
(`no_land`, `small_population`). 2010-vintage layers need the relationship file with population allocation; the join
refuses a vintage mismatch without a declared crosswalk. The PLACES count 698 + 415 + 364 = 1,477 is a cross-check, not
the geometry count.

**Joins.** Raster to tract: exact pixel coverage fraction (primary), pixel-centre-in-polygon as a sensitivity check; masks
applied before aggregation; water excluded from the denominator (static land mask); suppressed below 50% valid land
(project convention).
Stations stay points and are never painted on tracts; coarse grids (ERA5, POWER, CMIP6) never join to tracts. Run-time
point lookups use PostGIS lookup geometry and report `near_boundary` (ADR-0018).

**Simplification.** Three products: analysis (exact, pipeline only), lookup (PostGIS, fine), display (static). Topology-
preserving, shared-arc simplification in a projected CRS; per-polygon Douglas-Peucker is not allowed. Tolerances and the
GeoJSON coordinate precision are set after tests T3 and T5 (proposals until then).

**Maximum zoom (Sable finding 3).** Rule: every zoom number in the map design and code is a **MapLibre zoom (512-px tiles)**.
Juno's derivation used 256-px Web Mercator tiles, whose numbers are one higher. Her proposal "z12-z13" sits next to that
256-px table, so in MapLibre numbers it reads as **`maxZoom` 11-12** (derived from her unverified ground-size constant: about
34 m and 17 m per screen pixel at 26° N); Juno confirms which scheme she meant, and T5 fixes the value. **Juno's answer
(step-10 follow-up, §12.6 U-4):** her figure was unlabelled; she proposes MapLibre `maxZoom` **12**, fallback 11, set by
T5 (highest zoom where display-to-analysis Hausdorff distance is at most 1 px). Sable and Wren confirm the cap. Past the cap the map
does not zoom further, and a short note says "Tract averages are not shown at finer scales." The gesture is not stopped
silently. The user is offered the table row and an address-free tract lookup (ADR-0018 RPC); how the user finds their own
tract is Wren's (information architecture). What would change the cap: Juno's T5 showing shapes that look wrong at it.

**Encodings for missing, suppressed and flagged tracts (Sable findings 1-2; tokens are Sable's).**

| State | Encoding | Legend | Panel and table |
|---|---|---|---|
| Suppressed, no value (LST below 50% valid land; `no_land`) | diagonal hatch on a neutral fill, token `suppressed-hatch`; hatch ink at least 3:1 against the neutral fill and adjacent class colours; never the lowest class colour | own row "insufficient data" | reason stated (`low_valid_fraction`, `no_land`) |
| Use with caution, value shown (ACS CV above 40%; `small_population` where the value is shown) | dot overlay on the data colour | own row, separate from the hatch row | reason stated (high CV, `small_population`) |
| Large sparse tracts (Everglades) | lighter outline weight, no added area emphasis; not hidden or shrunk | note "large area does not mean larger exposure" | n/a |

Two different rules (LST valid fraction, ACS CV) never share one visual state. In MapLibre the hatch is a `fill-pattern`
from a sprite image (MapLibre behaviour not verified; the sprite is a same-origin static file, and its CSP `img-src` entry
is Vera's). Which flags map to hatch vs dot is Sable's token work; the rule above (no value = hatch, value with reduced
reliability = dot) is hers.

**Legend card and LST label (Sable finding 4).** The full label "Land surface temperature (clear-sky, late-morning
overpass)" and the one-line caveat ("land surface temperature, clear-sky; not air temperature; area average, not an
individual's exposure") sit **in the legend card title**, so they travel with a screenshot; never tooltip-only or only in
"About". "LST" is spelled out at first use and read aloud as words. The unit is shown "°C" and read as "degrees Celsius".
The card subtitle carries the unit, the date range and the **observed** overpass time range from the sidecar
(`overpass_local_min`-`overpass_local_max`, Priya M5). Exact wording: Cyrus and Ingrid review before release.

**Colour scales (Sable findings 6, 7, 9; palettes are Sable's, placeholders until her token work).** Sequential for
magnitude (LST); diverging only around a midpoint named in the legend. No red-green; blue-orange diverging stays open until
a CVD simulation and Quinn's test. No alarm semantics for measurements. No bivariate or uncertainty-by-opacity fill in
release 1 (lighter reads as cooler); uncertainty fields stay in the panel and table. Adjacent classes are separated by a thin
neutral `tract-outline` (3:1 against both neighbours where possible); class ranges are stated as text in the legend; the
table carries every value. Quinn's 1.4.11 position (section 9.1) agrees. The tract panel opens by keyboard and touch, not
only on hover.

**Phone maps.** Table and text summary first, map as progressive enhancement; `maplibre-gl` loaded by dynamic import on the
map route; one GeoJSON source with `promoteId` on GEOID so switching layers never reloads geometry; layers loaded lazily.
Proposed first-view budgets (compressed): display geometry at most 300 KB, first layer metrics at most 50 KB; MapLibre bundle
size measured after the first build. PMTiles only when ADR-0003's trigger fires (size, block groups, rasters, or budget
exceeded); host is owner decision 8.

**Basemap (point 5).** Settled for the architecture: the map must work fully with **no basemap** (tract fill plus county
outlines and coast from our own geometry), and basemap tiles are **network-only, never cached, in v1**. **No basemap by
default** (Sable agrees). An opt-in streets layer is Sable's recommendation if Wren agrees on the orientation need: drawn
desaturated and low contrast, carrying no colour that implies data (green parks reading as "cool"), with an opaque
attribution control; glass panels over it are a test case. Vera approves any CSP host; no host or style is chosen. It goes
to the owner only if Wren disagrees. Diagram 1A no longer lists basemap tiles in the caches.

## 5. Security and kill switch

Source: Vera. Full text: `docs/security/kill-switch-decision-2026-12-10.md` (decision, binding) and
`docs/security/threat-model-2026-12-10.md` (assets A1-A11, boundaries B1-B8, threats TM-*). Recorded in ADR-0012. This
section is a summary; it does not restate the threat model.

**Kill switch (Vera's decision).** `AGENTS_ENABLED` is read first, before authentication, with no I/O, and allows only the
exact string `true`. It is combined with `app_settings.agents_enabled` / `proposals_enabled`: both must allow. The
database flags are read after the role check. Sync order, background entry order, dispatcher order, egress-wrapper
re-checks, identical `503` bytes, no audit rows before authentication, and no automatic resume are all part of the
decision (diagram 1B). The variable needs a redeploy (15 credits); the database flag is the fast switch. Runbook:
`deployment-architecture.md` §6; summary in `security-architecture.md` §4.

**Vera's new requirements and where they land.**

| Requirement | Where |
|---|---|
| HMAC invocation token with expiry; added to the secrets inventory | ADR-0015 item 2; `deployment-architecture.md` §3 (`INVOCATION_HMAC_KEY`) |
| Switches checked before `claim_job` | ADR-0012 item 7, ADR-0015 item 1 (amends ADR-0006) |
| `diff_sha256` binding at approval; immutable proposals | ADR-0016 (amends ADR-0001) |
| No `audit_log` rows before authentication | ADR-0012 item 6 |
| Role mismatch (researcher/reviewer vs editor/viewer) | ADR-0017: deny by default; owner decides roles |
| Netlify branch deploys "production branch only" (TM-F2) | Owner to confirm (section 10 item 6); default **not verified** |
| No-resume mechanism | ADR-0015 item 3 |
| Fetch-tool SSRF and size rules (TM-P4), summary-field smuggling (TM-P2), PR body (TM-P5), output rendering (TM-P3) | 12B acceptance tests, listed in `security-architecture.md` §8 (Ezra, Vera); PR body rule in ADR-0016 item 5 |

**Highest-severity open item.** TM-F1: until decision D enables a `main` ruleset, the owner's PAT can update `main`
directly and CI is advisory. With a ruleset, a PR whose checks never report cannot merge; without one, it can.

**Residual risks (Vera):** the owner's platform accounts are the root of trust; a human can merge a harmful allow-listed
change; an in-flight model call cannot be cancelled; the guard does not cover the main session. Added in Wave 3: until D,
CI is advisory and two credentials (the owner's PAT, the pipeline `publish` token) can write `main`; on Free every function,
including the anonymous `public` ones, runs with every secret in its environment; `db-sync` loads data derived from untrusted
sources with a powerful key.

**Conditions from Vera's review (Wave 3, binding; she blocks the named step if a condition is not written in before it).**
All are now written into the documents below; none is built and no test has run.

| Id | Severity | Condition (short) | Written into | Must be met before |
|---|---|---|---|---|
| S1 | High | Secrets readable by the build on Free: allow-list by extension; prompts as text data; in-build secret scan; `tests/**` never imported; diagram 1A and deployment §3 corrected | ADR-0016 item 7; `deployment-architecture.md` §3, §4; `security-architecture.md` §1, T2, §5; diagram 1A | matching 12B work (in-build scan: the first production build with secrets set). **Free vs Pro is an owner decision** (section 10) |
| S2 | High | `db-sync.yml`: push to `main` only; Environment branch `main`; read-only token; concurrency; hash checks; schema validation; lockfile before secret; least-privilege role if possible | ADR-0014 item 3 | the first `db-sync.yml` (within 12B-matching work at the latest) |
| S3 | High (Medium after D) | Pipeline split into `build` (read-only, Census key) and `publish` (write, no secrets); draft Release; Actions not a ruleset bypass actor | ADR-0014 item 3; ADR-0013 item 5 | `pipeline.yml` (within 12B-matching work at the latest) |
| S4 | High | RPC EXECUTE grants; `is_super_admin()` inside; `SECURITY DEFINER` with `search_path = ''`; pgTAP role matrix | ADR-0017 item 6; ADR-0015 item 6; ADR-0016 item 8; ADR-0018 item 4 | **step-11 migrations** |
| S5 | Medium | Full-content `files`; server-computed `diff_text`; `tests/e2e` new-only at insert and approval; mismatch test | ADR-0016 item 0 | 12B proposal code |
| S6 | Medium | `public` scope with its rules; PR-status route `super_admin`, GET, PR number from the row, state enum only | ADR-0017 items 1, 4, 5; ADR-0012 item 5; ADR-0016 item 6 | the first `public` function (12A or 12B); the PR-status route (12B) |
| S7 | Medium | `src/agents/prompts/**` denied until owner decision 10; TM-P6 controls if later allowed | ADR-0016 item 7; `security-architecture.md` §5; section 2 | 12B allow-list code |
| S8 | Medium | Threat-model rows TM-A3, A5, J7, K3, K8, K9, P2-P4, CI `permissions` and `python3 -I` given a home and status | `security-architecture.md` §8; ADR-0015 item 7; ADR-0017 item 7; ADR-0019 item 2; `deployment-architecture.md` §3 | the 12B security sign-off |
| S9 | Low | `app_settings` trigger (resume stamp, cancel on stop); runbook resume always calls `admin_resume_agents()` | ADR-0015 item 3; ADR-0012 item 10; `deployment-architecture.md` §6 | **step-11 migrations** |
| S10 | Low | Exempt endpoint: bearer pre-filter before Auth, `config.rateLimit`, no audit on failure | ADR-0012 item 9 | 12B `admin-kill-switch` |
| S11 | Low | Fetch client binds keys to fixed hosts in code; region YAML has no URL fields (schema test); note restored | ADR-0014 item 9; section 2 | the fetch client (12B-matching work at the latest) |
| S12 | Info | Every consumer of Release assets checks manifest hashes | ADR-0013 item 6; ADR-0014 item 3 | `db-sync.yml` and `verify` |

## 6. Where work runs and cost

Source: Nico, `docs/plans/design-review/netlify-engineer.md`. Reviewers: Vera, Rowan. Rates are from `platform-limits.md`
(verified 2026-12-10); docs.netlify.com did not resolve today.

| Workload | Runs on | Binding limit |
|---|---|---|
| App shell, release files, geometry | Netlify CDN, same origin | bandwidth 20 credits/GB, 2 credits per 10k requests |
| Agent chat | sync function, streamed | 60 s, 20 MB; longer turns become jobs |
| Research steps | background function, about 11-12 min per step | 15 min, 256 KB payload (ids only), retries at 1 and 2 min |
| Dispatcher | scheduled, `*/15` (ADR-0015) | 30 s, published deploys only |
| Proposal checks / PR creation | sync `proposals-approve` / background `proposal-pr-background` | 60 s / 15 min; pass `proposal_id` only |
| Citation check | CI (authoritative); worker pre-check (ADR-0019) | Actions 6 h/job |
| Data pipeline, scheduled refreshes | GitHub Actions | 6 h/job; $0 on a public repo |
| Auth | Supabase Auth | 2 built-in emails/hour; SMTP deferred to step 11 |

**Nico's credit estimate (inputs ASSUMED by Nico; rates PL; totals are arithmetic, not measurements).**

| Line | Low | Expected | High |
|---|---|---|---|
| Production deploys (n x 15) | 60 (4) | 120 (8) | 210 (14) |
| Dispatcher compute, every 5 min (0.3 / 1 / 5 s per run) | 7.2 | 24.0 | 120.0 |
| Dispatcher invocations as web requests (INFERRED) | 1.7 | 1.7 | 1.7 |
| Background steps | 1.7 | 26.7 | 110.0 |
| Chat (streaming) | 1.1 | 8.3 | 37.5 |
| Other sync functions | 0.2 | 2.8 | 27.8 |
| Bandwidth (visits x 2 MB, ASSUMED page weight) | 8.0 | 40.0 | 200.0 |
| Web requests (public) | 1.2 | 6.0 | 30.0 |
| **Total (share of 300)** | **81 (27%)** | **230 (77%)** | **737 (246%)** |

**After ADR-0015 (derived by Rowan from the same ASSUMED inputs):** the dispatcher at `*/15` is 2,880 runs: 2.4 / 8.0 /
40.0 credits compute plus 0.6 web requests. Totals become about **75 (25%) / 212 (71%) / 656 (219%)**. Expected stays
above the 50% alert and close to the 75% one; deploys remain the largest controllable line.

**Rules from this section:** batch merges and state the expected credit cost in PR bodies; one data release a month is
one deploy (ADR-0014); rotate all keys then redeploy once; the env-var switch costs 15 credits per flip and cannot be
used if the account is paused (INFERRED), so the database flag is the incident path; a build `ignore` rule for docs-only
merges only after Netlify confirms skipped builds cost 0 (not verified). Nico's proposed trigger for the Personal plan
(two weekly ledgers over 270 credits) is an owner spending decision (section 10).

## 7. PWA and offline

Source: Pip, `docs/plans/design-review/pwa-mobile-engineer.md`. Reviewers: Vera, Quinn.

**Caching rule (default deny).** The service worker stores only allow-listed public GETs; the first match wins:

| Class | Strategy | Cache |
|---|---|---|
| Non-GET; any `Authorization` header; Supabase origin; auth callbacks or token-bearing URLs; `/api/*`, `/.netlify/functions/*`, `/agents*`, `/admin*`; live NWS data; `Range` requests; opaque responses; basemap tiles; unknown URLs | network-only, never stored | none |
| App shell, hashed JS/CSS, offline page | precache, cache-first | `shell-<build>` |
| Fonts, icons, manifest | stale-while-revalidate | `static-<build>` |
| Evidence library JSON | stale-while-revalidate, 30 days | `public-content-<build>` |
| `data/releases/<version>/*` | cache-first, immutable | `release-<version>` |
| `data/geometry/<vintage>/*` (**new**, ADR-0014) | cache-first, immutable | `geo-<vintage>`, kept while a cached release names it |
| `data/releases/CURRENT` | network-first, 3 s timeout | `meta` |

A response is also refused if it has `Cache-Control: no-store` or `private`, `Set-Cookie`, `Vary: *`/`Authorization`/
`Cookie`, or a non-200 status. Functions send `Cache-Control: no-store` from code (`_headers` does not reach them).
Sign-out posts `PURGE_PRIVATE`; the shell is byte-identical for every user. Session storage on shared phones is Vera's
question (open).

**Labels offline.** The banner reads the cached `manifest.json`: "Offline. Showing saved data release `<version>`, built
`<date>`. Newer data may exist." The build date comes first, so a wrong device clock cannot corrupt it. Live layers say
"needs a connection"; a missing alert feed is never shown as an all-clear.

**Updates.** `sw.js` served `no-cache`; no automatic `skipWaiting`; a "Reload to update" prompt; `clients.claim()` only on
first install; atomic precache; a data release is offered separately and swapped only after every file in the manifest is
stored. A self-unregistering recovery `sw.js` is a runbook entry. Whether Netlify keeps old hashed assets after a deploy is
Nico's open question.

**Install.** iPhone: Share, then Add to Home Screen; `standalone` only; in-app instructions, never a dead Install button.
Android: manifest with 192 and 512 icons plus maskable, `start_url: "/map"`, `beforeinstallprompt` as an enhancement.
Store presence (TWA) out of scope.

**Offline test additions (Quinn Q-4; tests in section 9.1).** Service-worker tests run against a production build served
over localhost, never a dev server with HMR; the `geo-<vintage>` cache rule ("kept while a cached release names it") gets
its own unit test and joins F7, F10 and the purge test; a release download that fails halfway must not move the pointer;
"Save for offline" over 25 MB shows the size and asks to confirm; a storage-full error (`QuotaExceededError`) gives a
message the user can act on.

**Not promised:** offline vector tiles or basemap (v1), any storage quota or eviction behaviour (not verified; Pip's
measurement plan on real devices replaces numbers), precaching a release above 25 MB (proposal; "save on request" instead).

## 8. Reconciliation log

| # | Point | Positions (author) | Resolution | ADR | Still open? |
|---|---|---|---|---|---|
| 1 | Release-bundle host | ADR-0002, research-pipeline.md: Supabase Storage. ADR-0010: repo or GitHub Releases, Storage opt-in. Dev follows ADR-0010; Rowan flagged the conflict | Served files in repo via Netlify; archives as Release assets; Storage only if a served file cannot live in the repo | 0013 | **Yes: owner approves** |
| 2 | Current-release pointer | Dev: `CURRENT` via PR, then mirror to `app_settings`. system-architecture §4: `app_settings`. Nico: each release on `main` costs a deploy | `CURRENT` on `main` is the only truth; `app_settings.current_data_release` dropped; mirror is `dataset_versions.status`. One deploy per release accepted | 0014 | No |
| 3 | Release layout | Dev: `releases/<v>/geo/`. Juno: `geometry/<vintage>/`, immutable. Pip: cache keys follow layout | Juno's split; manifest names geometry and hash; SW adds `geo-<vintage>` | 0014 | No (Pip to confirm cache rules) |
| 4 | CRS for Landsat zonal statistics | Dev: "zonal mean in EPSG:5070 (native 32617)". Juno: vectors to 32617, no raster resampling | **Settled by Priya (W3):** vectors to EPSG:32617, no raster resampling for tract values, areas in 5070, datum step recorded; coverage-weighted mean primary; masks and suppression as in ADR-0014 item 8 | 0014 | No (thresholds: Theo) |
| 5 | Basemap caching | Rowan W1: basemap tiles cached. Pip: network-only in v1. Juno: no basemap by default | Map works with no basemap; basemap never cached in v1; **none by default** (Sable agrees, W3); opt-in streets if Wren agrees; CSP Vera's | none | Partly: Wren (owner only if Wren disagrees) |
| 6 | Dispatcher cadence | ADR-0006: every 5 min. Nico: 24 credits/month idle (up to 120); early exit or longer interval | Both: `*/15` and early exit in one RPC; ENV_OK first per Vera | 0015 | No |
| 7 | Report citation check | Nico: TypeScript port in the worker or `workflow_dispatch` | Worker pre-check (ids in mirror, DOIs resolved); CI stays authoritative; no `workflow_dispatch` (would widen the PAT) | 0019 | No (G open) |
| 8 | `tract_metrics` size | ADR-0010: "a few metrics". Dev: 200k-300k rows if all load | Only `published[]` metrics; two releases kept; 25 MB budget; measure at step 11 | 0014 | Measure at step 11 |
| 9 | ADR-0004 lookup on simplified geometry | Juno: finer lookup geometry (preferred) or boundary caveat | Both: lookup-grade geometry plus `near_boundary`; 20 MB budget; coarser tolerance if over | 0018 | Measure at step 11 |
| 10 | Provenance additions, `fetch_record` | Dev §0.2-0.3 vs data-architecture §2 | Accepted with placements: per-layer `dataset_versions` columns; sidecar fields; manifests and fetch records stay in the bundle | 0014 | Priya reviews |
| 11a | HMAC invocation secret | Vera: HMAC with expiry, in inventory. Rowan W1: static `DISPATCH_SECRET` | `INVOCATION_HMAC_KEY`, 5-min tokens bound to target and step | 0015 | No |
| 11b | Switches before `claim_job` | Vera vs ADR-0006 (claim first) | Vera's order | 0012, 0015 | No |
| 11c | `diff_sha256`, immutable proposals | Vera (TM-F3) | Hash at insert, trigger, bound UPDATE, worker recompute | 0016 | No |
| 11d | No audit rows before auth | Vera | Part of ADR-0012; single log line instead | 0012 | No |
| 11e | Role mismatch | Vera (TM-A4); data-architecture vs BUILD-PLAN 12B | Deny by default; only `super_admin` on agent routes | 0017 | **Yes: owner decides roles** |
| 11f | Branch deploys | Vera (TM-F2): production branch only | Listed for the owner; documented in deployment §1 | none | **Yes: owner confirms** |
| 12 | Unreachable docs hosts | All six sections | UNVERIFIED labels carried, none upgraded (section 11) | none | Yes: network access |
| 13 | Pipeline holding the DB key (found in reconciliation) | ADR-0002, Dev: pipeline upserts candidates | Load only after merge in `db-sync.yml`; Vera accepted it (W3) with S2 and S3 (pipeline split, draft Release) | 0013, 0014 | Dev to confirm |
| 14 | Role names (found in W4 revision, R-1) | BUILD-PLAN "Step 11 roles": user, researcher, reviewer, super_admin. data-architecture: super_admin, editor, viewer. ADR-0017 W2: researcher and reviewer "not created" | ADR-0017 revised: step 11 may create the owner's roles; none gains agent, approval, admin or RPC rights until an ADR lists it | 0017 | **Yes: owner decides roles** (section 10 item 9) |
| 15 | Single-season LST and table sorting (found in W4, U-1) | Priya M4: no rank, quantile or "hottest tracts" list from one season. Quinn Q-1: sortable table headers tested. Sable: class breaks hers | **Resolved** by the auditor's ruling 1 (`docs/research/audits/step10-rulings-2026-12-10.md`): see section 12.6, U-1 | 0014 item 8 | No for the rule (auditor ruled; Wren's dissent recorded); D15c stays an owner decision |

## 9. Dependencies, failure modes and tests

Nothing is built, so **no test has run**. "[mock]" means the external service is mocked and the result must be labelled
mocked; "live" means a real call recorded by Actions. Detailed lists: Vera's decision §7 (T1-T10), Juno §9 (T1-T15), Pip
§8 (F1-F10), Dev §13, Nico §6.

| Component | Depends on | Main failure modes | Test |
|---|---|---|---|
| Kill switch | env snapshot per deploy; `app_settings` | one route unchecked; check throws; variable changed without redeploy; rollback restores `true`; raw SQL resume skips the stamp | Vera T1 (parser), T2 matrix on local Supabase (zero Auth/DB/Anthropic/GitHub calls when env off; identical `503` bytes), T7 coverage (accepts `public` only for allow-listed names), T8 egress spy, T10 bundle grep plus the in-build scan (S1); S9 trigger tests; S10 malformed-bearer test makes zero Auth calls; manual (a)-(d) at step 13 |
| RPC grants (S4) | Postgres grants, Supabase API exposure | browser calls `claim_job` or an admin RPC directly | pgTAP: every RPC x {anon, every role, unknown role, `super_admin`} |
| Sync functions | Auth, Postgres, wrappers | role from JWT metadata; 60 s cut-off | non-admin and unknown role get 403 on every route (ADR-0017); slow upstream [mock] converts to job |
| Worker steps | queue, Claude, scholarly APIs | 15-min kill; retry repeats a step; budget overrun; injection via fetched text | same `job_id + step` twice gives one effect; Vera T4, T5 [mock]; token tests (expired, wrong step, replay); injected-document set [mock], live at 12B |
| Dispatcher | published deploy, RPC | dispatches while stopped; stale heartbeat | Vera T6; early-exit makes zero invocations; alert on `dispatcher_last_run_at` older than 30 min |
| No-resume | stop and resume RPCs | pre-stop job runs after resume | create job, stop, resume, expect no claim until re-queued |
| Proposal flow | `change_proposals`, PAT | edited after review; missing `base_tree`; duplicate PR; stray branch after stop | ADR-0016 tests; Vera T9 [mock]; assert `base_tree`; 422 handled; one live throwaway `agent/test-*` PR at 12B |
| CI and ruleset | Actions, decision D | PAT- or workflow-token PRs may not trigger CI (not verified); red PR mergeable without D | open a PAT PR on a test repo and confirm checks report; after D, try merging a failing PR |
| Pipeline fetch | upstream APIs | 5xx, quota, schema change, wrong key, key in URL | scripted 503/503/200 and 429 `Retry-After` [mock]; one parse test per saved sample [mock]; manifest grep for `key=`, `sig=`, `token`; one live call per source (live) |
| Release contract | pipeline, CI, `db-sync` | wrong vintage join; missing sidecar field; file over 5 MB; `db-sync` partial | GEOID set equality (Juno T6); sidecar schema in `qa.py`; CI size check; `db-sync` re-run idempotent on local Supabase |
| Reproducibility | lockfile, raw archive | outputs differ on re-run | `verify` job on a 5% sample; tolerance still undefined (Rowan with statistician) |
| Geometry | TIGER, simplification | slivers; dropped tracts; degrees used for area; axis swap | Juno T1-T3, T5, T6 |
| LST values | scale and offset | kelvin shown; off by 273.15; suppression wrong | Juno T8 fixture (scale 0.00341802, offset 149); 49% and 51% valid fixtures |
| Map on phone | MapLibre, WebGL | over budget; WebGL missing or lost; label missing; keyboard trap; focus hidden | Juno T10a size check, T10b throttled timing (lab proxy), T13 WebGL missing and lost, T14 labels + axe on states, Quinn's map keyboard and 1.4.11 tests (9.1) |
| Service worker | release layout, headers | private data cached; stale data unlabelled; bad update; half-downloaded release | Pip F1-F10 plus Quinn's Q-4 additions (9.1); production build on localhost; Chromium, and WebKit labelled "approximation" |
| Supabase | Free plan | pause after a week; 402 over fair use; read-only at 95% disk | size after every load recorded in STATUS; restore-project runbook |
| Netlify credits | deploys, compute, bandwidth | account-wide pause | weekly ledger; alerts at 50/75/100%; arithmetic checked against the dashboard after month one |
| Real devices | owner | iOS eviction, install, shared phone, VoiceOver, TalkBack, phone timing | Device matrix (9.1); every real-device row reported "not run" until the owner names devices and a human runs it |

### 9.1 Test design additions from Quinn's review (Wave 3)

Nothing here has run. Statements about Playwright (throttling through Chrome DevTools Protocol being Chromium-only,
`context.setOffline` scope, the `serviceWorkers: 'allow'` option), MapLibre (`idle`, `querySourceFeatures`,
`fill-pattern`) and the WCAG 2.2 text are Quinn's or Juno's recollection, **unverified** this session; they are confirmed
against official docs before they become requirements. Report columns for every suite: run, passed, failed, not run,
mocked; mocked tests and fixtures carry the `mock_` prefix in file and test names (Q-7.7).

**Where tests live (Q-3, Q-7.8).** Juno T1-T8 run on files and fixtures: unit and data-contract tests in
`pipeline/tests/` (Dev's suite). T10-T15 are browser tests in `tests/e2e/` (Quinn's folder); offline tests in
`tests/e2e/offline/*.spec.ts`; service-worker logic in `tests/unit/sw/*.test.mjs`; timing in `tests/perf/`.

**Thresholds: who sets them and when (Q-3).** A test without a threshold cannot fail; each placeholder names its setter.

| Test | Location | Assertion | Threshold | Set by | Set when |
|---|---|---|---|---|---|
| T1 areas | `pipeline/tests/` | tract land areas sum vs county and TIGER `ALAND`, in 5070 and 32617; fail on any area in degrees | synthetic square of known area: exact (relative 1e-9, floating point; proposal); real data: relative difference to be set | Juno proposes, Quinn ratifies | synthetic now; real after the first measured run (12A) |
| T2 axis and datum | `pipeline/tests/` | centroid inside county bbox; landmark fixture in its expected GEOID | exact (boolean) | fixed now | now |
| T3 topology | `pipeline/tests/` | each shared edge used by at most two polygons and identical on both sides; validity; union vs county symmetric-difference area | topology and validity exact; symmetric difference to be set | Juno, Quinn ratifies | after T3's first run (12A) |
| T3 snapshots | `tests/visual/` | screenshots at several MapLibre zooms, including hatch and dot overlays at the zoom cap (Sable) | **non-blocking artefact**; if ever compared, one browser and an explicit `maxDiffPixelRatio` | Quinn | n/a |
| T4 pixel rule | `pipeline/tests/` | coverage-weighted vs centre-in on synthetic rasters with known answers | a pixel exactly half-covered has weight 0.5; known-answer means exact (relative 1e-9); real-tract difference is a report, not a gate | fixed now | now |
| T5 simplification | `pipeline/tests/` | Hausdorff-type distance display vs analysis; per-tract area change; mis-assignment rate on display and lookup geometry | distance at most the stated tolerance (rule fixed now); area change and mis-assignment rate to be set | Juno, Quinn ratifies | after the first measured run (12A); lookup at step 11 |
| T6 GEOID sets | `pipeline/tests/` | set equality across analysis, display, lookup, metrics, table, both directions | exact | fixed now | now |
| T6 per zoom | `tests/e2e/` | every GEOID present at every displayed zoom via `querySourceFeatures` after the map's `idle` event (never `waitForTimeout`) | exact | fixed now | when the map route exists (12A) |
| T7 vintage | `pipeline/tests/` | join refuses a vintage mismatch without a crosswalk | exact | fixed now | now |
| T8 LST scale | `pipeline/tests/` | scale 0.00341802, offset 149, to °C; 49% valid suppressed, 51% shown | exact (relative 1e-9) | fixed now | now |
| T9 lookup edges | Supabase local | points on and near edges | to be set | Juno, Sol | step 11 |
| T10a sizes | CI script, no browser | compressed size per file vs section 4 budgets (300 KB geometry, 50 KB first metrics, 25 MB release, 1 MB shell; all proposals) | the budget values, once ratified; fails the build | Juno proposes, Quinn ratifies | before 12A merges its first release |
| T10b timing | `tests/perf/`, Chromium only | table-visible (`performance.mark` at first table row), map-ready, total blocking time; median of at least 5 runs with the spread | to be set after the first measurement; reported, never a phone result | Quinn | after the first 12A build |
| T11 Range | Actions | Range probe checklist | per checklist | Juno | decision 8 |
| T12, F5 tiles | `tests/e2e/` | 206 handling with the chosen host | **not runnable** until decision 8; any stand-in labelled mocked | Pip | decision 8 |
| T13 WebGL | `tests/e2e/` | context missing (`addInitScript` stub of `getContext` returning null, works in WebKit) and context lost (`WEBGL_lose_context`): table visible, message says the map is unavailable, focus not lost | exact | fixed now | 12A |
| T14 labels | `tests/e2e/` + unit | DOM contract (test ids or roles) for the five labels, unit, source, release, date, caveat, run on the map route and offline (F1); string test of "land surface temperature" and the read-aloud unit against a label fixture | exact | fixed now | 12A |
| T15 order | `tests/e2e/` | request interception: first table row visible before the `maplibre-gl` chunk request completes | exact (order) | fixed now | 12A |

**Throttle profile (Q-2).** One named profile, `phone-lab-proxy-v1`, in `tests/perf/`: Chromium only, through CDP
`Network.emulateNetworkConditions` with fixed values written in the test (proposal, ASSUMED, not a vendor preset:
download 400 kbps, upload 400 kbps, latency 400 ms; Quinn ratifies or replaces them before the first run) and
`Emulation.setCPUThrottlingRate` 4. Values are never "read at run time". CPU-throttled Chromium is a lab proxy and is never
reported as a phone result. T10 is split: **T10a** (sizes, CI, browser-independent, can fail the build) and **T10b**
(throttled timing, Chromium only, reported with its variance). WebKit gets the functional map test only.

**Map keyboard and 1.4.11 (Q-1).** Quinn's position, which Sable shares: 1.4.11 is not read as 3:1 between every pair of
adjacent sequential classes; every class must be distinguishable by something other than colour (value in the table and the
tract panel); legend swatches 3:1 against their background; tract outlines, selected-tract and focus outlines and the
hatch 3:1 against both neighbours. What would change it: the W3C Understanding document for 1.4.11 read the other way, or
a stricter owner bar. Tests, Chromium and WebKit:
1. Keyboard order: Tab reaches the map region, zoom and pan buttons, layer toggle and "view as table" in a logical order;
   Escape or Tab leaves the map (no trap); `toBeFocused()` plus `boundingBox()` show the focus ring is not hidden by a
   sticky header or sheet (2.4.7, 2.4.11).
2. Pan and zoom buttons as a single-pointer alternative to dragging (2.5.7): click, assert the view changed.
3. Target size: every control at least 24 x 24 CSS px at 320 px and 390 px viewports (2.5.8).
4. Contrast: legend swatch, outline and hatch contrast computed from palette tokens in a unit test; screenshot sampling of
   translucent glass panels at several map positions.
5. Tract selection by keyboard through the table (row to tract), with the selected tract announced; any screen-reader pass
   names the screen reader.
6. The table and text summary are the primary conformance path: every number on the map exists in the table (T6 extended
   to values); table caption, `th` scope, sortable-header buttons with accessible names and `aria-sort`; the table, not
   the map, provides the landmark and heading structure, and works without the map chunk (Q-7.2).

**Axe and manual WCAG 2.2 checks (Q-5).** axe runs on states, not only routes: map with panel open, offline banner, update
prompt, install help, suppressed-hatch legend, error state, 320 px reflow (1.4.10), 200% zoom, `prefers-reduced-motion`
and `forced-colors`. Any axe exclusion of the canvas states its reason in the test. There is no `wcag22a` tag (ADR-0008),
so a manual checklist covers 2.4.11, 2.5.7, 2.5.8, 3.2.6 (install help in the same relative position on every route),
3.3.7 and 3.3.8. A suppressed tract shows "insufficient data" with hatch, legend row and table row (1.4.1, Q-7.3).

**Offline additions (Q-4).**
1. `context.setOffline(true)` results in WebKit are labelled "approximation" until shown equal to Chromium; one extra test
   stops the preview server instead of emulating offline.
2. Service-worker tests use a production build on localhost and set `serviceWorkers: 'allow'` explicitly.
3. F3 update flow: two build directories behind a switchable static server; owner Pip, fixture in `tests/e2e/offline/`.
4. Offline banner: announced once through a `role="status"` or `aria-live="polite"` container injected after load; Tab
   through the page with the banner showing proves it hides no focused element (2.4.11).
5. A failed navigation with no cached route returns `/offline.html`; a failed `/api` call returns JSON with `no-store`.
6. F5 is not runnable until decision 8 (see T12 row).
7. Shell identical for two accounts: compared as HTTP response bytes, not hydrated DOM.
8. New: "Save for offline" over 25 MB shows the size and a confirm; a release download that fails halfway leaves the
   pointer unmoved; a stubbed `cache.put` throwing `QuotaExceededError` gives an actionable message (labelled mocked).
9. `geo-<vintage>` joins F7, F10 and the purge test, with a unit test of "kept while a cached release names it".
10. Pip's layer-6 check covers Cache Storage keys only; IndexedDB and localStorage are out of its scope and the sign-out
    purge is about caches (Q-7.6).

**Device matrix (Q-6).** Real-device rows are reported **"not run"** until the owner names the devices and a human runs
them. Proposed minimum (Quinn): one recent and one older iPhone with iOS versions recorded; one low-end and one mid-range
Android with Chrome versions; VoiceOver and TalkBack enabled. Owner decisions: section 10 item 17.

| Test | Emulation (Chromium/WebKit in CI) | Real device | Real-device status |
|---|---|---|---|
| Size budgets (T10a), GEOID, topology, units | yes (no browser or file-based) | no | n/a |
| Layout at 320, 360, 390, 430 px; reflow; 200% zoom; 24 px targets | first pass; viewport emulation is not a phone | spot-check one phone per OS | not run |
| Functional offline: banner, "No saved data", leak tests, update flow | yes, WebKit labelled "approximation" | one airplane-mode pass | not run |
| Timing (table-visible, map-ready, TBT) | lab proxy only (Chromium, `phone-lab-proxy-v1`) | **yes**, low-end Android | not run |
| WebGL context loss, memory pressure, thermal | no (T13 is a different test) | **yes**, low-end Android and an older iPhone | not run |
| iOS Add to Home Screen, standalone, `apple-touch-icon`, standalone detection | no | **yes**, iPhone | not run |
| Android WebAPK install, standalone launch, airplane mode | no (installability audit checks the manifest only) | **yes**, Chrome on Android | not run |
| Storage quota, eviction after idle, `navigator.storage.persist()` | no | **yes**, iPhone (installed and tab), Android | not run |
| Shared-phone sign-out and session storage | partly (cache and storage inspection) | **yes**, both OSes | not run |
| VoiceOver (map controls, table, banner, live status) | no | **yes**, iPhone | not run |
| TalkBack | no | **yes**, Android | not run |
| Safe areas, notch, dynamic island, on-screen keyboard, orientation | partly | **yes** | not run |

## 10. Decisions for the owner

Already decided, not reopened: PR-based approval; public repository; Deploy Previews off for all PRs (E); $10 Anthropic
cap; Supabase Free, no tables before step 11; model tiers. Nothing below is decided in this document.

1. **D, `main` ruleset (OPEN, highest open risk, TM-F1).** Options (a) empty bypass, build steps via PRs, (b) owner
   bypass, accepting that a leaked PAT can write `main` (bypass inheritance by the PAT not verified), (c) a GitHub App or
   machine account for agent and release PRs. Vera advises (a) or (c); whichever is chosen, GitHub Actions and the PAT
   identity must not be bypass actors, and a file-path rule on `.github/**` is worth considering. (c) also answers whether
   workflow-token PRs trigger CI (S3). Nico: it gates what deploys. Dev: the `CURRENT` PR is a real gate only with a
   ruleset. Rowan: an empty bypass list also blocks today's build-step pushes; decide both together.
2. **F, Claude refusal retry policy (OPEN).** Vera advises: never retry a refusal on another model; keep `waiting_review`
   and flag the fetched documents. Nico: a retry is a billed call. Dev: affects only the $10 cap.
3. **G, Crossref contact address (OPEN).** Vera advises a role address or empty; never a personal address in the repo.
   `CROSSREF_MAILTO` empty by default (ADR-0019).
4. **Netlify Free vs Pro for secret scopes (S1, escalated by Vera as an approval-flow bypass path; spending decision).**
   Either accept that on Free the production build holds every secret, with the extension allow-list (ADR-0016 item 7)
   and the in-build secret scan as the controls (Vera's recommended condition), or move to Pro for variable scopes
   (price per `deployment-architecture.md` §5, not re-verified today).
5. **Owner evidence (Vera):** Environment deployment-branch policies `main` only for `pipeline`, `db-sync` and `migrate`
   (S2); Netlify branch deploys set to "production branch only" (TM-F2; decision E covers previews, not branch deploys;
   the default is not verified); MFA on GitHub, Netlify, Supabase, Anthropic and Google.
6. **Approve ADR-0013** (bundle host; resolves ADR-0002 vs ADR-0010). Recommendation: approve. Vera has no objection now
   that the draft-release rule (item 5) is in it.
7. **MFA for `super_admin`: required or optional** (TM-A3). Vera recommends required. ADR-0015 needs at least a recent
   sign-in to resume.
8. **Accept or reject ADR-0014 to ADR-0019** (proposed; Vera re-checks Wave 4, Kai reviews).
9. **Roles (R-1).** The BUILD-PLAN keeps user, researcher, reviewer and super_admin; data-architecture has super_admin,
   editor and viewer. Decide the vocabulary and what each role may do (with Miriam and Sol). ADR-0017 lets step 11 create
   the roles but gives none of them agent, approval, admin or RPC rights until an ADR does.
10. **Decision 10, prompt location (step 12B).** Until decided, `src/agents/prompts/**` is denied to proposals (S7).
11. **Decision 8, tile host (deferred).** Not needed for the pilot (stay on GeoJSON). Range support is unverified.
12. **Netlify plan trigger** (Nico): move to Personal ($9/month) after two weekly ledgers project more than 270 credits.
    Spending change; ADR-0009 decision 5 stands until then.
13. **Other projects on the Netlify account?** One overrun pauses all of them (Nico).
14. **Basemap:** none by default (Sable agrees); opt-in streets goes to the owner only if Wren disagrees.
15. **Keys and access:** set `CENSUS_API_KEY` in the `pipeline` Environment (required); optional `NOAA_CDO_TOKEN`,
    `OPENALEX_API_KEY`, `SOCRATA_APP_TOKEN`; allow the docs hosts in the session network; add `docs.protomaps.com` and
    the data hosts to the roster allow-list (agent-builder proposes).
16. **Owner-only text** that conflicts with ADR-0012 (secure-development skill step 2; agent-console step-loop method):
    agent-builder proposes, owner applies.
17. **Real devices (Quinn Q-6).** Which devices exist for the pre-release check (minimum in section 9.1); whether a cloud
    device service is acceptable (cost and data handling, Vera reviews); and whether the Quality gate may be signed with
    real-device rows "not run". Quinn recommends: no for VoiceOver, iPhone install and low-end Android timing; yes with a
    labelled limitation for the rest at pilot.
18. **App-store presence** ever wanted (Pip, Quinn). Out of scope for v1.

## 11. What is unverified

No official documentation host resolved in this round (ENOTFOUND for docs.netlify.com, docs.github.com,
developer.mozilla.org, web.dev, maplibre.org, www.census.gov; two developer.apple.com pages returned 404). Every item below
keeps its UNVERIFIED label; none was upgraded in reconciliation.

- **Netlify:** whether a rollback restores old environment values; what triggers a background retry and which deploy it
  runs on; build duration; branch-deploy default; paused-account behaviour (can it still deploy?); GB-hour rounding and
  streaming metering; whether scheduled or rate-limited invocations count as web requests; minimum function memory;
  whether skipped builds cost credits; whether old hashed assets survive a deploy; cold-start size; Range support.
- **GitHub:** whether PRs opened by a PAT or by the workflow token trigger `pull_request` CI; whether a token inherits the
  owner's ruleset bypass; default Actions token permissions; secret-name prefix rules; fork secret handling; repository and
  Release asset size limits; permission for `workflow_dispatch`; the permission to create Releases from a workflow.
- **Supabase:** whether Realtime applies RLS to `agent_jobs`; Storage Range and CORS behaviour; Free overage behaviour
  beyond the 402 note.
- **Browser and PWA:** `Cache.put` with 206; synthesising 206 from a cached 200; Cache API handling of `no-store`;
  whether the SW sees `Cookie`; storage quotas, eviction and `persist()` on iOS and Android; MapLibre `worker-src blob:`
  and GeoJSON `tolerance` semantics; manifest content type; apple-touch-icon size; current Chrome fetch-handler criterion.
- **Data sources:** TIGER, NRI and SVI file URLs; Census numeric limits; NWS `/alerts` `start`/`end`; STAC ETag stability;
  ERA5 delay window and day definition; CMIP6 scenario; cartographic boundary resolutions; Florida State Plane EPSG code.
- **Numbers that are not measurements:** every size budget (5 MB per served file, 25 MB `tract_metrics`, 20 MB lookup
  geometry, 300 KB geometry, 50 KB metrics, 25 MB release, 1 MB shell), Nico's usage inputs and the derived credit totals,
  Dev's row estimates, and Vera's likelihood ratings.
- **Added in Wave 4 (from the reviews; none upgraded):**
  - Postgres and Supabase (Vera S4, from memory): new functions executable by `PUBLIC` by default; functions in exposed
    schemas reachable through the Supabase API; which JWT claim carries "recent sign-in"; whether a least-privilege
    Postgres role for `db-sync` is possible on Free (S2).
  - Netlify: whether `config.rateLimit` applies before the function starts (S10). Netlify Free scoping is **verified**
    (Netlify page read 2026-12-10, in `knowledge/security-engineer/docs/netlify-env-vars.md`): scopes need Pro.
  - GitHub: exact permissions to create a draft Release and open a PR from the `publish` job; whether workflow-token PRs
    trigger `pull_request` CI.
  - Landsat (Priya): STAC `updated` and ETag presence and stability; `proj:epsg` on every item; pixel-grid alignment across
    path/rows; SAS parameter names for the redaction scan; NAD83 vs WGS 84 magnitude (expected metre-scale, not measured).
  - Map and tests (Sable, Quinn): MapLibre `fill-pattern`, sprite and zoom semantics; the conversion of Juno's "z12-z13" to
    MapLibre zooms (depends on which scheme she meant); WCAG 2.2 text for 1.4.11; Playwright CDP throttling being
    Chromium-only, `setOffline` scope in WebKit, `serviceWorkers` option.
  - The `phone-lab-proxy-v1` network values and the 1e-9 floating tolerance are proposals, not standards.
- **Mermaid rendering** of sections 1A-1C was checked only structurally by script, not rendered.

No prompt-injection text was found in any input read for this reconciliation or for the Wave 4 revision.

## 12. Wave 4 revision record

One revision (Round B rule). Rowan, 2026-12-10. Inputs read in full: Vera's security review, Priya's, Sable's and Quinn's
reviews. Nothing was built, no test ran, no web page was fetched, nothing was committed. "Done" below means written into
the named document, not implemented.

### 12.1 Security engineer (Vera), binding

| Id | Change | Where |
|---|---|---|
| S1 | Diagram 1A and deployment §3 corrected ("available to builds and functions on Free, scopes need Pro; the bundler exposes only prefixed variables"); allow-list by extension (`src/content/**` text formats only; MDX, JS, TS, Svelte, JSX denied); prompts loaded as text, never imported; in-build secret scan that fails the deploy (prefixes, JWT pattern, exact secret values, never printed); `tests/**` never imported by the build; Free vs Pro listed as an owner decision, not decided | 1A; §2; §5 table; ADR-0016 item 7; `deployment-architecture.md` §3, §4; `security-architecture.md` §1, T2, §5; §10 item 4 |
| S2 | `db-sync.yml` trigger, Environment branch `main`, read-only token, concurrency, hash checks, schema validation, parameterised inserts, table limits, lockfile before secret, least-privilege role preference; Environment branch policies listed as owner evidence | ADR-0014 item 3; deployment §3; 1A, 1C; §10 item 5 |
| S3 | Pipeline split into `build` and `publish`; draft Release published after merge; Actions not a bypass actor | ADR-0014 item 3; ADR-0013 items 5, 6; 1A, 1C; §2; §3 |
| S4 | RPC grant rule, `is_super_admin()` inside, `SECURITY DEFINER` with `search_path = ''`, pgTAP role matrix; recent-sign-in claim for Sol; platform facts kept unverified | ADR-0017 item 6; ADR-0015 item 6; ADR-0016 item 8; ADR-0018 item 4; §9; §11. Gate: step-11 migrations |
| S5 | Full-content `files` only; server-computed `diff_text`; `tests/e2e` new-only at insert and approval; mismatch test | ADR-0016 item 0; `data-architecture.md` pending note; `security-architecture.md` §5 |
| S6 | Fourth scope `public` with Vera's rules; PR-status route added to ADR-0017 (`super_admin`, `proposals`, GET, PR number from the row, state enum only); token reader listed in the inventory | ADR-0017 items 1, 4, 5; ADR-0012 item 5 (pointer); ADR-0016 item 6; §2; §3; 1A; deployment §3 |
| S7 | `src/agents/prompts/**` denied until owner decision 10; TM-P6 controls if later allowed | ADR-0016 item 7; `security-architecture.md` §5; §1D row 5; §2; §10 item 10 |
| S8 | Traceability rows written with status and owner; TM-K3 ≤ 90 days and TM-K8 expiry column in the inventory; TM-J7 cap; TM-A5 Realtime rule; TM-P2/P3/P4 as 12B acceptance tests; CI `permissions: contents: read` and `python3 -I` | `security-architecture.md` §8; deployment §3; ADR-0015 item 7; ADR-0017 item 7; ADR-0019 item 2 |
| S9 | `app_settings` trigger (stamp on resume, cancel on stop, any write path); runbook resume always calls `admin_resume_agents()`; residual accepted | ADR-0015 item 3; ADR-0012 item 10; deployment §6; 1B. Gate: step-11 migrations |
| S10 | Bearer pre-filter before Auth, `config.rateLimit`, no audit on failure; rate-limit timing unverified | ADR-0012 item 9; 1B |
| S11 | Keys bound to fixed hosts in `pipeline/**`; schema test rejects URL fields in region files; the dropped W1 note restored | ADR-0014 item 9; §2 |
| S12 | Every consumer checks manifest hashes | ADR-0013 item 6; ADR-0014 item 3 |
| ADR-0012 omissions | "Turning a flag off is always allowed" (item 9); K13 4 KB variable limit (Consequences, deployment §3); 60 s stream bound and the single log line (item 6) | ADR-0012 |
| Architect's notes (a), (b) | Recorded as accepted with S9 and S10; Vera's one-checkpoint-RPC mitigation for my dissent adopted | ADR-0012 dissent; ADR-0015 item 3 |
| Build gates | Written per condition in the §5 table: S4, S9 before step-11 migrations; S1-S3, S5-S7, S10, S11 before the matching 12B work (S2, S3, S11 at the latest before their first workflow or client is written; S6 before the first `public` function, which may come in 12A); S8 before the 12B security sign-off | §5 |

### 12.2 Remote-sensing specialist (Priya)

| Id | Change | Where |
|---|---|---|
| CRS decision | Recorded as **settled**: vectors to EPSG:32617, no raster resampling for tract values, areas in 5070, datum step recorded; Dev's wording retired | §3; §4 CRS table; §8 row 4; ADR-0014 item 8 |
| B1 (blocking) | LST loads as long-format rows `lst_mean_degC`, `lst_p90_degC`, `clear_frac`, `st_unc_mean_K`, `n_valid_px` with `n_obs`; required `dataset_versions.uncertainty_text`; no `lst_*` row loads without `clear_frac` and `n_valid_px` (`qa.py` and `db-sync`). Chose her long-format option over new columns (reason in ADR-0014 Alternatives) | ADR-0014 item 4; §3; `data-architecture.md` note |
| M1 | `variable_kind` vocabulary with `satellite_retrieval`; `quantity_kind = land_surface_temperature`; unit label; her full RMSE wording with `[malakar2018-landsat-lst]` (id checked present in `bibliography.json`) | ADR-0014 item 6; §3 |
| M2 | Her field set with definitions; `coverage_frac` dropped; SD documented as pixel spread | ADR-0014 item 8 |
| M3 | Cache key on ids + `updated`/ETag (or "absent") + parameters + code commit + region config hash; live STAC contract test; reproducibility claim limited until it runs | ADR-0014 items 6, 8 |
| M4 | `n_seasons_in_composite`; flags `single_season_snapshot`, `atmospheric_input_break`; `qa.py` forbids rank, quantile or "hottest" lists from one season; number of summers open for Theo | ADR-0014 item 8; U-1 below |
| M5 | `overpass_local_min`, `overpass_local_max`, `time_zone` from items used; label uses observed range; generic wording retired from layer labels | ADR-0014 item 8; §4 legend card |
| m1 | `proj:epsg == 32617` and single-grid asserts; CRS, transform and "no resampling" in `processing_steps[]` | ADR-0014 item 8 |
| m2 | Per-pixel compositing before aggregation; county matrix partitions fetching only; unique-date counts | ADR-0014 item 8 |
| m3 | `landsat:collection_category` in `source_items[]`; Tier 2 excluded by default with the count recorded; `includes_tier2` flag | ADR-0014 items 6, 8 |
| m4 | LST vintage equals manifest vintage; `no_land` gets no land LST; 1,477 warns only; `period_start`, `period_end`, `temporal_mismatch` at later joins | ADR-0014 item 8 |
| m5 | Sensitivity run modes in `verify` (mean vs P90, centre vs coverage, MAUP to the statistician) | ADR-0014 item 8 |
| Accepted items | `checksum_scope = not_stored` added; SAS redaction parameters added for Vera to confirm | ADR-0014 item 6 |
| Not done here | Her method file step 9 and the skill text are hers (orchestrator follow-up). `data-quality-and-provenance.md` line 79 is not an architecture file (its owner updates it) | U-5, U-6 |

### 12.3 UI designer (Sable)

| Finding | Change | Where |
|---|---|---|
| 1 Suppressed vs caution | Hatch (`suppressed-hatch`, 3:1 ink) vs dot overlay restored; separate legend rows; reasons in panel and table; sprite and CSP noted | §4 encodings table |
| 2 Flag states | `no_land` never falls to the lowest class (hatch); value-with-caution flags get the dot; large sparse tracts get a lighter outline and the legend note | §4 encodings table |
| 3 Max zoom | Rule: MapLibre (512-px) zoom numbers; Juno's z12-z13 read as MapLibre 11-12 pending her confirmation and T5; no zoom past the cap, with a visible note, table row and address-free lookup (Wren) | §4; ADR-0018 item 4 |
| 4 LST label | Full label and caveat in the legend card title; "LST" spelled out; "°C" read as "degrees Celsius"; observed overpass range in the subtitle | §4 |
| 5 Basemap | None by default; opt-in streets only if Wren agrees, with her drawing rules; owner only if Wren disagrees | §4; §8 row 5; §10 item 14 |
| 6-9 | Adjacent-class outline rule, sequential vs diverging, no red-green, no opacity-for-uncertainty, keyboard and touch panel; snapshots of hatch and dot at the cap kept as non-blocking artefacts (Quinn: no pixel-diff gating) | §4; §9.1 T3 row |

### 12.4 QA (Quinn)

| Id | Change | Where |
|---|---|---|
| Q-1 | Six map keyboard, 2.5.7, 2.5.8, contrast, table-path tests; her 1.4.11 position recorded | §9.1 |
| Q-2 | Named profile `phone-lab-proxy-v1` with fixed values (proposal, Quinn ratifies); time metrics with median of at least 5 runs; T10a/T10b split; lab proxy never a phone result; T15 by request interception | §9.1 |
| Q-3 | Threshold / set by / set when table; exact synthetic values now; geometry assertions gate, screenshots do not; T1-T8 moved to `pipeline/tests/`; T6 browser part waits for `idle` | §9.1; §2 |
| Q-4 | Ten offline additions, including server-stop test, production build, F3 fixture, live region, failed half-download, 25 MB confirm, quota error, `geo-<vintage>` rule | §7; §9.1 |
| Q-5 | axe on states, `forced-colors`, reduced motion, canvas exclusion reason, manual 2.2 checklist | §9.1 |
| Q-6 | Device matrix with every real-device row "not run"; device list and gate question listed for the owner | §9.1; §10 item 17 |
| Q-7 | T13 mechanisms and lost context; no-JS-for-map table and landmarks; hatch UI test; DOM contract; label string test; storage scope; `mock_` naming and report columns; test file locations | §9.1 |

### 12.5 Found during the revision

| Id | Finding | Change |
|---|---|---|
| R-1 | ADR-0017 said `researcher` and `reviewer` "are not created", which contradicts the owner's BUILD-PLAN "Step 11 roles" | ADR-0017 revised: roles may be created; none gains rights until an ADR lists it; owner decision 9 |
| R-2 | Deployment §3 still listed `SUPABASE_SECRET_KEY` for the pipeline, which ADR-0014 had removed | Row corrected to `db-sync` and `migrate` Environments only |
| R-3 | Runbook stop step 2 said "functions scope", which Free cannot set | Reworded (UI or CLI, never `netlify.toml`) |
| R-4 | `security-architecture.md` §1 said "functions only" for the Anthropic key | Corrected per S1 |

### 12.6 Not resolved (both positions)

- **U-1. Single-season LST vs a sortable table and class breaks.** Priya (M4): no rank, quantile or "hottest tracts" list
  from a `single_season_snapshot` layer. Quinn (Q-1): the table has sortable headers with `aria-sort`, tested; Sable owns
  class breaks. A table sorted by LST is a ranking in effect, and quantile class breaks are named in Priya's rule.
  **My proposal, not decided:** for a snapshot layer, the LST column is not sortable (other columns stay sortable and
  tested), and class breaks are fixed-interval in °C, not quantiles. Needs Priya and Theo (rule), Quinn (does a
  non-sortable column meet her table test?) and Sable (classing). What would change my mind: Priya or Theo saying a
  user-initiated sort is not a published ranking.
- **U-2. Where Vera's `public` scope is authoritative. Closed (2026-12-10).** Vera amended her decision file:
  `docs/security/kill-switch-decision-2026-12-10.md` §1 item 5 now carries **Amendment A1** (`public` scope, T7 extended,
  header line), which matches ADR-0012 item 5 and ADR-0017 item 4 and keeps `exempt` as exactly `{admin-kill-switch}`
  (`docs/security/design-review-security-review-2026-12-10.md` §10.3). The decision file is authoritative for the rule.
- **U-3. Dev has not confirmed** finding #13, the pipeline split (S3) or B1's long-format load. Vera accepted #13; Priya
  accepted the placements.
- **U-4. Juno's zoom scheme.** I read "z12-z13" as 256-px numbers (MapLibre 11-12). If she meant MapLibre numbers, the cap
  is 12-13 and street-level precision is implied one level finer. Juno confirms; T5 decides.
- **U-5, U-6. Files outside my paths:** Priya's method file step 9 and skill text; `docs/research/data-quality-and-provenance.md`
  line 79 overpass wording. For the orchestrator to route.
- **U-7.** `docs/STATUS.md` still names `GITHUB_TOKEN` (TM-K9); Kai updates it.
- **Status of U-1, U-3, U-4 after step 10 (recorded 2026-12-10 by Rowan from the sources named):**
  - **U-1: resolved** by the methodology auditor's ruling 1 (`docs/research/audits/step10-rulings-2026-12-10.md`). A
    user-initiated sort is a published ordering, which answers my "what would change my mind". Default order is tract id
    on every layer (1a). No LST sort control unless D15c is adopted, V6 passed and V7 recorded; until D15c is decided,
    none (1b, fail closed). Never on a `single_season_snapshot` layer (1c). Where sorting is not offered, the header is
    plain text with an `aria-describedby` note (1d); other columns stay sortable and tested. Where offered: rank bands
    from the scene-bootstrap rank distribution, never interval overlap; tract id order within a band; no ordinal rank
    anywhere; a fixed note; downloads carry band, method and note, never a rank column (1e-1i). P07 block 7 follows the
    same rule (1j). Snapshot map classes are fixed-interval °C breaks, never quantiles (1k; Sable sets values). Quinn's
    S4 test changes accordingly (1l). Canopy and impervious sorting stays, with bands-never-overlap (1e-1i). Wren's
    dissent is recorded in the ruling. This matches my proposal and goes further (bands, gate); nothing here overrides it.
  - **U-3: answered** by Dev (`docs/plans/2026-12-10-step10-followup.md`): agrees with finding #13 (load only after
    merge by `db-sync`; idempotent re-run), the `build`/`publish` split (S3; `publish` re-checks the artifact hash;
    `qa.py` token scan), and B1's long-format LST rows (check in `qa.py` and `db-sync`; overpass time and scene count in
    the sidecar and `dataset_versions`; database size reported after each load). No code ran. Thresholds stay with Theo
    and Priya. Vera accepted the direction with conditions U1-U3 (§12.8), written into ADR-0014 item 3.
  - **U-4: answered** by Juno (same file). "z12-z13" was unlabelled. Cap: MapLibre `maxZoom` 12, fallback 11, by the
    1-px Hausdorff rule at T5, with the mis-assignment rate reported (about 17 m per pixel at z12, from the Web Mercator
    formula, not docs). Two-stroke boundary and 7 px ring feasible; label chips cannot be the only label carrier
    (collision hides them; T6), so the table stays the complete fallback. All MapLibre behaviour *unverified*. Open for
    Sable and Wren (cap, ring, chips) and Quinn (1.4.11 stroke contrast). Recorded in §4.

### 12.7 Step-10 follow-up (2026-12-10, Rowan)

| Item | Change | Where |
|---|---|---|
| ADR-0017 editorial | Item 2 pointed to "item 5" for RPCs; corrected to item 6 | ADR-0017 item 2 |
| `review_status` vocabulary | Added `ready`, `superseded`, `withdrawn` with a state and transition table matching the report template | `data-architecture.md` §1, §2, §2a, §5 |
| Auditor B1 (report template S10) | Publication RPCs, trigger rejecting public states from the secret key and agent jobs, pgTAP matrix; decision D as precondition for the PR-based publish path. Gate: step-11 migrations; reports at 12B | ADR-0020 (new, proposed); ADR-0017 item 6 pointer; `security-architecture.md` §8 |
| Red-team item 1 | Credit exhaustion during a heat event: NWS link-out in every alert state, offline and paused behaviour, credit alarm, heat-event rule, runbook; unverified Netlify behaviour marked | `deployment-architecture.md` §5, §7 |

### 12.8 Security review of the step-10 follow-up (Vera, 2026-12-10)

Source: `docs/security/step10-followup-review-2026-12-10.md`. Verdict: **approve with conditions**. Nothing is built and
no test ran; "written" means written into the named document. Every Supabase and PostgreSQL behaviour Vera cited is
*unverified* (from memory); the pgTAP and Playwright tests are the intended proof.

| Id | Condition or finding | Where written |
|---|---|---|
| F1 | "Cannot publish" overclaimed: stops secret-key **code paths** only; a deliberate key holder (R-a) and the owner's SQL editor (database owner, root of trust) are outside it | ADR-0020 Context, item 4, Consequences; `data-architecture.md` §1, §5; `security-architecture.md` §1, T15; `deployment-architecture.md` §6; `system-architecture.md` §7 |
| C1 | `user_roles` trigger: `super_admin` rows only by the migration owner role | ADR-0020 item 4; `data-architecture.md` §2a, §3, §5 |
| RC1 (re-check) | `super_admin` granted only by migration or the owner's SQL editor script, never an RPC; optional role RPC for other roles, own `NOLOGIN` owner, `audit_log`; pgTAP: no exposed migration-owner function writes `user_roles`. Gate: step-11 migrations | ADR-0007 header; ADR-0020 items 4-5; `data-architecture.md` §2a, §3, §5; `security-architecture.md` T15 |
| RC2 (re-check) | C1 and C4 trigger functions `SECURITY INVOKER`; pgTAP asserts `prosecdef = false`. Gate: step-11 migrations | ADR-0020 items 4-5; `data-architecture.md` §2a |
| C2 | `aal2` and a factor at least 7 days old for publication (owner confirms) | ADR-0020 item 3; §2a |
| C3 | `audit_log` per publication; weekly owner check against Auth logs; `withdraw_*` contains | ADR-0020 items 3, 8; §2a |
| C4 | RPCs owned by `NOLOGIN` `publication_owner`; trigger requires it; GUC marker dropped | ADR-0020 items 3, 4; §2a |
| C5 / F2 | `BEFORE DELETE`; `TRUNCATE` revoked; ownership, `ALTER TABLE`, `session_replication_role` and definer-dynamic-SQL pgTAP assertions | ADR-0020 items 4, 5; §2a, §5 |
| C6 / F3 | Reviewer's `content_sha256` bound at publication; content change returns `ready` to `in_review` | ADR-0020 items 3-5; §2, §2a |
| C7 / F4 | Per-table RPCs or a closed enum; no `EXECUTE` of caller text | ADR-0020 item 3; §2a |
| C8 / F5 | Only the browser calls publication RPCs; functions never forward user JWTs | ADR-0020 item 3; §2a |
| C9 | Recent sign-in from `amr` plus a live `auth.sessions` row, fail closed; Sol records claim names in ADR-0017 item 6 | ADR-0020 item 3; §2a |
| C10 | Enforcement line changes only after the extended suite ran in CI and Vera re-checked; it names what is not covered | ADR-0020 item 7; §2a |
| F6 | Supersede target: same table and logical key; UI shows it; audited | ADR-0020 items 3, 5; §2a |
| F7 | `reviewed_by`/`reviewed_at` only in the `publication_owner` context | ADR-0020 items 4, 5; §2, §2a |
| F8 | pgTAP enumerates `review_status` columns and asserts the trigger | ADR-0020 items 1, 5; §2a |
| F9 | Item 6 **blocked** until decision D plus a GitHub App or second code owner; published-reports path on the deny-list | ADR-0020 item 6; `security-architecture.md` §5, §6, §8 |
| Minor | `research-pipeline.md` §"Review" now names the RPCs | `research-pipeline.md` step 5 |
| D1 | Credit exhaustion as an attack; controls named | `deployment-architecture.md` §7; `security-architecture.md` T8, §8 |
| D2 | 45-credit reserve; "safety fix" includes security fixes and rotation; rotation at the provider during a pause | §7 items 5, runbook steps 3, 6 |
| D3 | NWS links fixed per county or zone at build time, never from a user point; `noopener noreferrer`; item 7 zone codes only, one `connect-src` host | §7 items 1, 7 |
| D4 | Dedicated Netlify account: owner MFA and its own alert address (owner evidence) | §7 item 6 |
| U1 | `build` emits artifact and manifest hashes as job outputs; `publish` verifies before reading | ADR-0014 item 3 |
| U2 | `db-sync` insert-only with hash compare, fail loudly, guarded flip; evidence rows `draft`/`ready` only | ADR-0014 item 3; ADR-0020 item 6; §2a |
| U3 | Token scan over every text file, exact and URL-encoded key value | ADR-0014 item 3 |
| Item 10 | **Recommendation, not decided** (owner decision; IA decision 2): Option A, no typed text or point leaves the device; browser gazetteer, map tap and opt-in geolocation resolve to a tract locally; no street geocoding; `tracts_containing` optional and, if kept, `POST` only, `STABLE`, no input echo. Typed text never in URLs, storage, logs or requests; only the GEOID in URLs and share links. Function logs hold route, status, duration and request id only. Option B (street geocoder) only after Vera reviews retention terms. Eight tests (Playwright sentinel, URL, storage, service worker, logger, pgTAP, CSP, manual log search), gate 12A, none written. **Gates (RC3):** (1) all eight tests pass before the P09 privacy copy ships; (2) Wren writes the privacy line only from what those tests verified (nothing about platform logs until test 8 is recorded). ADR-0018 item 4 is amended only after the owner decides | here only (pending owner decision) |

**Open owner decisions from this review (not decided here):** item 10 Option A or B; F9 GitHub App or second code owner
(otherwise P2(b) only); C2 MFA required for publication and the window N; D2 credit reserve.
