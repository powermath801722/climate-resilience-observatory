# Status

Updated 2026-12-10 (step 9).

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
| 10 Interviews | Next: in a NEW session (agents load at session start), rounds A, B, C and the red team | `docs/BUILD-PLAN.md` |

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

## Decisions waiting for the project owner

**From step 8**

- E. Decided 2026-12-10 (owner): Netlify Deploy Previews off for all pull requests (no per-branch switch exists).
- F. Claude refusals: retry on another model (Anthropic's recommendation) or never retry (current skill), against the $10 cap.
- G. Contact address for Crossref's polite pool in the citation checker (no personal email added without approval).

**For agents (step 10 interviews)**

- Research director: AC certainty Low (auditor) or Moderate (case recorded in the audit).
- Security engineer: check the kill switch before or after authentication.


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

`CENSUS_API_KEY` (required for ACS data), `ANTHROPIC_API_KEY`, `GITHUB_TOKEN`; optional `NOAA_CDO_TOKEN`, `OPENALEX_API_KEY`.

## Known limits of the research

See `docs/research/research-gaps.md`, last section.
