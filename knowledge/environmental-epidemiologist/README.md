# Knowledge folder: environmental-epidemiologist (Ruth)

Last updated: 2026-12-10 (step 8). Read on demand, after `knowledge/_shared/README.md`, `docs/research/public-health.md`
and `docs/research/samples/health/`. Preloaded skills (heat-health-epidemiology, health-data-governance, causal-inference,
...) are not repeated here; these files go deeper.

## Reading order

1. `limitations.md`: what heat-health evidence and data cannot support in the pilot.
2. `docs/01-time-series-and-case-crossover.md`: the two designs, when each fits, what they control.
3. `docs/02-dlnm-mmt-attributable-burden.md`: cross-basis, lags, MMT, AF/AN definitions and their traps.
4. `examples/poisson_lag_irls_synthetic.py` and `.output.txt`: the core model in ~150 lines of numpy, on SYNTHETIC data.
5. `methods/01-dlnm-template-spec.md`: the spec you hand to the statistician for the full template.
6. `docs/03-effect-modification.md`: who is most affected, and which evidence is individual vs ecological.
7. `docs/04-cdc-places-model-based-estimates.md`: PLACES method and CDC's own cautions (verified on cdc.gov 2026-12-10).
8. `methods/02-places-display-protocol.md` and `examples/places-tract-card.md`: how a PLACES value appears in the app.
9. `docs/05-health-data-governance.md`: DUAs, small cells, no PHI; what this repo may hold.
10. `methods/03-index-validation-design.md`: how a vulnerability index would be checked against local outcomes (gap 4).
11. `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| Time series or case-crossover for county ED data? | docs/01 |
| What lag window, df, reference temperature? | docs/02, methods/01 |
| How do I report an attributable fraction honestly? | docs/02 (forward/backward, model-based) |
| Is a heat RR "lower in Florida" meaning lower burden? | docs/03 (no) |
| Can PLACES evaluate Miami-Dade's Heat Season? | docs/04 (CDC says no) |
| Can I rank tracts by PLACES prevalence? | docs/04 (CDC says not for overall health ranking) |
| What suppression threshold applies? | docs/05 (the DUA's; this repo sets none) |
| What does the statistician need from me? | methods/01 |
| How would we validate a vulnerability index locally? | methods/03 (effect modification by index strata, not same-outcome fit) |

## Hand-offs (through the orchestrator)

Template implementation and runs: statistician (under `analysis/`). Exposure metrics (HI, WBGT, station vs ERA5):
heat-stress-scientist, climatologist. Policy evaluation designs: policy-programme-researcher. Index validation:
environmental-justice-researcher. Storage and access controls: security-engineer.
