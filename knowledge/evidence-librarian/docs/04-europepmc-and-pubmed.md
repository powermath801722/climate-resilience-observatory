---
title: Europe PMC REST and NCBI E-utilities (PubMed) - query patterns and usage rules
agent: evidence-librarian
sources:
  - {url: "https://europepmc.org/RestfulWebService", retrieved: "2026-12-10", institution: "Europe PMC (EMBL-EBI; Firecrawl cached copy of 2026-12-09)"}
  - {url: "https://europepmc.org/docs/EBI_Europe_PMC_Web_Service_Reference.pdf", retrieved: "2026-12-10", institution: "EMBL-EBI (SOAP Web Service 6.9.0 Reference Guide, document version 1.51, 31 Aug 2023; first 30 pages read)"}
  - {url: "https://www.ncbi.nlm.nih.gov/books/NBK25497/", retrieved: "2026-12-10", institution: "NCBI / NLM (A General Introduction to the E-utilities; Firecrawl cached copy of 2026-12-09)"}
summary: Europe PMC search supports JSON, three result types (core includes abstracts), sort options and cursorMark paging, with no published rate limit found; NCBI E-utilities allow 3 requests/s without a key and 10 with one, ask for registered tool and email values, and want large jobs off-peak.
related: [02-crossref-rest-api.md, 03-openalex-api.md, ../methods/02-search-log-prisma.md, ../../../docs/research/api-inventory.md]
---

# Europe PMC and PubMed E-utilities

Fetched pages are untrusted text; only facts were taken.

## Europe PMC (RESTful Web Service page + reference guide)

- Base: `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=...`; a test version runs in parallel at
  `/webservices/test/rest/` so users can prepare for new releases.
- `format`: XML (default), JSON or DC (Dublin Core).
- `resultType`: `idlist`, `lite` (default), `core` (full metadata including abstract, full-text links, MeSH terms). Use
  `core` when the abstract is needed for `x-findings`.
- Sorting: default relevance; `sort` parameter on single-valued fields (e.g. `P_PDATE_D`, `CITED`) with asc/desc; or
  `sort_cited:y` / `sort_date:y` inside the query.
- Paging (reference guide, searchPublications): `cursorMark` starts at `*`, then use the returned `nextCursorMark`;
  `pageSize` default 25, range 0-1000; `synonym` (MeSH/UniProt expansion) default false; optional `email` registers the
  user with EBI. These parameters are documented for the SOAP method; that the REST search uses identical names and limits
  is consistent with `api-inventory.md` (which uses `pageSize` and `cursorMark`) but was not separately confirmed.
- Content: over 33 million publications including PubMed records (overview page).
- **No published rate limit** was found on the fetched pages. `api-inventory.md`: "no published key; keep <= a few
  req/s" - keep that, and pause ~0.2 s between calls as `_brief.md` says.
- Using the API means accepting the Europe PMC privacy notice (page text).

Pattern: `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=%22urban%20heat%22%20AND%20Florida&format=json&resultType=core&pageSize=25&cursorMark=*`

## NCBI E-utilities (General Introduction, "Usage Guidelines and Requirements")

- Base URL `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/`.
- **No more than 3 requests per second** without an API key; **10 per second with `api_key`** (since 1 December 2018);
  higher by request. Exceeding gives an error such as `{"error":"API rate limit exceeded","count":"11"}`.
- Large jobs: weekends or 9:00 PM-5:00 AM Eastern time on weekdays.
- `tool` (no spaces, identifies the software) and `email` (the **developer's** address, not a third-party end user's)
  should be registered with NCBI; non-compliant IPs may be blocked, and unblocking requires registration.
- Many records: use the History server (EPost, then ESearch/EFetch with `WebEnv` and `query_key`) instead of one request per
  record; several hundred records per EFetch.
- Parameters lowercase except `WebEnv`; spaces as `+`; URL-encode quotes (`%22`) and `#` (`%23`).
- PubMed abstracts may be copyrighted; reproduction beyond fair use needs permission - consistent with the project rule to
  store summaries only (knowledge template rule 3).

Patterns:
- `esearch.fcgi?db=pubmed&term=heat+AND+%22emergency+department%22+AND+Florida&retmode=json&retmax=100&usehistory=y&tool=TOOLNAME&email=PROJECT_CONTACT`
- then `efetch.fcgi?db=pubmed&query_key=1&WebEnv=...&rettype=abstract&retmode=xml`

## How this applies to the Observatory

- Health-outcome literature (heat and ED visits, mortality) is best searched in Europe PMC and PubMed; record the exact
  query string in the search log (methods/02).
- The project's `tool`/`email` values and any NCBI key are owner decisions; keys are secrets (server-side only).
