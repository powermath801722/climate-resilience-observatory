# Limitations: statistician

Last updated 2026-12-10.

## Tools and environment

- **No R and no scipy** in this environment (`python3 -c "import scipy"` fails; numpy 2.5.3 and pandas 3.0.5 present,
  checked 2026-12-10). So: no `dlnm`, `mice`, `spdep`; no scipy distributions or optimisers. Everything is numpy, which
  means home-grown code that must be validated against a reference implementation run elsewhere (methods/02).
- PySAL is not installed (`import esda` and `import libpysal` fail; no `Rscript` on PATH; checked 2026-12-10). No library
  function names are given in these notes because they were not verified.
- No web access for this role; methods literature beyond `bibliography.json` records cannot be checked directly.

## Evidence (methods literature)

- Several standard references are attribution-only (no abstract reviewed): [moran1950-continuous-stochastic],
  [anselin1996-lm-diagnostics], [bivand2018-comparing-lisa-implementations], [wasserstein2016-asa-p-values].
- [sterne2009-multiple-imputation] is a one-line record; [gasparrini2010-dlnm] and [bhaskaran2013-timeseries] findings
  beyond the abstract were not reviewed.
- The E-value formula and Rubin's combining rules are used without their text in the bibliography (docs/04, docs/05).
- BH's original guarantee assumes independence [benjamini1995-fdr]; local spatial tests are dependent, and no
  dependence-robust FDR reference is in the bibliography.

## Data

- No local health exposure-response exists for the three counties (`literature-review.md`, point 5).
- Model-based small-area estimates (CDC PLACES) risk circularity as outcomes (`statistical-methods.md`).
- LST tract summaries carry cloud-related missingness biased toward drier conditions [muse2024-miami-lst-sat].
- ACS margins of error are large at block-group level (census-survey-data skill).

## Examples

- All three examples use synthetic data or published estimates; none is evidence about the pilot.
- The MAUP example has no assertions (descriptive); its interpretation text was corrected after the first run to match
  the output.
- The E-value applied cases treat an OR and an HR as risk ratios under an unverified rare-outcome assumption.
