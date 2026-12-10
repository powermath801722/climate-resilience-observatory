---
name: scientific-writing
description: "Write dossiers, syntheses and reports in the project structure, with every claim tied to a source id and labelled per the claim rules, plus plain-language summaries. Use when drafting or revising docs/research text or on-screen research copy."
---

# Scientific writing

## Purpose
Produce research text that a planner, student or resident can read and an auditor can trace sentence by sentence: fixed
section structure, inline source ids, uncertainty beside the claim, and a plain-language summary that says no more than the evidence.

## When to use
- Writing or revising a division dossier, literature-review.md, research-gaps.md or south-florida-case-study.md.
- Drafting a synthesis or publication decision note for the owner.
- Writing plain-language summaries or intervention-card text that the app will display.

## Inputs
- Verified sources in docs/research/bibliography.json and claims in docs/research/evidence-register.csv.
- Grades from the evidence-grading skill; disagreements from research-synthesis.
- docs/research/scientific-uncertainty.md (five labels, distinctions, may / may-not lists).

## Procedure
1. Use the dossier section order from docs/research/_brief.md: Scope; Core concepts and terminology; Foundational work;
   Recent work (last 5 years); Systematic reviews and meta-analyses; Consensus; Live disagreements and competing
   explanations; Methods and measurement limits; Relevant datasets; Case studies (with evidence strength); Interventions
   (claimed vs measured effect, evidence grade); Research gaps this app could address; Implications for the Observatory;
   Sources (list of ids).
2. Cite inline as [source-id]; every id must exist in bibliography.json (or its x-aliases). One claim, one or more ids.
3. Add each key claim to docs/research/_claims/DIVISION.csv (claim_id, division, claim, source_id, location,
   evidence_class, confidence) so the register and the text match.
4. Put numbers with their five labels: metric, data type, place and scale, time, uncertainty (scientific-uncertainty.md section 1).
   Give intervals, not vague words.
5. Use the right verb: "is associated with" for cross-sectional and observational results; "reduced" only for a design that
   supports it, with grade. Say "findings not reviewed" where only the title was seen.
6. Write the plain-language summary last: short sentences, no jargon without a definition, the grade in words ("low-certainty
   evidence"), the main caveat, and nothing absent from the body.
7. Label provenance of official statistics, e.g. "County estimate; method not published" (south-florida-case-study.md).
8. Mark where text was read: "(content not reviewed; cited for ...)" as in research-methodology.md.

## Quality bar
- Every factual sentence has a source id or is clearly the author's reasoning.
- No forbidden claim from scientific-uncertainty.md section 4; LST always named as LST.
- Evidence quality appears next to the claim, not in a footnote.
- Disagreements are shown as both positions with reasons.
- Plain language, active voice, units with every number, dates on policy facts (e.g. HB 433 effective 1 July 2024).

## Common failure modes
- Summary stronger than the body ("trees cool neighbourhoods by 2 degrees") where the body says LST, one city, modelled.
- Citation ids that exist only in another division's file and fail to resolve after merge.
- Hedging words ("may possibly") instead of a numeric range and a grade.
- Copying paragraphs from a paper: copyrighted full text is never committed; summarise and link.
- Writing about residents from tract values.

## Validate
- Every [id] in the file resolves in bibliography.json; CI citation check passes.
- Claims in the text match rows in the division's _claims CSV.
- Run the claim-rules checklist; methodology auditor audits; the research director's own syntheses also need one domain scientist.

## Knowledge
- docs/research/_brief.md, docs/research/README.md, docs/research/scientific-uncertainty.md, docs/research-governance.md
- docs/research/literature-review.md and the division dossiers as worked examples
- docs/research/research-charter.md (standards)
- knowledge/research-director/ (step 8)
