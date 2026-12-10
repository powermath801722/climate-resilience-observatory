---
name: systematic-review-method
description: "Run and record a PRISMA 2020 style search, screening and extraction so a literature synthesis is transparent and repeatable. Use when building a review, an evidence map of heat interventions, or any synthesis that claims to be comprehensive."
---

# Systematic review method (PRISMA 2020)

## Purpose
Make every literature synthesis auditable: what was searched, what was excluded and why, and what was extracted from each
included study. The reporting standard is PRISMA 2020 [page2021-prisma2020]; research-methodology.md lists it as the
standard for any literature synthesis in the app.

## When to use
- The research director commissions a review question or the living evidence map of heat interventions with ROBINS-E and
  GRADE ratings (research-gaps.md; research-methodology.md, "Research gaps", item 4).
- A dossier section claims "no meta-analysis was found" or "evidence is limited": that claim needs a logged search behind it.
- Updating an existing synthesis (PRISMA 2020 has flow diagrams for updated reviews).

## Inputs
- A protocol written before searching: question (population, exposure or intervention, comparator, outcome), eligibility
  criteria, sources, date window, planned grading (evidence-grading skill).
- Access to the scholarly APIs per the literature-search skill.
- Existing docs/research/bibliography.json and evidence-register.csv to avoid duplicate records.

## Procedure
1. Protocol: write it down with a date. Note whether it is registered (PROSPERO is the registry the dossiers mention;
   not verified as live from the research session, see research-methodology.md "Relevant datasets").
2. Search: run the queries in each API; log API, exact query string or URL, filters, date run and hit count.
3. Deduplicate by DOI (case-insensitive) before screening; record how many duplicates were removed.
4. Screen titles and abstracts against the eligibility criteria; record each exclusion reason. Then screen the read
   text of remaining records; record full-text exclusions with reasons. Paywalled items not read stay "findings not reviewed".
5. Extract into a fixed form per included study: id, DOI, design, place and climate, population, exposure metric (LST vs air
   temperature vs heat index kept distinct), outcome, effect with interval, measured or modelled, ROBINS-E judgement,
   location in the source (abstract or section name).
6. Produce the PRISMA flow counts (identified, duplicates removed, screened, excluded with reasons, included) and attach the log.
7. Hand included records to citation-management (CSL-JSON in docs/research/_sources/, claims in _claims/), grades to
   evidence-grading, and the synthesis to research-synthesis.

## Quality bar
- Another agent could rerun every query from the log and get comparable hits on the same date window.
- Every exclusion has a reason; every included study has a complete extraction row.
- Counts in the flow diagram add up.
- Findings in the extraction come only from text actually read; otherwise "findings not reviewed".
- Thin evidence is reported as thin, with the search that shows it.

## Common failure modes
- Searching after deciding the conclusion, then stopping when enough supporting papers appear.
- Screening without written criteria, so exclusions cannot be audited.
- Counting the same study twice (journal article and working paper, or two ids for one DOI; see x-aliases in bibliography.json).
- Pooling LST-based and air-temperature-based cooling studies as one outcome.
- Calling a narrative review "systematic" because it used an API.
- Losing grey literature and official evaluations; record where they were sought (see qualitative-community-evidence).

## Validate
- Flow counts reconcile with the search log and the records added to docs/research/_sources/.
- Citation check passes in CI (`scripts/verify_citations.py --strict`).
- Methodology auditor reviews the protocol, log and extraction; the research director signs off the synthesis scope.

## Knowledge
- docs/research/research-methodology.md, docs/research/research-gaps.md, docs/research/_brief.md
- docs/research-governance.md, docs/research/scientific-uncertainty.md
- Sources in bibliography.json: page2021-prisma2020, higgins2024-robins-e, guyatt2008-grade
- knowledge/evidence-librarian/ and knowledge/research-director/ (step 8)
