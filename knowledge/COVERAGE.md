# Knowledge coverage

Audit of the 27 agent knowledge folders built in step 8 (2026-12-10). Checked by `scripts/validate_knowledge.py --run`:
structure, note headers, citations resolving in `docs/research/bibliography.json`, and every runnable example re-run
against its saved output. Detail for each gap is in the agent's own `limitations.md` and `open-questions.md`.

## At a glance

- 27 folders plus `_shared/` (glossary and pointers to the single sources of truth); 338 files, about 17,400 lines.
- 164 notes in `docs/` and `methods/`, each with a source header; 59 examples, 31 of them runnable code. Every runnable
  example reproduces its saved output; mocked and synthetic examples say so. SQL examples are illustrative (no database
  was available to run them).
- Official pages were read on 2026-12-10, mostly through the Firecrawl scrape tool because the research session's network
  blocked many documentation hosts. Facts that could not be confirmed are marked "unverified" in the notes (counts below).

| Agent | Notes | Examples (runnable) | "Unverified" marks | Lines |
|---|---:|---:|---:|---:|
| orchestrator | 5 | 2 (0) | 2 | 427 |
| agent-builder | 5 | 2 (1) | 0 | 513 |
| research-director | 5 | 2 (0) | 1 | 358 |
| methodology-auditor | 5 | 2 (1) | 3 | 493 |
| software-architect | 5 | 2 (1) | 3 | 383 |
| security-engineer | 8 | 2 (1) | 3 | 566 |
| climatologist | 6 | 2 (2) | 1 | 640 |
| heat-stress-scientist | 5 | 2 (1) | 8 | 504 |
| urban-climatologist | 6 | 2 (1) | 1 | 497 |
| remote-sensing-specialist | 5 | 2 (2) | 2 | 546 |
| environmental-justice-researcher | 7 | 2 (1) | 0 | 848 |
| environmental-epidemiologist | 7 | 2 (1) | 3 | 747 |
| environmental-economist | 6 | 2 (1) | 8 | 585 |
| policy-programme-researcher | 7 | 2 (1) | 8 | 709 |
| urban-ecologist | 7 | 2 (0) | 1 | 718 |
| infrastructure-resilience-engineer | 8 | 2 (1) | 8 | 869 |
| statistician | 8 | 3 (3) | 1 | 1051 |
| evidence-librarian | 7 | 2 (1) | 15 | 808 |
| data-pipeline-engineer | 7 | 3 (2) | 4 | 981 |
| geospatial-viz-engineer | 6 | 3 (2) | 3 | 997 |
| pwa-mobile-engineer | 5 | 2 (2) | 0 | 585 |
| supabase-auth-engineer | 6 | 3 (1) | 2 | 608 |
| agent-console-engineer | 6 | 2 (2) | 4 | 725 |
| netlify-engineer | 6 | 3 (1) | 4 | 507 |
| qa-accessibility-engineer | 5 | 2 (1) | 0 | 495 |
| ui-designer-apple-liquid-glass | 6 | 2 (1) | 2 | 610 |
| ux-designer-apple-hig | 5 | 2 (0) | 0 | 428 |

## Thin areas, by consequence

### Would change what the app may claim
1. **No local outcome evidence.** No intervention has measured air-temperature, heat-index or health evidence from the
   three counties; no local heat-health exposure-response function; no data-use agreement for health data yet
   (environmental-epidemiologist, urban-ecologist, infrastructure-resilience-engineer).
2. **No ground air-temperature layer.** Tier-1 gap 1: the air-temperature and heat-index map has a campaign design and a
   proposed detrending method, but no data; the reference site and method await the statistician (urban-climatologist).
3. **Key sources unread.** The 1997 Florida cool-roof field study, the 2026 Phoenix pavement study, eight correction
   notices, IPCC AR6 chapter text beyond the abstracts, and the Montreal heat-action-plan pre-trend checks. Each could
   move an audited grade (infrastructure-resilience-engineer, evidence-librarian, research-director).
4. **Unvalidated indices.** No vulnerability index has been validated against local outcomes; a synthetic test shows two
   reasonable weightings share only 7 of their top 10 tracts (environmental-justice-researcher).

### Would change how the app is built
5. **No real pixels processed.** No Landsat asset has been read; the uncertainty cut-off, minimum observation count and
   cloud buffer are unset; clear-sky selection is biased (land cloud up to 62.5% in "under 20%" scenes)
   (remote-sensing-specialist).
6. **The DLNM template cannot be built here.** No R or scipy in this environment; the spec is written and needs an external
   validation job (statistician, environmental-epidemiologist).
7. **Palette fails contrast.** The three lightest heat colours are below 3:1 on white; glass panels fail over light
   classes, so data panels must be opaque; no colour-vision simulation yet (ui-designer, geospatial-viz-engineer).
8. **Platform facts to confirm before step 12:**
   - Netlify: whether the Free plan allows per-context environment values; previews can only be switched off for all
     pull requests (ADR-0009 corrected).
   - GitHub: whether PRs opened with a personal token trigger CI.
   - Supabase: the project's JWT signing key type, which decides how users are verified (netlify-engineer,
     agent-console-engineer, supabase-auth-engineer).

### Tooling gaps for the agents themselves
9. The methodology auditor, research director and evidence librarian have no shell, so they cannot run the samplers and
   checkers in their own folders; the orchestrator or CI runs them.
10. The shell check in the guard is heuristic; two demonstrated gaps were closed on 2026-12-10, others may exist
    (security-engineer).

## Resolved during step 8

- Overpass time in the claim rules corrected to about 11:45 EDT; the ACS 30%/40% CV cut-offs labelled a project
  convention; the Census ACS handbook, NWS heat-index page and USGS QA-bands page added as verified sources; NWS HeatRisk
  and CDC PLACES methodology records marked read.
- ADR-0008 adds the `wcag22aa` tag; ADR-0010 adds Supabase's 2 GB disk and read-only rule; ADR-0009 corrected for
  Netlify previews; the ADR index lists ADR-0009 to 0011.
- Ownership conflicts fixed: security-architecture.md belongs to the software architect; the urban ecologist owns Tier-1 gap 3.
- Citation checker: one failing source no longer aborts the audit; it honours Retry-After; a reviewed exception covers only
  the exact problems accepted.

## Decisions waiting on people

- AC certainty grade: Low (auditor) or Moderate (case recorded): research director.
- Refusal handling: retry on another model (Anthropic's recommendation) or never retry (current skill): owner, against the $10 cap.
- Kill-switch check before or after authentication: security engineer.
- Crossref "polite pool" contact address for the citation checker: owner (needs a real project contact; no personal email is
  added without approval).
