---
title: Systematic search logs and PRISMA 2020 flow records (how we log searches here)
agent: evidence-librarian
sources:
  - id: page2021-prisma2020
  - id: higgins2024-robins-e
  - {url: "https://www.ncbi.nlm.nih.gov/books/NBK25497/", retrieved: "2026-12-10", institution: "NCBI"}
summary: The file layout, fields and rules for search logs in docs/research/searches/ so any search can be rerun and its PRISMA 2020 flow counts reconciled against the records added to _sources.
related: [../docs/02-crossref-rest-api.md, ../docs/03-openalex-api.md, ../docs/04-europepmc-and-pubmed.md, ../../../.claude/skills/systematic-review-method/SKILL.md, ../../../.claude/skills/literature-search/SKILL.md]
---

# Search logs and PRISMA flow records

PRISMA 2020 is the reporting standard: a 27-item checklist, an abstract checklist and revised flow diagrams for original
and updated reviews [page2021-prisma2020]. It is a reporting guideline, not a risk-of-bias tool (record limitation); risk of
bias for exposure cohorts uses ROBINS-E [higgins2024-robins-e]. The systematic-review-method skill gives the review
procedure; this note fixes how the librarian **stores** logs.

## Layout (librarian-owned path `docs/research/searches/`)

```
docs/research/searches/
  YYYY-MM-DD_topic-slug/
    protocol.md        question, eligibility, sources, date window, planned grading; dated before searching
    queries.csv        one row per query (fields below)
    screening.csv      one row per record screened
    flow.md            PRISMA 2020 counts with the arithmetic shown
```

The directory does not exist yet (checked 2026-12-10); create it with the first logged search.

## queries.csv fields

`query_id, api, endpoint, exact_request (URL with keys redacted), filters, date_run_utc, date_window, hits_reported,
hits_retrieved, pages, notes`

- `hits_reported` comes from the response (`meta.count` in OpenAlex, `hitCount` in Europe PMC, `esearchresult.count` in
  PubMed, `message.total-results` in Crossref) - copy it, never estimate.
- Record paging (`cursor`, `cursorMark`, `WebEnv`) so the retrieved set can be reproduced.
- Rate-limit notes: OpenAlex cursor paging beyond page 1 needs a key (docs/03); PubMed large jobs off-peak (docs/04).

## screening.csv fields

`record_key (DOI lowercase or source:id), title, year, found_by (query_ids), duplicate_of, stage (title-abstract |
full-text), decision (include | exclude), reason_code, reason_text, existing_bib_id, reviewer, date`

- Dedupe by DOI, case-insensitive, before screening (same rule as `build_bibliography.py`); check `bibliography.json` ids and
  `x-aliases` and reuse existing ids.
- Reason codes fixed per protocol (e.g. E1 wrong exposure metric: LST only when air temperature required; E2 no outcome
  of interest; E3 not primary data; E4 full text not accessible -> stays "findings not reviewed", not excluded silently).

## flow.md (PRISMA 2020 counts)

Identified per source -> duplicates removed -> screened -> excluded (with reasons) -> full text sought -> not retrieved ->
assessed -> excluded (with reasons) -> included. Show the arithmetic; counts must reconcile with `queries.csv`,
`screening.csv` and the records added to `_sources/`.

## Rules

- Log the search **before** deciding the conclusion; stop rules in the protocol, not when enough supporting papers appear.
- No hit count, title or DOI is ever typed from memory; all come from saved responses.
- An "evidence is thin" or "no meta-analysis found" sentence in a dossier must point to a query log.
