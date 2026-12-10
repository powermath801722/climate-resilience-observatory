# Open questions: evidence-librarian

Last updated 2026-12-10. Each names who could resolve it.

| # | Question | Why it matters | Who could resolve it |
|---|---|---|---|
| 1 | Should `verify_citations.py` send a project `mailto` (Crossref polite pool)? | Crossref strongly recommends `mailto`; polite pool doubles DOI throughput and allows contact before a block (docs/02). (`Retry-After` is now honoured, capped at 60 s; docs/01.) | owner (scripts are owner-only) |
| 2 | How should a `check_error` be handled in CI: re-run automatically, or always by a person? | One failing source no longer aborts the run; it is recorded as `check_error` and fails `--strict` (docs/01), so a transient network fault can block CI | owner; software-architect |
| 3 | Is exact string matching in `x-audit-accepts` the right strictness? | `mismatch_reviewed` now needs `x-audit-note` plus `x-audit-accepts` listing the exact problems; any change in registry text reopens the review (docs/01) | owner; methodology-auditor |
| 4 | Which Crossref update types beyond retraction/correction/erratum/expression of concern should be flagged? | Unflagged types would pass silently; Crossref's type list not fetched | evidence-librarian (fetch Crossmark update-type docs), then owner |
| 5 | How should corrections that publishers do not link in Crossref be tracked? | e.g. the [bernal2016-its-tutorial] corrigendum (docs/05) | evidence-librarian (proposal: an `x-corrections` field in `_sources`), owner for script support |
| 6 | Resolved: nine sources carry a correction or erratum flag; `docs/research/README.md` and `citation-audit.json` now agree. | - | - |
| 7 | Resolved: the citation-management skill now says id collisions stop the merge, as the script does. | - | - |
| 8 | What project contact address should be used for `mailto` (Crossref) and `tool`/`email` (NCBI)? | Required for polite use; must not be invented or a user's personal address | owner |
| 9 | What do the eight unread correction notices say? | Seven of the nine flagged records support register claims (triage output) | evidence-librarian |

## Sources to add (for the evidence librarian's own queue)

- Update `fema-nri-techdoc` URL to the fema.gov technical documentation PDF (v1.20, December 2025) and add a v1.20 dataset
  record (requested by the infrastructure engineer; `knowledge/infrastructure-resilience-engineer/open-questions.md`).
- Requests from the other knowledge folders: `knowledge/urban-ecologist/open-questions.md`,
  `knowledge/statistician/open-questions.md` ("Sources to add" sections).
- Crossref documentation of Crossmark update types (to settle question 4).
