# Knowledge folder: infrastructure-resilience-engineer (Hugo)

Who uses it: the infrastructure and resilience engineer, when drafting or revising `docs/research/infrastructure.md` and
`docs/research/risk-and-resilience.md`, intervention cards (roofs, pavements, backup power, transit shade), compound-risk
specs, and the hazard and outage components supplied to vulnerability indices (the environmental-justice researcher owns
index design). Reviewers (heat-stress-scientist, environmental-epidemiologist, statistician, methodology-auditor) may read it.

It goes deeper than the preloaded skills (research-synthesis, evidence-grading, uncertainty-reporting, claim-rules,
literature-search, gis-analysis, heat-stress-metrics) without repeating them. Facts come from repo docs (path cited) or
`bibliography.json` records (`[source-id]`). The FEMA NRI technical documentation was **not** fetched in this session; NRI
heat-wave method details remain unverified (see docs/06).

Last updated: 2026-12-10.

## Reading order

1. `docs/01-cool-roofs-measured-vs-modelled.md`
2. `docs/02-cool-pavements-conflicting-evidence.md`
3. `docs/03-passive-survivability-indoor-heat.md`
4. `docs/04-grid-peak-demand-outage-risk.md`
5. `docs/05-irma-nursing-homes.md`
6. `docs/06-fema-nri-and-compound-hazards.md`
7. `methods/01-infrastructure-intervention-card.md` - card layout and grading steps for building/grid interventions.
8. `methods/02-compound-heat-outage-layer-spec.md` - spec for the heat + outage compound layer.
9. `examples/cool-pavements-intervention-card.md` - illustrative card showing a contested finding.
10. `examples/indoor_temp_outage_synthetic.py` and `.output.txt` - SYNTHETIC lumped-capacitance indoor-temperature decay
    during an outage (modelled, teaching only).
11. `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| "Do cool roofs work in Florida? How much energy do they save?" | docs/01 (no reviewed Florida field number exists) |
| "Do cool pavements cool pedestrians?" | docs/02, examples/cool-pavements-intervention-card.md |
| "How fast does a home heat up when the power goes out?" | docs/03, examples/indoor_temp_outage_synthetic.py (synthetic) |
| "Are fans enough?" | docs/03 |
| "How does heat stress the grid? How common are outages?" | docs/04 |
| "What happened in Florida nursing homes after Irma?" | docs/05 |
| "Can we show NRI heat-wave scores? What do they mean?" | docs/06 |
| "What are compound hazards for South Florida?" | docs/06, methods/02 |
| "Can the app say backup-power rules save lives?" | docs/05 (no: not evaluated) |

## The two things this role never does (from `.claude/agents/infrastructure-resilience-engineer.md`)

- Present modelled effects as measured.
- Present NRI or any index score as a probability.
