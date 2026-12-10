# Division dossier: public-health (environmental epidemiology of heat)

> **Grading notice (2026-12-10).** Some certainty grades in this dossier were set before the single project rule was
> applied and are higher than it allows. The authoritative grades are in
> `docs/research/audits/intervention-grades-2026-12-10.md`; do not copy grades from this file into the app.


Retrieved 2026-12-10. All DOIs resolved via Crossref and OpenAlex; findings are taken from abstracts (or the CDC dataset metadata) only unless stated. Sources marked `x-verified: unverified` in `_sources/public-health.json` could not be fetched from this environment and their content was not reviewed.

## Scope

How ambient heat affects mortality and morbidity (emergency department (ED) visits, hospitalisations, renal, cardiovascular and mental-health outcomes); the study designs used to estimate these effects (time series, case-crossover, distributed lag non-linear models); burden metrics (attributable fraction, minimum mortality temperature); who is most affected (age, income, air conditioning, isolation); whether populations adapt over time; evidence specific to humid subtropical US settings including Florida; and the proper use and limits of CDC PLACES modelled small-area estimates and CDC heat surveillance products in an observatory covering Miami-Dade, Broward and Palm Beach.

## Core concepts and terminology

- **Exposure vs vulnerability.** In heat epidemiology, exposure is usually station or gridded *air* temperature (daily mean, maximum, or apparent temperature/heat index) assigned to a whole city or county. It is not land surface temperature, and it is not individual exposure. Vulnerability (sensitivity plus adaptive capacity) appears as *effect modification* of the exposure-response curve.
- **Time series regression.** Daily counts are regressed on daily temperature. Seasonality and long-term trend are controlled with smooth functions of time, and lagged effects are modelled explicitly [bhaskaran2013-timeseries]. Each population is compared with itself over time, so slowly varying confounders such as income or smoking cancel out.
- **Case-crossover.** Exposure on the event day is compared with "referent" days for the same individual or stratum. When the exposure is shared by everyone, as ambient temperature is, conditional logistic case-crossover is a special case of time series log-linear regression [lu2006-casecrossover]. The time-stratified version with conditional Poisson regression handles aggregated data, spatial strata and effect modification [tobias2024-casecrossover].
- **DLNM (distributed lag non-linear model).** A "cross-basis" models a non-linear exposure-response and a lag-response at the same time [gasparrini2010-dlnm]. This matters because the lag window is an analyst choice to be set by sensitivity analysis on local data. Published windows differ with outcome, population and metric: 21 days in the multi-country mortality network [gasparrini2015-multicountry]; associations over the following 8 days for hospital admissions in older adults [gronlund2014-hospital]; lag 0-4 for hot-night hospitalisations in Hong Kong [guo2024-hongkong-hot-nights]; same and previous day for Miami-Dade summer deaths [uejio2024-miami-dade-heat-action-plan]. The earlier "0-3 days for heat, weeks for cold" statement was removed because [gasparrini2010-dlnm] is a methods paper whose record does not state it.
- **Minimum mortality temperature (MMT).** The temperature at which modelled mortality is lowest. It is the reference for "heat" and "cold" attribution. Across 384 locations it ranged from about the 60th percentile of local temperature in tropical areas to the 80th-90th percentile in temperate ones [gasparrini2015-multicountry]. This shows the MMT is locally adapted.
- **Attributable fraction or number (AF/AN).** The share or count of deaths attributable to temperatures above or below the MMT. It can be defined in forward or backward form within DLNMs [gasparrini2014-attributable]. It is a model-based, counterfactual quantity, not a count of certified heat deaths.
- **Harvesting (mortality displacement).** A short-term excess followed by a deficit, as deaths among the very frail are brought forward by days. Long lag windows in DLNMs (e.g. 21 days in [gasparrini2015-multicountry]) are partly designed to net this out. This dossier found no recent primary paper estimating harvesting specifically for Florida. Evidence thin here.
- **Ecological fallacy and ecological bias.** Associations measured on groups need not hold for individuals. Ecological bias can come from effect modification even when the grouping variable is not a confounder, and standardisation does not generally remove it [greenland1989-ecological].
- **Modelled small-area estimates (SAE).** CDC PLACES tract values are produced by multilevel regression and poststratification (MRP) of BRFSS survey data onto Census/ACS population composition [zhang2014-mrp] [cdc-places-2025-tract]. They are predictions, not measurements of the tract.

## Foundational work

- Ecological bias theory [greenland1989-ecological].
- The 1995 Chicago heat wave as a "social autopsy": more than 700 deaths, many people dying at home alone, and neighbourhood differences in mortality [klinenberg2002-heatwave] (publisher description only).
- Meta-analysis of individual risk factors for heat-wave death. Being confined to bed (OR 6.44), not leaving home daily (OR 3.35) and psychiatric illness (OR 3.61) raised risk. Working home AC (OR 0.23), visiting cool places (OR 0.34) and social contact (OR 0.40) were protective [bouchama2007-prognostic].
- Critical review of heat as a public-health hazard. In 2008, acute heat-wave measures had not been formally evaluated [kovats2008-heatstress].
- Meta-regression showing that heat thresholds are higher nearer the equator and heat slopes are steeper in denser, poorer and older cities [hajat2009-heterogeneity].
- Methods: DLNM [gasparrini2010-dlnm], time series tutorial [bhaskaran2013-timeseries], case-crossover/time series equivalence [lu2006-casecrossover], attributable risk [gasparrini2014-attributable].
- Multi-Country Multi-City (MCC) network landmark. Of 74 million deaths, 7.71% were attributable to non-optimum temperature: 7.29% to cold and 0.42% to heat. Extreme temperatures accounted for only 0.86% [gasparrini2015-multicountry].
- US Medicare morbidity. Heat waves raised hospitalisation for fluid/electrolyte disorders, renal failure, UTI, septicaemia and heat stroke, though absolute excess was small [bobb2014-hospital]. Extreme heat raised renal admissions by 15% but not cardiovascular admissions [gronlund2014-hospital].
- US adaptation over time. Deaths per 1,000 attributable to a 10 F increase fell from 51 (1987) to 19 (2005) across 105 cities [bobb2014-adaptation].

## Recent work (last 5 years)

- **Attribution to climate change.** 37% of warm-season heat deaths across 732 locations (1991-2018) are attributable to human-induced warming [vicedocabrera2021-attribution]. This combines observations with modelled counterfactual climates.
- **US burden.** About 5,608 heat-attributable deaths per year across 297 counties (1997-2006). This is substantially more than death-certificate counts [weinberger2020-uscounties].
- **ED visits nationally.** Extreme-heat days were associated with +7.8% all-cause ED visits, +66.3% heat-related illness, +30.4% renal disease and +7.9% mental disorders. There was no association for cardiovascular or respiratory ED visits. Effects were stronger in north-eastern and continental counties [sun2021-ed].
- **CDC syndromic surveillance (2023).** Heat-related illness ED visit rates peaked and stayed elevated for long periods, with men aged 18-64 over-represented [vaidyanathan2024-ed].
- **Air conditioning (MCC).** AC explains only about 14-20% of the decline in heat mortality, so other factors mattered as much or more [sera2020-airconditioning].
- **Urban modifiers (340 cities).** Density, PM2.5, GDP and Gini were linked to larger heat effects, and green space to smaller ones [sera2019-urban].
- **Florida heat stress climatology, 1950-2020.** Night-time heat index and WBGT rose significantly at all 8 stations. Coastal southern sites, Miami included, now have more than 20% of summer days at danger heat index or high WBGT [mcallister2022-florida].
- **Lancet series overview** [ebi2021-heat].

## Systematic reviews and meta-analyses

| Outcome | Source | Pooled estimate (abstract) | Caveat |
|---|---|---|---|
| Cardiovascular | [liu2022-cardiovascular] | CVD mortality RR 1.021 per 1 C; heatwaves raise CVD mortality ~12-17% | I2 up to 98.9% |
| Mental health | [liu2021-mentalhealth] | mortality RR 1.022, morbidity RR 1.009 per 1 C; more vulnerability in (sub)tropics, >65 | heatwave definitions vary |
| Mental health | [thompson2023-mentalhealth] | suicide +1.5-1.7% per 1 C; heatwave mental-health admissions +9.7% | mostly low-certainty evidence |
| Kidney | [liu2021-kidney] | morbidity RR 1.010, mortality RR 1.031 per 1 C | heterogeneous designs |
| Heat-wave death risk factors | [bouchama2007-prognostic] | see above | 6 case-control studies |
| Heterogeneity of heat slopes | [hajat2009-heterogeneity] | 1-3% per 1 C in about half of locations | ecological meta-regression |

## Consensus

1. Short-term heat exposure is associated with higher all-cause mortality and with renal, fluid/electrolyte, heat-illness and mental-health morbidity. This holds across designs and countries [gasparrini2015-multicountry] [sun2021-ed] [bobb2014-hospital] [liu2021-kidney] [liu2021-mentalhealth].
2. Heat effects are acute, within days. DLNM-type models with explicit lags are the standard [gasparrini2010-dlnm] [bhaskaran2013-timeseries].
3. The MMT and heat thresholds are locally adapted, so a single national threshold is inappropriate [gasparrini2015-multicountry] [hajat2009-heterogeneity].
4. Older age, chronic illness, functional dependence and social isolation increase risk. AC access and contact with others are protective at the individual level [bouchama2007-prognostic] [kovats2008-heatstress].
5. Relative heat risk has declined over recent decades in the USA, but excess risk persists at the most extreme temperatures [bobb2014-adaptation] [gasparrini2015-temporal].
6. Climate change has already increased heat mortality [vicedocabrera2021-attribution]. Future net impacts are largest in warm regions under high emissions [gasparrini2017-projections].

## Live disagreements and competing explanations

- **Heat vs cold burden framing.** Globally, cold accounts for more attributable deaths than heat [gasparrini2015-multicountry] [sera2019-urban]. Cold attribution is sensitive to long lags and confounding by seasonal infections. Projections show warm regions gaining net burden [gasparrini2017-projections]. The app should not borrow global cold-dominant ratios for South Florida.
- **What drove adaptation?** AC is a partial explanation only [sera2020-airconditioning]. Bobb et al. found no significant evidence that cities with larger AC increases saw larger declines [bobb2014-adaptation]. Competing explanations include healthcare, warnings, housing and population change, none of which are resolved.
- **Cardiovascular morbidity.** Meta-analysis finds heat associated with CVD mortality [liu2022-cardiovascular]. US ED and admission studies find no CVD association, or even a lower CHF risk [sun2021-ed] [gronlund2014-hospital] [bobb2014-hospital]. Possible explanations are that deaths occur before reaching care, coding differences, and population differences.
- **Humid subtropical effect sizes.** Sun et al. found stronger relative ED effects in the north-east and continental climates [sun2021-ed]. Mental-health reviews report more vulnerability in tropical and subtropical zones [liu2021-mentalhealth] [liu2022-cardiovascular]. For Florida, a lower *relative* risk per degree does not mean lower absolute burden, given long exposure seasons and rising night-time heat stress [mcallister2022-florida].
- **Heat metric.** Some studies use mean temperature, some apparent temperature or heat index, and some WBGT. No consensus has been established in the sources reviewed here about which best predicts health in humid climates.

## Methods and measurement limits

- **Exposure misclassification.** Each city or county gets one weather station or grid value. Indoor temperature, time spent outdoors and intra-urban differences are ignored. This generally biases toward the null and hides neighbourhood inequality.
- **Confounding.** Time series designs control slowly varying confounders through within-population comparison. Air pollution (ozone, PM2.5) and holidays are the main time-varying confounders [gronlund2014-hospital] [bhaskaran2013-timeseries].
- **Effect modification is mostly ecological.** City-level AC, green space and GDP effects [sera2019-urban] [sera2020-airconditioning] are between-city associations. They do not show that installing AC or greening a tract will reduce deaths by a given amount.
- **Outcome ascertainment.** ICD-coded heat-related illness counts [harduarmorano2016-florida] capture far fewer deaths than model-based attribution [weinberger2020-uscounties]. Syndromic definitions vary by facility [vaidyanathan2024-ed]. Claims data exclude uninsured people [sun2021-ed].
- **Harvesting.** Short lag windows can overstate the net burden. Long windows can absorb unrelated seasonal effects.
- **MAUP and temporal mismatch.** Effects estimated at county scale do not transfer directly to tracts. PLACES uses BRFSS from 2022-2023 and ACS from 2018-2023, so it will not match weather years.
- **CDC PLACES specifically.**
  - PLACES values are MRP predictions [zhang2014-mrp] [cdc-places-2025-tract]. External validation at county level gave correlations of only 0.28-0.69 for some measures [zhang2015-validation]. Tract-level validation was not found in the sources reviewed here.
  - Because the model is driven by age, sex, race/ethnicity, education and area poverty [wang2018-sae], tract estimates largely restate demographic composition. Correlating PLACES prevalence with ACS-derived variables is partly circular.
  - CDC states that the model cannot detect the effects of local interventions and cautions against using it for programme or policy evaluation [cdc-places-2025-tract].
  - The CDC methodology web page itself could not be fetched (`cdc-places-methodology`, unverified).
- **CDC Heat & Health Tracker.** Cited by URL only. Its content, update cadence and spatial resolution were not verified [cdc-heat-health-tracker].

## Relevant datasets

| Dataset | Use | Limits |
|---|---|---|
| CDC PLACES census tract, 2025 release (Socrata `cwsq-ngmh`; wide GIS format `yjkw-uj5s`) [cdc-places-2025-tract] | Contextual chronic-disease and social-need prevalence (e.g. CHD, COPD, diabetes, disability, isolation-related measures) as vulnerability context | Modelled; not for evaluation; CIs must be shown |
| Sample: `docs/research/samples/health/places_tract_miami-dade_sample.json` | 1 row: tract 12086000107, CHD crude prevalence 6.5% (95% CI 5.7-7.3), BRFSS year 2023 | Illustrative only |
| CDC Heat & Health Tracker [cdc-heat-health-tracker] | Near-real-time HRI ED visits by region | Not verified here |
| NSSP syndromic HRI ED visits [vaidyanathan2024-ed] | Seasonal surveillance | Facility coverage varies |
| Florida ED, discharge and death data (as used by [harduarmorano2016-florida]) | State HRI burden | Access controls; ICD under-ascertainment |
| Station heat index/WBGT records [mcallister2022-florida] | Humid heat exposure | Station sparsity |

Sample request URL: `https://data.cdc.gov/resource/cwsq-ngmh.json?countyfips=12086&measureid=CHD&$order=locationid&$limit=1`. Metadata is in the companion `.meta.json`.

## Case studies (with evidence strength)

1. **Chicago 1995.** More than 700 deaths. Social isolation and institutional failure are central to the explanation [klinenberg2002-heatwave]. Strength: moderate for the qualitative mechanisms. This dossier read only the publisher description.
2. **Florida HRI burden, 2005-2012.** Highest rates in the panhandle and south-central Florida. Males, minorities and rural residents were at highest relative risk, and people aged 15-35 had the highest ED rates [harduarmorano2016-florida]. Strength: moderate, as descriptive surveillance with known under-ascertainment.
3. **US summer 2023 heat-related ED surge** [vaidyanathan2024-ed]. Strength: moderate, descriptive.
4. **Florida heat-stress trends.** Rising night-time heat index and WBGT, including at Miami [mcallister2022-florida]. Strength: high for the exposure trend. There is no health linkage.
5. Thin area: no peer-reviewed DLNM study of Miami-Dade, Broward or Palm Beach mortality or ED visits was retrieved in this session.

## Interventions (claimed vs measured effect, evidence grade)

| Intervention | Claimed effect | Measured effect | Evidence grade |
|---|---|---|---|
| Residential air conditioning | Large protective effect | Individual OR 0.23 for working home AC [bouchama2007-prognostic]; population-level AC explains ~14-20% of the decline in risk [sera2020-airconditioning]; no significant city-level AC signal in [bobb2014-adaptation] | Moderate (observational; confounded by wealth/health) |
| Social contact / checks on isolated people | Reduces deaths | OR 0.40 for increased social contact [bouchama2007-prognostic] | Low-moderate (few case-control studies) |
| Visiting cool environments (cooling centres) | Reduces deaths | OR 0.34 [bouchama2007-prognostic] | Low-moderate; no Florida evaluation found |
| Heat action plans / warnings | Preventable deaths | Narrative support [ebi2021-heat]; see warning-system review in risk-and-resilience division | Low |
| Urban greening | Lower heat effect | Green space associated with smaller heat AF across 340 cities [sera2019-urban] | Low (ecological, between-city) |

## Research gaps this app could address

- No local (tri-county) exposure-response function was retrieved. The app could host a reproducible DLNM or case-crossover template, run on county mortality or ED data by authorised users, that reports the MMT and AF with uncertainty.
- Night-time humid heat (heat index or WBGT minimum) as an exposure in Florida health analyses [mcallister2022-florida].
- Intra-county effect modification (tract-level AC access, isolation, disability) using properly multilevel or case-crossover designs, rather than tract maps of modelled prevalence.
- Harvesting and lag structure in a humid subtropical setting with a long hot season.
- Monitoring heat-related ED visits during compound events such as post-hurricane outages (linked to the risk-and-resilience division).

## Implications for the Observatory (what the app may and may NOT claim)

**May claim:**
- Heat is associated with higher mortality and with renal, heat-illness and mental-health morbidity in US and multi-country studies, with stated pooled estimates and CIs.
- Heat exposure in South Florida, especially at night, has increased since 1950 at measured stations.
- PLACES shows *modelled* tract prevalence of conditions that raise heat sensitivity, with confidence intervals.

**May NOT claim:**
- That a tract's heat-related deaths or ED visits can be inferred from PLACES prevalence multiplied by temperature (ecological fallacy, modelled inputs).
- That a tract with higher land surface temperature has higher heat mortality, unless a local health-outcome analysis supports it.
- That PLACES changes over time reflect a local programme's effect (CDC explicitly cautions against this [cdc-places-2025-tract]).
- Global attributable fractions (e.g. 0.42% heat) as Miami-Dade figures.
- Causal effects of AC, greening or cooling centres at tract level from cross-sectional maps.
- Any CDC Heat & Health Tracker figures until that source is verified.

## Sources

gasparrini2010-dlnm; gasparrini2014-attributable; bhaskaran2013-timeseries; lu2006-casecrossover; tobias2024-casecrossover; gasparrini2015-multicountry; gasparrini2015-temporal; sera2020-airconditioning; sera2019-urban; vicedocabrera2021-attribution; gasparrini2017-projections; bobb2014-hospital; gronlund2014-hospital; sun2021-ed; ebi2021-heat; liu2022-cardiovascular; liu2021-mentalhealth; thompson2023-mentalhealth; liu2021-kidney; harduarmorano2016-florida; vaidyanathan2024-ed; zhang2014-mrp; zhang2015-validation; wang2018-sae; bobb2014-adaptation; weinberger2020-uscounties; hajat2009-heterogeneity; klinenberg2002-heatwave; kovats2008-heatstress; bouchama2007-prognostic; mcallister2022-florida; greenland1989-ecological; cdc-places-2025-tract; cdc-places-methodology (unverified); cdc-heat-health-tracker (unverified)
