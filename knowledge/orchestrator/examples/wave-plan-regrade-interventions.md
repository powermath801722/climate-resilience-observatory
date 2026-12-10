# Example wave plan (illustrative): close the follow-ups of the intervention-grade audit

Status: illustrative example of a plan Kai would write to `docs/plans/`. The task is real. The audit
`docs/research/audits/intervention-grades-2026-12-10.md` re-graded the ten interventions per outcome and left three
follow-ups: (a) its "Cross-cutting findings" item 3 lists dossier grades that exceed the rule in six dossiers; (b) the
claim rows behind each graded outcome still read `not graded` in `docs/research/evidence-register.csv` (all 395 rows on
2026-12-10); (c) row 1a (AC) says "research director to confirm (a case for Moderate is recorded)"
(`docs/research/literature-review.md` §6). Reviewers come from `docs/collaboration-matrix.md`. Kai states no grade here:
owners and the auditor do.

## Goal

Every dossier grade agrees with the audit or is removed, every claim row that supports a graded outcome carries `grade`,
`grade_framework` ("GRADE-style, project rule") and `grade_reason`, and the AC decision is recorded with both positions.

## Tasks by owner (roster `owns`)

| Task | Owner | Files (inside their `edit_paths`) |
|---|---|---|
| T1 Fix "AC Moderate-high", "HAP Moderate" | Nadia `environmental-economist` | `docs/research/environmental-economics.md`, `_claims/environmental-economics.csv` |
| T2 Fix cooling centres "Low-moderate"; grade AC rows 1a-1c | Ruth `environmental-epidemiologist` | `public-health.md`, `_claims/public-health.csv` |
| T3 Fix cool roofs, bus-stop shade, fans; grade rows 3, 4, 5, 10 | Hugo `infrastructure-resilience-engineer` | `infrastructure.md`, `_claims/infrastructure.csv` |
| T4 Fix occupational controls, Montreal wording; grade rows 6-9 | Amara `policy-programme-researcher` | `public-policy.md`, `_claims/public-policy.csv` |
| T5 Replace the A/B/C scheme with the single rule | Tomas `urban-climatologist` | `urban-climatology.md`, `_claims/urban-climatology.csv` |
| T6 Reword Montreal "moderate" as a per-study rating | Theo `statistician` (owns research-methodology) | `research-methodology.md`, `_claims/research-methodology.csv` |
| T7 Grade canopy rows 2a-2h on urban-ecology claims | Oren `urban-ecologist` | `_claims/urban-ecology.csv` |
| T8 Decide AC row 1a (low vs moderate) | Miriam `research-director` | decision note in `docs/research/literature-review.md` |

## Waves

| Wave | Tasks (one message per wave) | Depends on | Why it waits |
|---|---|---|---|
| 1 | T1-T7 in parallel (7 Agent calls) | none | Each owner edits only its own files; the audit is the shared input |
| 2 | Reviews in one message: Amara (T1), Leila (T2), Leila + Ruth (T3), Ruth (T4), Priya (T5), Tomas (T7); Theo checks numbers in T1-T5 and T7 | W1 | Reviewers need the drafts |
| 3 | Ingrid re-audits every changed grade (intervention and health claims go to her in full, governance §5); Ingrid also reviews T6, since Theo cannot review himself | W2 | Ingrid audits after statistical review |
| 4 | Authors revise blocked rows (resume each author, findings verbatim); T8 Miriam decides 1a with the audit and Ruth's T2 output in hand | W3 | 1a needs the audited health rows |
| 5 | Review of T8: Ingrid + Ruth (director's syntheses need the auditor and one domain scientist) | W4 | |
| 6 | Owner or unguarded build session runs `python3 scripts/build_bibliography.py` to regenerate the register; CI citation check | W5 | Register is generated and owner-only |

Independence checks: Ruth reviews Amara and Hugo, so neither reviews Ruth; Ruth's T2 goes to Leila. Theo authored T6, so
T6 goes to Ingrid only. Miriam reviews Kai, so Kai never reviews Miriam's T8.

## Risks and stop conditions

- If Miriam keeps 1a at moderate and Ingrid still objects, the finding is contested and Miriam wrote it: the owner decides
  (governance §4); the app shows both positions until then.
- Ingrid's queue holds seven authors' changes; record it in `docs/STATUS.md`.
- Any author who disputes an audit finding after one revision: stop the loop and escalate with both positions.

## Decisions for the owner

1. Regenerate `evidence-register.csv` after wave 5.
2. Row 1a if contested after wave 5.
