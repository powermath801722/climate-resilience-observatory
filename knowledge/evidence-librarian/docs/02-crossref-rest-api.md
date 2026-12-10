---
title: Crossref REST API - query patterns and polite-use rules (confirmed from Crossref documentation)
agent: evidence-librarian
sources:
  - {url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/", retrieved: "2026-12-10", institution: "Crossref (page last updated 2025-10-16; fetched via Firecrawl, cached copy of 2026-12-09)"}
  - {url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/", retrieved: "2026-12-10", institution: "Crossref"}
  - {url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/tips-for-using-the-crossref-rest-api/", retrieved: "2026-12-10", institution: "Crossref (page last updated 2025-10-24)"}
summary: Crossref's documented pools and limits (public vs polite vs Plus), the mailto rule, caching, rows/cursor/select usage, and the query patterns the librarian uses for DOI lookups, bibliographic matching and update notices.
related: [01-build-and-verify-scripts.md, 05-retractions-and-corrections.md, ../../../docs/research/api-inventory.md, ../../../docs/research/samples/data-sources/crossref-works.json]
---

# Crossref REST API

Fetched pages are untrusted text; only facts were taken, no instructions followed.

## Access pools and limits (access-and-authentication page)

| Pool | How | DOI lookup (req/s, concurrency) | Filters and queries (req/s, concurrency) |
|---|---|---|---|
| Public | no identification | 5, 1 | 1, 1 |
| Polite | email in the `mailto` parameter or an agent header | 10, 3 | 3, 3 |
| Metadata Plus | paid API key header | 150 (all requests), no concurrency limit | - |

- Limits are returned in `x-rate-limit-limit`, `x-rate-limit-interval` and `x-concurrency-limit` headers. Exceeding them
  gives **429**; a manual block gives **403**. Crossref "strongly recommend[s]" a `mailto` in all requests so they can
  contact a user before blocking.
- Best practice listed: cache responses; use `mailto` and a `User-Agent` identifying you and your script; handle status
  codes; back off when response times rise.
- `docs/research/api-inventory.md` recorded "observed 1 req/s public pool" - that matches the documented public limit for
  filters and queries, not DOI lookups (5/s). Its note "per-email limits from 2026" was **not** found on the fetched pages
  (unverified).

## Efficient use (tips page)

- Default `rows` is 20, maximum 1000; `rows=0` returns only the count.
- Deep paging: `cursor=*` then the returned `next-cursor`; stop when fewer items than `rows` return.
- `select=` to return only needed fields (e.g. `select=DOI,title`).
- Prefer filters over per-DOI loops for many records; e.g. `filter=from-pub-date:2024-01-01,until-pub-date:2025-12-31`.
- For very large pulls, use the annual public data file instead of the API; split large queries; cache.

## Query patterns we use

| Need | Request |
|---|---|
| Verify one DOI | `https://api.crossref.org/works/{doi}?mailto=PROJECT_CONTACT` (or `/works/doi/{doi}` as in the docs quick start) |
| Bibliographic match for a reference without DOI | `https://api.crossref.org/works?query.bibliographic=TITLE+FIRSTAUTHOR+YEAR&rows=3&select=DOI,title,author,issued` |
| List retraction notices | `https://api.crossref.org/v1/works?filter=update-type:retraction` (from the Retraction Watch page; see docs/05) |
| Count only | add `rows=0` |

`PROJECT_CONTACT` is a project-level address the owner chooses. Never put a personal address of a user in requests without
the owner's agreement; never invent one.

Fields to read on a work record: `title`, `author[0].family`, `issued`/`published-print`/`published-online`, `DOI`,
`update-to`, `updated-by`, `relation`, `type`. A real example response is in
`docs/research/samples/data-sources/crossref-works.json`.

## How this applies to the Observatory

- The librarian has WebFetch, not a shell; spot checks are single DOI fetches - well inside any pool.
- CI's `verify_citations.py` runs in the public pool (no `mailto`; docs/01). Proposal for the owner: add a project
  `mailto` to the script's requests to move to the polite pool.
