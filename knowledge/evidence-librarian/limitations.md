# Limitations: evidence-librarian

Last updated 2026-12-10.

## Tools

- No shell (`.claude/agents/evidence-librarian.md`); scripts run in CI or by the orchestrator. The librarian cannot edit
  `scripts/`, generated files, or `docs/research/README.md`.
- Session network: in this knowledge-building session WebFetch could not resolve www.crossref.org, docs.openalex.org or
  www.ncbi.nlm.nih.gov (DNS blocked); pages were obtained through the Firecrawl scrape tool instead. A librarian session may
  hit the same blocks; `citation-audit.md` (run 2026-12-10 05:05 UTC) shows 29 URLs unreachable from the network where
  the audit ran.

## The checker (`scripts/verify_citations.py`; docs/01)

- Runs in Crossref's public pool (no `mailto`).
- One persistent network failure, non-retryable HTTP error or malformed record no longer aborts the run: that source is
  recorded as `check_error` (which fails `--strict`) and the rest are still checked. The source stays unchecked until a
  re-run clears it.
- `mismatch_reviewed` needs an `x-audit-note` plus `x-audit-accepts` listing the exact problem strings; any new or changed
  problem text reverts the record to `mismatch`. Exact string matching means a trivial change in registry metadata also
  reopens the review.
- `Retry-After` is honoured for 429/5xx, capped at 60 s; a non-numeric value falls back to 1-8 s backoff.
- Detects only corrections linked in Crossref or retractions known to OpenAlex/Crossref; e.g. the 2020 corrigendum to
  [bernal2016-its-tutorial] is not linked on its Crossref record (fetched 2026-12-10) and so is invisible to the audit.
- Flags only update types containing "retract" plus correction, erratum and expression of concern; the full Crossref list
  of update types was not fetched (unverified whether others matter).
- Title similarity threshold 0.85 can pass a wrong record with a near-identical title (e.g. a corrigendum titled like the
  article) and fail a right record with a subtitle difference.

## Documentation gaps

- Europe PMC: no published rate limit found; REST parameter limits taken from the SOAP reference guide (2023).
- OpenAlex: whether a `mailto` polite pool still exists is not stated on the fetched page.
- Crossref: `api-inventory.md`'s "per-email limits from 2026" not confirmed.

## Records

- Nine sources carry a correction or erratum flag in the audit (`docs/research/README.md` and `citation-audit.json` agree);
  only one notice has been read (docs/05).
- Of the 29 unreachable URLs, 23 records have `x-verified: url` and 6 are `unverified` (triage output, audit run
  2026-12-10 05:05 UTC).
- 97 of 404 bibliography records have no claim in the register (cited in dossiers only, or unused).
