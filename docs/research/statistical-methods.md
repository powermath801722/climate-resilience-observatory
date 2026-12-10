# Statistical methods companion (division `statistical-methods`)

Status: practical companion, retrieved 2026-12-10. Every methods reference below was discovered via live OpenAlex queries and its DOI resolved via Crossref. A runnable, numpy-only example on **synthetic data** is at `docs/research/samples/methods/morans_i_permutation_synthetic.py`, and its real output is saved next to it as `morans_i_permutation_synthetic_output.txt`.

## Scope

How the Observatory should run and report its own tract-level analyses of heat exposure, canopy, socioeconomic vulnerability and health indicators across Miami-Dade, Broward and Palm Beach. Topics:

- descriptive statistics;
- correlation vs regression;
- transformations;
- global and local spatial autocorrelation (Moran's I, LISA, Gi*);
- spatial lag/error models and geographically weighted regression;
- small-area rates;
- missing data;
- multiple comparisons;
- effect sizes with intervals;
- time-series basics for daily heat-health data.

Causal design questions are in `research-methodology`.

## Core concepts and terminology

- **Spatial weights matrix W.** This defines "neighbours", for example rook or queen contiguity, k-nearest neighbours or distance bands. It is often row-standardised. Every spatial statistic is conditional on W, so report it.
- **Global Moran's I** [moran1950-continuous-stochastic]: I = (n/S0) · z'Wz / z'z, with expectation -1/(n-1) under no autocorrelation. It is a descriptive index of similarity among neighbours. It is not an estimate of a spatial-lag parameter. In the synthetic demo, a process with rho = 0.6 gives I = 0.31.
- **Permutation (randomisation) inference.** Shuffle values over locations, recompute the statistic, and compute pseudo-p = (extremes + 1)/(permutations + 1). The minimum attainable p is 1/(permutations + 1).
- **LISA / local Moran's I_i** [anselin1995-lisa]. This decomposes global I into per-location contributions to flag local clusters (high-high, low-low) and spatial outliers. For row-standardised W, the mean of I_i equals global I.
- **Getis-Ord Gi / Gi*** [getis1992-g-statistics; ord1995-local-gi-star]. Local concentration of high or low values within a distance. Use it alongside Moran's I, not instead of it. Ord and Getis suggested a Bonferroni criterion for extreme values.
- **Spatial lag vs spatial error model.** Lag: y = rho·Wy + Xb + e, a substantive spillover in the outcome. Error: y = Xb + u, u = lambda·Wu + e, where autocorrelation is in unobserved factors. Robust Lagrange multiplier diagnostics help choose between them [anselin1996-lm-diagnostics] (content not reviewed; standard attribution). The broader field is reviewed in [anselin2010-thirty-years-spatial-econometrics].
- **GWR / MGWR.** These give local regression coefficients. MGWR lets each covariate have its own bandwidth (spatial scale) [fotheringham2017-mgwr], and a Python implementation exists [oshan2019-mgwr-python].
- **Disease mapping (BYM / BYM2).** Bayesian smoothing of small-area rates with structured and unstructured random effects [besag1991-bym]. BYM2 reparameterises this so hyperpriors are interpretable [riebler2016-bym2].
- **Missing data mechanisms** [rubin1976-missing-data]: MCAR, MAR and MNAR. Ignoring the missing-data process is justified only under MAR, plus distinctness for likelihood/Bayesian inference.
- **False discovery rate** [benjamini1995-fdr]. This controls the expected proportion of false rejections and is more powerful than familywise control when many nulls are false. The original proof assumes independent tests.

## Foundational work

- Moran 1950 for Moran's I [moran1950-continuous-stochastic] (content not reviewed; attribution).
- Box and Cox 1964 for likelihood-based power transformations [box1964-transformations].
- Rubin 1976 for missing-data theory [rubin1976-missing-data].
- Besag, York and Mollié 1991 for BYM [besag1991-bym].
- Getis and Ord 1992 and Ord and Getis 1995 for G statistics [getis1992-g-statistics; ord1995-local-gi-star].
- Anselin 1995 for LISA [anselin1995-lisa]; Anselin et al. 1996 for LM diagnostics [anselin1996-lm-diagnostics].
- Benjamini and Hochberg 1995 for FDR [benjamini1995-fdr].

## Recent work (last 5 years)

- **PySAL ecosystem (2021)** is the current open-source Python stack (libpysal, esda, spreg, mgwr) [rey2021-pysal-ecosystem], building on [rey2007-pysal]. Bivand and Wong compared implementations of global and local indicators across software [bivand2018-comparing-lisa-implementations] (content not reviewed). Cross-check any home-grown code against a maintained library.
- **Interpretation of p-values and intervals.** Greenland et al. list 25 common misinterpretations of P values, CIs and power, and warn that selective reporting distorts P values [greenland2016-p-value-misinterpretations]. The ASA statement [wasserstein2016-asa-p-values] is cited for context (content not reviewed).
- Few genuinely new methods papers fall in 2021-2026 here; the core spatial statistics toolkit is mature. Recent methodological debate, such as spatial confounding [khan2020-restricted-spatial-regression], is covered in `research-methodology`.

## Systematic reviews and meta-analyses

Not applicable in the usual sense; this division is built on methods papers. Relevant review-type items:

- [dormann2007-spatial-autocorrelation-methods]: a review of six approaches for spatially autocorrelated residuals (in `research-methodology`).
- [greenland2016-p-value-misinterpretations]: a structured review of misinterpretations.

## Consensus

1. Report effect sizes with confidence (or credible) intervals, not only p-values [greenland2016-p-value-misinterpretations; schielzeth2010-centring-standardising].
2. Test regression residuals for spatial autocorrelation before trusting standard errors [dormann2007-spatial-autocorrelation-methods]. The synthetic demo (case C) shows residual Moran's I = 0.46 when errors are spatially autocorrelated.
3. Use permutation inference for Moran's I and local statistics, and state the number of permutations and the weights.
4. Local cluster maps require multiplicity handling [ord1995-local-gi-star; benjamini1995-fdr] and should be labelled exploratory [anselin1995-lisa].
5. Use multiple imputation (or another principled method) rather than complete-case analysis when data are plausibly MAR, and report the method [sterne2009-multiple-imputation; vanbuuren2011-mice].
6. Smooth small-area health rates; raw rates in small-population tracts are unstable [riebler2016-bym2].
7. For daily heat-health series, model non-linear and lagged temperature effects and control seasonality and long-term trend [gasparrini2010-dlnm; bhaskaran2013-time-series-regression].

## Live disagreements and competing explanations

- **FDR vs Bonferroni for LISA maps.** Bonferroni is conservative with hundreds of correlated local tests [ord1995-local-gi-star]. BH-FDR is more powerful but its original guarantee assumes independence [benjamini1995-fdr]. In the synthetic demo, 999 permutations make Bonferroni unattainable (minimum p = 0.001 > 0.05/225). With 9,999 permutations, BH and Bonferroni each flag 1 of 225 units, while 34 pass unadjusted p <= 0.05, and the field is truly autocorrelated. Neither the adjusted nor the unadjusted map is "the" cluster map, so report both, with the method.
- **Lag vs error vs GWR.** LM diagnostics favour one specification [anselin1996-lm-diagnostics], but substantive theory should decide. Is heat spillover in the outcome (lag) or in omitted shared causes (error)? GWR/MGWR coefficients vary locally and are prone to over-interpretation [fotheringham2017-mgwr].
- **Transform or model the scale?** Box-Cox transformations stabilise variance [box1964-transformations] but change the estimand. For counts and rates, GLMs (Poisson or negative binomial with population offsets) are often preferable to transforming rates.

## Methods and measurement limits (practical guidance)

**1. Descriptive statistics by tract**

- Report n tracts, missingness, median and IQR alongside mean and SD. Heat and canopy are often skewed.
- Weight by population when describing exposure of people. Leave unweighted when describing places.
- Flag tracts with small populations (rates unstable) and those dominated by water, parks or airports. LST there is not residential exposure.

**2. Correlation vs regression**

- Spearman or Pearson correlations describe bivariate association only.
- Regression with covariates chosen from a DAG (see `research-methodology`) estimates conditional associations. Centre and standardise to aid interpretation [schielzeth2010-centring-standardising].
- Neither establishes causation at the tract level.

**3. Transformations**

- Log for right-skewed positives (income, population density). Logit or arcsine-sqrt for proportions bounded away from 0 and 1.
- Box-Cox for empirical choice [box1964-transformations].
- Back-transform results for communication and state the scale.

**4. Spatial autocorrelation**

- Global Moran's I on outcomes and on model residuals.
- Use LISA [anselin1995-lisa] or Gi* [ord1995-local-gi-star] for exploration only.
- Always report W, the permutations and the multiplicity adjustment.
- Islands (tracts without neighbours, such as barrier islands and keys) need explicit handling in W, for example k-nearest neighbours.

**5. Spatial regression**

- Start with OLS, then residual Moran's I, then LM diagnostics [anselin1996-lm-diagnostics], then a spatial lag or error model if needed.
- In lag models, report direct, indirect and total impacts rather than the raw coefficient.

**6. Small-area rates**

- Use empirical-Bayes or BYM2 smoothing [riebler2016-bym2], with population offsets in count models.

**7. Missing data**

- Diagnose the pattern; assume MAR only with justification [rubin1976-missing-data].
- Use multiple imputation with the analysis variables (including outcome) in the imputation model [sterne2009-multiple-imputation; vanbuuren2011-mice].
- Note that ACS margins of error are measurement uncertainty, not missingness, and should be propagated or at least displayed.

**8. Multiple comparisons**

- Pre-specify primary analyses.
- Use BH-FDR across tracts or outcomes [benjamini1995-fdr], and report the family over which it was applied.

**9. Effect sizes with intervals**

- Report the coefficient per meaningful unit (for example per 10 percentage points of canopy) with a 95% CI. Prefer CIs to p-values, and avoid "significant/non-significant" dichotomies [greenland2016-p-value-misinterpretations].
- Distinguish statistical from practical significance: a 0.1 C difference can be "significant" with n = 1,000 tracts and still be practically negligible.

**10. Temporal analyses**

- Daily heat-mortality or ED data need time-series or case-crossover models with DLNM for lags and non-linearity [gasparrini2010-dlnm; bhaskaran2013-time-series-regression].

**Limits**

- The synthetic demo is a teaching tool on a regular lattice. Real tract geometries have irregular neighbour counts, islands and edge effects.
- Permutation p-values for regression residuals are approximate because residuals are not exchangeable (noted in the script output).

## Relevant datasets

The datasets the app will analyse are documented by the data-sources division (`docs/research/dataset-register.csv`). Statistical notes on them:

- **ACS 5-year tract estimates.** Carry margins of error, and the 5-year period is a temporal mismatch with single-date LST.
- **CDC PLACES tract estimates.** A sample is at `samples/health/`. These are model-based small-area estimates, so regressing on them risks circularity when the same covariates were used to produce them.
- **Landsat LST.** Sample metadata is in `samples/data-sources/`. Aggregate to tracts with documented zonal rules, such as the mean of valid pixels, and the cloud and water masks used.

## Case studies (with evidence strength)

1. **Synthetic Moran's I demonstration** (this repository; not evidence about any place). On a 15x15 rook-contiguity lattice with an SAR field (rho = 0.6): global I = 0.3056, pseudo-p = 0.001 (999 permutations). An independent field gave I = -0.0318, p = 0.292. OLS with spatially autocorrelated errors gave residual I = 0.4595, p = 0.001. Local Moran: 34/225 units at unadjusted p <= 0.05 versus 1/225 after BH-FDR with 9,999 permutations. Evidence strength: not applicable (pedagogical).
2. **Canopy-income spatial regression in seven US cities** [schwarz2015-trees-grow-on-money] (urban-ecology source). SAR models had higher R2 than OLS, showing spatial autocorrelation matters for tract/block-group equity analyses. Evidence strength: moderate (descriptive).
3. **Global tree cooling efficiency** [yang2022-global-tree-cooling-efficiency] (urban-ecology source). Bivariate regressions overestimated cooling efficiency compared with multivariable models, a worked example of why correlation is not the regression estimand. Evidence strength: moderate for this methodological point.
4. **DLNM temperature-mortality, New York illustration** [gasparrini2010-dlnm]: the standard template for lagged non-linear heat effects.

## Interventions (claimed vs measured effect, evidence grade)

Analytic "interventions" for the app's pipeline:

| Practice | Claimed benefit | Evidence | Grade |
|---|---|---|---|
| Permutation-based Moran's I with reported W | Valid inference without normality | [anselin1995-lisa]; synthetic demo | Standard practice |
| BH-FDR on local statistics | Fewer false hot spots with better power than Bonferroni | [benjamini1995-fdr]; demo shows the power trade-off | Standard; independence caveat |
| Spatial error/lag models when residual I is high | Correct SEs and spillover estimates | [anselin1996-lm-diagnostics; dormann2007-spatial-autocorrelation-methods] | Standard; not a confounding fix |
| Multiple imputation | Less bias than complete-case under MAR | [rubin1976-missing-data; sterne2009-multiple-imputation] | Standard |
| BYM2 smoothing of tract health rates | Stable small-area rates | [riebler2016-bym2] | Standard in disease mapping |
| Effect sizes with CIs; no significance dichotomies | Fewer misinterpretations | [greenland2016-p-value-misinterpretations] | Consensus guidance |

## Research gaps this app could address

1. An open, reproducible pipeline (PySAL-based [rey2021-pysal-ecosystem]) for tract-level heat equity statistics in the pilot counties, with all choices exposed (W, scale, permutations, adjustment).
2. A sensitivity panel showing how Moran's I and regression coefficients change with W (rook, queen, kNN), scale (block group, tract) and exposure metric (LST vs modelled air temperature).
3. Propagation of ACS margins of error into vulnerability indices.
4. MGWR exploration of where canopy-LST associations vary across the three counties, labelled exploratory [fotheringham2017-mgwr].

## Implications for the Observatory

The app **may**:

- display global and local Moran's I with permutation p-values, stated weights and FDR-adjusted local maps;
- display regression coefficients with 95% CIs as area-level associations;
- show smoothed tract rates with uncertainty.

The app may **NOT**:

- display unadjusted LISA "hot spots" as findings;
- present Moran's I as a measure of effect or spillover strength;
- report p-values without effect sizes and intervals;
- treat model-based small-area estimates (for example PLACES) as independent observations without noting circularity;
- present outputs of the synthetic example as facts about any real place.

## Sources

moran1950-continuous-stochastic; anselin1995-lisa; getis1992-g-statistics; ord1995-local-gi-star; anselin1996-lm-diagnostics; anselin2010-thirty-years-spatial-econometrics; bivand2018-comparing-lisa-implementations; rey2007-pysal; rey2021-pysal-ecosystem; besag1991-bym; riebler2016-bym2; benjamini1995-fdr; rubin1976-missing-data; sterne2009-multiple-imputation; vanbuuren2011-mice; wasserstein2016-asa-p-values; greenland2016-p-value-misinterpretations; box1964-transformations; schielzeth2010-centring-standardising; gasparrini2010-dlnm; bhaskaran2013-time-series-regression; fotheringham2017-mgwr; oshan2019-mgwr-python

Cross-division ids cited: dormann2007-spatial-autocorrelation-methods; khan2020-restricted-spatial-regression (in `_sources/research-methodology.json`); schwarz2015-trees-grow-on-money; yang2022-global-tree-cooling-efficiency (in `_sources/urban-ecology.json`).
