# Ruth, environmental epidemiologist: Step 10 interview, Round A (2026-12-10)

**Question from the owner:** What does the evidence say about heat and health in humid subtropical cities like Miami, and what can our app responsibly show with CDC PLACES, SVI and published studies? Explain lag effects, confounding, ecological fallacy, and why PLACES estimates are modelled. List three claims we must never make on screen, and the wording you would use instead.

Status: design-interview answer, not a published page. No app exists yet. Everything below is drawn from the project's knowledge folder, the public-health dossier, the claim rules, and the CDC pages read on 2026-12-10. Most study findings were read from abstracts or bibliography records only.

---

## 1. The short answer

Heat is associated with higher mortality and with more kidney, heat-illness and mental-health illness in US and multi-country studies. That part is well supported. What we do not have is a local exposure-response study for Miami-Dade, Broward or Palm Beach. None was retrieved (public-health dossier, case study 5; research-gaps Tier 1 gap 2). So any number the app shows today is a national or multi-country number, or a Miami-Dade county estimate whose method I could not check.

For neighbourhoods, the honest position is narrower still. CDC PLACES and SVI describe who lives in a tract and what a national model expects for people like them. They do not measure heat harm in that tract. The app can put them beside heat exposure as context. It cannot combine them into a prediction of who gets hurt.

## 2. What the evidence says

All of the studies below are non-randomised, so under the project grading rule they start at "low". The dossier's own grades predate that rule, so I give no grades here. The authoritative ones are in `docs/research/audits/intervention-grades-2026-12-10.md`, which I did not re-read for this answer.

| Finding | Design, place, metric | Estimate | What it does not tell us |
|---|---|---|---|
| Heat raises all-cause ED visits and several specific causes | National US, extreme-heat days, ED claims [sun2021-ed] | All-cause +7.8%, heat-related illness +66.3%, renal +30.4%, mental disorders +7.9%; no association for cardiovascular or respiratory ED visits. Effects stronger in north-eastern and continental counties. | Not Florida-specific; claims data exclude the uninsured. |
| Heat raises some hospital admissions | US Medicare time series [bobb2014-hospital] [gronlund2014-hospital] | Heat waves raised admissions for fluid/electrolyte disorders, renal failure, septicaemia and heat stroke, with small absolute excess; extreme heat raised renal admissions by 15% but not cardiovascular admissions. | Older adults only. |
| Kidney and mental-health outcomes | Meta-analyses, many places [liu2021-kidney] [liu2021-mentalhealth] | Kidney: morbidity RR 1.010 and mortality RR 1.031 per 1 °C. Mental health: mortality RR 1.022 and morbidity RR 1.009 per 1 °C, with more vulnerability in (sub)tropical zones and in people over 65. | Heterogeneous designs and heat-wave definitions. |
| Heat slopes vary by place | Meta-regression of cities [hajat2009-heterogeneity] | About 1-3% per 1 °C in roughly half of locations; thresholds higher nearer the equator. | Ecological meta-regression. |
| The temperature of lowest risk is local | 384 locations, multi-country network [gasparrini2015-multicountry] | Lowest-risk temperature near the 60th percentile of local temperature in tropical areas, 80th-90th in temperate ones. | Tells us a Miami value must be estimated locally, not borrowed. |
| Burden at global scale is mostly cold | Same network [gasparrini2015-multicountry] | Of 74 million deaths, 7.71% were attributable to non-optimum temperature: 7.29% cold, 0.42% heat. | **Not a Miami-Dade figure.** The cold-dominant ratio must not be borrowed for South Florida. |
| Florida humid heat is rising, especially at night | Station records, 8 Florida stations, 1950-2020 [mcallister2022-florida] | Night-time heat index and WBGT rose significantly at all 8 stations; coastal southern sites including Miami now have more than 20% of summer days at danger heat index or high WBGT. | Exposure trend only; no health outcome linked. |
| Florida heat-related illness burden | State ED, discharge and death data, 2005-2012 [harduarmorano2016-florida] | Highest rates in the panhandle and south-central Florida; males, minorities and rural residents at highest relative risk. | Coded counts under-ascertain; descriptive. |
| Miami-Dade summer deaths | Mixed-methods practice report, Miami-Dade [uejio2024-miami-dade-heat-action-plan] | On hot humid days, 7.8% (603 deaths) of summer deaths per year associated with same- or previous-day heat; everyday summer heat, not rare heat waves, drove risk. | County estimate. I read only the bibliography record, not the full methods, so I treat it as "county estimate; method not verified by me". It is a practice report co-authored by the Chief Heat Officer, not an outcome evaluation. Area-level and LST-based in its vulnerability part. |

**Humid subtropical caution (relative versus absolute).** Relative risk per degree can be lower in hot, humid places than in cooler ones [sun2021-ed]. That does not mean lower burden. In Florida a long hot season and rising night-time heat [mcallister2022-florida] can produce a large absolute burden from a modest relative risk per degree. So we report relative risk and attributable numbers together. We never say "Florida is less affected".

**Contested.** Cardiovascular outcomes disagree. A meta-analysis finds heat associated with cardiovascular mortality, but US ED and admission studies find no association [sun2021-ed] [gronlund2014-hospital] [bobb2014-hospital]. The app should show both positions.

**Heat metric is unsettled.** Studies use mean temperature, apparent temperature, heat index or WBGT, and I found no consensus on which best predicts health in humid climates. Any number must name its metric.

## 3. Lag effects

A lag effect means that the health response comes after the hot day, not only on it. Heat effects are usually acute, within about 0-3 days, whereas cold effects extend over weeks [gasparrini2010-dlnm]. The Miami-Dade report likewise ties deaths to same- or previous-day heat [uejio2024-miami-dade-heat-action-plan].

Why this matters for the app:

- **Short lag window:** can overstate net burden, because some deaths among the very frail are only brought forward by days (harvesting or mortality displacement).
- **Long lag window:** can absorb unrelated seasonal effects. The multi-country network used 21 days [gasparrini2015-multicountry].
- **The standard tool** is a distributed lag non-linear model, which fits the exposure-response curve and the lag pattern together [gasparrini2010-dlnm], inside a time-series [bhaskaran2013-timeseries] or time-stratified case-crossover design [tobias2024-casecrossover] [lu2006-casecrossover].

**Missing evidence:** I found no recent primary paper on harvesting in Florida, and no local lag structure. The right lag window for ED visits in a long, humid hot season is an open question. It needs local data and a sensitivity analysis by the statistician.

## 4. Confounding

- **Slowly varying confounders** (income, smoking, age structure) largely cancel in a time-series or case-crossover design, because each population is compared with itself over time [bhaskaran2013-timeseries].
- **Time-varying confounders** do not cancel. The main ones are seasonality and long-term trend, ozone and PM2.5, and holidays [gronlund2014-hospital] [bhaskaran2013-timeseries]. A local analysis must model them.
- **Exposure misclassification.** One station or grid value per county ignores indoor temperature, time spent outdoors and neighbourhood differences. This generally biases toward no effect and hides neighbourhood inequality (public-health dossier).
- **LST is not air temperature.** In Miami-Dade summer, satellite land surface temperature was not significantly related to station air temperature (R = 0.91 in winter, not significant in summer) [muse2024-miami-lst-sat]. A hot-LST tract is not shown to have hot air, and it is not shown to have worse health.
- **Between-area comparisons are different.** Tract maps compare different people living in different places, so confounding by wealth, age and health is not controlled the way it is in a time-series design.

## 5. Ecological fallacy

Associations measured on groups need not hold for individuals. Ecological bias can arise from effect modification even when the grouping variable is not a confounder, and standardisation does not generally remove it [greenland1989-ecological].

Three places this bites us:

1. **Individual risk factors versus area measures.** Being confined to bed (OR 6.44), not leaving home daily (OR 3.35), or having psychiatric illness (OR 3.61) raised heat-wave death risk, while working home AC (OR 0.23) and social contact (OR 0.40) were protective, in case-control studies [bouchama2007-prognostic]. Those are individual-level findings. They do not tell us anything about a tract.
2. **Between-city modifiers.** Green space linked to a smaller heat effect and density to a larger one across 340 cities [sera2019-urban]. AC explains only about 14-20% of the decline in heat mortality [sera2020-airconditioning]. These are between-city associations. They do not show that adding AC or trees to one tract will save a given number of lives.
3. **SVI and heat outcomes.** In Georgia, each 10% increase in county SVI rank was associated with higher heat-related ED visit rates (x1.18) and mortality rates (x1.31) [lehnert2020-svi-heat-georgia]. That is a county-level, ecological analysis in another state. It supports "vulnerable counties had worse outcomes there", not "this tract's SVI predicts deaths".

## 6. Why PLACES estimates are modelled

PLACES is not a count of sick people in a tract. Per the CDC methodology page (retrieved 2026-12-10), it fits a multilevel logistic regression to individual survey responses (BRFSS) using age, sex, race/ethnicity and education, plus county poverty share and state and county random effects. It then applies the predictions to 2020 census block populations and adds them up to tracts [zhang2014-mrp] [cdc-places-2025-tract] [cdc-places-methodology]. The 95% interval is the 2.5th-97.5th percentile of 1,000 Monte Carlo draws. The 2025 release is mostly BRFSS 2023.

Consequences:

- **Tract values largely restate demographic composition.** Correlating PLACES with ACS or SVI is partly circular, because they share inputs [wang2018-sae] (project data-quality note, section 6).
- **Validation is not at tract level.** CDC reports validation at state, county and place levels. A peer-reviewed county comparison gave correlations of 0.28 (obesity) to 0.69 (COPD) against an independent survey [zhang2015-validation]. I found no tract-level validation.
- **CDC's own cautions** (FAQ, updated 12 Dec 2025): do not evaluate local programmes or policies with it, because local effects are not in the model; do not use it to track local change over time; do not rank overall health; compare confidence intervals, not point estimates; and environment is not explicitly modelled, so it cannot show tract-level heat effects.

Note on sources: `cdc-places-methodology` is still marked unverified in the bibliography because cdc.gov was blocked in the research phase. I read the page through another tool on 2026-12-10. The evidence librarian should update the record.

## 7. SVI, and what the app can responsibly show

SVI is a composite built from ACS variables: 16 variables in four themes in the current version [atsdr2024-svi], after an earlier 15-variable version [flanagan2011-svi]. It is a general hazard-vulnerability index, not heat-specific, and the CDC page carries a court-order restoration banner (restored to its 29 January 2025 version). Rankings change with variable choice and weighting. Construct validity of social vulnerability indices has been questioned [rufat2019-social-vulnerability-validity], and in Detroit an unsupervised index was not associated with extreme-heat mortality while an outcome-supervised one was [conlon2020-hvi-pca-critique]. In this project's environment I could not retrieve an SVI dataset (dataset-inventory: docs-only), so I have not seen local values.

**The app may show:**

| Layer or statement | Required labelling |
|---|---|
| Pooled heat-health associations from published studies | Design, place, metric, estimate with 95% CI, "association", not Miami-Dade unless the study is |
| Station heat-index and WBGT trends in South Florida [mcallister2022-florida] | Station data, period, no health link implied |
| PLACES tract prevalence as vulnerability context | "Modelled prevalence (CDC PLACES 2025 release, BRFSS 2023), 95% CI shown beside the value"; single measure; note that tract values largely reflect population composition |
| SVI ranks as vulnerability context | Name the version and ranking basis; "composite index, not a probability of harm"; never combined with temperature into a score of deaths |
| Exposure, vulnerability and risk | Shown as separate layers |
| Individual risk factors for outreach text | "In studies, people who are bed-bound or isolated were at higher risk." No statement about any tract's residents |
| Miami-Dade 603 summer deaths | Only with "county estimate; method not published" until the method is verified |

**The app should not show** tract heat-death or ED predictions, rankings of tracts by overall health, PLACES changes over time, any programme judged by PLACES, the global 0.42% heat fraction as a local number, or CDC Heat and Health Tracker figures (that source is unverified [cdc-heat-health-tracker]).

## 8. Three claims we must never make on screen

**1. A tract, household or resident is at a given heat risk because of area values.**
- Never: "Residents of this tract face 2x the heat-death risk" or "this tract will see about N heat-related ED visits", from PLACES prevalence times temperature, or from an SVI rank.
- Why: ecological fallacy plus modelled inputs. No local outcome analysis exists.
- Instead: "This tract's modelled prevalence of coronary heart disease is 6.5% (95% CI 5.7-7.3%), an estimate for a population with this age, sex, race/ethnicity and education mix. It is shown as context, not as a measure of anyone's heat risk." For SVI: "This tract ranks in the [x] percentile on the SVI (composite index, [version]). The index is not a probability of harm."

**2. Hotter surface means more heat deaths or hotter air.**
- Never: "The hottest tracts have the highest heat mortality" or "Residents here experience these temperatures", under a land surface temperature map.
- Why: LST is not air temperature, and in Miami-Dade summer the two were not significantly related [muse2024-miami-lst-sat]. A local health analysis is also missing.
- Instead: "Land surface temperature (Landsat satellite retrieval, late-morning overpass, clear-sky scenes, [period]) is shown for each tract. It describes the ground, not the air people feel, and we have not linked it to health outcomes in this region."

**3. A programme, warning, cooling centre or PLACES change shows that something worked, or that a specific intervention will save N lives.**
- Never: "Heat Season cut heart disease in this tract" (a PLACES change), "cooling centres reduce deaths here", or "adding AC or trees in this tract would prevent N deaths".
- Why: CDC says PLACES cannot detect local intervention effects or track local change [cdc-places-2025-tract]. The modifier evidence for AC and green space is between-city and ecological [sera2019-urban] [sera2020-airconditioning]. I found no Florida evaluation of cooling centres.
- Instead: "Studies in other places link home air conditioning and social contact to lower heat-death risk in individuals [bouchama2007-prognostic] (case-control, mostly heat waves outside Florida). We have not evaluated any Miami-Dade programme, and the data shown here cannot tell whether one worked."

Others that stay on the forbidden list include global attributable fractions as Miami-Dade figures, and "600 excess heat deaths a year" without the label "county estimate; method not published" (scientific-uncertainty section 4).

## 9. What I could not verify, and what would change my view

- No local DLNM or case-crossover result. Confirming or revising the Miami-Dade figures needs aggregate daily ED or death counts under a data-use agreement. The steward, terms and small-cell rule are unknown. This repo sets no suppression threshold, and I will not invent one.
- Most studies were read at abstract or record level. Findings from the full methods may differ. I did not read the Miami-Dade report beyond its record.
- Tract-level PLACES validation and any tract-level SVI-versus-health validation: not found. If found, I would revisit how much weight tract context deserves, but I would still decline tract-level predictions from modelled estimates.
- The CDC Heat and Health Tracker, and the best humid-climate exposure metric, remain unresolved.
- I disagree with any view that tract maps of PLACES plus SVI plus LST can "approximate" local heat risk. What would change my mind is a local outcome analysis in which an index, defined before looking at outcomes, predicts differences in the heat-outcome association, tested by effect modification rather than by fit to the same outcome.

---

**Summary:** Heat is associated with more deaths, kidney, mental-health and heat-illness outcomes in US and multi-country studies, usually within 0-3 days of exposure, but there is no local exposure-response study for the three counties. PLACES and SVI can appear only as labelled, modelled or composite context beside heat exposure, never as predictions of tract harm. The three never-claims are about individual or tract risk, LST as air heat or health, and programme or intervention effects.

**Uncertainty and limits:** No health outcome data held; local lag, harvesting and minimum-risk temperature unknown; findings read from abstracts or records; Miami-Dade 603-death figure's method unverified by me; no SVI dataset retrieved; `cdc-places-methodology` still unverified in the bibliography; grades not assigned.

**Files changed:** `/home/user/climate-resilience-observatory/docs/research/interviews/round-a/environmental-epidemiologist.md`

**Needs review by:** Leila (heat-stress-scientist), Theo (statistician), Ingrid (methodology-auditor).

**Decisions for the owner:** (1) Approve starting a data-use-agreement request for aggregate daily ED or death counts, and name a steward. (2) Confirm that the app will not display any Heat and Health Tracker figure until the evidence librarian verifies that source.
