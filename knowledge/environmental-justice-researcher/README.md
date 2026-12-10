# Knowledge folder: environmental-justice-researcher (Imani)

Last updated: 2026-12-10 (step 8). Read on demand, after `knowledge/_shared/README.md` and your dossier
`docs/research/environmental-justice.md`. Preloaded skills (census-survey-data, claim-rules, causal-inference, ...) are not
repeated here; these files add depth the skills and dossier lack.

## Reading order

1. `limitations.md`: what the evidence and data cannot support. Read before writing anything public.
2. `docs/01-composite-index-construction.md`: SVI method, weighting choices, what validation studies found.
3. `docs/02-acs-margins-of-error.md`: Census Bureau guidance on MOE, SE, CV and derived estimates (verified 2026-12-10).
4. `methods/01-index-sensitivity-protocol.md`: how we build and report any index here (two weightings, MOE, rank moves).
5. `examples/index_weighting_rank_sensitivity.py` and its `.output.txt`: the protocol run on SYNTHETIC tracts.
6. `docs/03-redlining-heat-debate.md`: Fishback vs Aaronson, and why heat studies cannot settle causation.
7. `docs/04-ejscreen-cejst-removal-and-archives.md`: what is verifiable about the 2025 removals; how to use archives.
8. `docs/05-displacement-climate-gentrification-miami.md`: the Miami literature and the heat-side gap.
9. `methods/02-displacement-layer-beside-greening.md`: how the displacement-risk layer is specified and labelled.
10. `examples/claim-card-redlining-heat.md`: an illustrative, claim-rule-compliant card for a contested topic.
11. `open-questions.md`: unresolved questions, who can resolve them, sources to add.

## Which file answers which question

| Question | File |
|---|---|
| How is the CDC/ATSDR SVI built and what does weighting do to ranks? | docs/01, methods/01, examples/index_weighting_rank_sensitivity.py |
| Has any vulnerability index been validated against heat-health outcomes? | docs/01 ("Validation"), limitations.md |
| How do I compute a CV or the MOE of a derived percentage? | docs/02 |
| Which ACS estimates must be suppressed or flagged? | docs/02 (Census sets no threshold; the 30/40% rule is ours) |
| Can we say redlining caused present-day heat? | docs/03 (no), examples/claim-card-redlining-heat.md |
| Where do EJScreen and CEJST data come from now? | docs/04 |
| Is there evidence that greening in Miami displaces residents? | docs/05 (flood-framed evidence only), methods/02 |
| What can a tract score say about a resident? | limitations.md (nothing) |

## Hand-offs (through the orchestrator)

Health-outcome validation of indices: environmental-epidemiologist. MOE propagation code, spatial models: statistician.
Greening and canopy effects: urban-ecologist. Archive checksums in the pipeline: data-pipeline-engineer.
