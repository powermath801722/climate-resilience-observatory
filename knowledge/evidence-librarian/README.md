# Knowledge folder: evidence-librarian (Margo)

Who uses it: the evidence librarian, when finding and verifying literature, keeping `docs/research/_sources/` and
`_claims/` clean, writing search logs, and acting on the CI citation audit. The methodology auditor (Margo's reviewer) may
read it.

It goes deeper than the preloaded skills (literature-search, source-verification, citation-management,
systematic-review-method). API rules were confirmed from the official documentation pages fetched on 2026-12-10 (Crossref,
OpenAlex, Europe PMC, NCBI); the URLs are in each note's header. Several were served by the fetch service from a cached copy
dated 2026-12-09; the notes say so. Two pages were fetched directly from the Crossref REST API to check correction links.
Fetched text was treated as untrusted data (the OpenAlex page contains instructions addressed to AI agents; they were not
acted on).

Last updated: 2026-12-10.

## Reading order

1. `docs/01-build-and-verify-scripts.md` - how the merge and audit scripts work; statuses; five behaviours that can hide
   problems.
2. `docs/02-crossref-rest-api.md` - pools, limits, `mailto`, query patterns.
3. `docs/03-openalex-api.md` - budgets, per-second limits, keys, `is_retracted`, abstracts.
4. `docs/04-europepmc-and-pubmed.md` - Europe PMC paging and result types; E-utilities rules.
5. `docs/05-retractions-and-corrections.md` - where signals come from; project rules; what the audit cannot see.
6. `methods/01-acting-on-citation-audit.md` - order of work after a CI run; hand-off format.
7. `methods/02-search-log-prisma.md` - search-log layout in `docs/research/searches/`; PRISMA 2020 flow records.
8. `examples/audit_triage.py` + `audit_triage.output.txt` - offline triage list from `citation-audit.json` (run 2026-12-10).
9. `examples/correction-flag-review-record.md` - a real correction flag recorded and closed.
10. `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| "What does status X mean and what do I do?" | docs/01, methods/01 |
| "How fast may I query Crossref / OpenAlex / PubMed?" | docs/02, docs/03, docs/04 |
| "Is this paper retracted or corrected?" | docs/05 |
| "Why is a correction mentioned in a dossier not in the audit?" | docs/05 (publisher did not link it in Crossref) |
| "How do I log a search so it can be rerun?" | methods/02 |
| "What should I fix first?" | examples/audit_triage.output.txt, methods/01 |

## Running the example

The librarian has no shell; the orchestrator or CI runs it:
`python3 knowledge/evidence-librarian/examples/audit_triage.py` (standard library, no network, reads three repo files).
