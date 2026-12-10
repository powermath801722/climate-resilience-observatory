---
title: Effect sizes with intervals, sensitivity analysis and the E-value
agent: statistician
sources:
  - id: greenland2016-p-value-misinterpretations
  - id: schielzeth2010-centring-standardising
  - id: vanderweele2017-e-value
  - id: skarha2021-irma-nursing-homes-power
  - id: rojasrueda2019-greenspace-mortality-meta
  - id: tennant2020-dags-review
  - id: iungman2023-trees-mortality
  - id: beccari2016-indicators
summary: Report every estimate per meaningful unit with a 95% interval before any p-value; quantify robustness to unmeasured confounding with the E-value for the estimate and the CI limit nearest the null; run pre-specified sensitivity analyses for analytic choices and propagate input uncertainty in models.
related: [../examples/e_value_calculator.py, 04-multiple-imputation.md, ../../../docs/research/statistical-methods.md, ../../../.claude/skills/causal-inference/SKILL.md]
---

# Effect sizes, sensitivity analysis and E-values

## Effect sizes with intervals

- Coefficient per meaningful unit (e.g. per 10 pp canopy, per 1 °C) with a 95% interval; avoid significance dichotomies
  (`statistical-methods.md`, item 9; [greenland2016-p-value-misinterpretations], which lists 25 misinterpretations of P
  values, CIs and power).
- Centre and standardise to aid interpretation, but report on the natural scale too [schielzeth2010-centring-standardising].
- Practical vs statistical significance: a 0.1 °C difference can be "significant" with 1,000 tracts and practically
  negligible (`statistical-methods.md`).
- Always state the estimand (only 21% of DAG papers did [tennant2020-dags-review]).

## E-value [vanderweele2017-e-value]

Definition (record): the minimum strength of association, on the risk-ratio scale, that an unmeasured confounder would need
with both exposure and outcome to fully explain away an association; report it for the estimate and the CI limit closest
to the null. Limitation (record): it does not address measurement error or selection bias and can be misread as proof of
causality.

Formula used in `examples/e_value_calculator.py`: for RR >= 1, E = RR + sqrt(RR(RR - 1)); for RR < 1 use 1/RR; E(CI) = 1 when
the interval includes 1. **Verification status:** the bibliography record holds the definition, not the formula; the
formula was not re-checked against the paper text in this session (no web access for this role). The script checks
internal properties (symmetry E(RR) = E(1/RR); E >= max(RR, 1/RR); E = 1 at RR = 1).

### Table 2: hand-worked E-values (checked by the script, saved output 2026-12-10)

| Case | Estimate (CI) | E point | E CI | Working |
|---|---|---:|---:|---|
| T1 arithmetic | RR 3.9 | 7.2630 | - | 3.9 + sqrt(11.31) = 3.9 + 3.3630 |
| T2 null | RR 1.0 (0.8-1.25) | 1.0000 | 1.0000 | CI includes 1 |
| T3 protective | RR 0.5 (0.4-0.625) | 3.4142 | 2.5798 | 1/0.5 = 2: 2 + sqrt(2); 1/0.625 = 1.6: 1.6 + sqrt(0.96) = 1.6 + 0.9798 |
| T4 CI crosses 1 | RR 1.30 (0.95-1.78) | 1.9245 | 1.0000 | 1.3 + sqrt(0.39) = 1.3 + 0.6245 |
| A1 Irma power loss, 7-day death | OR 1.25 (1.05-1.48) [skarha2021-irma-nursing-homes-power] | 1.8090 | 1.2791 | 1.25 + sqrt(0.3125); 1.05 + sqrt(0.0525). **Assumes OR approximates RR (rare outcome) - not verified** |
| A2 greenness, all-cause mortality | HR 0.96 (0.94-0.97) per 0.1 NDVI [rojasrueda2019-greenspace-mortality-meta] | 1.2500 | 1.2095 | 1/0.96 = 1.04167: + 0.20833; 1/0.97 = 1.03093: + 0.17856. Assumes HR approximates RR; pooled with I2 = 95% |

The first run caught two slips in an earlier draft of this table (T3 CI, A2 CI); both were re-worked by hand and corrected
before the output was saved. This is the reason the table is tested.

Reading A2: a confounder associated with both greenness and mortality by RR ~1.21 each could move the CI limit to the null -
a weak confounder, consistent with `urban-ecology.md` listing residual socioeconomic confounding as a competing explanation.

## Other sensitivity analyses we run

| Choice | Sensitivity analysis |
|---|---|
| Spatial weights | rook, queen, kNN (statistical-methods research gap 2) |
| Scale and zoning | MAUP panel (`methods/03`) |
| Exposure metric | LST vs modelled air temperature vs heat index (`research-methodology.md`, gap 5) |
| Missing data | complete-case vs MI; delta adjustment for MNAR (docs/04) |
| DLNM specification | knots, lag length, df for time (`methods/02-dlnm-implementation-spec.md`) |
| Index weights | alternative weighting/aggregation; only 19% of index methods do this [beccari2016-indicators] |
| Model inputs (HIA-type) | Monte Carlo propagation, as in [iungman2023-trees-mortality] |

## How this applies to the Observatory

- No estimate is shown without its interval; p-values only as secondary.
- E-values accompany observational effect estimates the app quotes, with the caveat line about measurement error and
  selection. They never upgrade a grade by themselves.
