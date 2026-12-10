---
title: Retractions, corrections and expressions of concern - detection and handling
agent: evidence-librarian
sources:
  - {url: "https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/", retrieved: "2026-12-10", institution: "Crossref (page last updated 2025-01-19)"}
  - {url: "https://help.openalex.org/data/works/attributes/", retrieved: "2026-12-10", institution: "OpenAlex"}
  - id: choi2022-greenness-heat-mortality
  - id: rojasrueda2019-greenspace-mortality-meta
  - id: bernal2016-its-tutorial
  - {url: "https://api.crossref.org/works/10.1093/ije/dyw098", retrieved: "2026-12-10", institution: "Crossref REST API (work record)"}
  - {url: "https://api.crossref.org/works/10.1016/s2542-5196(19)30215-3", retrieved: "2026-12-10", institution: "Crossref REST API (work record)"}
  - {url: "https://doi.org/10.1016/s2542-5196(21)00208-4", retrieved: "2026-12-10", institution: "The Lancet Planetary Health (correction notice)"}
summary: Crossref exposes publisher and Retraction Watch update notices through update-to/updated-by (with a source field), OpenAlex folds them into is_retracted, and the project rule is that a retraction stops publication of dependent claims while a correction must be read and its effect on our claim recorded.
related: [01-build-and-verify-scripts.md, ../methods/01-acting-on-citation-audit.md, ../examples/correction-flag-review-record.md, ../../../docs/research-governance.md]
---

# Retractions and corrections

## Where the signals come from

- **Crossref** (Retraction Watch page): in September 2023 Crossref acquired the Retraction Watch database and made it public;
  it is updated every working day. The retracted work's record carries `updated-by` with the notice DOI; the notice carries
  `update-to` with the retracted DOI. Each update has a `source` of `publisher` or `retraction-watch`. Retraction Watch also
  includes corrections and expressions of concern, "not as comprehensive" as retractions. Full CSV:
  `https://gitlab.com/crossref/retraction-watch-data` (updated once per working day); its `RetractionNature` field takes
  Retraction, Correction, Expression of concern or Reinstatement - different from Crossref's own update-type list.
  List notices: `https://api.crossref.org/v1/works?filter=update-type:retraction`.
- **OpenAlex** `is_retracted`: true if Retraction Watch lists the DOI as retracted and not reinstated, or Crossref or PubMed
  records a retraction, or the title starts "Retracted"; usually updated the day after Retraction Watch.
- **Our script** reads both (docs/01) and flags retraction, correction, erratum and expression of concern. Other update
  types are not flagged (unverified whether any exist in practice for our sources).
- Corrections are also sometimes noted in dossiers by DOI, e.g. a corrigendum for [choi2022-greenness-heat-mortality]
  (Crossref 10.1016/j.ebiom.2022.104396, per `urban-ecology.md`) and a 2020 corrigendum to the ITS tutorial
  [bernal2016-its-tutorial] (10.1093/ije/dyaa118, per `research-methodology.md`). The second is **not** flagged in the
  audit file. The Crossref record of the tutorial (api.crossref.org/works/10.1093/ije/dyw098, fetched 2026-12-10) has no
  `updated-by` entry and an empty `relation`, so no registry-based check can see that corrigendum. Lesson: the audit
  detects only corrections the publisher (or Retraction Watch) has linked; corrections mentioned in dossiers must be
  tracked by hand in the source record.

## Project rules (from `docs/research-governance.md` s.3 and the source-verification skill)

| Signal | Action | Who |
|---|---|---|
| Retraction (`retracted`) | Stop. Mark every dependent claim for review; nothing citing it may publish. A Crossref retraction notice triggers automatic review. | librarian flags; owning scientist and methodology-auditor review |
| Expression of concern | Proposed here (not yet in governance): read the notice; mark dependent claims "under concern" in the hand-off | librarian, owning scientist |
| Correction / erratum | Read the notice; record whether it changes the cited finding (number, direction, population); if it does, the owning scientist revises the claim | librarian reads; scientist interprets |
| Reinstatement (Retraction Watch) | Proposed here (not yet in governance): record; restore only after the methodology auditor agrees | librarian, auditor |

Corrections never silently edit a record: a correction creates a new record pointing to the old one
(`docs/research-governance.md` s.3).

## Re-check timing

`api-inventory.md`: literature metadata may be cached for 30 days, and retraction status must be re-checked before
publishing. Because Retraction Watch updates daily and OpenAlex follows the next day, a release-day re-check of every source
behind a claim being published is the minimum.

## Current flags (audit 2026-12-10)

Nine verified records carry correction or erratum flags; 7 have at least one claim in the register
(`examples/audit_triage.output.txt`). One notice has been read: the [rojasrueda2019-greenspace-mortality-meta] erratum
reorders forest-plot boxes in figure 2 and does not state any change to the pooled HR
(`examples/correction-flag-review-record.md`). The other eight are unread; next priority is
[choi2022-greenness-heat-mortality] and [hsu2021-suhi-disparities] (two claims).
