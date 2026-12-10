---
title: The eleven ADRs - what each decides, what it constrains, and where the documents drift
agent: software-architect
sources:
  - repo: docs/architecture/decisions/ADR-0001-pr-based-change-approval.md, ADR-0002-heavy-processing-in-github-actions.md, ADR-0003-map-stack-maplibre-static-tiles.md, ADR-0004-postgis-yes-limited.md, ADR-0005-model-per-agent-tier.md, ADR-0006-job-queue-postgres-leases.md, ADR-0007-supabase-auth-keys-and-roles.md, ADR-0008-testing-and-accessibility-gate.md, ADR-0009-owner-decisions-2026-12-10.md, ADR-0010-supabase-free-plan-budget.md, ADR-0011-agent-files-and-enforcement.md
  - repo: docs/architecture/system-architecture.md, docs/architecture/data-architecture.md, docs/research-governance.md, docs/STATUS.md
summary: One line per decision plus the constraint it puts on every design, followed by the inconsistencies between ADRs
  and the documents that summarise them (found 2026-12-10), which Rowan must reconcile.
related: [knowledge/software-architect/docs/interfaces.md, knowledge/software-architect/examples/adr_index_check.py]
---

# Architecture decisions

| ADR | Decision | Constraint on every design |
|---|---|---|
| 0001 | In-app approval creates branch `agent/<id>` + commit + PR through the Git Data API; never a commit to `main` | Always pass `base_tree`; never force-update refs; serialise PR creation; every step in `audit_log` |
| 0002 | Raster and tract processing in a Python pipeline on GitHub Actions, publishing versioned release bundles | Nothing heavy in Netlify; one job <= 6 h (split by matrix); manifest with hashes; human merge makes a release current |
| 0003 | MapLibre GL JS over static, versioned tract files; PMTiles when scale requires | Map is never the only carrier of a finding: data table + text summary; host must support HTTP Range for PMTiles (unverified) |
| 0004 | PostGIS in schema `extensions`, vector geometry and light queries only | No rasters or tiles in Postgres; spatial RPCs `security invoker` under RLS |
| 0005 | Opus 5.5 leads, Sonnet 5.5 synthesis, Haiku 5.5 extraction (accepted via 0009) | Model ids in config, never hard-coded; log `model_id` and usage; `tool_choice: auto` + strict tools; handle refusal and max_tokens |
| 0006 | Job queue = Postgres table with leases; bounded Netlify background steps; scheduled dispatcher | Steps <= about 11-12 min, idempotent (`job_id + step`); at-least-once execution |
| 0007 | Supabase Auth (email via custom SMTP, Google), publishable/secret keys, roles in `user_roles` | Browser gets only the publishable key; every function re-checks the role from the DB; pgTAP RLS tests |
| 0008 | CI gate: build, unit, pgTAP, Playwright on Chromium and WebKit, axe (WCAG 2.0/2.1 A/AA tags), manifest test, allow-list diff, bundle secret scan | Every PR, agent-authored or not, passes all checks; charts paired with tables |
| 0009 | Owner decisions: PAT for now, public repo, Deploy Previews off for all PRs (corrected 2026-12-10), email deferred, $10 Anthropic cap, model tiers | Required reviews cannot be met by the PAT owner; CI is the enforced gate |
| 0010 | Supabase stays on Free: one project, small relational data only, no tables before step 11 | 500 MB DB, 1 GB storage, 50 MB/file; size checked after each load; alert at 250 MB |
| 0011 | Agent files generated from the roster; per-agent guard hook; validator with guard tests; amendment adds best-effort shell checks | Never hand-edit `.claude/agents/`; guard covers subagents only, not a plain main session |

## Drift found on 2026-12-10 (to reconcile)

1. `system-architecture.md` §7 lists ADR-0001 to 0008 only; 0009-0011 are missing (`examples/adr_index_check.output.txt`).
2. `system-architecture.md` §7 still calls ADR-0005 "(proposed)"; ADR-0005 says accepted by the owner (ADR-0009).
3. `STATUS.md` step 5B says "8 ADRs" (true when written); no current ADR count or index exists outside the folder itself.
4. The technical-documentation skill says the next ADR is 0011; it is 0012 (agent-builder proposal P-0001, illustrative).
5. **Current-release pointer has two sources of truth:** ADR-0002 and research-pipeline.md make a PR that bumps
   `data/releases/CURRENT` the human act that makes a release current; system-architecture.md §4 flow 4 says the front end
   reads `app_settings.current_data_release`. See the illustrative `examples/ADR-0012-current-release-pointer.md`.
6. **Who may publish:** data-architecture.md principle 6 says only `super_admin` (or a later `editor` role);
   research-governance.md §3 says a human with `reviewer` or `super_admin`. Role names must match before step 11.
7. **Claims schema vs register:** data-architecture.md `claims` has `confidence` but no `grade`, `grade_framework`,
   `grade_reason`, which the register gained in step 8.
8. ADR-0001's preview concern was decided in ADR-0009 (Deploy Previews off for all PRs (corrected 2026-12-10)); system-architecture.md §8 still lists it
   as open. Several §8 items were decided or deferred by ADR-0009.

## How to change a decision

Never edit an accepted ADR silently: write a new ADR that supersedes it and mark the old one (technical-documentation
skill, step 1). Amendments in place have been used once (ADR-0011, owner decisions A-C) and are dated.
