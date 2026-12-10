# Research methodology and causal inference (division `research-methodology`)

Status: research dossier, retrieved 2026-12-10. Sources were discovered with live OpenAlex and Europe PMC queries, and every DOI was resolved through Crossref. Findings come only from abstracts that were read. Classic papers without retrievable abstracts (Robinson 1950, Hill 1965, Goodman-Bacon 2021 journal version) are cited only for the concept their title names.

## Scope

This division covers how the Observatory, and the studies it summarises, should design, analyse, grade and report evidence on heat exposure, vulnerability, health and interventions:

- study designs and evidence hierarchies;
- evidence grading for environmental health (GRADE, Navigation Guide, ROBINS-E);
- ecological fallacy, confounding, selection bias, measurement error;
- MAUP and UGCoP, spatial autocorrelation and spatial confounding;
- spatial and multilevel models;
- DAGs;
- quasi-experimental designs (difference-in-differences, regression discontinuity, interrupted time series, synthetic control) for heat and greening interventions;
- sensitivity analysis, uncertainty propagation, reproducibility, and systematic-review methods (PRISMA 2020).

Hands-on statistics for the app's own analyses are in `statistical-methods`.

## Core concepts and terminology

- **Estimand.** The precise quantity targeted, for example "the average change in July 2 m air temperature in a tract if canopy rose by 10 points". Only 21% of applied DAG papers reported their estimand [tennant2020-dags-review].
- **Ecological (area-level) vs individual-level inference.** Correlations across areas need not hold for individuals. This is the classic "ecological correlations" problem [robinson1950-ecological-correlations]. Ecological bias can arise from effect modification even when the grouping variable is not a confounder. Standardising or ecologically "controlling" for covariates generally does not remove it [greenland1989-ecological-bias].
- **Confounding vs selection bias.** Confounding comes from common causes of exposure and outcome. Selection bias comes from conditioning on a common effect, for example analysing only people who reached hospital, or only tracts with monitors [hernan2004-selection-bias].
- **Measurement error.** Classical error usually attenuates estimates; Berkson error, typical when everyone in an area is assigned the area value, mainly inflates variance. Fixed-monitor exposure in time-series studies mixes both [zeger2000-exposure-measurement-error].
- **MAUP.** Results change with the scale and zoning of areal units. In multivariate regression the effect is "essentially unpredictable" [fotheringham1991-maup-multivariate].
- **UGCoP.** The uncertain geographic context problem: the true contextual area and exposure timing of individuals are unknown, which is distinct from MAUP [kwan2012-ugcop].
- **Spatial autocorrelation.** Nearby observations are more similar. Residual autocorrelation violates iid assumptions, can bias estimates and inflates type I error [dormann2007-spatial-autocorrelation-methods].
- **Spatial confounding.** Adding a spatial random effect can substantially change fixed-effect estimates. It does not automatically adjust for missing spatially structured confounders [hodges2010-spatial-confounding]. Remedies such as restricted spatial regression typically perform worse than non-spatial methods for inference [khan2020-restricted-spatial-regression].
- **Interference / spillover.** Treatment in one place affects outcomes in another, for example a park cooling adjacent blocks. This is a core problem of spatial causal inference [reich2021-spatial-causal-inference-review].

## Foundational work

- Robinson 1950 on ecological correlations [robinson1950-ecological-correlations]; Greenland and Morgenstern 1989 on ecological bias [greenland1989-ecological-bias].
- Hill 1965 on association versus causation [hill1965-association-causation] (content not reviewed; cited for the viewpoints framework).
- Fotheringham and Wong 1991 on MAUP in multivariate analysis [fotheringham1991-maup-multivariate].
- Greenland, Pearl and Robins 1999 on causal diagrams [greenland1999-causal-diagrams]; Hernán et al. 2004 on selection bias [hernan2004-selection-bias].
- Zeger et al. 2000 on exposure measurement error [zeger2000-exposure-measurement-error].
- Diez Roux 2001 on neighbourhood/area effects and multilevel designs [diezroux2001-neighborhood-effects].
- Guyatt et al. 2008 on GRADE [guyatt2008-grade] and 2011 on rating up observational evidence [guyatt2011-grade-rating-up].
- Abadie et al. 2010 on synthetic control [abadie2010-synthetic-control].

## Recent work (last 5 years)

- **PRISMA 2020** replaces PRISMA 2009. It has a 27-item checklist, an abstract checklist and new flow diagrams [page2021-prisma2020].
- **ROBINS-E (2024)** is a risk-of-bias tool for cohort studies of exposures. It covers seven domains with signalling questions and gives an overall judgement and a predicted direction of bias [higgins2024-robins-e].
- **DAG reporting review (2020/21).** Across 234 papers, under half reported adjustment sets, and DAGs averaged 12 nodes and 29 arcs [tennant2020-dags-review].
- **Spatial causal inference review (2021)** covers methods that use spatial structure against unmeasured confounding, interference, and spatiotemporal extensions [reich2021-spatial-causal-inference-review].
- **Restricted spatial regression critique (2020)** [khan2020-restricted-spatial-regression].
- **Staggered difference-in-differences (2021).** With treatment at different times, the two-way fixed-effects DD estimate is a weighted average of all 2x2 comparisons. This was read from the NBER working-paper abstract via OpenAlex [goodmanbacon2021-did-timing]. It matters for phased tree-planting or cooling-centre rollouts.
- **Reproducible spatial data science (2020)** argues that closed tools can hide MAUP-type problems and that openness and reproducibility should be the norm [brunsdon2020-reproducible-spatial-data-science].

## Systematic reviews and meta-analyses

This division's evidence base is mainly methods papers (`technical-doc`). Review-type items:

- [tennant2020-dags-review]: a methodological systematic review of DAG use and reporting.
- [dormann2007-spatial-autocorrelation-methods]: a review of methods with simulation. Most methods controlled type I error in simple simulations; autocovariate regression underestimated effects. A published comment debates the conclusions.
- [reich2021-spatial-causal-inference-review]: a review with a simulation comparison.

Applied heat/greening meta-analyses that illustrate the grading issues are in `urban-ecology`, for example the greenness-mortality meta-analysis with I2 = 95% [rojasrueda2019-greenspace-mortality-meta] (urban-ecology source).

## Consensus

1. Area-level associations cannot be read as individual-level effects, and ecological adjustment does not fix this [greenland1989-ecological-bias; robinson1950-ecological-correlations].
2. Choosing adjustment variables should start from an explicit causal model (DAG), and the estimand and adjustment set should be reported [greenland1999-causal-diagrams; tennant2020-dags-review].
3. Spatial autocorrelation in residuals must be checked and handled, or inference is overconfident [dormann2007-spatial-autocorrelation-methods]. However, adding spatial random effects is not a confounding fix [hodges2010-spatial-confounding; khan2020-restricted-spatial-regression].
4. Observational environmental-health evidence needs structured risk-of-bias assessment [higgins2024-robins-e; woodruff2014-navigation-guide] and transparent reporting [page2021-prisma2020].
5. Where interventions roll out at known times or thresholds, quasi-experimental designs (DiD, ITS, RD, synthetic control) are preferred to cross-sectional comparison [benmarhnia2016-heat-action-plan-did; bernal2016-its-tutorial; bor2014-regression-discontinuity-epi; abadie2010-synthetic-control].
6. Unmeasured confounding should be quantified with sensitivity analysis, for example the E-value [vanderweele2017-e-value].

## Live disagreements and competing explanations

- **Starting certainty for observational studies.** GRADE starts observational evidence at "low" and allows rating up for large effects (two-fold or five-fold), dose-response, or confounding that would bias towards the null [guyatt2011-grade-rating-up]. The Navigation Guide starts human observational studies at "moderate" [woodruff2014-navigation-guide]. In heat/greening research, effects are typically modest, such as an HR of 0.96 per 0.1 NDVI, so rating up for large effects rarely applies. The two frameworks can therefore give different final grades for the same evidence. The Observatory should state which framework it uses.
- **How to handle spatial confounding.** One view adds spatial random effects; Hodges and Reich show this changes estimates without guaranteeing less bias [hodges2010-spatial-confounding]. Restricted spatial regression is criticised as typically worse [khan2020-restricted-spatial-regression]. Design-based approaches such as DiD and natural experiments are an alternative [reich2021-spatial-causal-inference-review]. There is no consensus method.
- **Hot-spot maps vs inference.** Local statistics are exploratory, and multiplicity and correlation among local tests are often ignored. See `statistical-methods` and the synthetic demonstration in `samples/methods/`.
- **Redlining and heat as causal claims.** Canopy and heat differences by HOLC grade [locke2021-redlining-tree-canopy] (urban-ecology source) are descriptive. Attributing present-day differences to the 1930s policy requires assumptions about pre-existing differences in place selection. Other divisions may hold critiques; this division flags it as a design issue only.

## Methods and measurement limits

**Study designs ranked by typical internal validity for intervention questions** (context-dependent, not absolute):

1. Cluster randomised trials, for example vacant-lot greening in Philadelphia [branas2018-vacant-land-cluster-rct; south2018-greening-mental-health-rct].
2. Quasi-experiments with credible counterfactuals: DiD [branas2011-vacant-lot-greening-did; benmarhnia2016-heat-action-plan-did], ITS [bernal2016-its-tutorial], RD [bor2014-regression-discontinuity-epi], and synthetic control [abadie2010-synthetic-control].
3. Cohort studies with individual exposure and confounder data, assessed with ROBINS-E [higgins2024-robins-e].
4. Time-series/case-crossover studies for short-term heat effects. These control time-invariant confounding by design but need lag and seasonality modelling (see `statistical-methods`).
5. Cross-sectional ecological (tract) studies, which are useful for description and hypothesis generation and weakest for causal claims.
6. Modelled health impact assessments, which are only as good as their exposure-response functions and scenario assumptions. They should propagate uncertainty, for example by Monte Carlo [iungman2023-tree-cover-hia-europe] (urban-ecology source).

**Specific threats for this domain:**

- **Temporal mismatch.** Census ACS 5-year estimates, a single-date LST scene, multi-year canopy layers and annual health data refer to different periods.
- **Exposure metric validity.** LST is not air temperature or heat index [chakraborty2022-urban-humidity-heat-stress] (urban-ecology source). Residential exposure ignores mobility (UGCoP) [kwan2012-ugcop].
- **Scale.** Canopy effects vary from 10 to 90 m radii [ziter2019-canopy-threshold] (urban-ecology source), while tracts span kilometres (MAUP) [fotheringham1991-maup-multivariate].
- **Selection.** Monitors, insurance claims and EMS calls over-represent some populations. Conditioning on these can induce bias [hernan2004-selection-bias].
- **DiD pitfalls.** Parallel trends, concurrent policies (for example air-conditioning programmes), and staggered adoption bias in two-way fixed effects [goodmanbacon2021-did-timing].
- **ITS pitfalls.** Overdispersion, autocorrelation, seasonality and time-varying confounders. The tutorial's algebra was corrected in a 2020 corrigendum (10.1093/ije/dyaa118) [bernal2016-its-tutorial].
- **RD pitfalls.** It estimates a local effect at the threshold only. Heat-alert thresholds, for example NWS heat advisory criteria, create natural cut-offs, but no heat/greening RD study was located in this session.

## Relevant datasets

Methodology-relevant resources (not verified as live; hosts blocked from this session):

- PROSPERO, for systematic review protocol registration (the greenness-mortality meta-analysis registered CRD42018090315 [rojasrueda2019-greenspace-mortality-meta]).
- The DAGitty tool (mentioned in [tennant2020-dags-review]).
- Open replication packages, for example Locke et al. on ICPSR (seen in OpenAlex), as reproducibility templates.

## Case studies (with evidence strength)

1. **Philadelphia vacant-lot greening.** A decade-long DiD with 4,436 greened lots and 3:1 matched controls found reductions in gun assaults [branas2011-vacant-lot-greening-did]. It was followed by a citywide cluster RCT of 541 lots: in neighbourhoods below the poverty line, gun violence fell 29.1% and crime 13.3% [branas2018-vacant-land-cluster-rct], and depression fell 41.5% (95% CI -63.6 to -5.9) [south2018-greening-mental-health-rct]. Evidence strength: high (RCT) for safety and mental-health outcomes. This is the methodological template; it did not measure heat.
2. **Montreal heat action plan.** DiD on 2000-2007 deaths found the HAP reduced mortality on hot days, with larger reductions for people aged 65 and over and in low-education neighbourhoods [benmarhnia2016-heat-action-plan-did]. Evidence strength: moderate (single city, quasi-experimental). The design is directly reusable for threshold-triggered heat programmes.
3. **California Proposition 99 (synthetic control).** About 26 fewer packs per capita by 2000 [abadie2010-synthetic-control]. This is a methods exemplar for a single treated county versus a synthetic comparison of non-treated counties.
4. **European tree-cover HIA.** An uncertainty-propagation exemplar using Monte Carlo 95% CIs and sensitivity analyses [iungman2023-tree-cover-hia-europe] (urban-ecology source).

## Interventions (claimed vs measured effect, evidence grade)

This division's "interventions" are research practices for the Observatory:

| Practice | Claimed benefit | Evidence | Grade |
|---|---|---|---|
| Pre-specified DAG with reported estimand and adjustment set | Transparent, defensible adjustment | Reporting gaps documented [tennant2020-dags-review]; theory [greenland1999-causal-diagrams] | Strong methodological consensus; empirical benefit not quantified |
| Risk-of-bias assessment (ROBINS-E) plus certainty grading (GRADE / Navigation Guide) | Calibrated confidence statements | Tool development and consensus [higgins2024-robins-e; woodruff2014-navigation-guide; guyatt2008-grade] | Consensus standard |
| E-value reporting | Quantifies robustness to unmeasured confounding | [vanderweele2017-e-value] | Widely used; does not cover measurement error or selection |
| Quasi-experimental evaluation of heat programmes | Causal effect estimates | Montreal HAP DiD [benmarhnia2016-heat-action-plan-did]; greening RCT/DiD [branas2011-vacant-lot-greening-did; branas2018-vacant-land-cluster-rct] | Moderate to high for the outcomes studied |
| Open code and data | Reproducibility; exposes MAUP and choices | [brunsdon2020-reproducible-spatial-data-science; nosek2015-top-guidelines] | Consensus; empirical effect on error rates not reviewed |
| PRISMA 2020 for any literature synthesis in the app | Transparent review reporting | [page2021-prisma2020] | Reporting standard |

## Research gaps this app could address

1. **Quasi-experimental evaluation of South Florida heat programmes.** These include cooling centres, heat advisories and tree-planting phases. Candidate designs are DiD with staggered-adoption-robust estimators [goodmanbacon2021-did-timing], ITS [bernal2016-its-tutorial], and RD around NWS heat-advisory thresholds, for which no published heat RD was found here.
2. **MAUP sensitivity as a feature.** Re-run key associations at block group, tract and ZIP/ZCTA level and show how estimates change [fotheringham1991-maup-multivariate].
3. **Spatial interference.** Does canopy in one tract cool its neighbours [reich2021-spatial-causal-inference-review]?
4. **Living evidence map.** A PRISMA 2020-style, continuously updated catalogue of heat-intervention studies with ROBINS-E and GRADE ratings.
5. **Exposure-metric sensitivity.** Show results with LST, modelled air temperature and heat index side by side.

## Implications for the Observatory

The app **may**:

- present tract-level associations with explicit "area-level, associational" labels, CIs, spatial diagnostics, and a statement of the scale used;
- show quasi-experimental and RCT evidence from elsewhere with its design, place and certainty grade;
- offer scenario models (HIA-style) clearly marked as models, with propagated uncertainty.

The app must **NOT**:

- infer individual risk from tract correlations (ecological fallacy);
- call a cross-sectional coefficient an "effect" or "impact";
- present local hot-spot maps without multiplicity handling and a note that they are exploratory;
- claim that adding spatial random effects "controls for" unmeasured confounders;
- present single-scale results without acknowledging MAUP;
- mix LST and air temperature without labelling.

## Sources

page2021-prisma2020; guyatt2008-grade; guyatt2011-grade-rating-up; woodruff2014-navigation-guide; higgins2024-robins-e; robinson1950-ecological-correlations; greenland1989-ecological-bias; fotheringham1991-maup-multivariate; kwan2012-ugcop; greenland1999-causal-diagrams; tennant2020-dags-review; hernan2004-selection-bias; vanderweele2017-e-value; branas2011-vacant-lot-greening-did; branas2018-vacant-land-cluster-rct; south2018-greening-mental-health-rct; benmarhnia2016-heat-action-plan-did; bor2014-regression-discontinuity-epi; bernal2016-its-tutorial; abadie2010-synthetic-control; goodmanbacon2021-did-timing; diezroux2001-neighborhood-effects; hodges2010-spatial-confounding; reich2021-spatial-causal-inference-review; khan2020-restricted-spatial-regression; zeger2000-exposure-measurement-error; brunsdon2020-reproducible-spatial-data-science; nosek2015-top-guidelines; hill1965-association-causation; dormann2007-spatial-autocorrelation-methods

Cross-division ids cited, held in `_sources/urban-ecology.json`: iungman2023-tree-cover-hia-europe; rojasrueda2019-greenspace-mortality-meta; locke2021-redlining-tree-canopy; chakraborty2022-urban-humidity-heat-stress; ziter2019-canopy-threshold.
