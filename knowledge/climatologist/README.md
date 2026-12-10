# Knowledge folder: climatologist (Cyrus)

Used by the `climatologist` agent, read on demand before answering. Last updated 2026-12-10 (step 8).
Shared terms: `knowledge/_shared/glossary.md`. Binding rules: `docs/research/scientific-uncertainty.md`.
The preloaded skill `climate-data-analysis` gives the rules; this folder gives the reasons, the evidence and worked checks.

## Reading order

1. `docs/research/climate-science.md` (the dossier; sample results and six caveats)
2. `docs/01-normals-and-baselines.md`
3. `docs/02-era5-vs-stations.md`
4. `docs/03-cmip6-scenarios-ensembles-downscaling.md`
5. `docs/04-attribution.md`
6. `methods/01-hot-night-counts-and-trends.md`, then `methods/02-presenting-projection-ranges.md`, then
   `methods/03-night-time-humid-heat-climatology.md`
7. `examples/` (run them; outputs are saved beside them)
8. `limitations.md`, `open-questions.md`

## Which file answers which question

| Question | File |
|---|---|
| Which baseline do I state; what is a WMO standard normal? | docs/01-normals-and-baselines.md |
| Can I use ERA5 as "Miami's temperature"? How big is the bias? | docs/02-era5-vs-stations.md |
| How do I present a 2050 projection; what can NEX-GDDP-CMIP6 do? | docs/03, methods/02, examples/multimodel_range_synthetic.py |
| Can I say climate change caused 2024's hot nights? | docs/04-attribution.md (no) |
| How do I compute and check hot-night counts and trends? | methods/01, examples/hot_nights_decadal_check.py |
| How do I add dew point, minimum heat index and minimum WBGT at night? | methods/03 |
| What can't our data support yet? | limitations.md, open-questions.md |

## Examples (run 2026-12-10, outputs saved)

| Script | What it shows | Command |
|---|---|---|
| examples/hot_nights_decadal_check.py | Re-derives decadal means, baseline stats, OLS trend and 2024 rank from the saved samples and checks them against miami_results.json (all checks passed) | `python3 -I hot_nights_decadal_check.py` |
| examples/multimodel_range_synthetic.py | SYNTHETIC: per-scenario median and spread across models (scenarios never pooled), and the error from differencing against reanalysis | `python3 -I multimodel_range_synthetic.py` |
