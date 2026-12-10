# Urban ecology: nature-based cooling (division `urban-ecology`)

Status: research dossier, retrieved 2026-12-10. Every source below was found through live OpenAlex/Crossref/Europe PMC queries and its DOI was resolved via Crossref. Findings are stated only from abstracts that were read; sources whose abstract was not available are flagged "findings not reviewed" in `_sources/urban-ecology.json` and are cited here only for their topic.

## Scope

How urban vegetation (tree canopy, parks, green and blue space) changes heat exposure and heat-health risk, and what that implies for the Miami-Dade / Broward / Palm Beach pilot. In scope:

- cooling mechanisms (shade versus evapotranspiration versus aerodynamic roughness) and their time-of-day dependence;
- park and canopy cooling magnitudes from meta-analyses and multi-city satellite studies, including non-linear canopy thresholds (the "~40%" finding);
- the humidity trade-off in humid climates (cooling air temperature versus adding moisture; heat index versus surface temperature);
- green space and mortality (general and heat-specific);
- species choice and hurricane resilience in South Florida; maintenance and tree mortality;
- biodiversity co-benefits; distributional equity and green / climate gentrification.

Out of scope here: grey/cool-roof interventions, building energy (other divisions), and formal causal-inference machinery (see `research-methodology`).

## Core concepts and terminology

- **Air temperature vs land surface temperature (LST).** LST is the radiometric skin temperature of surfaces seen by a satellite (Landsat, ECOSTRESS, MODIS). Air temperature is measured at ~2 m. Trees lower LST far more than they lower air temperature, and LST is a poor proxy for human heat stress: in a ~600-cluster European station study, surface temperature was a poor proxy for the intra-urban distribution of daytime heat index, and vegetation was only about 1/6th as strongly associated with heat index as with surface temperature [chakraborty2022-urban-humidity-heat-stress]. Many headline "cooling" numbers below are LST numbers and must be labelled as such.
- **Heat index / apparent temperature / WBGT.** Combined temperature-humidity (and for WBGT, radiation and wind) metrics closer to physiological strain. Relevant in humid South Florida, where humidity is the dominant discomfort factor in tropical park studies [chow2016-tropical-urban-forest-comfort].
- **Cooling efficiency (CE).** Change in LST per 1 percentage point of tree cover, usually a regression coefficient; it is an association, not a dose-response causal estimate [yang2022-global-tree-cooling-efficiency].
- **Park cool island / cooling distance.** The temperature difference between a park and its surroundings, and how far it extends; depends on park size, shape, composition and background climate [yu2020-blue-green-threshold-review; gunawardena2017-green-blue-uhi].
- **Canopy layer vs boundary layer.** Evapotranspiration cooling from vegetation acts mainly within the urban canopy layer where people live; boundary-layer effects are attributed mostly to roughness and convection [gunawardena2017-green-blue-uhi].
- **Exposure vs vulnerability.** Canopy deficits change exposure; whether that changes health outcomes depends on vulnerability (age, housing, air conditioning, outdoor work). The value of tree cover for avoiding heat deaths in the US has been modelled to fall as air-conditioning spread [mcdonald2019-value-us-tree-cover-heat].
- **Green gentrification.** Rising housing costs and displacement following greening, so that the intended beneficiaries do not receive the benefit [anguelovski2019-green-climate-gentrification; rigolon2019-green-gentrification-parks].

## Foundational work

- Bowler et al. 2010 is the frequently cited first systematic review and meta-analysis of urban greening and temperature [bowler2010-urban-greening-cooling]. Its abstract could not be retrieved in this session, so its numbers are **not** quoted here.
- Gunawardena et al. 2017 synthesised green and bluespace effects: evapotranspiration cooling matters mainly in the canopy layer, tree-dominated green space gives the greatest relief when it is most needed, some large solitary parks give little boundary-layer cooling, and bluespace can warm the night [gunawardena2017-green-blue-uhi].
- Duryea et al. 2007 (parts I and II) remain the key empirical basis for hurricane wind resistance of urban tree species in Florida and the Caribbean [duryea2007-hurricanes-urban-forest-1; duryea2007-hurricanes-urban-forest-2].
- Schwarz et al. 2015 ("Trees grow on money") showed canopy tracks household income across seven US cities, and that SAR models fit better than OLS because the data are spatially autocorrelated [schwarz2015-trees-grow-on-money].
- Aronson et al. 2014 and Beninde et al. 2015 anchor the biodiversity evidence [aronson2014-urban-bird-plant-diversity; beninde2015-urban-biodiversity-meta].
- Wolch et al. 2014 framed the "just green enough" debate [wolch2014-just-green-enough] (abstract not reviewed).

## Recent work (last 5 years)

- **Non-linear canopy effects.** In Madison, Wisconsin, bicycle transects showed daytime air temperature fell non-linearly with canopy cover, with the greatest cooling above about 40% canopy, cooling increasing with spatial scale up to city-block size (60-90 m), and little canopy effect at night, when impervious surface dominated [ziter2019-canopy-threshold]. (Published 2019, just outside the 5-year window, but the source of the widely quoted 40% figure.)
- **Trees vs treeless green space.** Across 293 European cities, tree LST was 0-4 K below continuous urban fabric in southern Europe and 8-12 K in central Europe, and treeless green space cooled 2-4 times less than trees [schwaab2021-urban-trees-lst-europe].
- **Global cooling efficiency.** Across 510 cities, mean daytime CE was about 0.063 C LST per 1% tree cover and nighttime about 0.007 C/%. CE was higher in hot, dry cities, and bivariate regressions overestimated CE [yang2022-global-tree-cooling-efficiency]. Across 229 cities, 10% more tree cover was associated with 0.25 C lower daytime and 0.04 C lower nighttime LST, with the highest daytime CE in humid regions [yu2025-tree-cooling-229-cities]. These two studies disagree on whether arid or humid climates get more daytime cooling per unit canopy. See "Live disagreements".
- **Mechanism partitioning.** Model experiments for Phoenix, Singapore, Melbourne and Zurich found evapotranspiration of well-watered trees can lower local 2 m air temperature by up to 3.1-5.8 C. Stomatal closure under high vapour-pressure deficit caps this. Shade cools surfaces, but a non-transpiring tree can warm 2 m air by up to 1.6-2.1 C in some hours, and lower roughness can raise daytime air temperature [meili2021-tree-effects-partition].
- **Humidity trade-off.** Lower urban humidity partly offsets urban air warming, so urban-rural heat-index differences in daytime are weak, and vegetation-heat-index associations are about 1/6th of vegetation-LST associations [chakraborty2022-urban-humidity-heat-stress].
- **Health impact modelling.** A health impact assessment of 93 European cities estimated 6,700 summer 2015 deaths attributable to UHI. Raising tree cover to 30% was modelled to cool cities by a mean 0.4 C and prevent 2,644 deaths (95% CI 2,444-2,824), with Monte Carlo propagation of input uncertainty [iungman2023-tree-cover-hia-europe].
- **Greenness as effect modifier of heat mortality.** Across 452 locations in 24 countries, the heat-mortality RR was 1.19 in the greenest tercile versus 1.46 in the least green. The authors state explicitly that causality was not assessed [choi2022-greenness-heat-mortality]. A corrigendum exists (Crossref 10.1016/j.ebiom.2022.104396), so check the published correction before reusing numbers.
- **Equity.** In 92% of 5,723 US urbanized communities, low-income blocks had less tree cover: 15.2% less and 1.5 C hotter LST on average [mcdonald2021-tree-cover-income-disparity]. Formerly redlined (HOLC D) areas average ~23% canopy versus ~43% in A areas across 37 metros [locke2021-redlining-tree-canopy].
- **Green gentrification, empirical.** In 10 US cities, park function (greenways with active transport) and proximity to downtown predicted tract gentrification but park size did not [rigolon2019-green-gentrification-parks].

## Systematic reviews and meta-analyses

| Source | Topic | Key pooled / summary result (from abstract) | Caveat |
|---|---|---|---|
| [bowler2010-urban-greening-cooling] | greening and temperature | not reviewed | abstract unavailable |
| [gunawardena2017-green-blue-uhi] | green/blue space and UHI | qualitative: canopy-layer ET cooling, tree-dominated best | synthesis, not one pooled effect |
| [yu2020-blue-green-threshold-review] | threshold size of cooling | controversies on size, shape, configuration | narrative/inductive |
| [rojasrueda2019-greenspace-mortality-meta] | greenness and all-cause mortality | HR 0.96 (0.94-0.97) per 0.1 NDVI within 500 m | I2 = 95% |
| [twohigbennett2018-greenspace-health-meta] | greenspace and ~100 outcomes | e.g. all-cause mortality 0.69 (0.55-0.87) | poor quality, heterogeneity |
| [hilbert2019-urban-tree-mortality-review] | urban tree mortality | planting-cohort annual mortality median band 4.4-6.5%, highest in first 5 years | not stated as systematic |
| [roman2011-street-tree-survival-meta] | street tree survival | not reviewed | abstract unavailable |
| [beninde2015-urban-biodiversity-meta] | intra-urban biodiversity | patch area and corridors strongest; >50 ha for area-sensitive species | few tropical cities |
| [wong2021-greenery-urban-heat-review] | greenery for heat | not reviewed | narrative review |

No meta-analysis located in this session pools **heat-specific health outcomes** of greening interventions. The health evidence is either general greenness-mortality, which is not heat-specific, or modelled HIA.

## Consensus

1. Trees lower surface temperatures substantially and consistently. They cool more than treeless grass [schwaab2021-urban-trees-lst-europe], and the effect is much larger by day than by night [yang2022-global-tree-cooling-efficiency; yu2025-tree-cooling-229-cities; ziter2019-canopy-threshold].
2. Daytime cooling comes from both shade (radiation) and transpiration. Transpiration depends on water availability and is capped by stomatal closure at high vapour-pressure deficit [meili2021-tree-effects-partition].
3. Night-time heat is governed more by impervious surface and built mass than by canopy [ziter2019-canopy-threshold]. Greening alone will not remove night-time heat.
4. Canopy is unequally distributed by income and by historical redlining in US cities [mcdonald2021-tree-cover-income-disparity; locke2021-redlining-tree-canopy; schwarz2015-trees-grow-on-money], including evidence of inequity in Miami-Dade [flocks2011-miami-dade-tree-equity].
5. Higher residential greenness is associated with modestly lower all-cause mortality in cohort studies [rojasrueda2019-greenspace-mortality-meta]. These associations are not specifically about heat.
6. Newly planted urban trees have high early mortality, so maintenance determines whether planting becomes canopy [hilbert2019-urban-tree-mortality-review; werbin2020-boston-tree-planting-tool].

## Live disagreements and competing explanations

- **Is there a universal ~40% canopy threshold?** The 40% figure comes from air-temperature transects in one temperate mid-sized city at block scale [ziter2019-canopy-threshold]. Multi-city satellite studies report roughly linear per-percent LST coefficients with climate-dependent slopes [yang2022-global-tree-cooling-efficiency; yu2025-tree-cooling-229-cities]. The 30% target in the European HIA is a scenario, not an empirical threshold [iungman2023-tree-cover-hia-europe]. Whether a threshold exists in subtropical South Florida, at tract scale, or for heat index is unknown. Treat "40%" as a hypothesis to test locally, not a target.
- **Humid vs arid climates.** One global study found higher CE in hot, dry cities, explained by vapour-pressure deficit [yang2022-global-tree-cooling-efficiency]. Another found highest daytime CE in humid regions, explained by denser canopies [yu2025-tree-cooling-229-cities]. Different city samples, periods and models could explain the difference. Both are LST-based.
- **Humidity trade-off.** Transpiration adds water vapour. In humid climates, the drop in air temperature may be partly offset in heat index, and measured surface cooling overstates heat-stress relief [chakraborty2022-urban-humidity-heat-stress]. Evidence specific to humid subtropical cities is thin: one Singapore park study found humidity was the most uncomfortable variable, while wind and sun exposure through canopy structure mattered for comfort [chow2016-tropical-urban-forest-comfort],. This is the most important open question for Miami.
- **Greenness-mortality: causal or confounded?** Pooled associations are consistent but highly heterogeneous (I2 95%) and NDVI-based [rojasrueda2019-greenspace-mortality-meta]. Twohig-Bennett and Jones note poor study quality [twohigbennett2018-greenspace-health-meta]. The effect-modification study warns that causality is outside its scope [choi2022-greenness-heat-mortality]. Competing explanations include residual socioeconomic confounding, healthy-resident selection, and co-varying air quality and physical activity.
- **Do small parks avoid gentrification?** "Just green enough" proposes yes [wolch2014-just-green-enough]. Rigolon and Nemeth found park size did not predict gentrification, while function and location did [rigolon2019-green-gentrification-parks].
- **Palms vs shade trees in hurricane country.** Palms survived significantly better than other trees in hurricanes Jeanne and Charley [duryea2007-hurricanes-urban-forest-2], but their open crowns give less shade. Shade was not measured in these studies, so this trade-off is an inference, not a finding.

## Methods and measurement limits

- **LST vs air temperature vs heat index.** Most multi-city cooling numbers are LST. Do not convert LST cooling into air-temperature or health effects without a calibrated model [chakraborty2022-urban-humidity-heat-stress].
- **Cross-sectional confounding.** Canopy co-varies with income, housing age, building density, distance to water and elevation. Bivariate CE estimates are biased upward [yang2022-global-tree-cooling-efficiency].
- **Scale/MAUP.** Canopy effects depend on the radius of analysis (10-90 m) [ziter2019-canopy-threshold]. Tract-level canopy averages blur block-scale effects. See `research-methodology`.
- **Spatial autocorrelation.** Canopy-income relations are spatially autocorrelated, and SAR models outperform OLS [schwarz2015-trees-grow-on-money].
- **Greenness metrics.** NDVI and EVI do not distinguish trees from grass, and grass cools much less than trees [schwaab2021-urban-trees-lst-europe].
- **Temporal mismatch.** Landsat daytime overpasses are mid-morning, so they miss afternoon peaks and night-time. Canopy datasets and health data rarely share years.
- **Modelled vs observed interventions.** HIA estimates [iungman2023-tree-cover-hia-europe; mcdonald2019-value-us-tree-cover-heat] are counterfactual simulations. They are not evaluations of actual planting programmes.

## Relevant datasets

These are named for planning. None of the URLs could be loaded from this session because the hosts were blocked by the session proxy, so access details must be confirmed by the data-sources division and `dataset-register.csv` before use.

- NLCD / USFS Tree Canopy Cover (30 m, CONUS; mrlc.gov): tract canopy share. Coarse for street trees.
- NAIP aerial imagery (~0.6-1 m): high-resolution canopy classification, as used by [mcdonald2021-tree-cover-income-disparity].
- Landsat Collection 2 Level-2 surface temperature: a sample exists at `docs/research/samples/data-sources/planetary-computer-landsat-c2-l2.json`. Daytime LST only.
- ECOSTRESS LST: variable overpass time, including afternoon and night.
- HOLC "Mapping Inequality" polygons: redlining-canopy analyses [locke2021-redlining-tree-canopy]. The Locke et al. replication data is on ICPSR (found via OpenAlex; not separately verified).
- County/municipal street-tree inventories and canopy assessments for Miami-Dade, Broward and Palm Beach: existence and licensing not verified in this session.
- iNaturalist / GBIF occurrence data: biodiversity co-benefit indicators (host not reachable here).

## Case studies (with evidence strength)

1. **Madison, WI canopy transects** [ziter2019-canopy-threshold]. Observational mobile air-temperature sampling with a strong design for scale questions. Evidence strength: moderate for local non-linearity; low for transfer to South Florida.
2. **93 European cities tree-cover HIA** [iungman2023-tree-cover-hia-europe]. Modelled scenario with propagated uncertainty. Evidence strength: low to moderate as a "what-if"; not an observed effect.
3. **Florida hurricanes 2004-2005 and urban forests** [duryea2007-hurricanes-urban-forest-1; duryea2007-hurricanes-urban-forest-2; staudhammer2009-florida-hurricane-debris]. Post-event field surveys and debris-cost sampling. Evidence strength: moderate for relative species rankings, which are consistent across storms for some species but not all; cost figures are 2004-2005 dollars.
4. **Miami-Dade tree cover and environmental justice** [flocks2011-miami-dade-tree-equity]. Field plots, Census data and ecosystem-service modelling. Evidence strength: low to moderate. The data are older and effect sizes were not in the abstract, but it is local.
5. **Boston "Right Place, Right Tree" tool** [werbin2020-boston-tree-planting-tool]. A decision-support design analogous to what the Observatory could offer. No outcome evaluation, so evidence strength is not applicable.
6. **Singapore Botanic Gardens** [chow2016-tropical-urban-forest-comfort]. Measured and perceived comfort in a humid tropical park. Evidence strength: moderate for the local site; it is the nearest humid-climate analogue found.

## Interventions (claimed vs measured effect, evidence grade)

Grades use GRADE-style certainty language (high / moderate / low / very low) adapted for environmental health. Observational evidence starts at "low" in GRADE and "moderate" in the Navigation Guide; see `research-methodology`.

| Intervention | Claimed effect | Measured / estimated effect (source) | Certainty for **air temperature/heat stress in South Florida** |
|---|---|---|---|
| Increase street/neighbourhood tree canopy | "Cools neighbourhoods by several degrees" | LST: ~0.06 C per 1% canopy (daytime, global mean) [yang2022-global-tree-cooling-efficiency]; 0.25 C per 10% [yu2025-tree-cooling-229-cities]. Air temp: steepest gains above ~40% canopy in Madison [ziter2019-canopy-threshold]. Heat index associations ~1/6th of LST associations [chakraborty2022-urban-humidity-heat-stress] | **Low** for air temperature; **very low** for heat index or health in humid subtropics |
| Raise city tree cover to 30% (health) | Prevents heat deaths | Modelled 0.4 C mean cooling and 1.84% fewer summer deaths in Europe [iungman2023-tree-cover-hia-europe] | **Very low** to low (model, other climate) |
| Parks / green space creation | Park cool island, health benefits | Pooled greenness-mortality HR 0.96 per 0.1 NDVI [rojasrueda2019-greenspace-mortality-meta]; cooling depends on size/shape, controversial [yu2020-blue-green-threshold-review] | **Low** (cooling); **low** (mortality, not heat-specific) |
| Wind-resistant species selection | Fewer failures, less debris, faster canopy recovery | Relative survival rankings, e.g. live oak, sabal palm and gumbo limbo strong, laurel oak weak in panhandle storms; trees in groups survive better [duryea2007-hurricanes-urban-forest-1; duryea2007-hurricanes-urban-forest-2] | **Moderate** for relative rankings |
| Planting with sustained maintenance | Planted trees become canopy | Annual mortality highest in the first 5 years; stewardship and maintenance among the most cited factors [hilbert2019-urban-tree-mortality-review] | **Moderate** that early maintenance matters; effect size uncertain |
| Vacant-lot greening (see `research-methodology`) | Health and safety | RCT and DiD show crime and mental-health benefits, not heat outcomes | High to moderate for those outcomes; **not evidence for cooling** |

## Research gaps this app could address

1. **Tract- and block-level canopy-air temperature-heat index relationships in humid subtropical South Florida.** These could combine LST, air-temperature station or crowdsourced data and canopy, explicitly testing the 40% non-linearity.
2. **Night-time heat versus canopy and impervious surface** in the pilot counties.
3. **Equity audit of canopy by tract** (income, race and ethnicity, any HOLC-graded areas in the pilot region, if present in Mapping Inequality), updating [flocks2011-miami-dade-tree-equity] with spatial models.
4. **Canopy change after hurricanes** (e.g. pre/post imagery around major storms) linked to species and maintenance.
5. **Gentrification monitoring around new greening projects**, building on [rigolon2019-green-gentrification-parks] and [keenan2018-climate-gentrification-miami].
6. **Transparent uncertainty** on every cooling estimate, giving metric (LST, air or HI), time of day and spatial scale.

## Implications for the Observatory

The app **may** claim:

- that canopy is associated with lower daytime land-surface temperature, with the metric always labelled as LST;
- that canopy is unequally distributed by income in US cities, and show local tract data descriptively;
- that published studies estimate X, citing the study, metric, place and design;
- that some species have better documented hurricane survival in Florida studies.

The app may **NOT** claim:

- that planting N trees in a tract will lower temperatures by Y degrees or prevent Z deaths, unless a calibrated local model with uncertainty is shown and labelled as a scenario;
- that 40% canopy is a proven threshold for South Florida;
- that LST differences equal air-temperature or heat-stress differences;
- that tract-level greenness-health correlations show individual-level benefit (ecological fallacy) or causation;
- that greening is equity-neutral, since displacement risk should be flagged alongside greening opportunity maps.

## Sources

bowler2010-urban-greening-cooling; ziter2019-canopy-threshold; schwaab2021-urban-trees-lst-europe; iungman2023-tree-cover-hia-europe; mcdonald2021-tree-cover-income-disparity; locke2021-redlining-tree-canopy; schwarz2015-trees-grow-on-money; gunawardena2017-green-blue-uhi; yu2020-blue-green-threshold-review; meili2021-tree-effects-partition; chakraborty2022-urban-humidity-heat-stress; yang2022-global-tree-cooling-efficiency; yu2025-tree-cooling-229-cities; rojasrueda2019-greenspace-mortality-meta; twohigbennett2018-greenspace-health-meta; choi2022-greenness-heat-mortality; duryea2007-hurricanes-urban-forest-1; duryea2007-hurricanes-urban-forest-2; staudhammer2009-florida-hurricane-debris; roman2011-street-tree-survival-meta; hilbert2019-urban-tree-mortality-review; beninde2015-urban-biodiversity-meta; aronson2014-urban-bird-plant-diversity; keenan2018-climate-gentrification-miami; wolch2014-just-green-enough; anguelovski2019-green-climate-gentrification; rigolon2019-green-gentrification-parks; flocks2011-miami-dade-tree-equity; chow2016-tropical-urban-forest-comfort; werbin2020-boston-tree-planting-tool; wong2021-greenery-urban-heat-review; mcdonald2019-value-us-tree-cover-heat
