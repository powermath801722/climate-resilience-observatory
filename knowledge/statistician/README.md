# Knowledge folder: statistician (Theo)

Who uses it: the statistician, when writing analysis plans and code, reviewing every number from the science agents, and
maintaining `docs/research/statistical-methods.md` and `research-methodology.md`. The methodology auditor (Theo's reviewer)
may read it to see what the analysis code was checked against.

It goes deeper than the preloaded skills (statistical-analysis, spatial-statistics, causal-inference,
uncertainty-reporting, reproducible-research, gis-analysis, census-survey-data, heat-health-epidemiology, claim-rules) and
builds on the repo sample `docs/research/samples/methods/morans_i_permutation_synthetic.py`, which two examples here import
rather than copy. The statistician has no web access; nothing in this folder was fetched from the web. Facts come from repo
docs and `bibliography.json`. Where a formula is used whose primary source is not in the bibliography, the note says so.

Last updated: 2026-12-10.

## Reading order

1. `docs/01-morans-lisa-fdr.md` - what the sample shows; permutation budgets; hand-worked BH table.
2. `docs/02-spatial-lag-vs-error.md` - choosing models; impacts (direct, indirect, total) for lag models.
3. `docs/03-maup.md` - scale and zoning; what the synthetic extension shows.
4. `docs/04-multiple-imputation.md` - mechanisms in this project's data; MI procedure; MOE is not missingness.
5. `docs/05-effect-sizes-sensitivity-evalue.md` - intervals first; E-value table; sensitivity analyses we run.
6. `methods/01-lisa-fdr-workflow.md` - LISA on real pilot tracts (islands, budget, categories, checklist).
7. `methods/02-dlnm-implementation-spec.md` - numpy-only DLNM plan (spec only; nothing implemented).
8. `methods/03-maup-sensitivity-panel.md` - the panel layout every area-level estimate gets.
9. `examples/` - three runnable scripts with saved output (below).
10. `limitations.md`, `open-questions.md`.

## Examples (all run 2026-12-10; outputs saved beside them)

| Script | What it shows | Data | Command | Result |
|---|---|---|---|---|
| `examples/e_value_calculator.py` | E-values for 4 arithmetic tests and 2 published estimates | standard library; published estimates from bibliography records | `python3 e_value_calculator.py` | ALL TESTS PASS (exit 0) |
| `examples/benjamini_hochberg_check.py` | BH step-up vs a hand-worked table; agreement with the repo sample's BH | SYNTHETIC p-values | `python3 -B benjamini_hochberg_check.py` | ALL CHECKS PASS (exit 0) |
| `examples/maup_aggregation_synthetic.py` | scale and zoning effects on I, r, slope, residual I; extends the repo sample | SYNTHETIC 32x32 lattice | `python3 -B maup_aggregation_synthetic.py` | runs (exit 0); no assertions, descriptive |

Use `-B` for the two scripts that import the repo sample, so no `__pycache__` is written into `docs/research/samples/methods/`.

## Which file answers which question

| Question | File |
|---|---|
| "How many permutations do I need for FDR on N tracts?" | docs/01, methods/01 |
| "Is BH valid for LISA?" | docs/01 (dependence caveat) |
| "Lag or error model? What do I report?" | docs/02 |
| "Why does my tract result differ from block group?" | docs/03, methods/03 |
| "Can I drop tracts with missing LST?" | docs/04 |
| "How robust is this association to unmeasured confounding?" | docs/05, examples/e_value_calculator.py |
| "How do we build the heat-mortality DLNM without R?" | methods/02 |
