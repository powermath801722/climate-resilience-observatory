---
name: citation-management
description: "Maintain CSL-JSON source records and claims CSV rows per division, merge them with scripts/build_bibliography.py into bibliography.json and evidence-register.csv, and keep ids, aliases and x- fields clean. Use whenever sources or claims are added or changed."
---

# Citation management

## Purpose
Keep one clean, deduplicated bibliography and evidence register so every [source-id] in every dossier resolves and every
claim points at a verified source. Edit the per-division inputs; never hand-edit the merged outputs.

## When to use
- A scientist hands over new sources or claims (literature-search, systematic-review-method).
- The citation check reports a mismatch, orphan claim or retraction (source-verification).
- A dossier cites an id that does not resolve, or two ids name the same work.

## Inputs
- docs/research/_sources/DIVISION.json (CSL-JSON array) and docs/research/_claims/DIVISION.csv, formats in docs/research/_brief.md.
- The API responses (Crossref or OpenAlex) the metadata was copied from.
- Edit scope: the evidence librarian may edit docs/research/_sources, _claims, bibliography.json and evidence-register.csv,
  NOT scripts/ (changes there are reviewed by the statistician and security engineer).

## Procedure
1. Source record fields: `id` (lastnameYEAR-keyword), `type` (article-journal, report, dataset, webpage), `title`, `author`
   (family/given) or institution, `issued.date-parts`, `container-title`, `DOI` (bare, lowercase; omit if none), `URL`,
   `x-study-design`, `x-evidence-class` (primary, systematic-review, meta-analysis, assessment, official-report, dataset,
   technical-doc, commentary), `x-geography`, `x-findings`, `x-limitations`, `x-division`, `x-verified` (crossref, openalex,
   url, unverified), `x-retrieved` (date). Add `x-audit-note` only for a reviewed, explained metadata difference.
2. Copy title, authors and year from the registry response; `x-findings` only from text read, else "findings not reviewed".
3. Before adding, search bibliography.json for the DOI and for x-aliases; reuse the existing id where possible.
4. Claims row: `claim_id,division,claim,source_id,location,evidence_class,confidence`; claim_id like DIVISION-001; several
   sources separated by ";"; location "abstract" or a section name; confidence high | moderate | low.
5. Validate the JSON parses (`python3 -m json.tool FILE`).
6. Merge: `python3 scripts/build_bibliography.py` (run by the orchestrator or CI; the librarian has no Bash). It dedupes by DOI
   (case-insensitive) or, without a DOI, by id; the surviving record lists other ids in `x-aliases`, `x-division` becomes a list,
   and claim source_ids are remapped to the surviving id.
7. Then run the citation check (source-verification skill) and fix inputs, not outputs.
8. Corrections and retractions: add a new record or note pointing at the old one; nothing is silently edited
   (research-governance.md section 3).

## Quality bar
- bibliography.json and evidence-register.csv are regenerated, never hand-edited, and match the inputs.
- No orphan claims; no duplicate works under different DOIs or ids; every DOI lowercase and bare.
- `x-verified` reflects what was actually done; `unverified` records cannot be published (research-pipeline.md).
- EJScreen and CEJST records point at documented archives and say "frozen copy".

## Common failure modes
- Same id, different work across divisions: the merge renames the second to `id-DIVISION`, so the dossier's [id] silently
  points at the first work. Choose distinctive ids and check for collisions before merging.
- A DOI with a `https://doi.org/` prefix in one file and bare in another; the script normalises, but fix the input anyway.
- Comma-separated source ids inside an unquoted CSV field breaking columns; quote the field or use ";".
- Marking `x-verified: crossref` without having resolved the DOI.
- Editing bibliography.json directly; the next build overwrites it.

## Validate
- Build output line: unique sources, claims, duplicates merged; compare with expectations.
- `scripts/verify_citations.py --strict` passes in CI with zero orphan claims.
- Reviewer: methodology auditor.

## Knowledge
- docs/research/_brief.md, docs/research/README.md, docs/research/_sources/, docs/research/_claims/
- scripts/build_bibliography.py, scripts/verify_citations.py (read only)
- docs/research/citation-audit.md, docs/architecture/research-pipeline.md, docs/research-governance.md
- knowledge/evidence-librarian/ (step 8)
