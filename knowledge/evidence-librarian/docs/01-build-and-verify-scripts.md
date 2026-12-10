---
title: How build_bibliography.py and verify_citations.py work, and what each status means
agent: evidence-librarian
sources:
  - {url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/", retrieved: "2026-12-10", institution: "Crossref"}
  - {url: "https://help.openalex.org/api/authentication/", retrieved: "2026-12-10", institution: "OpenAlex (OurResearch)"}
summary: A line-by-line reading of the two owner-only scripts as they are now - merge rules and grade validation, the exact checks behind each audit status (including check_error and x-audit-accepts), retry behaviour, what --strict fails on - plus the behaviours the librarian must know because they can hide problems.
related: [02-crossref-rest-api.md, 03-openalex-api.md, 05-retractions-and-corrections.md, ../methods/01-acting-on-citation-audit.md, ../examples/audit_triage.py, ../../../scripts/build_bibliography.py, ../../../scripts/verify_citations.py]
---

# build_bibliography.py and verify_citations.py

Both scripts are owner-only (`scripts/`); the librarian reads them and their outputs, never edits them. CI runs them from
the base branch (`docs/research-governance.md` s.5). Source: reading the code in this repository on 2026-12-10.

## build_bibliography.py (merge)

1. Reads every `docs/research/_sources/*.json` in sorted filename order; invalid JSON stops the run with the file name.
2. Normalises DOIs: lowercase, strips `https://doi.org/`, `http://doi.org/`, `doi:`.
3. Dedup key: DOI if present, else `id`.
4. Same key seen again: the first record survives; the later record's id goes into `x-aliases`; `x-division` becomes a list;
   claim source ids are remapped to the survivor.
5. **Same id for a different work: the script stops with "Source id collisions ..."** and writes nothing. (The
   citation-management skill now describes the same behaviour.)
6. Writes `bibliography.json` sorted by id, then builds `evidence-register.csv` with fields
   `claim_id, division, claim, source_id, location, evidence_class, confidence, grade, grade_framework, grade_reason`.
   `grade`, `grade_framework` and `grade_reason` are kept; any other extra claim column is dropped by this field list.
7. Grade validation, per claim row: an empty `grade` becomes `not graded`; a grade other than `high`, `moderate`, `low`,
   `very low` or `not graded` **stops the run** ("claim ... has invalid grade ..."); a graded row without both
   `grade_framework` and `grade_reason` also stops it ("graded without a framework and reason"). The stop comes after
   `bibliography.json` has been written but before `evidence-register.csv` is written, so the register is left as it was.
8. Claim source ids may be separated by `;` or `,` in the input; output uses `;`.

## verify_citations.py (audit)

Per source, in bibliography order, sequentially:

| Case | Calls | Status logic |
|---|---|---|
| Has DOI | Crossref `GET /works/{doi}`, pause 0.15 s; OpenAlex `GET /works/doi:{doi}`, pause 0.15 s | neither found -> `not_found`; else compare title, year, first author |
| No DOI, has URL | `GET URL` | status < 400 -> `url_ok`; HTTP error -> `url_failed`; any other exception -> `url_unreachable` |
| Neither | none | `no_identifier` |
| Any exception escaping the check | (caught in `main`) | `check_error`, problem text `"ExceptionType: message"`; the run continues with the next source |

Checks for DOI records:

- **Title:** difflib ratio on lowercased alphanumeric text; best of Crossref and OpenAlex titles; < 0.85 is a problem.
- **Year:** our year vs every registry year (Crossref published-print, published-online, issued, published; OpenAlex
  publication_year); a problem if the closest differs by more than 1.
- **First author:** last token of our first family name vs last token of the registry first author; a problem if none match.
- **Flags:** Crossref `updated-by`/`update-to` entries whose type contains "retract" -> "retraction notice"; types
  `correction`, `erratum`, `expression_of_concern`/`expression-of-concern` -> flag; OpenAlex `is_retracted` -> "retracted".
- **Status:** any retraction flag -> `retracted`; else, if there are problems, the record has an `x-audit-note`, and
  **every** current problem string appears exactly in the record's `x-audit-accepts` list -> `mismatch_reviewed` (flag
  "reviewed: " + the note); else problems -> `mismatch`; else `verified` (flags kept). A new or changed problem text is not
  in `x-audit-accepts`, so it reverts to `mismatch`.

Orphan claims: any `source_id` in the register that is not a bibliography `id`. `--strict` exits 1 on `not_found`,
`mismatch`, `retracted`, `no_identifier`, `check_error` or any orphan; `url_failed`/`url_unreachable` are GitHub warnings
unless `--strict-urls`.

HTTP behaviour (`get_json`): User-Agent `climate-observatory-citation-check/0.1 (research tool)`, no `mailto`; 404 -> "not
found" (returns nothing); 429 and 500/502/503/504 are retried, waiting the `Retry-After` header value when it is a number
(capped at 60 s), otherwise 1, 2, 4, 8 s; URLError and timeouts are retried with 1, 2, 4, 8 s; after 4 attempts it raises
`RuntimeError`; any other HTTP error (e.g. 403) is raised at once. Either exception becomes `check_error` for that source.
URL-only sources use `url_status`, which catches every exception itself, so a network failure there is `url_unreachable`,
not `check_error`.

## Behaviours that can hide or cause problems

1. **No `mailto`.** Crossref places requests without an email (`mailto` parameter or agent header) in the public pool:
   DOI lookups 5 per second, concurrency 1; Crossref "strongly recommend[s]" `mailto` so they can contact before a manual
   block (Crossref access page, fetched 2026-12-10). The script's sequential calls with 0.15 s pauses stay inside the public
   DOI limit, so this is etiquette, not a violation. Recommend the owner add a project contact `mailto`.
2. **One failing source no longer aborts the run, but it does fail `--strict`.** A persistent network failure, a 403 or a
   malformed record gives that source `check_error` and the audit is still written. Read the error text: it is a failure
   of the check, not evidence about the citation, and the source is unchecked until a re-run clears it.
3. **`x-audit-note` covers only the problems listed in `x-audit-accepts`.** A reviewed exception needs both fields, and the
   accepted strings must match the current problem text exactly. When the registry metadata changes, the problem text
   changes and the record returns to `mismatch` until a person reviews it again. A note without `x-audit-accepts` excuses
   nothing.
4. **Unflagged update types.** Only types containing "retract" and the three listed correction types are flagged. The
   official Crossref list of update types was not fetched this session; if other types exist (e.g. withdrawal), they would
   pass silently. Unverified - see open-questions.
5. **`Retry-After` is honoured, capped at 60 s.** OpenAlex says a per-second 429 should wait `Retry-After` seconds
   (usually 1) (OpenAlex authentication page, fetched 2026-12-10); the script now does so. A non-numeric `Retry-After`
   (an HTTP date) falls back to the 1-8 s backoff.

## Status meanings (as written into citation-audit.md)

`verified`, `mismatch`, `not_found`, `retracted`, `mismatch_reviewed`, `url_ok`, `url_failed`, `url_unreachable`,
`check_error`, `no_identifier` - definitions in the status-meanings text the script writes into
`docs/research/citation-audit.md`, and in the source-verification skill. `check_error` ("the check itself failed (fails
--strict, so nothing passes unchecked)") is defined in the current script; the saved `citation-audit.md` of the 05:05 UTC
run does not yet carry that sentence, and the skill does not mention `check_error`.

## Current state (from `docs/research/citation-audit.json`, run 2026-12-10 05:05 UTC)

404 sources: verified 369, url_unreachable 29, url_ok 5, mismatch_reviewed 1; no `check_error`; 0 orphan claims;
`--strict` passes. Nine verified records carry correction/erratum flags (see `examples/audit_triage.output.txt`);
`docs/research/README.md` also says nine.
