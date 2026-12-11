# Status

Updated 2026-12-11 (step 12A, Release 1 built; not deployed).

| Guide step | State | Where |
|---|---|---|
| 2 Idea and APIs | Done | `docs/api-selection.md` |
| 3 GitHub repository | Done | github.com/powermath801722/climate-resilience-observatory |
| 4 Claude Code | Done | this session |
| 5A Scientific research | Done: 14 dossiers, 401 sources, 395 claims | `docs/research/` |
| 5B Data and architecture | Done: data inventory, 20 live samples, architecture, 8 ADRs | `docs/research/`, `docs/architecture/` |
| 5C Citation verification | Done: 369 verified, 0 invalid, 0 retracted | `docs/research/citation-audit.md` |
| 6 Expert roster | Done: 27 agents, 37 skills, two independent critiques applied | `docs/expert-roster.md`, `docs/roster/roster.json` |
| 7 Agents and skills | Done: 27 agents, 37 skills, guard hook, validator; three independent reviews applied | `.claude/`, `CLAUDE.md`, ADR-0011 |
| 8 Knowledge folders | Done: 27 folders + shared glossary, 59 examples (31 runnable, all reproduce), audited intervention grades, cross-review applied | `knowledge/`, `knowledge/COVERAGE.md`, `docs/research/audits/` |
| 9 Brains and personalities | Done: model IDs verified; 7 Opus (high), 20 Sonnet (10 high, 10 medium); personalities written for independence | `docs/agent-brains.md`, `docs/agent-personalities.md`, `docs/model-selection-policy.md` |
| 10 Interviews | Done: rounds A, B, C and red team; every output independently reviewed, one revision each, all blocks cleared on re-check. Nothing built | `docs/research/interviews/round-a/`, `docs/research/scientific-design-review.md`, `docs/architecture/design-review.md`, ADR-0012..0019, `docs/product/`, `docs/qa/`, `design/`, `docs/research/audits/red-team.md` |
| 11 Login and roles | Done: migrations applied to the live Supabase project on 2026-12-10 with the owner's approval; live smoke test passed; full suite on the real stack (K1) still to do | `supabase/`, `src/auth/`, `netlify/functions/_auth/`, `tests/auth/`, `docs/security/step11-security-review-2026-12-10.md`, `docs/qa/step11-test-report-2026-12-10.md` |
| 12A Release 1 | Built, reviewed and pushed; **not deployed** (waits for the owner's go). Scientific release blocked only by owner decisions A1, A2, A3/D1, A6 | `src/`, `pipeline/`, `netlify/`, `public/`, `docs/research/app-content/`, reviews listed in the step 12A record below |
| 12B Release 2 | Next: waits for the owner's go | `docs/BUILD-PLAN.md` |

## Step 6 review record

- Draft (26 agents) critiqued independently by a research-director pass and a methodology-auditor pass.
- Methodology audit found 7 reciprocal review loops, missing statistician review on 6 science agents, shell plus web
  access on all 11 scientists, self-approval paths (research director, agent-builder, evidence librarian). All fixed and
  now enforced by `scripts/render_roster.py`, which was negative-tested against five deliberate violations.
- Research-director critique found Tier-1 gaps 1 and 5 unowned and two overloaded merged roles. Fixed: urban climatologist
  owns the air-temperature and heat-index layers; a new policy-programme researcher owns programme evaluation and the case
  study; environmental economist split out; five skills added (economic evaluation, in-situ sensing, health-data governance,
  census survey data, qualitative and community evidence).
- Not adopted: merging the UI and UX designers (the assignment requires both); the roster is 27 instead.
- Accepted trade-off: the methodology auditor reviews 13 agents. Mitigated by the statistician signing off purely numeric
  claims with a 20% auditor re-check; the audit queue will be tracked here.
- Not yet technically enforced: per-agent file limits (CI path guard with `Agent-Id:` trailers, step 12) and the WebFetch
  domain allow-list (`.claude/settings.json`, step 7). CODEOWNERS takes effect once `main` requires code-owner review.

## Step 7 review record

- Agent-builder audit: all agents load; heaviest preloads about 600 lines of skills. Fixed contradictory push rule,
  agent-builder description, parallel-wave wording, self-references, competing descriptions, duplicated rules; renamed
  `claude-api` skill to `observatory-claude-api` (name clashed with the built-in skill).
- Security review: fixed backslash-userinfo URL bypass, loose path prefixes reaching `.github/`, skills writable by an
  agent with web access, guard failing open on malformed input, CI base-copy truncation and module shadowing. Each is now a
  permanent test (31 guard tests).
- Research-director review: removed web pulls from no-web agents, separated claim `confidence` from GRADE certainty, gave
  the statistician the DLNM template and claim rules, added index-construction guidance, fixed a Shanghai finding stated as
  South Florida, expanded 29 short citations to verified ids, marked intervention grades provisional until step 8.
- Waiting on the owner: guard for the main session, stricter deny rules, CLAUDE.md wording, GitHub ruleset (below).

## Step 8 review record

- Six knowledge writers built 27 folders; `scripts/validate_knowledge.py --run` re-runs every example in CI.
- Methodology-auditor re-grade of the 10 interventions by outcome (`docs/research/audits/intervention-grades-2026-12-10.md`):
  most provisional grades fell; no intervention has local air-temperature, heat-index or health evidence.
- Three cross-reviews (roster roles, no reciprocal pairs) found about 60 issues, mostly grades written before the audit; all
  applied (`docs/research/audits/knowledge-cross-review-2026-12-10.md`). Root-cause fixes in owner-only docs: Landsat
  overpass time, LST accuracy (RMSE 2.2-2.3 K, not "1-2 K"), OSHA citation year, CV cut-offs as project convention.
- Checker and guard hardened (check_error, Retry-After, exact accepted problems; two shell gaps closed).

## Step 10 review record

Run 2026-12-10 in a new session; the main session acted as orchestrator for Round C, Round B Waves 3-4 and Round A
Wave 4 (nested orchestrator runs were handed back early by the platform; their plans and hand-off logs are in
`docs/plans/`). A usage-limit pause interrupted six agents; each was resumed from where it stopped.

- **Round A (science).** Five scientists answered separately (`docs/research/interviews/round-a/`). The climatologist
  had no network, so the data-pipeline engineer wrote `pipeline/fetch/open_meteo_miami_step10.py` and the main session
  ran it (raw JSON git-ignored; provenance sidecars committed). Open-Meteo's Climate API rejects end dates after
  2050-12-31, so 2041-2050 was used, not 2041-2060. The auditor challenged each answer independently (all
  "revise"; five blocking findings), the research director reconciled them into
  `docs/research/scientific-design-review.md`, the auditor and epidemiologist reviewed it, it was revised once, and
  the auditor's re-check accepted it (nothing blocks; residuals r1-r4).
- **Round B (technical).** Six engineers' sections (`docs/plans/design-review/`) reconciled by the architect into
  `docs/architecture/design-review.md` and ADR-0012..0019. Reviews: security (approve with conditions S1-S12),
  remote sensing (CRS settled; one blocking schema gap, fixed), UI and QA. One architect revision; security re-check:
  every condition is in the design, sign-off on the design stands, R1-a..c apply before step-11 migrations.
- **Round C (product).** `docs/product/` (information architecture, 36 page specs, four journeys, visualization
  standards, accessibility requirements, report template and flow, claim-provenance display), `docs/qa/`,
  `design/`. Peer reviews in `docs/product/reviews/` and `docs/research/audits/round-c-*`; one revision each;
  blocking findings on the QA strategy (security) and the report template (auditor, epidemiologist) cleared on
  re-check. Non-blocking revisions of the IA, page specs, visual design and claim-provenance design were not
  re-reviewed. Palette checker run by the main session: 0 FAIL, 5 WAIVED with reasons; CVD simulation not run.
- **Red team** (`docs/research/audits/red-team.md`, auditor's write path instead of `docs/research/red-team.md`):
  ten risks ranked by harm; items 1-6 would block the step-14 release if still open. Item 9 is partly fixed:
  the auditor's errata on 2026-12-10 lowered rows 2b and 9a to Very low and removed "2 m" from 2d.
- **Checks run after each round:** render_roster, build_agents, validate_agents, validate_knowledge --run (all
  examples reproduce), build_bibliography (404 sources, 395 claims). `verify_citations.py` not run (no sources added).
- **Not done / unverified:** nothing built or tested; no web documentation re-read for most platform facts (DNS failures
  on several allow-listed hosts); no CVD simulation; Mermaid diagrams not rendered.

## Step 10 follow-up record (owner: "address each step fully")

- Every agent-fixable residual from step 10 was routed and closed; log in `docs/plans/2026-12-10-step10-followup.md`.
- All six Round A answers revised once (D20) and accepted on the auditor's re-check with residuals; nothing contested
  (`docs/research/audits/round-a-answers-recheck-2026-12-10.md`).
- Auditor rulings (`docs/research/audits/step10-rulings-2026-12-10.md`): no LST sort on single-summer snapshots, bands
  from simulated rank distributions, fixed °C breaks; HeatRisk = Forecast chip + experimental badge; on-screen wording
  "Certainty of evidence"; two-line value card with no "±". Applied to page specs, design and QA tests.
- New ADR-0020 (publication only by a human super_admin; secret-key code paths cannot publish; PR publish path blocked
  until decision D plus a GitHub App identity or second code owner). Security conditions C1-C10 written in and re-checked.
- Palette checker: 0 FAIL, 2 waivers accepted by QA, rejected colours parked. D21: 40 of 61 duplicated source records
  have differing findings (`docs/research/searches/d21-dropped-findings-2026-12-10.md`). Three CVD sources verified.
- Proposals waiting for the owner (owner-only files): `docs/roster/proposals/2026-12-10-step10-skill-updates.md`
  (secure-development step 2, remote-sensing step 8); warnings/cooling-centre claim rule
  (`docs/research/warnings-cooling-wording-proposal.md`); red-team claim-rule edits.

## Step 12A record (Release 1, 2026-12-11)

**What was built (all in the repo; nothing deployed).**
- Front end (ADR-0021, geospatial-viz-engineer): Vite multi-page static site, 455 generated pages (411 evidence pages),
  release read path with four states (no_release, ok, offline_cached, error) and SHA-256 plus schema checks; Atlas
  (tract-ID lookup, table first, lazy MapLibre only for layers whose sidecar declares `display_breaks`), Atlas table,
  tract pages, layer pages, Explore (lazy Plot), Adapt (7 cards plus compare), Climate (now, past, future), Evidence
  library, 11 transparency pages, account pages. No data release exists yet, so data pages show "No data release has
  been published yet."
- Pipeline (data-pipeline-engineer): `pipeline/` fetch, QA, provenance sidecars, release builder and verifier; hash-locked
  `pipeline/requirements.lock`; `.github/workflows/pipeline.yml` installed from the reviewed spec.
- PWA (pwa-mobile-engineer): manifest, service worker with default-deny caching policy, offline page; auth and account
  routes are network-only; `SAVE_RELEASE` validates every file (M3).
- Netlify (netlify-engineer): `netlify.toml`, `_headers` (strict CSP, no inline script or style), `_redirects`,
  `docs/deploy/README.md` with deploy steps and the environment-variable table.
- Alerts (agent-console-engineer): `/api/alerts` function; strip strings come from one module that a drift test checks
  word for word against `docs/research/heat-stress-step10-answers.md` §1.2.
- Content: 8 adaptation files, climate dashboard, 11 pages, alert strings. Two audit rounds plus a final re-check.
- CI (`ci.yml`, main session): node tests, node mutants, build, bundle secret scan, front-end security tests, data-copy
  probe; database (pgTAP) job; pipeline pytest job.

**What ran in parallel and the hand-offs.** Wave 1: stack ADR (software-architect), pipeline, styles (Sable), PWA, Netlify
config, alerts function, content (research authors), all at once. Wave 2: front-end build, plus pipeline reviews by the
remote-sensing specialist, statistician and heat-stress scientist; security config review; content audit. Wave 3: content
fixes by 8 authors in parallel, security front-end review, QA browser run, Sable visual and Wren flow reviews. Wave 4:
renderer fixes; content re-audit; security delta check; QA re-run; final re-check. Every hand-off went through the main
session (orchestrator).

**Official pages read by the main session** (agents could not resolve weather.gov or cdc.gov):
`docs/research/searches/nws-heat-safety-read-2026-12-11.md`, which covers the NWS heat-safety, during-a-heat-wave and
heat-illness pages, the CDC heat-health page, and the Census geocoder (a link target only). New records:
`nws-heat-safety`, `nws-heat-during`, `nws-heat-illness`, `cdc-heat-health-about` (bibliography now 411 sources). The
Iungman 2023 interval was restored and checked by the main session against the PubMed abstract (PMID 36736334).

**Reviews and verdicts.**
- Security (Vera): `docs/security/release1-config-review-2026-12-11.md` and `release1-frontend-review-2026-12-11.md`.
  Blockers B1, B2 and F3 (a password could reach a URL) fixed. Delta re-check: **sign-off with conditions; no blocker**.
  Pipeline P1–P4 lifted. W1 (action SHAs) recorded by the main session in
  `docs/security/w1-action-sha-evidence-2026-12-11.md`; W2 is owner evidence.
- Methodology audit (Ingrid): `docs/research/audits/release1-content-audit-2026-12-11.md` (0 pass, 13 fix, 8 block), then
  `release1-content-recheck-2026-12-11.md` (section J is current): **block only on owner decisions A1, A2, A3/D1, A6**.
  Every agent-side blocker is closed.
- Clinical (Ruth): G2 heat-stroke block reviewed in writing,
  `docs/plans/12a-reviews/g2-clinical-review-environmental-epidemiologist-2026-12-11.md`.
- Contested rows (research director): `docs/research/audits/contested-rows-decisions-2026-12-11.md`. 10 rows decided
  (show both sides); row 1a goes to the owner (D1).
- Visual (Sable): `design/reviews/release1-visual-review-2026-12-11.md`. Blocks B-1..B-3 fixed. LST breaks
  30/33/36/39 °C are provisional and come from each layer's sidecar.
- Flow (Wren): `docs/product/reviews/release1-flow-review-2026-12-11.md`. Blocks B-01..B-05 fixed.
- QA (Quinn): `docs/qa/release1-e2e-2026-12-11.md`. See the test results below.

**Tests that ran (real counts, main session reproduced the starred ones).**
- *`npm test` 297/297; *front-end security tests 16/16; *build OK (455 pages, about 8 MB); *bundle secret scan clean;
  *`tsc` 0 errors; *pipeline pytest 107 passed, 1 skipped; *validate_agents and validate_knowledge OK.
- Visual tests 112/112.
- E2E in Chromium (QA re-run): 523 ran, 521 passed. The 2 failures were an Explore chart axe finding, now fixed; see the
  final run line below. 77 tests use [mock] fixtures.
- *E2E final run on the last build (main session, Chromium, 2026-12-11): **523/523 passed**, 0 failed; 77 use [mock] fixtures; 0 CSP violations. The Explore axe finding is fixed. QA sign-off still needs WebKit and screen-reader runs, or your acceptance that they are deferred.
- Not run: WebKit and Firefox (not installed; ADR-0008 needs WebKit); screen readers; service worker in a real browser;
  real Supabase sign-in; `netlify dev` (Netlify CLI not installed); live headers; the citation check
  (`verify_citations.py --strict` needs Crossref, so it runs in CI on push).

**Not done / open.**
- Not deployed. The first Netlify deploy waits for your go-ahead (15 credits each production deploy).
- No data release exists: the pipeline has not been dispatched (needs W2 and `CENSUS_API_KEY` in the `pipeline`
  Environment).
- Guard gaps to record: the data-pipeline engineer ran one `git ls-remote` from its shell; the environmental
  epidemiologist wrote outside its allowed paths (`docs/plans/12a-reviews/`). The guard did not stop either.
- Minor items: F1-a, F2-a closed; N1–N7, N10, N11 open (security); O11 full-text reads of six climate citations;
  Wren F-04, F-15, F-16, F-18, F-19; geography/design evidence filters; flag icons, county outlines, "high on both"
  filter, rank bands (wait for ruling 1j).

## Decisions raised in step 12A

1. **A1:** schedule the D2 amendment record. The auditor then runs the `grade_ref` mapping check and verifies the source
   counts. No grade or count is final before that.
2. **A2:** apply the claim-rule edits to `docs/research/scientific-uncertainty.md` (line 35 still says "Residential AC
   strongly protects against heat death") and decide on the proposed §4 rule about heeding warnings.
3. **A3 / D1:** grade and wording for row 1a (air conditioning and heat-wave death), and whether it is shown as contested.
4. **A6:** is the evidence library (`/evidence/*`, about 400 pages of research notes) inside the scientific release gate,
   or labelled as unaudited notes and kept out of Release 1 navigation?
5. **First deploy:** say go when ready. Before that, in Supabase: Site URL plus the three exact redirect URLs (no `/**`;
   N8); Google client if wanted; then sign up and run `promote-super-admin.sql`.
6. **O1:** may anyone sign up publicly? Also: a private way to request account deletion (issues are public).
7. **W2:** confirm the GitHub Environments `pipeline` and `publish` deploy from `main` only, and that `pipeline` holds
   only `CENSUS_API_KEY`. Then the pipeline may be dispatched.
8. **WebKit and screen readers:** run them (on a Mac or in CI), or accept them as deferred for Release 1.
9. **Decision 13** (any future address search), **D21** (bibliography merge keeps the first record's findings; a script
   change is proposed), the evidence-class choice for the Iungman record, the release-gate seed policy, and the five
   tabs plus Menu versus seven top links.
10. Your step-11 items stand: nobody self-reviews and MFA stays required for super_admin writes (kept as built); the
    leaked-key scan is now in CI; D (branch protection) is still open.

## Step 11 record

- **Built (repo only):** migrations `supabase/migrations/20261210120100..120500` (user_roles with roles user/researcher/
  reviewer/super_admin, profiles without a role column, app_settings with the S9 trigger, append-only hash-chained
  audit_log, submissions); owner scripts `supabase/manual/promote-super-admin.sql` and `set-role.sql` (the only way to
  change any role); server role check `netlify/functions/_auth/authorize.mjs` (token verified, role read from the
  database, issuer and audience checked); browser flows `src/auth/client.mjs` (email sign-up/confirm/log-in/log-out/reset,
  Continue with Google; publishable key only). Workspace and agent tables deferred to 12B (`supabase/README.md`).
- **Tests that ran (main session reproduced each):** pgTAP 229/229 pass and 21/21 mutants killed; owner-script test
  22/22; security probes 40/40 (`tests/security/step11/`); node 111/111 and 6/6 node mutants killed. All database results
  are from local Postgres 16 with a Supabase **shim**, not the live project; node results are **mocked**.
- **Reviews:** security blocked once (secret key could change researcher/reviewer roles; promote script broken on PG16;
  account deletion failed), all fixed; re-check: **sign-off with conditions**. QA independent run and gaps closed.
- **Schema size:** about 184 kB empty (ADR-0010).
- **Not done:** migrations not applied to the live Supabase project; Supabase/Google console setup; no sign-in UI
  (step 12); live supabase-js behaviour unverified (supabase.com unreachable from this session).

## Decisions raised in step 11

1. **Migrations applied** to the live project on 2026-12-10 (owner approved). Advisors clean; RLS forced on all 5 tables;
   168 kB; rolled-back smoke test passed (`supabase/README.md`). Still to do before any second account (K1): a real
   sign-up, Google sign-in and deletion through Supabase Auth, and the remaining suite checks on the real stack.
2. **Self-review rule (D2):** nobody, including super_admin, may review their own submission (built; security recommends
   keeping it) or super_admin may (your original prompt).
3. **MFA for super_admin writes:** `app_settings.require_mfa_super_admin` defaults on (aal2); keep or relax.
4. **Secret scan in CI (K8):** add `tests/auth/bundle_secret_scan.mjs` to CI before the first deployed build (`.github` is
   owner-only).
5. Console steps for you (from BUILD-PLAN, detailed in `src/auth/README.md`): Supabase URL configuration and redirect
   URLs; Google Auth Platform client; paste client id/secret into Supabase; add your Gmail as a test user; run
   `promote-super-admin.sql` with your email.

## Decisions raised in step 10 (one list)

D, F and G stay open. Recommendations are the agents', not decisions. Full context: Round A `scientific-design-review.md`
section 6; Round B `design-review.md` section 10; Round C the files named; red team section "Decisions".

**Needed before step 11 (login and roles)**

1. **D. `main` ruleset** (open). Security engineer and red team: enable before the first 12A data-release PR, with no
   Actions or token bypass actor; every CI gate is advisory until then.
2. **Role vocabulary** (Round B 9, Round C IA 1, report P3): BUILD-PLAN's user/researcher/reviewer/super_admin vs
   ADR-0017's super_admin/editor/viewer. ADR-0017 now lets step 11 create researcher and reviewer with no rights until an
   ADR grants them; R1-a..c apply.
3. **MFA**: confirm on GitHub, Netlify, Supabase, Anthropic and Google; required or optional for super_admin.
4. **Owner evidence**: Environment branch policies (`main` only) for pipeline, db-sync and migrate; Netlify branch
   deploys "production branch only".
5. **Sign-in method** (email+password+Google per BUILD-PLAN; Sol to confirm one-time codes) and session-expiry lead time.

**Science (Round A)**

6. **S1 = D1. AC certainty, heat-wave death (row 1a):** Low (auditor and research director), Very low (recorded
   reading) or Moderate (recorded case); shown as contested whatever the grade; choose the card wording (two versions).
7. D2 auditor's audit corrections (items 1-6; errata 1-3 already applied); D3 grading-rule wording (rate-up with a
   serious risk-of-bias rate-down) and the claim-rule AC sentence; D4 the "603" figure (withhold until checks, proposed);
   D5 E1 on published ACS estimates or true income (blocking finding ST-B2, open); D6 income-gap framing; D7 meaning of
   "population-weighted"; D8 scope of the CV>40% rule; D9 composite index or none; D10 race and ethnicity as stratifier
   or index input; D11 "exposure proxy" in LST titles or name the metric; D12 block group co-primary or sensitivity;
   D13 data to pursue (health DUA with steward; AC/outage/energy burden; air-temperature or heat-index layer);
   D14 climate products (NEX-GDDP-CMIP6 spec, station comparison, hot-night definition, comparator, single-model
   values); D15 LST counts-only pilot, summer window, ranking gate; D16 freeze the statistical plan; D17 allow
   open-meteo.com, cdc.gov and other hosts (security review first); D18 no Heat and Health Tracker figures;
   D19 route document corrections and reword the LST/air-temperature rule; D20 one revision round for the six Round A
   answers before section 1 is frozen; D21 `build_bibliography.py` drops division-level x-findings when merging aliases.
   Auditor residuals r1-r4.

**Technical (Round B)**

8. **S1 Netlify Free vs Pro**: on Free every secret is readable by the production build (mitigated by an extension
   allow-list and an in-build secret scan).
9. F refusal retry policy (security engineer: do not retry on another model); G Crossref contact (role address or none).
10. Approve ADR-0013 (release hosting); accept or reject ADR-0014..0019; decision 10 prompt location; decision 8 tile
    host (deferred); Netlify Personal trigger; other projects on the Netlify account; keys (`CENSUS_API_KEY` required);
    owner-only text that conflicts with ADR-0012 (agent-builder to propose).
11. Real devices for testing, a cloud device service, whether the Quality gate may be signed with real-device rows
    "not run"; whether an app-store presence is ever wanted.

**Product and research experience (Round C)**

12. Basemap: none in v1 with orientation from our own geometry (Wren; Sable accepts) vs opt-in streets layer.
13. Place search and privacy: whether typed places go to a geocoder, are stored or logged (also red team 10).
14. Alerts as a section, not a tab; English only in Release 1 or translations; ship unpublished blocks ("Not yet
    published, and why") for hot nights and projections.
15. Eight data-type chips plus a separate Measured/Modelled tag; "no brand colour" identity.
16. Evidence librarian and auditor: write audited grades into the register via `grade_ref` (O1 schema fields,
    D1); `x-climate` field (D2); `claim_type` instead of a heuristic (D3); export of unverified/retracted sources (D4);
    framework label on every grade (D5); machine-readable audit-row table (O2); governance section 4 one-sided wording (O3).
17. Report flow P1-P13: protocol approval before search; canonical copy via PR (needs D); role vocabulary; DOI vs
    permalink; names vs roles; audit depth; researcher notes; licence; version rule; P10 does publishing count as a
    release; P11 disclosure overrides snapshot; P12 health analyses outside public CI; P13 one person holding several gates.
18. QA: science-comprehension blockers block release; usability recruitment; reading-level target; ADR-0008 amendment
    (wcag22aa, science suite, L3 integration); flaky-test waivers; D7 live adversarial runs; D9 mutation-job cadence.

**Red team**

19. Before any 12A content: three claim-rule edits (AC sentence, name the "600" source, LST/air wording) plus a new rule
    that the app may not imply heeding warnings or cooling sites does not help an individual; branch protection before
    the first 12A data PR; schedule D2; FEMA heat-wave layer only after FEMA's documentation is read; release seed policy.

## Decisions waiting for the project owner (earlier steps)

**From step 8**

- E. Decided 2026-12-10 (owner): Netlify Deploy Previews off for all pull requests (no per-branch switch exists).
- F. Claude refusals: retry on another model (Anthropic's recommendation) or never retry (current skill), against the $10 cap.
- G. Contact address for Crossref's polite pool in the citation checker (no personal email added without approval).

**Answered by agents in step 10**

- Security engineer (binding): the kill switch `AGENTS_ENABLED` is checked BEFORE authentication, fails closed, and
  works with the database flags (ADR-0012; `docs/security/kill-switch-decision-2026-12-10.md`).
- Research director: AC certainty for heat-wave death (row 1a) should be **Low**, agreeing with the auditor. The final
  grade is the owner's (S1 below).


**From step 7 (security review)**

- A. Decided 2026-12-10 (owner): scoped. The orchestrator's guard now also checks shell commands, and applies when the main
  session is started with `claude --agent orchestrator`. Plain build sessions stay unguarded so they can push to `main`.
- B. Decided 2026-12-10 (owner): `.claude/settings.json` denies `.env` access, `curl`/`wget` and force-pushes; ordinary
  pushes to `main` stay allowed.
- C. Decided 2026-12-10 (owner): `CLAUDE.md` corrected about what the guard does and does not enforce.
- D. Open: enable a `main` ruleset on GitHub (require CI checks and code-owner review, block force-pushes).

**From earlier steps**

From `docs/architecture/system-architecture.md`:

1. GitHub identity for agent pull requests (personal token vs GitHub App).
2. Repository visibility (currently public).
3. Netlify plan and preview policy: on Free, previews of agent branches would receive production secrets.
4. When to move Supabase to Pro.
5. Email provider for sign-up and reset emails (Supabase's built-in sender allows 2 per hour).
6. Spending caps (Anthropic Console, Netlify).
7. Model per agent tier (proposal: Opus 5.5 lead and code, Sonnet 5.5 research, Haiku 5.5 extraction).
8. Host for large map tiles (needs HTTP range requests).
9. Chart library licence.
10. Which paths agents may change.
11. How long to keep agent transcripts.

## Keys the project will need

`CENSUS_API_KEY` (required for ACS data), `ANTHROPIC_API_KEY`, `GITHUB_TOKEN_AGENT` (fine-grained, 90-day maximum; TM-K9); optional `NOAA_CDO_TOKEN`, `OPENALEX_API_KEY`.

## Known limits of the research

See `docs/research/research-gaps.md`, last section.
