# Plan: Step 10 Round B, technical design review

Planner: Kai (orchestrator). Date: 2026-12-10. Plan reviewers: Miriam (research director) and the project owner.
Scope: design only. Nothing is built. STATUS.md, checks, commit and push are done by the main session after this returns.

## Goal

One reconciled, security-reviewed technical design (`docs/architecture/design-review.md`) plus new ADRs, built from six
independent expert sections, including the security engineer's decision on whether the global kill switch is checked
before or after authentication.

## Fixed inputs (already decided; experts must not reopen them)

PR-based approval (ADR-0001, ADR-0009); public repository; Deploy Previews off for all pull requests (decision E);
$10 Anthropic monthly cap; Supabase within the Free plan, no tables before step 11 (ADR-0010); model tiers per
`docs/model-selection-policy.md` (ADR-0005). Open owner decisions D (main ruleset), F (Claude refusal retry policy) and
G (Crossref contact address) stay open: listed, not decided.

## Waves

| Wave | Task | Owner | Inputs | Output | Reviewers | Depends on |
|---|---|---|---|---|---|---|
| 1 | W1-T1 Architecture diagram (Mermaid) and folder layout | Rowan `software-architect` | system-, data-, deployment-, security-architecture.md; platform-limits.md; ADR-0001 to 0011 | `docs/architecture/design-review.md` (draft sections 1-2) + returned text | Vera, Kai | none |
| 1 | W1-T2 Ingestion plan per source | Dev `data-pipeline-engineer` | api-inventory.md, dataset-inventory.md, data-quality-and-provenance.md, research-pipeline.md, samples/ | returned text (optional api-inventory.md update) | Priya, Vera | none |
| 1 | W1-T3 CRS, boundaries, joins, simplification, fast phone maps | Juno `geospatial-viz-engineer` | ADR-0003, ADR-0004, data-architecture.md, remote-sensing-gis.md | returned text | Sable, Quinn | none |
| 1 | W1-T4 Threat model and kill-switch decision | Vera `security-engineer` | security-architecture.md, deployment-architecture.md, ADR-0001/0006/0007/0009/0011 | `docs/security/` files + returned text | Project owner | none |
| 1 | W1-T5 Where work runs, Free-plan limits and cost | Nico `netlify-engineer` | platform-limits.md, deployment-architecture.md, ADR-0002, ADR-0006 | returned text | Vera, Rowan | none |
| 1 | W1-T6 Offline strategy, caching rules, install on iPhone and Android | Pip `pwa-mobile-engineer` | system-architecture.md, ADR-0007, security-architecture.md | returned text | Vera, Quinn | none |
| 1 (Kai) | Save each returned section verbatim | Kai | W1 outputs | `docs/plans/design-review/<agent-id>.md` | n/a (record) | W1 |
| 2 | W2-T1 Reconcile all six sections; write new ADRs incl. the kill-switch ADR recording Vera's decision | Rowan | all six `docs/plans/design-review/*.md`, Vera's `docs/security/` files | `docs/architecture/design-review.md`, `docs/architecture/decisions/ADR-0012+` | Vera, Kai | W1 (needs every section) |
| 3 | W3-T1 Security review of the reconciled design and ADRs | Vera | W2 outputs | `docs/security/` review with verdict | Project owner | W2 |
| 3 | W3-T2 Roster review of section W1-T2 (pipeline, provenance) | Priya `remote-sensing-specialist` | W1-T2 section, reconciled doc | returned review | n/a | W2 |
| 3 | W3-T3 Roster review of section W1-T3 (maps) | Sable `ui-designer-apple-liquid-glass` | W1-T3 section | returned review | n/a | W2 |
| 3 | W3-T4 Roster review of sections W1-T3 and W1-T6 (testability, phone, a11y) | Quinn `qa-accessibility-engineer` | W1-T3, W1-T6 sections | returned review | n/a | W2 |
| 3 (Kai) | Kai's own review of Rowan's reconciliation (roster: Kai reviews Rowan) | Kai | W2 outputs | hand-off log | n/a | W2 |
| 4 (if needed) | Architect revises once on Vera's blocking findings; Vera re-checks | Rowan, then Vera | W3 findings verbatim | revised files; re-check | Vera | W3 |

## What is deliberately not parallel, and why

- Reconciliation (W2) needs every Wave 1 section, so it waits for the whole of Wave 1.
- The security review (W3) needs the reconciled document, so it waits for W2.
- The kill-switch ADR is written by Rowan in W2 (Vera cannot write `docs/architecture/`), recording Vera's decision
  verbatim; Vera checks in W3 that the ADR states her decision faithfully.
- W3 roster reviews (Priya, Sable, Quinn) run in parallel with Vera's review; they add no time to the critical path. They
  are added because `docs/collaboration-matrix.md` names them as reviewers of those engineers; the owner's request named
  only the security review of the reconciled result.

## Independence checks

- Vera reviews Rowan (allowed: Rowan does not review Vera). Kai reviews Rowan (allowed). Rowan reviews Nico by reconciling
  his section (allowed). No reciprocal pairs, no self-review.
- Vera's kill-switch decision is hers; neither Kai nor Rowan may change it. Rowan may record disagreement in the ADR.

## Stop condition and escalation

One revision loop on Vera's blocking findings. Any remaining block goes to the owner with both positions. Kai cannot
overrule the security engineer.

## Risks

- Web checks are limited to the docs allow-list in `docs/roster/roster.json`; `www.netlify.com/pricing` is not on it, so
  plan prices come from `docs/architecture/platform-limits.md` (verified 2026-12-10) and are labelled as such.
- Data API hosts (Census, NWS, NCEI, Open-Meteo archive) are mostly not on the allow-list for fetching; "real example
  requests" are taken from the saved live samples in `docs/research/samples/data-sources/`.
- A parallel review (another session) may touch shared files; ADR numbers are checked at write time.
