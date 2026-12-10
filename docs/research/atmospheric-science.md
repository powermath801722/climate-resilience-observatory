# Division dossier: Atmospheric science and human heat stress (`atmospheric-science`)

Retrieved 2026-12-10. Sources were discovered via live OpenAlex searches and verified with Crossref (OpenAlex for one NOAA report). Findings are taken from abstracts, plus Europe PMC full text for the two MMWR reports. The NWS HeatRisk, NWS heat index, PNAS and AMS journal pages could not be fetched from this environment. HeatRisk is therefore described only from peer-reviewed or MMWR text that was read.

## Scope

This dossier covers:
- the metrics that combine temperature with humidity, wind and radiation to represent human heat stress: heat index / apparent temperature, WBGT, UTCI and wet-bulb temperature;
- the debate over survivability limits;
- night-time minimum temperature and hot nights;
- humidity and sea-breeze behaviour in coastal subtropical cities such as Miami;
- the NWS HeatRisk product.

Climate trends and projections are in `climate-science`. Health epidemiology is treated only where it informs metric choice.

## Core concepts and terminology

- **Air temperature vs heat stress.** Air (dry-bulb) temperature is one input. Heat stress depends on humidity (which limits sweat evaporation), wind, radiation (sun/shade), clothing and metabolic rate. Land-surface temperature (satellite) is a third, different quantity. It is a poor proxy for intra-urban heat index [chakraborty2022-urban-humidity].
- **Humidity variables.** Relative humidity depends strongly on temperature and its diurnal cycle. Mass-based measures (dew point, specific humidity) are preferable for most health questions [davis2016-humidity-primer].
- **Apparent temperature / heat index.** Steadman's (1979) model derives an "equivalent" temperature from the clothing and skin resistance needed for comfort/equilibrium for a reference person in shade [steadman1979-sultriness]. The NWS heat index is a polynomial fit to this model. Algorithms differ across studies but mostly agree in normal ranges [anderson2013-heat-index-methods]. The model is undefined at very hot-humid conditions; the *extended heat index* fixes this [lu2022-extended-heat-index].
- **Wet-bulb temperature (Tw).** The lowest temperature reachable by evaporative cooling. It is a thermodynamic quantity, not a physiological index.
- **WBGT.** A weighted combination of natural wet-bulb, globe (radiant) and air temperature, invented for 1950s US military training. At a given WBGT value, conditions are more stressful when evaporation is restricted [budd2008-wbgt-history]. In practice it is estimated rather than measured; approximation methods differ in quality [brimicombe2023-wbgt-global].
- **UTCI.** The air temperature of a reference environment that produces the same physiological response in the multi-node UTCI-Fiala model, with an adaptive clothing model [brode2012-utci]. It needs mean radiant temperature and wind.
- **Hot night.** No single definition:
  - absolute Tmin thresholds (e.g. ≥ 28 °C in Hong Kong [guo2024-hongkong-hot-nights]; ≥ 80 °F used in our Miami sample, see climate-science);
  - percentile thresholds;
  - hourly "hot-night excess" (degree-hours above a threshold at night) [roye2025-hot-nights-mortality].
- **NWS HeatRisk.** Developed by NWS with CDC, released for the contiguous US in spring 2024 [muscatiello2025-heatrisk-ny]:
  - a 5-level scale from 0 (little/no risk) to 4 (extreme);
  - location- and season-specific;
  - accounts for duration, including night-time temperatures;
  - computed from Tmax/Tmin from the 2.5 km NOAA Unrestricted Mesoanalysis for observed analyses [vaidyanathan2026-heat-dome-ed].
  - The product page itself could not be read [nws-heatrisk].

## Foundational work

- **Steadman 1979**: apparent temperature / sultriness model [steadman1979-sultriness].
- **Budd 2008**: history and limits of WBGT [budd2008-wbgt-history].
- **Sherwood & Huber 2010**: a sustained Tw of 35 °C as a theoretical upper limit to human heat dissipation. Observed peak Tw then never exceeded 31 °C [sherwood2010-adaptability-limit].
- **Bröde et al. 2012 (Crossref year 2011)**: operational UTCI [brode2012-utci].
- **Anderson et al. 2013**: comparison of 21 heat index algorithms [anderson2013-heat-index-methods].
- **Davis et al. 2016**: humidity primer for health research [davis2016-humidity-primer].
- **Marshall et al. 2004**: Florida land-cover change altered the peninsula's sea-breeze fronts and convective rainfall in model experiments [marshall2004-florida-sea-breeze].

## Recent work (last 5 years)

**Wet-bulb limits revised downward.**
- **PSU HEAT laboratory trials** in young healthy adults found no subject's critical Tw reached 35 °C. The mean was ~30.6 °C in warm-humid conditions and lower in hot-dry conditions [vecellio2022-psu-heat].
- **Projections using these empirical limits** show sharply greater exposure at +3 °C global warming, and a US Midwest hotspot [vecellio2023-lower-tolerance].
- **Physiology-based survival limits** correspond to Tw ≈ 25.8-34.1 °C (young) and ≈ 21.9-33.7 °C (older). Liveability declines most with age [vanos2023-survivability-liveability].
- **Heat-index model as the alternative.** It explains 95% of the variance in laboratory critical Tw values. For light/moderate exertion it predicts critical Tw of 20-32 °C and fatal Tw of 24-37 °C [lu2023-heat-index-fatal]. Tw = 35 °C lies between the heat-index "critical" and "survivable" values [lu2023-35c-threshold].
- **Reviews.** A 2025 review proposes a holistic perceptual/physiological/functional tolerance framework [filingeri2025-heat-tolerance-review]. A 2023 PNAS commentary exists; its findings were not reviewed [sherwood2023-closer-limits].

**Heat index underestimation.**
- The NWS polynomial extrapolation underestimates heat index by up to 10 °C (20 °F) during severe US heat waves [romps2022-heatwaves-underestimated].

**Observed humid heat.**
- Some coastal subtropical stations have already reported Tw of 35 °C.
- Extreme humid heat more than doubled in frequency since 1979.
- Reanalyses substantially underestimate the most extreme, localized humid heat [raymond2020-humid-heat-emergence].

**Florida heat stress trends.**
- Summer heat index and WBGT rose. Daily minimum HI and WBGT rose significantly at all 8 stations, with the largest increases at coastal southern sites including Miami [mcallister2022-florida-summer-heat-stress].
- Autumn WBGT also rose, with night-time increases exceeding daytime in central/southern Florida [ennis2024-florida-autumn-heat-stress].

**Gridded WBGT in the Southeast.**
- ERA5-Land WBGT matches USCRN-based estimates reasonably but has a night-time warm bias.
- Southern Florida is among the areas with the most activity-restriction days in May [thompson2026-wbgt-southeast].
- County-level ERA5-Land heat metrics (WBGT, UTCI, heat index, etc.) are available for 2000-2020 [spangler2022-county-heat-metrics].
- Global gridded products exist: ERA5-HEAT (UTCI and mean radiant temperature) [dinapoli2020-era5-heat] and ERA5-based WBGT [brimicombe2023-wbgt-global].

**Night-time heat.**
- Night-time heat-wave days increased faster than daytime ones over the US, linked to clouds, humidity and warm advection [thomas2020-day-night-heatwaves].
- Hot-night excess is associated with mortality independently of daily Tmax across 178 locations [roye2025-hot-nights-mortality].
- In subtropical Hong Kong, hot-night excess was associated with hospitalizations, with larger effects in the elderly and low-SES groups [guo2024-hongkong-hot-nights].
- Warmer nights increase self-reported insufficient sleep, especially for lower-income and elderly people [obradovich2017-night-sleep].

**Sea breeze and coastal humidity.**
- Near Nice, most sea breezes relieved heat stress (423 of 590 events). In 167 events they aggravated it, through higher humidity and weaker wind [dinapoli2025-sea-breeze-heat-stress].
- In New York City, sea-breeze cooling was suppressed on a windier day. The urban heat island was 3-5 °C at night [bauer2020-nyc-sea-breeze].
- Southeast US humid heat extremes are predictable 0-1 months ahead via tropical North Atlantic SST [jia2024-seus-humid-heat-prediction].
- Humid heat waves differ from dry ones in the Southeast. RH stays unchanged during future humid heat waves while Tmax rises [rastogi2020-humid-heatwaves].

**Urban humidity.**
- Cities' lower humidity weakens daytime urban-rural heat-index differences in Europe.
- Vegetation's association with heat index is about 1/6 of its association with surface temperature [chakraborty2022-urban-humidity].

**HeatRisk evaluations.**
- Higher HeatRisk forecasts were associated with higher heat-related illness ED visit rates in New York State, 2024 [muscatiello2025-heatrisk-ny].
- During the June-July 2026 heat dome, ~65% of the US population experienced ≥1 day of major/extreme HeatRisk, and HRI ED visits exceeded 2018-2025 levels [vaidyanathan2026-heat-dome-ed].
- In central South Carolina, HeatRisk may underestimate risk on some days relative to heat index and the perceived comfort of vulnerable groups. The authors suggest the heat index remains the better communication tool in humid regions [hiscox2026-heatrisk-limitations].
- A NOAA report examined public understanding of NWS heat terminology. Only its summary was read [olson2026-nws-heat-terminology].

**Alert calibration.**
- 2010-2019 NWS heat alerts were issued less often than climatology predicts in southern Florida, despite high heat-attributable mortality there [hondula2022-nws-heat-alerts].
- Miami-Dade sensor sites frequently exceeded advisory heat-index thresholds while few advisories were issued [clement2023-miami-hyperlocal].

## Systematic reviews and meta-analyses

- **No formal systematic review or meta-analysis comparing heat-stress indices against health outcomes was retrieved in this search.** The closest evidence comes from large multi-country pooled analyses:
  - Adding humidity did not improve mortality prediction, and apparent temperature fit slightly worse than temperature [armstrong2019-humidity-mortality].
  - The best metric varies by country, and dry-bulb temperature performs similarly overall [lo2023-optimal-heat-metric].
  - Hot nights add risk beyond Tmax [roye2025-hot-nights-mortality].
- **Narrative reviews:**
  - WBGT [budd2008-wbgt-history];
  - humidity [davis2016-humidity-primer];
  - heat-tolerance limits [filingeri2025-heat-tolerance-review];
  - the humidity "heated debate" [baldwin2023-humidity-debate].
- Evidence on index validity for **subtropical, humid US cities** specifically is thin.

## Consensus

1. Humidity physiologically impairs evaporative cooling, so heat stress cannot be fully described by air temperature [budd2008-wbgt-history] [baldwin2023-humidity-debate].
2. A single wet-bulb threshold of 35 °C overstates human tolerance. Empirical and physiological work places limits lower and makes them depend on humidity, activity, sun and age [vecellio2022-psu-heat] [vanos2023-survivability-liveability] [lu2023-heat-index-fatal].
3. Night-time heat is increasing faster than daytime heat in the US and Florida, and has independent health relevance [thomas2020-day-night-heatwaves] [mcallister2022-florida-summer-heat-stress] [roye2025-hot-nights-mortality].
4. Gridded reanalysis heat metrics are useful for coverage but miss localized extremes and urban detail [raymond2020-humid-heat-emergence] [thompson2026-wbgt-southeast] [clement2023-miami-hyperlocal].

## Live disagreements and competing explanations

- **35 °C wet-bulb vs lower limits.** There are three positions:
  - The theoretical limit for an idealized, resting, wet, ventilated person in shade [sherwood2010-adaptability-limit].
  - Empirical laboratory limits of ~31 °C or lower [vecellio2022-psu-heat].
  - Heat-index-model limits that vary with humidity [lu2023-heat-index-fatal] [lu2023-35c-threshold].

  Part of the disagreement is definitional: onset of uncompensable heat stress (core temperature rise) vs death. For the Observatory, **no Tw threshold should be presented as "the" survival limit**. Miami's routine conditions are far below 35 °C Tw, but within ranges where heat illness occurs.
- **Does humidity matter for mortality?**
  - Physiology says yes.
  - Large epidemiological studies find little added predictive value [armstrong2019-humidity-mortality] [lo2023-optimal-heat-metric].
  - Baldwin et al. list six possible reasons [baldwin2023-humidity-debate]. These include data bias toward cooler extratropical high-income countries, which makes the question especially open for Miami.
- **Which index?** Indices disagree on the relative weight of humidity vs temperature. This can reverse conclusions about greening and irrigation interventions [simpson2023-indices-disagree].
- **HeatRisk vs heat index for communication** in humid regions [hiscox2026-heatrisk-limitations] vs positive outcome associations elsewhere [muscatiello2025-heatrisk-ny]. Evidence is thin on both sides.
- **Sea breeze: relief or aggravation.** The answer depends on humidity and wind changes [dinapoli2025-sea-breeze-heat-stress]. No Miami-specific heat-stress sea-breeze study was found.

## Methods and measurement limits

- **Instrument and siting.** WBGT is almost always estimated. Methods vary, and some (ACSM87) are inadequate [brimicombe2023-wbgt-global]. Low-cost sensors need radiation shielding and calibration [clement2023-miami-hyperlocal].
- **Heat index formula choice.** Different algorithms and the NWS polynomial diverge at extremes [anderson2013-heat-index-methods] [romps2022-heatwaves-underestimated]. Document the exact algorithm used.
- **Reference-person assumptions.** Heat index assumes a walking adult in shade. UTCI assumes a reference clothing/activity model. Neither represents an elderly person indoors without air conditioning, which is a key exposure in Miami.
- **Grid vs point.** ERA5/ERA5-Land metrics are grid-cell means with known night-time warm bias in the Southeast for WBGT [thompson2026-wbgt-southeast]. They underestimate localized humid extremes [raymond2020-humid-heat-emergence].
- **Temporal aggregation.** Daily means hide hourly night-time excess. Hourly metrics changed hot-night risk estimates in Hong Kong [guo2024-hongkong-hot-nights]. Averaging RH over a day is biased [davis2016-humidity-primer].
- **Ecological inference.** County-level or city-level metrics [spangler2022-county-heat-metrics] describe area exposure, not individual exposure.

## Relevant datasets

| Dataset | Variables | Notes |
|---|---|---|
| ERA5-HEAT [dinapoli2020-era5-heat] | hourly UTCI, mean radiant temperature, 0.25°, 1979- | via Copernicus CDS |
| County heat metrics 2000-2020 [spangler2022-county-heat-metrics] | WBGT, UTCI, HI, dew point, humidex | population-weighted; ERA5-Land; R package |
| ERA5-based global WBGT [brimicombe2023-wbgt-global] | WBGT | candidate for early warning |
| Southeast gridded WBGT climatology [thompson2026-wbgt-southeast] | hourly WBGT 1991-2020 | ERA5-Land, USCRN-validated |
| NWS HeatRisk [nws-heatrisk] | 0-4 risk level, daily, 2.5 km-based | page not reachable here; described via [vaidyanathan2026-heat-dome-ed] |
| Hyperlocal Miami-Dade sensors [clement2023-miami-hyperlocal] | temperature, humidity, heat index | 2018-2021; data availability not confirmed |

## Case studies (with evidence strength)

1. **Miami-Dade hyperlocal heat index vs airport and advisories** [clement2023-miami-hyperlocal]. Max heat index averaged +6.1 °C (11 °F) above MIA, and advisory thresholds were often exceeded with few advisories issued. Evidence: moderate.
2. **Southern Florida heat-alert under-issuance, 2010-2019** [hondula2022-nws-heat-alerts]. Evidence: moderate. National systematic compilation; pre-dates HeatRisk.
3. **HeatRisk evaluations.** New York 2024 [muscatiello2025-heatrisk-ny] and the 2026 national heat dome [vaidyanathan2026-heat-dome-ed]. Evidence: low-moderate. Ecological and descriptive; not Florida.
4. **Florida heat-stress trends (HI, WBGT)** [mcallister2022-florida-summer-heat-stress] [ennis2024-florida-autumn-heat-stress]. Evidence: moderate-high for trend direction.
5. **Florida heat-related illness burden, 2005-2012.** Age-adjusted non-work HRI ED visits were 33.1 per 100,000 person-years. Highest relative rates were among males, minorities and rural residents [harduarmorano2016-florida-hri]. Evidence: moderate. Administrative data undercount.

## Interventions (claimed vs measured effect, evidence grade)

| Intervention | Claimed effect | Measured effect | Evidence grade |
|---|---|---|---|
| Health-based heat forecasts (HeatRisk) | Better-targeted warnings, fewer heat illnesses | Higher HeatRisk levels coincide with higher HRI ED rates (association, not effect of the warning) [muscatiello2025-heatrisk-ny] [vaidyanathan2026-heat-dome-ed]; may under-signal risk in a humid region [hiscox2026-heatrisk-limitations] | Low |
| Locally calibrated heat advisory thresholds (Miami) | More alerts aligned with local mortality risk | Under-issuance documented [hondula2022-nws-heat-alerts] [clement2023-miami-hyperlocal]; effect of recalibration not measured in reviewed sources | Low |
| Using the extended heat index instead of the NWS polynomial at extremes | Avoids up to 10 °C underestimation | Demonstrated analytically/retrospectively [romps2022-heatwaves-underestimated] | Moderate (methodological) |
| WBGT-based activity/rest guidance (workers, athletes) | Prevents heat illness | Historical military success described [budd2008-wbgt-history]; Southeast restriction-day climatology [thompson2026-wbgt-southeast] | Moderate for military/sport; low for general public |
| Urban greening/irrigation for heat stress | Cooler cities | Index-dependent: added humidity can offset benefit under some indices [simpson2023-indices-disagree]; weak vegetation-heat-index association [chakraborty2022-urban-humidity] | Low-moderate; contested |

## Research gaps this app could address

- A Miami-specific sea-breeze heat-stress climatology (relief vs aggravation by neighbourhood distance from the coast).
- Validation of ERA5/ERA5-Land heat index, WBGT and night-time Tmin against MIA/FLL/PBI stations and hyperlocal sensors.
- Comparison of HeatRisk levels against local heat-index exceedances and HRI data in South Florida.
- Hourly hot-night excess metrics for the pilot counties. Most Florida trend studies use daily values.
- Testing whether humidity-inclusive metrics predict outcomes better in a humid subtropical US setting, where the epidemiological evidence base is weakest [baldwin2023-humidity-debate].

## Implications for the Observatory (what the app may and may NOT claim)

**May:**
- display heat index (stating the algorithm), WBGT (stating the estimation method), UTCI and Tmin/hot nights as distinct layers;
- state that Florida night-time heat stress has increased significantly at all eight long-term stations studied [mcallister2022-florida-summer-heat-stress];
- state that heat index at many Miami-Dade sites exceeds the airport-station values [clement2023-miami-hyperlocal];
- show HeatRisk levels as an official NWS/CDC product.

**May NOT:**
- present Tw = 35 °C as a safe/unsafe line;
- imply that a gridded value equals personal exposure;
- claim that a humidity-based index is proven better than temperature for predicting deaths;
- claim that HeatRisk reduces illness;
- convert land-surface temperature into heat stress.

**Must:**
- label every metric with its inputs (shade/sun, wind assumption), data source (station, sensor, reanalysis, forecast) and temporal resolution;
- explain that night-time and daytime metrics answer different questions.

## Sources

steadman1979-sultriness; lu2022-extended-heat-index; romps2022-heatwaves-underestimated; lu2023-heat-index-fatal; lu2023-35c-threshold; sherwood2010-adaptability-limit; vecellio2022-psu-heat; vecellio2023-lower-tolerance; raymond2020-humid-heat-emergence; vanos2023-survivability-liveability; sherwood2023-closer-limits; filingeri2025-heat-tolerance-review; baldwin2023-humidity-debate; armstrong2019-humidity-mortality; lo2023-optimal-heat-metric; simpson2023-indices-disagree; anderson2013-heat-index-methods; davis2016-humidity-primer; budd2008-wbgt-history; brode2012-utci; brimicombe2023-wbgt-global; dinapoli2020-era5-heat; spangler2022-county-heat-metrics; thompson2026-wbgt-southeast; mcallister2022-florida-summer-heat-stress; ennis2024-florida-autumn-heat-stress; obradovich2017-night-sleep; roye2025-hot-nights-mortality; guo2024-hongkong-hot-nights; thomas2020-day-night-heatwaves; dinapoli2025-sea-breeze-heat-stress; marshall2004-florida-sea-breeze; bauer2020-nyc-sea-breeze; chakraborty2022-urban-humidity; rastogi2020-humid-heatwaves; jia2024-seus-humid-heat-prediction; clement2023-miami-hyperlocal; hondula2022-nws-heat-alerts; muscatiello2025-heatrisk-ny; vaidyanathan2026-heat-dome-ed; hiscox2026-heatrisk-limitations; olson2026-nws-heat-terminology; harduarmorano2016-florida-hri; nws-heatrisk.
