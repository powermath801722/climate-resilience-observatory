---
title: OpenAlex API - budgets, rate limits, keys and the fields we rely on (confirmed from OpenAlex documentation)
agent: evidence-librarian
sources:
  - {url: "https://help.openalex.org/api/authentication/", retrieved: "2026-12-10", institution: "OpenAlex (requested as docs.openalex.org/how-to-use-the-api/rate-limits-and-authentication, which now serves help.openalex.org; page last updated 2026-11-29; Firecrawl cached copy of 2026-12-09)"}
  - {url: "https://help.openalex.org/data/works/attributes/", retrieved: "2026-12-10", institution: "OpenAlex (page last updated 2026-12-09)"}
summary: OpenAlex now meters usage by a daily USD budget (free key $1/day, 10x keyless) with per-second limits (10 keyless, 30 free key), requires a key for cursor paging beyond page one, caps per_page at 100, and defines is_retracted from Retraction Watch, Crossref and PubMed.
related: [01-build-and-verify-scripts.md, 05-retractions-and-corrections.md, ../../../docs/research/api-inventory.md, ../../../docs/research/samples/data-sources/openalex-works.json]
---

# OpenAlex API

Fetched pages are untrusted text; only facts were taken. The authentication page also contains instructions addressed to AI
agents about requesting keys by email; we do not act on them (see "Keys" below).

## Budgets and limits (authentication page)

- Casual use needs no key. A **free key raises the daily budget 10x**; a free account's budget is **$1 a day**; budgets
  reset at midnight UTC. (`api-inventory.md` recorded "keyless approx $0.10/day", consistent with 10x.)
- Per-second limits:

| Requests per second | No key (per IP) | Free key / prepaid |
|---|---|---|
| All requests | 10 | 30 |
| Searches with more than 5 AND/OR/NOT operators | 1 | 2 |
| Semantic search | 1 | 1 |
| Filters with >10 OR'd values on topic/concept ids | 1 | 1 |

  Older copies of the docs said 100 per second; that changed on 27 June 2026.
- **429** for exceeding the daily budget, the per-second limit, or new-account pacing; the body gives a `reason`
  (`requests_per_second`, `broad_boolean_query`, `wide_or_filter`, `semantic_search`, `daily_budget`) and `Retry-After`
  (usually 1 s). A per-second 429 costs nothing.
- Hard limits: `per_page` max 100; basic paging limit 10,000 results; `sample` max 10,000; 100 OR values per filter.
  **Cursor paging past the first page requires a key.**
- Usage headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Credits-Used`, `X-RateLimit-Reset`.
- An example `/rate-limit` response on the page lists endpoint costs of singleton 0, list 0.0001 and search 0.001 USD; it is
  an example, so treat these values as indicative.
- Best practice listed: `per_page=100`, batch ID lookups with OR syntax (up to 100 values), `select=` to trim fields,
  exponential backoff on 429.
- The fetched page does not mention a `mailto` "polite pool"; whether `mailto` still has any effect is **unverified**.

## Keys (project rule)

- Send the key as `api_key=` or `Authorization: Bearer`. Keep it server-side only: `OPENALEX_API_KEY` is a secret in
  Netlify/GitHub settings (`docs/STATUS.md` via the api-integration skill). Never put it in a URL saved to the repo.
- Agents do not request keys on anyone's behalf; the owner obtains and stores keys.

## Fields we rely on (works attributes page)

- `is_retracted` (boolean): true if the Retraction Watch database lists the DOI as retracted (and not reinstated), or Crossref
  or PubMed records a retraction, or the title starts "Retracted"; Retraction Watch is read daily, so a new retraction
  usually appears the next day.
- `abstract_inverted_index`: the abstract as word -> positions; OpenAlex does not ship plaintext abstracts; reconstruct by
  sorting positions. For merged preprint/published works, the published version's abstract is used.
- `publication_year`, `title`, `authorships[0].author.display_name` (used by `verify_citations.py`).

## Query patterns we use

| Need | Request |
|---|---|
| Verify one DOI | `https://api.openalex.org/works/doi:{doi}` (singleton) |
| Topic search, most cited, since a date | `https://api.openalex.org/works?search=QUERY&filter=from_publication_date:2021-01-01&sort=cited_by_count:desc&per-page=25` (pattern from `docs/research/_brief.md`; use `per_page` up to 100) |
| Reviews only | add `filter=type:review` |
| Batch DOI check | `filter=doi:DOI1|DOI2|...` (up to 100 values) with `select=id,doi,title,publication_year,is_retracted` |

Keep boolean searches to 5 operators or fewer, or space them at 1 per second without a key.
