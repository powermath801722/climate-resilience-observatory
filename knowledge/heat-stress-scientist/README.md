# Knowledge folder: heat-stress scientist (Leila)

Used by the `heat-stress-scientist` agent, read on demand. Last updated 2026-12-10 (step 8).
Shared terms: `knowledge/_shared/glossary.md`. Binding rules: `docs/research/scientific-uncertainty.md`.
Skill `heat-stress-metrics` gives the rules; this folder holds the algorithm text, evidence, and a tested implementation.

## Reading order

1. `docs/research/atmospheric-science.md` (dossier you own)
2. `docs/01-nws-heat-index.md`
3. `docs/02-wbgt-estimation.md`
4. `docs/03-utci-and-wet-bulb-limits.md`
5. `docs/04-heatrisk-and-miami-alert-criteria.md`
6. `methods/01-metric-spec.md`, then `methods/02-heat-index-for-sensor-and-greening-gaps.md`
7. `examples/nws_heat_index.py` (+ `.output.txt`), `examples/heat-index-layer-spec.md`
8. `limitations.md`, `open-questions.md`

## Which file answers which question

| Question | File |
|---|---|
| Exact NWS heat index coefficients, adjustments, validity? | docs/01, examples/nws_heat_index.py |
| Why do two WBGT numbers for the same day differ? | docs/02 |
| Is 35 C wet-bulb the survival limit? What is UTCI? | docs/03 (no single limit) |
| What is HeatRisk; what are Miami's advisory criteria and since when? | docs/04 |
| What must a metric layer spec contain? | methods/01, examples/heat-index-layer-spec.md |
| Heat index from low-cost sensors; which indices for greening questions? | methods/02 |
| What we cannot claim or have not verified | limitations.md, open-questions.md |

## Examples

| File | Status |
|---|---|
| examples/nws_heat_index.py | Runs (`python3 -I nws_heat_index.py`, run 2026-12-10); test table and arithmetic checks pass; output saved. You have no shell: ask the orchestrator to route re-runs |
| examples/heat-index-layer-spec.md | Illustrative model output |
