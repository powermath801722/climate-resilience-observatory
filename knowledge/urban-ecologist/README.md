# Knowledge folder: urban-ecologist (Oren)

Who uses it: the urban ecologist, when drafting or revising `docs/research/urban-ecology.md`, greening entries
(intervention cards) for the adaptation lab, and canopy analysis specs. Reviewers of that work (urban-climatologist,
statistician, methodology-auditor) may read it to see what the author was working from.

This folder goes deeper than the preloaded skills (claim-rules, evidence-grading, heat-stress-metrics, statistical-analysis,
in-situ-sensing, gis-analysis, research-synthesis, literature-search). It does not repeat them. Every fact here comes from a
repo doc (path cited) or a `bibliography.json` record (`[source-id]`). No web page was needed for this folder; nothing here
was fetched from the web.

Last updated: 2026-12-10.

## Reading order

1. `docs/01-tree-cooling-by-metric.md` - what "trees cool by X" means for LST, air temperature and heat index; the numbers
   you may quote and how to label them.
2. `docs/02-canopy-threshold-40pct.md` - where the 40% figure comes from, why it is not a target, and what a local test needs.
3. `docs/03-humidity-tradeoff.md` - transpiration, vapour-pressure deficit and the heat-index offset in humid climates.
4. `docs/04-species-hurricanes-establishment.md` - Florida hurricane survival rankings, debris, early mortality, maintenance.
5. `docs/05-green-gentrification.md` - displacement evidence and the hand-off to the environmental-justice researcher.
6. `methods/01-greening-intervention-card.md` - how we draft a greening card (fields, grading steps, wording).
7. `methods/02-local-canopy-threshold-test-spec.md` - analysis spec for testing a canopy non-linearity in the pilot counties.
8. `examples/street-trees-intervention-card.md` - illustrative card, every row graded and tagged.
9. `examples/claim-rewrite-review.md` - illustrative review: five common greening sentences rewritten to pass the claim rules.
10. `limitations.md`, then `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| "How many degrees do trees cool?" | docs/01 (answer: depends on metric, time of day, scale; quote with all five labels) |
| "Should Miami-Dade aim for 40% canopy?" | docs/02, methods/02 |
| "Do trees make heat index worse in humid cities?" | docs/03 |
| "Which species for hurricane country? Palms or shade trees?" | docs/04 |
| "How many planted trees will survive?" | docs/04 (planting-cohort mortality) |
| "Will greening displace residents?" | docs/05 (then hand to environmental-justice-researcher) |
| "What goes on a greening card in the adaptation lab?" | methods/01, examples/street-trees-intervention-card.md |
| "How do I test canopy-temperature relationships locally?" | methods/02 |
| "Is this sentence allowed in the app?" | examples/claim-rewrite-review.md, then `docs/research/scientific-uncertainty.md` |
| "What is unknown / who could resolve it?" | open-questions.md |

## Ownership boundaries (from `docs/expert-roster.md` and `.claude/agents/urban-ecologist.md`)

- Displacement-risk layers beside greening cards: environmental-justice-researcher.
- LST retrieval, cloud masks, emissivity: remote-sensing-specialist.
- Heat index, WBGT, UTCI computation and thresholds: heat-stress-scientist.
- Canopy-layer air temperature networks and traverses: urban-climatologist (and the in-situ-sensing skill).
- Costs of planting and maintenance: environmental-economist.
- Any number from an analysis: statistician reviews; methodology-auditor audits grades.
