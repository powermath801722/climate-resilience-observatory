# Example (ILLUSTRATIVE format, real content): correction-flag review record

> Model output showing how a correction flag from the citation audit is recorded and closed. All facts are real and come
> from pages fetched on 2026-12-10 (URLs given). The record is "illustrative" only in that it has not yet been reviewed by
> the methodology auditor or filed under `docs/research/searches/`.

## Record CR-2026-12-10-01

| Field | Value |
|---|---|
| Source id | `rojasrueda2019-greenspace-mortality-meta` |
| Cited work | "Green spaces and mortality: a systematic review and meta-analysis of cohort studies", The Lancet Planetary Health, DOI 10.1016/s2542-5196(19)30215-3 |
| Audit status / flag | verified; "erratum (Crossref)" (citation-audit.json, run 2026-12-10 03:18 UTC) |
| How the flag arises | Crossref record of the cited work: `updated-by` = [{DOI 10.1016/s2542-5196(21)00208-4, type "erratum", source "publisher", updated 2021-08-01}] (https://api.crossref.org/works/10.1016/s2542-5196(19)30215-3) |
| Notice metadata | Crossref record of 10.1016/s2542-5196(21)00208-4: "Correction to Lancet Planet Health 2019; 3: e469-77", vol. 5 issue 8, page e504, 2021-08; `update-to` points to the cited DOI (https://api.crossref.org/works/10.1016/s2542-5196(21)00208-4) |
| Notice text read? | Yes - publisher page via https://doi.org/10.1016/s2542-5196(21)00208-4 (resolved to thelancet.com). Short summary in our words: in figure 2 of the article the forest-plot boxes were reordered so they correspond to the hazard ratios; the correction was made on 11 August 2021. |
| Does it change what we cite? | The notice describes a figure-layout correction only; it does not state any change to pooled hazard ratios. Our cited figure (HR 0.96, 95% CI 0.94-0.97 per 0.1 NDVI, from the abstract-level record) is **not affected according to the notice text**. Whether any study-level value we might later read from figure 2 differs is not assessed. |
| Claims depending on it | 1 claim in evidence-register.csv (`examples/audit_triage.output.txt`); quoted in `urban-ecology.md`; test case A2 in `knowledge/statistician/examples/e_value_calculator.py` |
| Action | None to claims. Note in the source record (`_sources/urban-ecology.json`, x-limitations) that a figure-2 correction exists (2021) and does not alter the pooled HR, after methodology-auditor review. |
| Status | resolved, pending review (2026-12-10) |
| Reviewer | methodology-auditor |

## Why this is the right shape

- Registry facts are copied with fetch URLs and date; the notice is summarised in our words, not pasted.
- "Not affected" is limited to what the notice says; nothing is inferred beyond it.
- Every downstream use is listed, so a change could be propagated; interpretation of any substantive change would go to the
  owning scientist (urban ecologist) and the statistician.
