# Ruth, environmental epidemiologist: Step 10 interview, Round A (2026-12-10)

**Revised 2026-12-10** (author revision, design-review D20, against `docs/research/audits/round-a-challenge-2026-12-10-environmental-epidemiologist.md`). See the Revision record at the end.

**Question from the owner:** What does the evidence say about heat and health in humid subtropical cities like Miami, and what can our app responsibly show with CDC PLACES, SVI and published studies? Explain lag effects, confounding, ecological fallacy, and why PLACES estimates are modelled. List three claims we must never make on screen, and the wording you would use instead.

Status: design-interview answer, not a published page. No app exists yet. Everything below is drawn from the project's knowledge folder, the public-health dossier, the claim rules, the CDC pages read on 2026-12-10, and (for intervals and study periods) abstracts I read on Europe PMC and Crossref on 2026-12-10. Most study findings were read from abstracts or bibliography records only. Where an interval or period is not in our bibliography record and I did not read it elsewhere, the table says "not in our record".

---

## 1. The short answer

Heat is associated with higher mortality and with more kidney, heat-illness and mental-health outcomes in US and multi-country studies. That part is well supported as an association. All of the designs are observational, so under the project grading rule they start at "low"; I assign no certainty grades in this interview (see section 9).

One local time-series estimate exists for Miami-Dade: a peer-reviewed article reports that on hot humid days 7.8% (603 deaths) of summer deaths per year were associated with same- or previous-day heat [uejio2024-miami-dade-heat-action-plan]. I could read only its abstract-level text. The model, the heat metric used for the death analysis, the study period and any interval were not in the text I could retrieve, and I know of no replication. So there is no tri-county exposure-response study with checked model details (research-gaps Tier 1 gap 2), but there is one unreplicated local estimate whose details I have not seen. Any other number the app shows today is a national or multi-country number.

The county web page's "~600 excess deaths annually during extreme heat" is a different item [miamidade-extreme-heat-page]. Its method is not given, and I have no evidence that it derives from the 603 figure above. The two are kept apart throughout this answer.

For neighbourhoods, the honest position is narrower still. CDC PLACES and SVI describe who lives in a tract and what a national model expects for people like them. They do not measure heat harm in that tract. The app can put them beside heat exposure as context. It cannot combine them into a prediction of who gets hurt.

## 2. What the evidence says

All studies below are non-randomised, so they start at "low" under the project grading rule. The dossier's older grades predate that rule, and I give none. Intervention grades are in `docs/research/audits/intervention-grades-2026-12-10.md`; the heat-health associations here are not intervention claims and still need grading before any of them reaches a screen (section 9). Intervals marked "(abstract)" were read by me from the Europe PMC abstract on 2026-12-10; our bibliography record carries the point estimate only.

| Finding | Design, place, period, exposure metric | Estimate (interval) | What it does not tell us |
|---|---|---|---|
| Extreme-heat days were associated with higher all-cause ED visits and several specific causes | Time-stratified case-crossover with DLNM, commercial and Medicare Advantage claims, adults 18+, 2,939 US counties, May to September 2010-2019. Extreme-heat day = 95th percentile of the area's warm-season temperature (abstract) [sun2021-ed] | Excess relative risk: all-cause 7.8% (95% CI 7.3-8.2), heat-related illness 66.3% (60.2-72.7), renal 30.4% (23.4-37.8), mental disorders 7.9% (5.2-10.7) (abstract). No higher risk for cardiovascular or respiratory ED visits. Associations were stronger in north-eastern and continental counties; the record notes weaker relative effects in the humid subtropical South (possible adaptation). | Not Florida-specific. Insured people only; uninsured and Medicaid excluded. County-level exposure. |
| Heat-wave days and extreme heat were associated with some hospital admissions in older adults | (a) Matched time series, Medicare fee-for-service, age 65+, 1,943 US counties, 1999-2010. Heat-wave day = 2 or more consecutive days above the county's 99th percentile of daily temperature (abstract) [bobb2014-hospital]. (b) Time-stratified case-crossover, Medicare inpatient, age 65+, 114 US cities, 1992-2006. Extreme heat = 99th percentile of apparent temperature [gronlund2014-hospital] | (a) Relative risk on heat-wave days: fluid/electrolyte 1.18 (1.12-1.25), renal failure 1.14 (1.06-1.23), urinary tract infection 1.10 (1.04-1.16), septicaemia 1.06 (1.00-1.11), heat stroke 2.54 (2.14-3.01); congestive heart failure admissions were lower; excess below 0.4 admissions per 100,000 people at risk, which the authors call small (abstract). (b) All-cause admissions +3% (95% CI 2-4) over the following 8 days, renal +15% (9-21), respiratory +4% (2-7), no association for cardiovascular (abstract). | Older adults only; fee-for-service Medicare only; county or city exposure. Neither study is Florida-specific. |
| Hotter weather was associated with kidney and mental-health outcomes | Systematic reviews and meta-analyses, global, per 1 °C. Kidney: 82 studies [liu2021-kidney]. Mental health [liu2021-mentalhealth]. Study periods and intervals not in our record | Kidney: morbidity RR 1.010, mortality RR 1.031. Mental health: mortality RR 1.022, morbidity RR 1.009 (intervals not in our record). | Heterogeneous designs, exposure metrics and heat-wave definitions; moderate-to-high heterogeneity for mental health. |
| Heat-mortality slopes vary by place | Review with random-effects meta-regression of published city estimates; period not given; heat metric is the city's high temperature above its heat threshold [hajat2009-heterogeneity] | In nearly half of locations mortality rose 1-3% per 1 °C above the threshold (interval not in our record). Thresholds were higher closer to the equator. | Ecological meta-regression of city-level modifiers. |
| The temperature of lowest mortality is local | Two-stage time series with DLNM (21-day lag), 384 locations in 13 countries incl. USA, 1985-2012 [gasparrini2015-multicountry] | Lowest-mortality temperature near the 60th percentile of local temperature in tropical areas, 80th-90th in temperate areas (interval not in our record). | A Miami value must be estimated locally, not borrowed. |
| Global burden is mostly cold | Same network, 74.2 million deaths, 1985-2012 [gasparrini2015-multicountry] | 7.71% of deaths attributable to non-optimum temperature: 7.29% cold, 0.42% heat (interval not in our record). | **Not a Miami-Dade figure.** The cold-dominant ratio must not be borrowed for South Florida. |
| Florida humid heat has risen, especially at night | Airport station records, 8 Florida stations (Miami is one), summers 1950-2020; heat index and WBGT, with WBGT estimated from standard meteorological variables [mcallister2022-florida] | Daily minimum heat index and WBGT increased significantly at all eight stations. Danger heat-index and high-WBGT days now exceed 20% of summer days at coastal Peninsula/Keys sites, especially since 2000 (interval not in our record). | Exposure trend only; no health outcome linked; trend attribution not performed; station moves or instrument changes possible. |
| Florida heat-related illness burden | State surveillance (ED, hospitalisation, death), 2005-2012; non-work heat-related illness [harduarmorano2016-florida] | Age-adjusted rates per 100,000 person-years: 33.1 ED visits, 5.9 hospitalisations, 0.2 deaths. Highest relative rates in males, minorities and rural residents; highest rates in the panhandle and south-central Florida. | Coded counts under-ascertain heat illness; descriptive; pre-2013 data. |
| Miami-Dade summer deaths on hot humid days were associated with same- and previous-day heat | Mixed-methods practice report in a peer-reviewed journal (BAMS, 2024). Death analysis described as time-series. Study period: not stated in the abstract-level text I read. Heat metric: not named there (the vulnerability analysis used land surface temperature). Lag: same and previous day, per the Significance Statement. Model: not confirmed. [uejio2024-miami-dade-heat-action-plan] | 7.8% (603 deaths) of summer deaths per year. Interval: not reported in the text I read. Whether 603 is an attributable number: not stated in that text. | Unreplicated; model details not read by me (the publisher site was not reachable from this session, so I read Crossref only); the report states that everyday summer heat rather than rare heat waves was associated with the risk, which is an association. Its vulnerability part is area-level and LST-based. |

**Humid subtropical caution (relative versus absolute).** In one national study the relative effect of extreme-heat days was weaker in the humid subtropical South than elsewhere, with possible adaptation noted [sun2021-ed]; the study used extreme-heat days, not a per-degree slope, and is not Florida-specific. A smaller relative effect does not mean a smaller absolute burden: a long hot season and rising night-time heat [mcallister2022-florida] could produce a large absolute count from a modest relative risk, and only local data can say. Once a local exposure-response model exists and the statistician has checked it, we would report relative risk and attributable numbers together, stating the forward or backward definition. Until then no attributable number is shown, except the published Uejio estimate with its label (section 7). We never say "Florida is less affected".

**Climate-zone results are mixed and depend on the outcome.** The mental-health meta-analysis found higher vulnerability in tropical and subtropical climates [liu2021-mentalhealth]. The cardiovascular meta-analysis found higher risk in tropical climates [liu2022-cardiovascular]. The kidney meta-analysis found greater relative risks in temperate zones [liu2021-kidney]. None of these is specific to Florida, and I do not read them as one "tropical places are more or less vulnerable" statement.

**Cardiovascular outcomes: different outcomes, not yet a contest.** A meta-analysis of 266 studies found higher cardiovascular mortality per 1 °C, with RR 1.021 (95% CI 1.020-1.023) and very high heterogeneity (I2 up to 98.9%) [liu2022-cardiovascular]. US ED and admission studies found no association with cardiovascular ED visits or admissions [sun2021-ed] [gronlund2014-hospital], and fewer congestive heart failure admissions on heat-wave days [bobb2014-hospital]. These compare mortality with ED or admission outcomes in different populations (global, insured adults, older Medicare enrollees). The public-health dossier offers candidate explanations: deaths occurring before care is reached, coding, and population differences. I will show both findings with their outcome types, and call them contested only if, after reading the full texts, the two sides disagree about the same outcome. Crossref lists an erratum for [liu2022-cardiovascular] that nobody on the team has read; the evidence librarian should read it before the figure is used.

**Heat metric is unsettled for humid climates.** The best-performing metric varies by country. A comparison of 8 metrics in 604 locations in 39 countries found temperature with little or no humidity best in about 40% of countries and apparent temperature best in about 40%, and dry-bulb temperature performed similarly to humidity-based metrics in the present-day climate; exposures were city-level station or reanalysis data, and our record gives no Florida-specific result [lo2023-optimal-heat-metric]. In 445 cities in 24 countries, adding relative humidity improved fit only slightly, with few tropical or humid cities [armstrong2019-humidity-mortality]. A commentary notes that physiology predicts humidity worsens heat stress while epidemiology often finds little humidity effect, and lists six untested hypotheses, including data bias toward extratropical high-income places [baldwin2023-humidity-debate]. So any number must name its metric, and the local analysis should compare metrics before data are seen (section 9).

## 3. Lag effects

A lag effect means the health response may follow the hot day, not only occur on it. The length of the lag window is an analyst choice to be set by sensitivity analysis on local data; I do not carry a "typical" lag into the app. Published windows differ with outcome, population and metric:

- 21 days in the multi-country mortality network [gasparrini2015-multicountry].
- Associations over the following 8 days for hospital admissions in older adults [gronlund2014-hospital].
- Risks generally highest on the heat-wave day and elevated for up to 5 subsequent days for admissions (abstract; not in our record) [bobb2014-hospital].
- Lag 0-4 for hot-night hospitalisations in Hong Kong [guo2024-hongkong-hot-nights].
- Same and previous day for Miami-Dade summer deaths [uejio2024-miami-dade-heat-action-plan].

Design reasoning (from the project's heat-health-epidemiology skill, not a finding from one cited study):

- A short lag window can overstate net burden, because some deaths among the very frail are only brought forward by days (harvesting or mortality displacement).
- A long lag window can absorb unrelated seasonal effects.
- The standard tool is a distributed lag non-linear model, which fits the exposure-response curve and the lag pattern together [gasparrini2010-dlnm], inside a time-series [bhaskaran2013-timeseries] or time-stratified case-crossover design [tobias2024-casecrossover] [lu2006-casecrossover].

**Missing evidence:** I found no recent primary paper on harvesting in Florida, and no local lag structure. The right lag window for ED visits in a long, humid hot season is an open question. It needs local data and a sensitivity analysis by the statistician. The earlier wording "heat effects are usually acute, within about 0-3 days, whereas cold effects extend over weeks" was removed: [gasparrini2010-dlnm] is a methods paper and its record does not state it. The same sentence in `docs/research/public-health.md` needs the same correction (handed to the orchestrator).

## 4. Confounding

- **Slowly varying confounders** (income, smoking, age structure) largely cancel in a time-series or case-crossover design, because each population is compared with itself over time [bhaskaran2013-timeseries].
- **Time-varying confounders** do not cancel. Seasonality and long-term trend must be modelled [bhaskaran2013-timeseries]. In one study of older adults, the sensitivity analyses adjusted for ozone and holidays (stated in the abstract; not in our bibliography record) [gronlund2014-hospital]. Whether ozone, PM2.5 and humidity are confounders, mediators or neither is a design decision to be derived from a directed acyclic graph for the local analysis, not asserted here (see [tennant2020-dags-review] on how rarely DAGs are reported).
- **Exposure misclassification.** One station or grid value per county ignores indoor temperature, time spent outdoors and neighbourhood differences, and hides neighbourhood inequality (public-health dossier). The direction of bias depends on the error structure (classical versus Berkson error, [zeger2000-exposure-measurement-error]). Non-differential error is usually expected to bias toward no association, but I have not shown that the conditions hold here; the analysis must state them.
- **LST is not air temperature.** In Miami-Dade, Landsat 8 daytime land surface temperature (about 11:00-12:00 local, 2013-2022) correlated with station air temperature at R = 0.91 in winter, 0.59 in spring and 0.40 in fall, and not significantly in summer [muse2024-miami-lst-sat]. A hot-LST tract is not shown to have hot air, and it is not shown to have worse health.
- **Between-area comparisons are different.** Tract maps compare different people living in different places, so confounding by wealth, age and health is not controlled the way it is in a time-series design.

## 5. Ecological fallacy

Associations measured on groups need not hold for individuals. Ecological bias can arise from effect modification even when the grouping variable is not a confounder, and standardisation does not generally remove it [greenland1989-ecological].

Three places this bites us:

1. **Individual risk factors versus area measures.** A meta-analysis of 6 case-control studies (1,065 deaths; mostly USA and Europe; heat-wave deaths; period and intervals not in our record) found higher odds of heat-wave death for people confined to bed (OR 6.44), not leaving home daily (OR 3.35) or with psychiatric illness (OR 3.61), and lower odds with working home air conditioning (OR 0.23) [bouchama2007-prognostic]. The record notes recall and proxy-reporting bias and possible confounding of the protective factors by health and wealth. These are individual-level findings. They do not tell us anything about a tract. The authoritative grade for working home AC against individual heat-wave death is low certainty, measured (GRADE-style, project rule; `intervention-grades-2026-12-10.md`, item 1a). Social contact and visiting cool places are ungraded and I do not use them.
2. **Between-area modifiers.** In 340 cities in 22 countries (1985-2014), the heat effect was larger with greater population density (and PM2.5, GDP and Gini index), and more green space was associated with a smaller heat effect [sera2019-urban] (city-level modifiers; intervals not in our record; no certainty grade assigned here, and one is needed before screen use). For air conditioning, higher area-level AC prevalence is associated with lower heat-mortality risk (low certainty). The share of the decline attributable to AC is inconsistent across studies and graded very low (item 1c): one historical US panel found that AC diffusion explains essentially the entire decline [barreca2016-ac-mortality-decline]; a 311-location time series (Canada, Japan, Spain, USA, 1972-2009) found about 14-20% (16.7% in the USA) [sera2020-airconditioning]; and a 105-city US analysis (1987-2005) found no significant evidence that cities with larger AC increases had larger declines [bobb2014-adaptation]. The app does not state what AC "explains". None of this shows that adding AC or trees to one tract would change a given number of deaths.
3. **SVI and heat outcomes.** In Georgia, county-level, 2002-2008, each 10% increase in SVI ranking was associated with heat-related ED visit rates higher by a factor of 1.18 (95% CI 1.17-1.19) and mortality rates by 1.31 (1.16-1.47) (abstract) [lehnert2020-svi-heat-georgia]. This is an ecological analysis in another state. It supports "counties with higher SVI rank had higher heat-outcome rates there", not "this tract's SVI predicts deaths".

## 6. Why PLACES estimates are modelled

PLACES is not a count of sick people in a tract. Per the CDC methodology page (read 2026-12-10), it fits a multilevel logistic regression to individual survey responses (BRFSS) using age, sex, race/ethnicity and education, plus county poverty share and state and county random effects. It then applies the predictions to 2020 census block populations and adds them up to tracts [zhang2014-mrp] [cdc-places-2025-tract] [cdc-places-methodology]. The 95% interval is the 2.5th-97.5th percentile of 1,000 Monte Carlo draws. The 2025 release is mostly BRFSS 2023 (35 of 40 measures; 5 use 2022) [cdc-places-2025-tract].

Consequences:

- **Tract values largely restate demographic composition.** Correlating PLACES with ACS or SVI is partly circular, because they share inputs (project note: `docs/research/data-quality-and-provenance.md` section 6, "Shared-input circularity"; model inputs as above).
- **Validation is not at tract level.** CDC reports validation at state, county and place levels (methodology page). A peer-reviewed validation in Missouri counties gave correlations of 0.28 (obesity) to 0.69 (COPD) against an independent county survey, and 0.85 against ACS insurance at county level; it was county-level only, not tract [zhang2015-validation]. I found no tract-level validation.
- **CDC's own cautions.** The dataset record supports the programme-evaluation caution only: the small-area model cannot detect effects of local interventions, so estimates should not be used for programme or policy evaluation [cdc-places-2025-tract]. The remaining cautions come from the CDC PLACES FAQ page (www.cdc.gov/places/faqs, "updated 12 Dec 2025", read 2026-12-10), which has no bibliography record yet: do not track local change over time; do not rank overall health; compare confidence intervals, not point estimates; environment is not explicitly modelled, so it cannot show tract-level heat effects. I have asked, through the orchestrator, for the evidence librarian to add a dated record, and I cite it by name until then.

Note on source status, for the evidence librarian. `cdc-places-methodology` carries `x-verified: url`, but its `x-findings` still says "Not read" while its `x-limitations` says it was read through another tool, and `citation-audit.md` lists it `url_unreachable`; the record contradicts itself. I read the page on 2026-12-10 through another tool, and I treat the record as not fetch-verified. `atsdr2024-svi` and `cdc-heat-health-tracker` are also `url_unreachable` in `citation-audit.md`; my SVI statements in section 7 (16 variables, four themes, the restoration banner) rest on that record plus my own reading, and are not fetch-verified.

## 7. SVI, and what the app can responsibly show

SVI is a composite built from ACS variables: 16 variables in four themes in the current version [atsdr2024-svi], after an earlier 15-variable version [flanagan2011-svi]. It is a general hazard-vulnerability index, not heat-specific, and the CDC page carries a court-order restoration banner (restored to its 29 January 2025 version). Rankings change with variable choice and weighting. Construct validity of social vulnerability indices has been questioned [rufat2019-social-vulnerability-validity], and in Detroit an unsupervised index was not associated with extreme-heat mortality while an outcome-supervised one was [conlon2020-hvi-pca-critique]. I could not retrieve an SVI dataset in this environment (dataset-inventory: docs-only), so I have not seen local values.

**The app may show:**

| Layer or statement | Required labelling |
|---|---|
| Heat-health associations from published studies | Design, place, period, exposure metric, estimate with 95% CI (or "interval not in our record"), the word "associated", a certainty grade (to be assigned; none yet), not Miami-Dade unless the study is |
| Station heat-index and WBGT trends in South Florida [mcallister2022-florida] | "Heat index and WBGT estimated from airport station variables, 1950-2020; no attribution performed"; no health link implied |
| PLACES tract prevalence as vulnerability context | Template in section 8, claim 1: tract identifier, "crude prevalence among adults", release and BRFSS year, 95% CI beside the value, model-based badge, and the note that tract values largely reflect population composition |
| SVI ranks as vulnerability context | Template in section 8, claim 1: version, ranking basis (state- or US-ranked), ACS period, "composite index, not a probability of harm", "rank uncertainty not quantified"; never combined with temperature into a score of deaths |
| Exposure, vulnerability and risk | Shown as separate layers |
| Individual risk factors for outreach text | "In case-control studies in mostly the USA and Europe, heat-wave deaths were more likely among people who were bed-bound or did not leave home daily (individual-level; not graded yet)." No statement about any tract's residents |
| Miami-Dade 7.8% (603 deaths) | "Published estimate, Miami-Dade, summer deaths on hot humid days associated with same- and previous-day heat; peer-reviewed time-series analysis [uejio2024-miami-dade-heat-action-plan]; study period not reported in the text we hold; interval not reported; unreplicated; statistician check pending." Only after the statistician checks the number and the full methods are read |
| County web-page "~600 excess deaths annually during extreme heat" | "County estimate; method not published" [miamidade-extreme-heat-page]. Not equated with the 603 figure unless the policy-programme-researcher establishes that it derives from it |

**The app should not show** tract heat-death or ED predictions, rankings of tracts by overall health, PLACES changes over time, any programme judged by PLACES, the global 0.42% heat fraction as a local number, or CDC Heat and Health Tracker figures (that source is unverified [cdc-heat-health-tracker]).

## 8. Three claims we must never make on screen

**1. A tract, household or resident is at a given heat risk because of area values.**
- Never: "Residents of this tract face 2x the heat-death risk" or "this tract will see about N heat-related ED visits", from PLACES prevalence times temperature, or from an SVI rank.
- Why: ecological fallacy plus modelled inputs. No local outcome analysis exists.
- Instead, PLACES (illustrative, built from the saved sample row `docs/research/samples/health/places_tract_miami-dade_sample.json`): "Coronary heart disease among adults, census tract 12086000107, Miami-Dade: crude prevalence 6.5% (95% CI 5.7-7.3%). Model-based estimate, CDC PLACES 2025 release (multilevel regression and poststratification of BRFSS 2023 onto 2020 census block populations) [cdc-places-2025-tract] [cdc-places-methodology]. The interval is the 2.5th-97.5th percentile of 1,000 Monte Carlo draws. The model uses age, sex, race/ethnicity, education, county poverty share and state and county random effects, so tract values largely reflect population composition. It is context, not a measure of anyone's heat risk."
- Instead, SVI: "Tract [GEOID], SVI [version/year], [state-ranked or US-ranked], ACS [period] estimates: overall percentile [x]. Composite index built from ACS estimates with margins of error; not heat-specific; not a probability of harm; rank uncertainty not quantified [atsdr2024-svi]."

**2. Hotter surface means more heat deaths or hotter air.**
- Never: "The hottest tracts have the highest heat mortality" or "Residents here experience these temperatures", under a land surface temperature map.
- Why: LST is not air temperature, and in Miami-Dade summer the two were not significantly related [muse2024-miami-lst-sat]. A local health analysis is also missing.
- Instead: "Land surface temperature (Landsat satellite retrieval, daytime overpass about 11:00-12:00 local, clear-sky scenes only, [period]); each tract value is a [population-weighted / unweighted area] mean of pixels. Retrieval error and urban-surface error not quantified. It describes the ground surface, not the air people feel, and we have not linked it to health outcomes in this region."

**3. A programme, warning, cooling centre or PLACES change shows that something worked, or that a specific intervention will save N lives.**
- Never: "Heat Season cut heart disease in this tract" (a PLACES change), "cooling centres reduce deaths here", or "adding AC or trees in this tract would prevent N deaths".
- Why: CDC says PLACES cannot detect local intervention effects [cdc-places-2025-tract] and should not be used to track local change (CDC PLACES FAQ). The modifier evidence for AC and green space is area-level and ecological [sera2019-urban] [sera2020-airconditioning]. I found no Florida evaluation of cooling centres.
- Instead: "In a meta-analysis of six case-control studies (1,065 heat-wave deaths, mostly USA and Europe), people with working home air conditioning had lower odds of dying in a heat wave (OR 0.23; interval not in our record) [bouchama2007-prognostic]. Low certainty (GRADE-style, project rule); measured, individual-level; possible confounding by health and wealth. We have not evaluated any Miami-Dade programme, and the data shown here cannot tell whether one worked."

Others that stay on the forbidden list include global attributable fractions as Miami-Dade figures, and the county web-page "600 excess heat deaths a year" without the label "county estimate; method not published" (scientific-uncertainty section 4). That label belongs to the web-page figure [miamidade-extreme-heat-page], not to the published Uejio estimate.

## 9. What I could not verify, and what would change my view

- No local DLNM or case-crossover result that I can check. The one Miami-Dade time-series estimate [uejio2024-miami-dade-heat-action-plan] was read at abstract level only (Crossref; the publisher site and Europe PMC full text were not available to me). Its metric, model, period and interval are unread. Confirming or revising any Miami-Dade figure needs those methods, or aggregate daily ED or death counts under a data-use agreement. The steward, terms and small-cell rule are unknown. This repo sets no suppression threshold, and I will not invent one.
- Most studies were read at abstract or record level. Findings from the full methods may differ. Intervals marked "(abstract)" come from Europe PMC abstracts, not from our records.
- Tract-level PLACES validation and any tract-level SVI-versus-health validation: not found. If found, I would revisit how much weight tract context deserves, but I would still decline tract-level predictions from modelled estimates.
- The CDC Heat and Health Tracker, and the best humid-climate exposure metric, remain unresolved.
- No certainty grade has been assigned to the heat-health associations in section 2 or the effect modifiers in section 5. I did not grade them ad hoc in an interview, because a grade needs a ROBINS-E record per study; they all start at low under the project rule. This is carried forward below.
- I disagree with any view that tract maps of PLACES plus SVI plus LST can "approximate" local heat risk. What would change my mind is a local outcome analysis in which an index, defined before looking at outcomes, predicts differences in the heat-outcome association, tested by effect modification rather than by fit to the same outcome.

**Carry-forward for the design review.**
1. Read the Uejio 2024 full methods; the policy-programme-researcher establishes whether the county "~600" derives from it; the statistician checks the number.
2. Evidence librarian: add a dated record for the CDC PLACES FAQ; fix the `cdc-places-methodology` and `atsdr2024-svi` records; read the `liu2022-cardiovascular` erratum; add the lag statement in the Bobb 2014 abstract to its record if it is to be cited.
3. Certainty grades under the project rule for every heat-health association and effect modifier that will appear on screen.
4. A DAG for the local analysis that classifies air pollution and humidity; lag window, its sensitivity analysis and a comparison of air temperature, heat index and WBGT fixed before any data are seen.
5. Correct the "0-3 days" lag sentence in `docs/research/public-health.md`.

---

## Revision record (2026-12-10, author revision D20)

Responding to the Round A challenge (Ingrid). Accepted unless noted.

- **B1 (603 figure):** relabelled as a published, peer-reviewed local time-series estimate, separate from the county web page's "~600" ("method not published" now applies only to the web page). Section 1 restated. The Uejio full methods were not retrievable (publisher host unreachable; Crossref gave the abstract), so metric, model, period and interval are marked "not reported in the text I read", not supplied. Items 3 and 5 of the resolution are handed on (Amara; statistician).
- **N1:** causal verbs replaced with associational ones.
- **N2:** period, metric and interval added; intervals from Europe PMC abstracts are marked; otherwise "not in our record".
- **N3:** cardiovascular item now cites [liu2022-cardiovascular], is framed as mortality versus morbidity, and the erratum is flagged unread.
- **N4:** AC shown as two positions at very low certainty; low-certainty grade line added; social contact dropped.
- **N5, N6:** all five labels in the templates; FAQ cautions separated from what the record supports; FAQ record requested.
- **N7:** "0-3 days" removed; published lag windows listed with sources.
- **N8:** climate-zone results and humidity and metric studies added; "per degree" corrected.
- **N9-N13:** done. Disagreement on N12: I kept the Gronlund citation for ozone and holidays, because its abstract states those adjustments, but disclosed that our record lacks them and dropped the attribution of PM2.5.
- **N14:** grades deferred, not assigned; I disagree that an interview answer should carry ad hoc grades. Carried forward.

---

**Summary:** Heat is associated with more deaths, kidney, mental-health and heat-illness outcomes in US and multi-country studies. One unreplicated Miami-Dade time-series estimate exists (7.8%, 603 summer deaths), but I could not read its methods, and it is a different item from the county web page's "~600". PLACES and SVI can appear only as labelled, modelled or composite context beside heat exposure, never as predictions of tract harm. The three never-claims are about individual or tract risk, LST as air heat or health, and programme or intervention effects.

**Uncertainty and limits:** No health outcome data held; local lag, harvesting and minimum-risk temperature unknown; findings read from abstracts or records; Uejio 2024 methods, period and interval unread; no SVI dataset retrieved; `cdc-places-methodology`, `atsdr2024-svi` and `cdc-heat-health-tracker` are not fetch-verified; `liu2022-cardiovascular` erratum unread; grades not assigned.

**Files changed:** `/home/user/climate-resilience-observatory/docs/research/interviews/round-a/environmental-epidemiologist.md`

**Needs review by:** Leila (heat-stress-scientist), Theo (statistician), Ingrid (methodology-auditor).

**Decisions for the owner:** (1) Approve starting a data-use-agreement request for aggregate daily ED or death counts, and name a steward. (2) Confirm that the app will not display any Heat and Health Tracker figure until the evidence librarian verifies that source. (3) Allow www.cdc.gov and the AMS journal host in the session network settings so that the CDC pages and the Uejio methods can be read by fetch.
