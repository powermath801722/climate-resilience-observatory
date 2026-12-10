---
name: research-synthesis
description: "Combine findings across studies and divisions into one account that shows where evidence agrees, where it disagrees and why, without resolving disagreement by assertion. Use for literature-review.md, cross-division questions and contested findings."
---

# Research synthesis

## Purpose
Turn many verified sources and division dossiers into a single, honest answer: consensus stated with its grade, live
disagreements shown with both positions, and the reason they differ. Synthesis never outruns the weakest link it relies on.

## When to use
- Updating docs/research/literature-review.md or research-gaps.md (owned by the research director).
- A question spans divisions (e.g. trees and humidity: urban ecology, heat stress, urban climatology).
- A finding meets the "contested" test in docs/research-governance.md section 4.
- The orchestrator reconciles conflicting agent outputs before reporting to the owner.

## Inputs
- Division dossiers (docs/research/*.md), docs/research/evidence-register.csv and bibliography.json.
- Grades for each contributing claim (evidence-grading skill) and a passing citation check.
- docs/research/scientific-uncertainty.md (claim rules) and the disagreement table in literature-review.md as the model format.

## Procedure
1. State the question precisely, including metric (LST, air temperature, heat index, health outcome, cost) and scale.
2. Gather claims from evidence-register.csv by claim_id; read the underlying x-findings and, where needed, the abstract.
   Do not synthesise from a dossier sentence you cannot trace to a source.
3. Group evidence by design, place, climate and metric before comparing. Studies on different metrics answer different
   questions (e.g. LST-based tree cooling in dry vs humid cities; literature-review.md).
4. For each sub-question, write: what agrees (with grade), what conflicts, and the likely reason (design, metric, climate,
   population, period, framework). Use a table with columns Question | Positions with citations | Why it matters here.
5. Apply the contested rule: two credible sources disagree, author and reviewer disagree after one revision, the evidence
   rests on one study, one city or a different climate, or the auditor's overreach flag is disputed. Then show both sides;
   do not pick a winner in prose.
6. Translate to the pilot region explicitly: say what transfers to humid subtropical, highly air-conditioned South Florida
   and what does not (south-florida-case-study.md).
7. Write implications as may / may-not statements checked against scientific-uncertainty.md sections 3-4.
8. Route: the research director's own syntheses need the methodology auditor plus one domain scientist; contested findings
   the director wrote go to the owner.

## Quality bar
- Every sentence traces to claim ids or source ids; the overall certainty is no higher than its contributing grades.
- Disagreements carry both citations, each design, and the likely reason for the difference.
- Agreement for its own sake is a defect; report open disagreement (research-governance.md section 5).
- Measured and modelled evidence are kept in separate rows, never averaged together.

## Common failure modes
- Vote counting ("six of fifteen studies found fewer deaths") as if it were an effect estimate.
- Turning "associated with" in sources into "reduces" or "causes" in the synthesis.
- Importing global or multi-country attributable fractions as Miami-Dade figures (forbidden claim).
- Smoothing over a disagreement because one side has more citations.
- Letting an LST-based finding stand in for air temperature or health risk.

## Validate
- Spot-trace a sample of statements to evidence-register.csv rows and bibliography.json records.
- Run the claim-rules checklist over the implications section.
- Reviewers: methodology auditor; a domain scientist for the research director's syntheses; owner for contested
  findings the director wrote.

## Knowledge
- docs/research/literature-review.md, docs/research/research-gaps.md, docs/research/south-florida-case-study.md
- docs/research-governance.md (sections 4-5), docs/research/scientific-uncertainty.md, docs/collaboration-matrix.md
- docs/research/evidence-register.csv, docs/research/bibliography.json
- knowledge/AGENT-NAME/ (step 8)
