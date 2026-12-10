# Environmental justice and unequal heat exposure

Division slug: `environmental-justice` · Retrieved/verified: 2026-12-10 · Sources: `_sources/environmental-justice.json` · Claims: `_claims/environmental-justice.csv`

## Scope

This dossier covers (1) how heat exposure is distributed by income and race/ethnicity in US cities; (2) the literature linking 1930s Home Owners' Loan Corporation (HOLC) "redlining" maps to present-day heat and tree canopy, and the critiques of that literature; (3) tree-canopy inequity; (4) composite vulnerability indices (CDC/ATSDR SVI, heat vulnerability indices) and how construction and weighting choices change results; (5) the 2025 removal of EPA EJScreen and CEQ's CEJST from federal websites and the archives that preserve them; (6) climate gentrification, with Miami-area research. Health-outcome epidemiology, urban-climate physics and intervention efficacy are covered by sibling divisions; they are used here only where they bear on distributional questions.

## Core concepts and terminology

- **Exposure vs vulnerability vs risk.** Exposure = the hazard reaching people (e.g. air temperature, heat index, WBGT where they are). Vulnerability = sensitivity + (lack of) adaptive capacity (age, health, AC, income, isolation). Risk combines both. Most "thermal inequity" studies measure *exposure proxies* at area level, not individual exposure or harm.
- **Land surface temperature (LST) vs air temperature.** Most national disparity studies use satellite LST or surface urban heat island (SUHI) intensity [hsu2021-suhi-disparities] [benz2021-surface-heat-race-class] [hoffman2020-redlining-heat]. LST is the skin temperature of roofs, pavement and canopy at satellite overpass (usually clear-sky daytime). It is not the air temperature people breathe, and the two diverge most in the daytime [wilson2020-redlining-heat-management] explicitly notes they are "not equivalent".
- **Area-level vs individual.** Tract or block-group associations do not establish that a given low-income or Black resident is hotter (ecological fallacy); people move through space (home vs work exposure).
- **Redlining / HOLC grades.** A ("best") to D ("hazardous") neighbourhood grades on 1930s HOLC security maps; "redlined" usually means grade D. HOLC polygons cover only the older urban core of mapped cities.
- **Composite indices.** SVI (CDC/ATSDR; percentile ranks of census variables summed into themes) [flanagan2011-svi] [atsdr2024-svi]; heat vulnerability indices (HVIs), usually built with principal components or factor analysis [reid2009-heat-vulnerability-mapping] [conlon2020-hvi-pca-critique]; EJ screening tools (EJScreen, CEJST) that combine environmental burdens with socioeconomic indicators [nasem2024-ej-geospatial-tools].
- **Climate gentrification.** Climate risk or climate-adaptation investment altering property values and residents, with displacement of lower-income residents [keenan2018-climate-gentrification-miami]; "green climate gentrification" when greening/resilience infrastructure is the driver [anguelovski2019-green-climate-gentrification].

## Foundational work

- **Reid et al. 2009** built the first national tract-level HVI from 10 variables via factor analysis; four factors explained >75% of variance; vulnerability was highest in the Northeast and Pacific Coast and *lowest in the Southeast*, and highest in inner cities; the authors stated validation against health data was still needed [reid2009-heat-vulnerability-mapping]. (Relevant to Florida: high AC prevalence drives low index scores, which can mask outdoor-worker and power-outage risks.)
- **Flanagan et al. 2011** described the CDC SVI from 15 census variables for emergency management [flanagan2011-svi]; the current SVI uses 16 ACS variables in four themes [atsdr2024-svi].
- **Tate 2012** is the standard reference on uncertainty/sensitivity analysis of social vulnerability indices (findings not reviewed: abstract unavailable via APIs) [tate2012-svi-uncertainty]; Spielman et al. 2020 evaluated the SVI against indicator-quality criteria (findings not reviewed) [spielman2020-svi-evaluation].
- **Mitchell & Chakraborty 2015** found consistent associations between lower socioeconomic/minority status and a composite heat-risk index in New York, Los Angeles and Chicago [mitchell2015-thermal-inequity].

## Recent work (last 5 years)

**Income and race disparities (national scale).**
- In 169 of the 175 largest US urbanized areas, the average person of colour lives in a tract with higher summer daytime SUHI intensity than non-Hispanic whites; a similar pattern holds by poverty [hsu2021-suhi-disparities].
- Across 1,056 counties, the poorest tracts are hotter (LST during extreme events) than the richest in 76% of counties; racial disparities persist after adjusting for income in 71%; the proximate physical drivers are more built-up land, less vegetation and, to a lesser extent, density [benz2021-surface-heat-race-class].
- Internationally, poorer neighbourhoods have elevated surface heat in 72% of 25 cities [chakraborty2019-lower-income-heat].

**Tree canopy inequity.** In 92% of US urbanized areas low-income blocks have less tree cover: on average 15.2 percentage points less and 1.5 °C hotter LST, with the association holding after controlling for density and built intensity [mcdonald2021-tree-cover-income]. Formerly D-graded HOLC areas average ~23% canopy vs ~43% in A-graded areas across 37 metros [locke2021-redlining-canopy]. In Miami-Dade, non-white renters of some age groups were more likely to live in low-forest-cover areas [szantoi2012-miami-tree-cover] (see the south-florida-case-study division).

**Redlining and heat.**
- Formerly redlined areas show higher summer LST than non-redlined neighbours in 94% of 108 urban areas, ~2.6 °C on average and up to 7 °C, with the largest gaps in the Southeast and West [hoffman2020-redlining-heat].
- Three-city comparison (Baltimore, Dallas, Kansas City) finds the same direction and stresses the LST/air-temperature gap [wilson2020-redlining-heat-management].
- In 11 Texas cities, zip codes with more redlined area had higher LST and, after adjusting for social vulnerability, slightly higher heat-related ED outpatient and inpatient rates [li2021-redlining-heat-ed].
- A national PCA-based HVI rises monotonically from HOLC A (17.56) to D (19.93) and is higher in CEJST-disadvantaged tracts [manware2022-us-hvi-holc-cejst].

**Composite index behaviour.** HVIs are sensitive to input variables and spatial scale; in Detroit an "unsupervised" PCA HVI was not associated with extreme-heat mortality, while an outcome-"supervised" HVI was [conlon2020-hvi-pca-critique]. County-level SVI rank was associated with heat-related ED visits and deaths in Georgia [lehnert2020-svi-heat-georgia].

**Climate gentrification (Miami).** See "Case studies".

## Systematic reviews and meta-analyses

- **Swope et al. 2022 (scoping review):** studies nearly universally report associations between redlining and health-relevant outcomes, but heterogeneous designs preclude comparison; the review explicitly weighs evidence on HOLC *causality* [swope2022-redlining-scoping-review].
- **Lee et al. 2022 (SR/MA):** 12 studies; only **one** concerned heat outcomes; pooled preterm-birth OR 1.41 (95% CI 1.05-1.88) [lee2022-redlining-meta-analysis]. The heat-health evidence for redlining is therefore thin.
- **Niu et al. 2021 (SR of HVI validation):** 13 validation studies; PCA/FA dominate; higher HVI usually associated with more health risk, but the relationship was weak [niu2021-hvi-systematic-review].
- **NASEM 2024 (consensus report)** on constructing valid EJ geospatial tools (including CEJST): objectives and concept definitions first, then indicator selection/integration, robustness assessment, community engagement, validation and full documentation [nasem2024-ej-geospatial-tools].

## Consensus

1. Within most US cities, lower-income and Black and Hispanic neighbourhoods have higher *surface* heat and less canopy (many independent national analyses; high confidence for LST/canopy) [hsu2021-suhi-disparities] [benz2021-surface-heat-race-class] [mcdonald2021-tree-cover-income].
2. The proximate physical mechanism is land cover: impervious surface, less vegetation [benz2021-surface-heat-race-class] [hoffman2020-redlining-heat].
3. Formerly redlined areas are, on average, hotter (LST) and less treed today [hoffman2020-redlining-heat] [locke2021-redlining-canopy].
4. Composite vulnerability indices are only as good as their construction choices and are rarely validated against health outcomes; where validated, associations are often weak [niu2021-hvi-systematic-review] [conlon2020-hvi-pca-critique] [nasem2024-ej-geospatial-tools].

## Live disagreements and competing explanations

- **Does redlining *cause* present-day heat?** The association is robust; causality is not established. Alternatives: (a) HOLC grades partly *recorded* pre-existing differences (older, denser housing, industrial proximity, existing Black neighbourhoods); (b) the Federal Housing Administration, not HOLC, was the more consequential redliner. Fishback et al. show the FHA excluded low-income urban neighbourhoods before HOLC maps existed, that HOLC itself lent broadly to such areas, and conclude HOLC maps had little effect on lending distribution [fishback2024-fha-redlining]. In contrast, Aaronson et al. use boundary and population-cutoff designs and find HOLC maps had lasting effects on homeownership, house values and segregation [aaronson2021-holc-maps-effects]. Neither paper studies heat. Heat studies such as [hoffman2020-redlining-heat] use cross-sectional comparisons without accounting for 1930s conditions, so phrases like "directly responsible" overstate the design. The Observatory should describe HOLC grade as a *marker of structural disinvestment*, not as an estimated causal effect.
- **Surface vs air temperature disparities.** Nearly all national studies use LST; air-temperature and heat-index gradients between neighbourhoods are smaller and less studied. The size of disparities that matter for health is therefore uncertain [wilson2020-redlining-heat-management].
- **Race vs income.** Racial disparities persist after income adjustment in most counties [benz2021-surface-heat-race-class], but the share explained by housing age, density and land use (versus contemporary decision-making) is unresolved.
- **Which index?** Different indices (SVI, HVI variants, CEJST, EJScreen) flag different places. Rufat et al. found prevailing social-vulnerability indexes had lower construct validity for Hurricane Sandy outcomes than weighted/profile configurations, and poorly explained property loss [rufat2019-social-vulnerability-validity]. CEJST excluded race by design [edgi2025-cejst-removal]; EJScreen had documented gaps for Tribal lands [mullen2023-ejscreen-tribes].
- **Climate gentrification mechanism in Miami.** Elevation/flood-risk preference [keenan2018-climate-gentrification-miami] vs finance-driven "risk rent" dynamics [taylor2022-climate-gentrification-risk-rent] vs developer profit motives with little resident fear of sea-level rise [grant2022-conversation-climate-gentrification]. A 2026 tract-level study finds elevation unrelated to income change county-wide but associated with Black population decline in historically Black tracts, and argues detection depends on scale [davenport2026-climate-gentrification-gwr].

## Methods and measurement limits

- **Temporal mismatch:** single-date or summer-composite LST vs ACS 5-year demographics vs 1930s HOLC polygons.
- **MAUP and scale:** results change with tract vs block group vs zip [conlon2020-hvi-pca-critique] [li2021-redlining-heat-ed]; HOLC polygons do not align with census units (areal interpolation required).
- **Spatial autocorrelation:** neighbouring tracts are not independent; naive OLS p-values are overstated (some studies use spatial error/lag models [li2021-redlining-heat-ed]).
- **Selection/coverage:** HOLC maps exist only for ~200 cities and their older cores; comparisons with non-graded areas are not like-for-like.
- **Index weighting:** equal-weight percentile summation (SVI), PCA factor scores (most HVIs) and threshold rules (CEJST) embed value judgements; rankings change with variable choice, normalisation, weighting and aggregation [nasem2024-ej-geospatial-tools] [conlon2020-hvi-pca-critique]. Index variables (poverty, race) are also often correlated with the outcome used to "validate" them.
- **ACS uncertainty:** tract margins of error are large for small groups.

## Relevant datasets

| Dataset | Status (verified 2026-12-10) | Notes |
|---|---|---|
| CDC/ATSDR SVI | Online; page carries a court-order restoration banner (restored to 29 Jan 2025 version) [atsdr2024-svi] | 16 ACS variables, 4 themes |
| EPA EJScreen v2.3 | Removed from epa.gov 5 Feb 2025 [edgi2025-ejscreen-removal]; reconstruction by PEDP [pedp2025-ejscreen-reconstruction]; data on Harvard Dataverse [epa2024-ejscreen-dataverse] | Block groups; frozen |
| CEQ CEJST v2 (Dec 2024) | White House access discontinued 22 Jan 2025 [pedp2025-cejst-reconstruction]; unofficial copy within 3 days [edgi2025-cejst-removal] | Tracts; excludes race |
| HOLC map polygons | Widely used (Mapping Inequality); not separately verified this session | ~200 cities |
| Satellite LST (Landsat, MODIS), NAIP canopy | Used by [hoffman2020-redlining-heat] [mcdonald2021-tree-cover-income] | Surface, clear-sky |

**What is verifiable about the 2025 removals.** EDGI's website monitoring documents EJScreen pages and the `ejscreen.epa.gov` mapper disappearing on 5 February 2025, with Wayback Machine snapshots [edgi2025-ejscreen-removal]. PEDP states that EPA access was discontinued on that date and that White House access to CEJST v2 ended on 22 January 2025 [pedp2025-ejscreen-reconstruction] [pedp2025-cejst-reconstruction]. These are non-governmental sources, so the dates are as reported by archivists, not by the agencies. Not verified here: the agencies' stated rationale, and whether EPA has republished any part of EJScreen since. The CDC/ATSDR SVI page remains online under a court-order banner [atsdr2024-svi].

## Case studies (with evidence strength)

1. **National redlining-heat studies (108 cities; 37 metros).** Consistent associations of HOLC D grade with higher LST and lower canopy. *Evidence strength: strong for association, weak for causation* [hoffman2020-redlining-heat] [locke2021-redlining-canopy].
2. **Detroit HVI construction experiment.** Shows that analyst choices change which neighbourhoods are flagged and whether the index predicts mortality. *Moderate (single city, rigorous design)* [conlon2020-hvi-pca-critique].
3. **Texas redlining → heat ED visits.** Links redlining, LST and health outcomes, but at zip-code level with small effects. *Low-moderate* [li2021-redlining-heat-ed].
4. **Miami-Dade climate gentrification.** Elevation-related price appreciation [keenan2018-climate-gentrification-miami], tidal-flood value losses [mcalpine2018-slr-real-estate-miami], finance dynamics [taylor2022-climate-gentrification-risk-rent], a composite risk index [tedesco2022-climate-gentrification-index], and scale-dependent demographic displacement [davenport2026-climate-gentrification-gwr]. All are flood/sea-level framed, not heat. *Moderate for price effects; low-moderate for displacement; mechanism contested* [grant2022-conversation-climate-gentrification].

## Interventions (claimed vs measured effect, evidence grade)

| Intervention | Claimed | Measured (in this division's sources) | Grade |
|---|---|---|---|
| Equity-targeted greening/tree planting in canopy-poor areas | Closes canopy and heat gap | Gap documented [mcdonald2021-tree-cover-income]; no distributional outcome evaluation reviewed; displacement risk flagged [anguelovski2019-green-climate-gentrification] | Low (effect on gap); concern is plausible but unquantified |
| Using redlining/HOLC to target heat planning | Faster, equity-focused targeting [wilson2020-redlining-heat-management] | No evaluation; HOLC covers only old cores | Very low |
| Composite-index targeting (SVI/HVI/CEJST) | Directs resources to vulnerable places | Validity weak to moderate; sensitive to construction [niu2021-hvi-systematic-review] [conlon2020-hvi-pca-critique] [rufat2019-social-vulnerability-validity] | Low-moderate |
| Anti-displacement measures alongside resilience investment | Prevent green/climate gentrification | Not evaluated in the reviewed sources | Not graded (no evidence reviewed) |

## Research gaps this app could address

- Air-temperature and heat-index disparities at street level (low-cost sensors, mobile transects) to set against LST-based claims.
- Transparent, user-adjustable index weighting with sensitivity displays (show how rankings move).
- Validation of indices against local heat-health outcomes (with the health division) at matching spatial scales.
- Tracking canopy change and demographic change together to detect green or climate gentrification early.
- Preserving versioned copies of federal EJ layers given the 2025 removals.

## Implications for the Observatory (what the app may and may NOT claim)

**May claim:** "Satellite surface temperatures are, on average, higher in lower-income and majority Black/Hispanic tracts in most US cities"; "formerly redlined areas are hotter (surface) and less treed today, on average"; "this index flags X; another reasonable index flags Y"; "EJScreen and CEJST were removed from federal websites in early 2025 according to archivists; archived copies exist at ...".

**May NOT claim:** that a specific resident is exposed or vulnerable because of their tract's score; that redlining *caused* a measured temperature difference; that LST differences equal air-temperature or health-risk differences; that any composite index is "the" vulnerability; that a greening project will not cause displacement, or will.

Design rules: label every map layer with metric (LST vs air temperature vs HI/WBGT), date and spatial unit; show index weights and allow alternatives; attach uncertainty (ACS MOE); state that HOLC data cover only historic cores.

## Sources

hsu2021-suhi-disparities; benz2021-surface-heat-race-class; chakraborty2019-lower-income-heat; mitchell2015-thermal-inequity; hoffman2020-redlining-heat; wilson2020-redlining-heat-management; locke2021-redlining-canopy; li2021-redlining-heat-ed; swope2022-redlining-scoping-review; lee2022-redlining-meta-analysis; aaronson2021-holc-maps-effects; fishback2024-fha-redlining; mcdonald2021-tree-cover-income; reid2009-heat-vulnerability-mapping; conlon2020-hvi-pca-critique; niu2021-hvi-systematic-review; flanagan2011-svi; tate2012-svi-uncertainty; spielman2020-svi-evaluation; rufat2019-social-vulnerability-validity; lehnert2020-svi-heat-georgia; manware2022-us-hvi-holc-cejst; nasem2024-ej-geospatial-tools; mullen2023-ejscreen-tribes; keenan2018-climate-gentrification-miami; mcalpine2018-slr-real-estate-miami; anguelovski2019-green-climate-gentrification; taylor2022-climate-gentrification-risk-rent; tedesco2022-climate-gentrification-index; davenport2026-climate-gentrification-gwr; grant2022-conversation-climate-gentrification; epa2024-ejscreen-dataverse; edgi2025-ejscreen-removal; edgi2025-cejst-removal; pedp2025-ejscreen-reconstruction; pedp2025-cejst-reconstruction; atsdr2024-svi; szantoi2012-miami-tree-cover.
