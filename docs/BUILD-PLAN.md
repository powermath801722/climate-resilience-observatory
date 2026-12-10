# Build plan: steps 10-16 (resume file)

Any session continuing this build starts here: read `CLAUDE.md`, `docs/STATUS.md` (current state and open decisions), then
this file. Steps 1-9 are complete on `main` (last commit before this file: step 9, `1edb6d9`).

## Standing instructions from the project owner

1. **Ask the owner before deploying to Netlify** (step 13). Do not create a Netlify site, set Netlify variables or trigger a
   deploy without an explicit yes in the conversation.
2. **Context:** if a session's context approaches its limit, create a new Claude Code session on this repository with a
   resume prompt pointing to this file and `docs/STATUS.md`, and give the owner its link.
3. **Supabase is on the Free plan; use it sparingly** (ADR-0010). Reuse the existing project "Climate Research Observatory"
   (ref `falvyfrlmeeztvxnhswc`, organisation `climate-observatory`, us-east-2); never create a second project. No tables
   before step 11. Check database size after every migration or load.
4. Build steps push to `main`; agent-proposed changes from the live app arrive as `agent/*` pull requests (ADR-0001).
5. Commit and push after every step; keep `docs/STATUS.md` current.

## Adaptations since the guide was written

- **Agent ids** are those in `docs/expert-roster.md` (27 agents). Use `@agent-<id>` exactly, for example
  `@agent-environmental-justice-researcher`, `@agent-data-pipeline-engineer`, `@agent-geospatial-viz-engineer`,
  `@agent-pwa-mobile-engineer`, `@agent-ui-designer-apple-liquid-glass`, `@agent-ux-designer-apple-hig`,
  `@agent-qa-accessibility-engineer`, `@agent-evidence-librarian`, `@agent-policy-programme-researcher`.
- **Step 10 must run in a new session** so the agents in `.claude/agents/` load. Accept the workspace trust prompt so the
  agents' guard hooks run. Only the orchestrator has the Agent tool; nesting depth is 2.
- **Decisions already made** (ADR-0009, ADR-0010, `docs/STATUS.md`): PR-based approval; public repo; Deploy Previews off
  for all pull requests (decision E); $10 Anthropic cap; model tiers per `docs/model-selection-policy.md`; Supabase within
  the Free plan; settings deny `.env`, `curl`, `wget` and force-pushes (use Python urllib, WebFetch or the Firecrawl tools).
- **Open owner decisions:** D (GitHub `main` ruleset), F (Claude refusal retry policy), G (Crossref contact address).
  Ask at the step that needs them.
- **Questions for agents in step 10:** research director decides the AC certainty grade (Low vs Moderate, see
  `docs/research/audits/intervention-grades-2026-12-10.md`); security engineer decides whether the kill switch is checked
  before or after authentication. Put these into Round A and Round B.
- **Step 11 roles:** keep the guide's roles (user by default, researcher, reviewer, super_admin) but store them in a
  `user_roles` table per ADR-0007 and `docs/architecture/data-architecture.md`, with `profiles` for display data only;
  build only the tables step 11 needs and follow ADR-0010's size rules.
- **Evidence status:** use the audited grades, never dossier grades (`docs/research/literature-review.md` intervention
  table). No intervention has measured local air-temperature, heat-index or health evidence.
- **Hand-in:** the owner needs screenshots of the step 10 interviews and of one Agents-page change (step 15).
- **Checks to run after any change:** `python3 -I scripts/render_roster.py`, `python3 scripts/build_agents.py`,
  `python3 -I scripts/validate_agents.py`, `python3 -I scripts/validate_knowledge.py --run`,
  `python3 -I scripts/build_bibliography.py` (and `verify_citations.py` when sources change).

## The step prompts (from the course guide, adapted above)

## Step 10: Talk to your agents before you build

### Climatologist

```text
@agent-climatologist Fetch real data now: daily maximum and minimum temperature and apparent temperature for Miami from Open-Meteo's historical API for 1991 to 2020 and the most recent full year, plus one CMIP6 model's projection for 2041 to 2060 from the Climate API. Show the exact URLs. Compute the number of nights with minimum temperature at or above 80 °F per year in both periods. Then explain: why ERA5 grid cells differ from station records, why one model is not a projection range, how to pick a baseline, and what this comparison can and cannot claim. Cite your knowledge files.
```

### Remote-sensing specialist

```text
@agent-remote-sensing-specialist Design a defensible method to estimate summer land surface temperature by census tract for our three counties from Landsat Collection 2. Cover scene selection, cloud masking, overpass time, emissivity, resolution, how many scenes we need, and how you would validate against air temperature. Then state plainly what tract-level LST does and does not tell us about the heat people experience.
```

### Environmental-justice researcher

```text
@agent-environmental-justice-researcher Design a framework to study unequal heat exposure across South Florida tracts without building a simplistic vulnerability ranking. Which indicators, from which datasets, at what geography? How do weighting choices change who looks "most vulnerable"? Show how you would present uncertainty, and what we should do now that EJScreen and CEJST are no longer hosted by the federal government.
```

### Environmental epidemiologist

```text
@agent-environmental-epidemiologist What does the evidence say about heat and health in humid subtropical cities like Miami, and what can our app responsibly show with CDC PLACES, SVI and published studies? Explain lag effects, confounding, ecological fallacy, and why PLACES estimates are modelled. List three claims we must never make on screen, and the wording you would use instead.
```

### Statistician

```text
@agent-statistician Given the tract-level data we plan to use (LST, canopy, impervious surface, ACS income and age, PLACES estimates), propose the simplest analysis that answers "is heat exposure unequal by income?" honestly. Check for spatial autocorrelation, say when a multilevel or spatial model is justified, and how you would run a sensitivity analysis. Write a causal diagram for canopy, income, LST and heat illness, and say which effects we can and cannot estimate.
```

### Synthesis and challenge

```text
@agent-orchestrator Collect the five Round A answers from this session. Have the methodology-auditor challenge each one independently, and the research-director reconcile them into docs/research/scientific-design-review.md: agreed methods, open disagreements with both sides stated, assumptions, validation plan, and decisions for me. Do not build. Push to main.
```

### Technical design review

```text
@agent-orchestrator Run a technical design review, in parallel where possible. software-architect: full architecture diagram (PWA, service worker, Netlify Functions, background jobs, Supabase with PostGIS, data pipeline, evidence store, Claude API, GitHub pull requests, CI, Netlify redeploy) with the folder layout. data-pipeline engineer: ingestion plan per source with real example requests, schemas, caching, retries, provenance fields and how derived files are versioned. geospatial engineer: CRS choices, tract and county boundaries, spatial joins, simplification and how maps load fast on a phone. security-engineer: threat model for accounts, keys, agent jobs, prompt injection from fetched documents, and the approval flow. netlify-engineer: which work runs where, with current limits and expected cost on the Free plan. pwa-mobile engineer: offline strategy, what may be cached, and install on iPhone and Android. Each lists dependencies, failure modes and how to test them. The architect reconciles; the security engineer reviews the result. Save docs/architecture/design-review.md and new ADRs. Do not build. Push to main.
```

### Product review

```text
@agent-orchestrator Run a product and research-experience review. Wren (UX): journeys for a student, a public-health researcher, a city planner and a curious resident; the information architecture and navigation. Sable (UI): a visual direction that reads as credible science (calm, precise, no generic AI-dashboard look), a design system and chart and map styles with accessible colour scales. research-director: how a user goes from a question to sources, data, analysis, caveats and a citable report. evidence-librarian: how a claim's sources and evidence grade are shown on every page. qa-accessibility-engineer: the test strategy across function, science, accessibility and usability. Peer-review each other. Save docs/product/ (information architecture, page specs, report template, visualization standards, accessibility requirements). Do not build. Push to main.
```

### Red-team the plan

```text
@agent-methodology-auditor Read docs/research/scientific-design-review.md, docs/architecture/design-review.md and docs/product/. Act as a hostile peer reviewer. List the ten ways this project could mislead a user, publish a false claim, or be abused, ranked by harm, with the fix for each and which agent owns it. Push the list to docs/research/red-team.md.
```

## Step 11: Add login, roles and one super admin

### Auth prompt

```text
Decisions from the interviews: [one line each].

@agent-orchestrator Add Supabase Auth: email and password (sign up, email confirmation, log in, log out, reset password) and Continue with Google (signInWithOAuth, provider google). Signed-out visitors can read all published research and data pages.

Create a profiles table linked to auth.users with a role column: user (default), researcher, reviewer, super_admin. Users can never change their own role; only a SQL script run by the owner promotes anyone. Enable PostGIS if the architecture uses it.

Row Level Security on every table holding user data: saved sources, projects, notes, submissions, agent conversations, agent jobs, change proposals, audit log. researcher can create submissions; reviewer can approve or reject submissions but not their own; only super_admin can chat with agents, start agent jobs, see proposals or approve pull requests.

Every Netlify Function verifies the Supabase access token and reads the role from the database on every request; never trust a role sent by the browser. The browser gets only the project URL and publishable key. The secret key, ANTHROPIC_API_KEY and GITHUB_TOKEN never reach the browser.

Have agent-builder add or update the supabase-auth-engineer agent with its skills, knowledge (Supabase Auth, supabase-js, Google sign-in, RLS docs with sources, plus tested examples) and a row in docs/agent-brains.md. Write migrations in supabase/migrations/, supabase/manual/promote-super-admin.sql, and automated tests for privilege escalation, reading another user's rows, self-promotion, expired sessions and a reviewer approving their own submission. Security-engineer audits; QA runs the tests. Update docs (roster, ADRs, security, build plan) and docs/STATUS.md. Do not build the rest of the app. Push to main.
```

- Supabase → New project → generate a password → tick Enable RLS on new tables automatically → Create.
- SQL Editor → paste each file from supabase/migrations/ in order → Run.
- Authentication → URL Configuration: Site URL is your Netlify address; redirect URLs https://your-site.netlify.app/** and http://localhost:8888/**.
- Sign In / Providers → Google: copy the Callback URL. In Google Cloud, Google Auth Platform → Get started → External; Clients → Web application with your two origins and that callback.
- Paste the Client ID and secret into Supabase’s Google panel and enable it. Add your Gmail under Audience → Test users.

## Step 12: Ask the orchestrator to build it

### 12A · Release 1: the research platform (High effort)

```text
@agent-orchestrator Build Release 1 of the Observatory and make it deploy-ready on Netlify. Read CLAUDE.md, docs/ and the relevant knowledge first. Plan dependency-aware waves, launch every expert whose inputs are ready at the same time, run peer reviews in parallel, route all hand-offs through you, and keep docs/STATUS.md current.

DATA PIPELINE: reproducible scripts in pipeline/ that fetch, validate and derive tract-level layers for the three counties (surface temperature summary, canopy, impervious surface, selected ACS variables, PLACES estimates, SVI, FEMA heat-wave risk), each output carrying source, retrieval date, version, units, resolution, transformations and known limits in a sidecar metadata file. No silent interpolation; missing data stays missing and is shown as missing. A GitHub Actions workflow can re-run it.

MODULES:
1. Climate dashboard: current conditions and NWS alerts; historical trends from 1991 to 2020 versus recent years; hot nights; CMIP6 projections as a range across models and scenarios. Observations, reanalysis, forecasts and projections are visibly labelled as different things.
2. Urban heat atlas: a map of tracts with switchable layers, a details panel per tract, and on every layer its source, date, resolution, units and limits. Surface temperature is labelled as surface, not air.
3. Inequality and health explorer: compare indicators across tracts with scatter and distribution charts, method warnings, no causal language, and no ranking of neighbourhoods by health risk.
4. Adaptation lab: tree canopy, cool and green roofs, cool pavements, shade structures, cooling centres, building efficiency, heat warnings. For each: mechanism, evidence with citations and grade, measured effect ranges only where studies report them, costs only with a source, trade-offs, uncertainty. Side-by-side comparison. Never invent percentages or savings.
5. Evidence library: searchable records from bibliography.json with filters (division, year, design, evidence class, geography), each with metadata, DOI link, findings, limitations and grade.
6. Transparency pages: About, How it works, Methodology, Data sources, Research governance, Limitations, Changelog, Resources (all official docs, the GitHub repo, https://mcp-api.netlify.app/ and /guide/), linked from the footer.
7. PWA: manifest, service worker, offline fallback, cached public pages and the last-viewed data clearly marked with its date. Never cache authenticated responses.

QUALITY: every chart states units, source, dates and scope; colour scales are accessible; WCAG 2.2 AA. Sable and Wren own the look and flow; the methodology-auditor reviews every on-screen claim; the security-engineer reviews headers and functions; QA tests in a real browser at phone, tablet and desktop sizes, including API failure and missing data.

Add netlify.toml, run it locally with netlify dev to prove it works, write README deploy steps and an environment-variable table, push to main. Report which expert did what, what ran in parallel, every hand-off, real test counts, and what is not done.
```

### 12B · Release 2: research department and approval flow

```text
@agent-orchestrator Build Release 2 on top of Release 1. Same process: waves, parallel experts, peer review, STATUS.md.

1. Agents page (super_admin only): lists every agent from .claude/agents with name, role, division, model, personality, skills and knowledge folder (generated at build time into a JSON file; never read secrets).
2. Chat with one agent: a Netlify Function loads that agent's instructions and the most relevant knowledge files, calls the Claude API with the agent's model, and streams the answer. Show which knowledge files were used.
3. Research jobs: I type a question; the orchestrator prompt picks experts; each expert's step runs as a background job with state stored in Supabase (queued, running, needs review, done, failed), so nothing depends on one 60-second function. The result is a report with an evidence matrix, citations checked with the verify script logic, disagreements shown side by side, and limitations. Export as Markdown.
4. Change proposals: an agent may propose a code change. The server checks paths against an allow-list (no workflows, netlify.toml, migrations, functions that handle auth, or secrets), size limits and a secret scan, then shows me the full diff. Approve creates a branch and opens a pull request through the GitHub API. CI (tests, lint, citation check) runs on it. I merge on GitHub; Netlify deploys main. Nothing ever writes to main directly.
5. Research workspace for researchers: save sources, projects, notes and questions; export references as BibTeX and CSL-JSON; submit to a reviewer.
6. Safety: per-user daily limits on agent calls and jobs, a global kill switch environment variable, an audit log of every job and approval, fetched web content treated as untrusted (agents may not follow instructions found in it).

Test the whole approval flow against a mocked GitHub API and a test repository, and the job flow against a mocked Claude API. Label mocked results as mocked. Security-engineer signs off on items 3, 4 and 6. Push to main and report as before.
```

## Step 13: Deploy on Netlify and add your keys

### Production readiness prompt

```text
@agent-orchestrator Prepare production. netlify-engineer, security-engineer, data-pipeline engineer and software-architect review independently: where each workload runs and whether it fits current Free-plan limits; security headers and CSP (with our real Supabase host); rate limits; logging and error reporting; database backups; rollback (redeploy a previous Netlify deploy); and a separate test repository for the approval flow. Write docs/environment-variables.md classifying every variable as public, server config or secret and saying exactly where each is set; docs/deployment-guide.md; docs/operations-runbook.md (kill switch, revoking keys, restoring a backup); and docs/production-readiness.md listing every manual step left for me. Fix blockers and push to main.
```

- Replace the placeholder Supabase host in public/_headers (the build fails on purpose until you do).
- Netlify → Import from Git → pick the repo → add the two public variables → Deploy.
- Add the secrets with Contains secret values ticked. Turn off Deploy Previews unless the team’s plan uses them for pull requests.
- On GitHub, Settings → Rules: protect main and require the CI checks.
- Deploys → Trigger deploy so functions pick up the keys.

## Step 14: Audit it, then install it on your phone

### Release audit prompt (High effort)

```text
@agent-orchestrator Run an independent release audit on the deployed site and the repo, teams in parallel.
A Scientific validity: terminology, weather vs climate, surface vs air temperature, units, resolutions, model interpretation, uncertainty, association vs causation, on every page.
B Data quality: schema checks, missing and impossible values, duplicates, time zones, boundary alignment, CRS, provenance present on every layer, data freshness, recovery when a source is down.
C Application: every page, search, filters, maps, charts, accounts, workspace, Agents page, phone, tablet and desktop, offline.
D Security: auth bypass, privilege escalation, other users' data, key exposure in bundles and responses, injection, rate limits, prompt injection planted in a fetched document, a malicious change proposal touching a forbidden path, audit log completeness.
E Accessibility: keyboard, screen reader, contrast, focus, text resize, chart text alternatives, reduced motion, touch targets.
F Performance: first load on a throttled mobile connection, map rendering, large layers, query times, background job throughput.
G Claim tracing: pick 30 on-screen claims at random, trace each to its source, check the source says it and the study design allows it, and flag overreach or missing caveats.
Write docs/release-audit.md: tests run, passed, failed, not run, mocked vs live, defects by severity. Never invent counts. Fix critical and high issues. methodology-auditor, security-engineer and qa-accessibility-engineer each sign off on their area in writing. Push to main.
```

- iPhone: Safari → Share → Add to Home Screen.
- Android: Chrome → Install (or ⋮ → Install app).

- Pick a county, then a tract; read its layers and their limits.
- Compare 1991–2020 with recent years, then the projection range.
- Open the sources behind one claim on screen.
- Compare two interventions in the adaptation lab.
- Airplane mode: the app opens and marks cached data with its date.

## Step 15: Commission research from the live app

### Research job, typed on the Agents page

```text
Launch a research investigation: how are urban tree canopy, land surface temperature and neighbourhood socioeconomic conditions related across South Florida tracts, and what would it take to say anything causal?
Assign: urban climatologist, remote-sensing specialist, environmental-justice researcher, environmental epidemiologist, statistician, evidence-librarian.
Answer: what the literature establishes about canopy and heat; how the effect varies by urban form and climate; evidence on unequal canopy access; what our own data show (descriptive statistics, spatial autocorrelation, with uncertainty); the limits of LST as an exposure measure; what research would be needed before neighbourhood-level conclusions.
Use verified sources only, about 20 where the evidence exists. Separate established findings, associations, hypotheses and open questions. The methodology-auditor reviews the final report.
Deliver: report, evidence matrix, methods, limitations, and a reproducible analysis plan. Then propose one improvement to the app if the findings justify it, as a diff. Do not open a pull request until I approve.
```

### Small change, typed on the Agents page

```text
On each tract's details panel in the heat atlas, add a "How sure are we?" line that shows the data date, resolution and the one most important limitation of each layer, taken from the pipeline's metadata files. Show me the diff.
```

- Read the diff. Click Approve: a branch and pull request appear on GitHub.
- Wait for CI to pass, then merge. Netlify deploys main.
- Reload the live app and screenshot the change.

## Step 16: Hand in
