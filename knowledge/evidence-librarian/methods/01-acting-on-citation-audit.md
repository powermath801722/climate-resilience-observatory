---
title: How we act on the CI citation audit (step by step)
agent: evidence-librarian
sources:
  - {url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/", retrieved: "2026-12-10", institution: "Crossref"}
  - {url: "https://help.openalex.org/data/works/attributes/", retrieved: "2026-12-10", institution: "OpenAlex"}
summary: The librarian's routine after each CI citation run - triage by status and dependent-claim count, fix inputs (never outputs or scripts), read correction notices, spot-check by WebFetch within API limits, and hand off a dated report.
related: [../docs/01-build-and-verify-scripts.md, ../docs/05-retractions-and-corrections.md, ../examples/audit_triage.py, ../../../.claude/skills/source-verification/SKILL.md, ../../../.claude/skills/citation-management/SKILL.md]
---

# Acting on the citation audit

The source-verification and citation-management skills define statuses and record fields. This note is the order of work
and the hand-off format. The librarian has no shell: the triage script (`examples/audit_triage.py`) is run by the
orchestrator or CI; the librarian reads its output.

## 1. Get the triage list

Ask the orchestrator to run, after CI or a local build:

```
python3 scripts/build_bibliography.py
python3 scripts/verify_citations.py --strict
python3 knowledge/evidence-librarian/examples/audit_triage.py
```

The first two are network/owner steps; the third is offline. Quote the audit run timestamp in everything you write.

## 2. Work the list top-down

| Order | Group | What I do | Where I edit |
|---|---|---|---|
| 1 | retracted | Mark every dependent claim (claim ids from the register) for review; notify orchestrator immediately | `_claims/DIVISION.csv` (confidence/notes) only after scientist agrees; report first |
| 2 | not_found | Fetch the publisher page / Crossref search to find the right DOI; if none, propose removal with claims | `_sources/DIVISION.json` |
| 3 | mismatch | Copy title/author/year from the registry response; never "fix" the registry side | `_sources/` |
| 4 | no_identifier | Add DOI or official URL after fetching it | `_sources/` |
| 5 | check_error | The check itself failed (error text in the problems column); it fails `--strict`. Ask for a re-run; if it repeats, report the error to the orchestrator and fix the record if it is malformed | report; `_sources/` if the record is at fault |
| 6 | url_failed | Find the current official URL (agencies move pages, e.g. FEMA NRI now on fema.gov/RAPT); replace or retire | `_sources/` |
| 7 | verified + flag | Read the notice (docs/05); write a review record (`examples/correction-flag-review-record.md`) | search log / report |
| 8 | url_unreachable | WebFetch once; if it loads, record date in the report; if it fails from both CI and WebFetch, treat as url_failed | report; `_sources/` if URL changed |
| 9 | mismatch_reviewed | Confirm `x-audit-accepts` lists exactly the current problem strings and the note explains them (docs/01, behaviour 3) | `_sources/` note and accepts list if stale |

Highest dependent-claim count first within each group.

## 3. Spot checks by WebFetch (within limits)

- Crossref single DOI: `https://api.crossref.org/works/{doi}` - read `updated-by`, `update-to`, `relation`.
- OpenAlex: `https://api.openalex.org/works/doi:{doi}` - read `is_retracted`.
- A handful of fetches per session is far inside Crossref's public DOI limit (5/s, concurrency 1) and OpenAlex keyless
  limits (10/s); one at a time, never in parallel bursts.
- Sample: every flagged item plus 5 random verified records per run.

## 4. Never

- Edit `bibliography.json`, `evidence-register.csv`, `citation-audit.*` or `scripts/` (generated or owner-only).
- Write an `x-audit-note` that does not say what differs, why ours is right, and the date, or without an
  `x-audit-accepts` list of the exact problem strings that were reviewed.
- Treat url_unreachable as verified.
- Read audit status `verified` as "the finding is true". It means only that the citation metadata (title, authors, year,
  identifier) matched the registry. Whether a source says what a claim says is a separate check. In any report or UI text
  write "citation metadata verified; finding not checked" unless the claim has been read and audited (red-team item 7,
  `docs/research/audits/red-team.md` section 7).
- Interpret what a correction means for the science; state what the notice says and hand to the owning scientist.

## 5. Hand-off report (to the orchestrator; reviewer: methodology-auditor)

1. Summary: audit run timestamp; counts by status; `--strict` pass/fail.
2. Work: per item, what was found, what changed (file and record id), what remains.
3. Uncertainty: items not resolvable (e.g. official site blocked from both networks).
4. Files changed: `_sources/...`, `_claims/...`, `searches/...`.
5. Needs review by: methodology-auditor.
6. Decisions for the owner: e.g. adding `mailto` to the checker (docs/01), script gaps.
