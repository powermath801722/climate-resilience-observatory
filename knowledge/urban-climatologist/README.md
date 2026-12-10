# Knowledge folder: urban climatologist (Tomas)

Used by the `urban-climatologist` agent, read on demand. Last updated 2026-12-10 (step 8).
Shared terms: `knowledge/_shared/glossary.md`. Binding rules: `docs/research/scientific-uncertainty.md`.
Skills `in-situ-sensing`, `heat-stress-metrics`, `climate-data-analysis` give rules; this folder gives the evidence, the
Miami-specific picture and a campaign design for Tier-1 gap 1.

## Reading order

1. `docs/research/urban-climatology.md` (dossier you own)
2. `docs/01-surface-vs-canopy-uhi.md`
3. `docs/02-surface-energy-balance.md`
4. `docs/03-local-climate-zones.md`
5. `docs/04-day-night-and-miami-decoupling.md`
6. `methods/01-air-temperature-layer-campaign-design.md`, then `methods/02-traverse-detrending.md`
7. `examples/traverse_detrend_synthetic.py` (+ output), `examples/atlas-interpretation-lst-layer.md`
8. `limitations.md`, `open-questions.md`

## Which file answers which question

| Question | File |
|---|---|
| Can I call the LST map an air-temperature or heat map? | docs/01, docs/04 (no) |
| Why are some neighbourhoods hotter (mechanisms)? | docs/02 |
| How do I describe urban form; how to stratify sites? | docs/03 |
| What do we know about Miami day vs night and seasons? | docs/04 |
| How would we build the air-temperature / heat-index layer? | methods/01 |
| How do we compare LST with station and ERA5 air temperature at overpass time? | knowledge/remote-sensing-specialist/methods/02-lst-station-era5-comparison-and-canopy-covariate.md (joint note) |
| How do I remove time trends from traverse data? | methods/02, examples/traverse_detrend_synthetic.py |
| How should atlas text read? | examples/atlas-interpretation-lst-layer.md |

## Examples

| File | Status |
|---|---|
| examples/traverse_detrend_synthetic.py | SYNTHETIC; proposed method, statistician to approve. Run 2026-12-10 with `python3 -I traverse_detrend_synthetic.py`; output saved. You have no shell: ask the orchestrator to route re-runs |
| examples/atlas-interpretation-lst-layer.md | Illustrative model output |
