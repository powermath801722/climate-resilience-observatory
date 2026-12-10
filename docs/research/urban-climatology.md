# Division dossier: Urban climatology (urban heat islands)

> **Grading notice (2026-12-10).** Some certainty grades in this dossier were set before the single project rule was
> applied and are higher than it allows. The authoritative grades are in
> `docs/research/audits/intervention-grades-2026-12-10.md`; do not copy grades from this file into the app.


Division slug: `urban-climatology`. Retrieved 2026-12-10. Sources were found through live OpenAlex searches. Their metadata was confirmed through the Crossref API. Findings come only from abstracts retrieved through OpenAlex, Crossref or Europe PMC. Where no abstract was available, the source is marked "findings not reviewed" in `_sources/urban-climatology.json` and is cited here only for its topic.

## Scope

This dossier covers the physical science of the urban heat island (UHI) as it applies to the Observatory's pilot region (Miami-Dade, Broward and Palm Beach counties, Florida). That region has a humid subtropical to tropical-monsoon, coastal, seasonally wet climate. The topics are:

- the different UHI types (surface, canopy-layer and boundary-layer);
- causes in the surface energy balance (albedo, thermal storage, evapotranspiration, convection efficiency, anthropogenic heat);
- urban morphology and Local Climate Zones;
- day and night behaviour;
- UHI in humid and coastal climates;
- how UHI interacts with heatwaves;
- ground-based measurement.

Health outcomes, social vulnerability and satellite methods appear only where they set limits on UHI claims. Satellite methods are covered in `remote-sensing-gis.md`.

## Core concepts and terminology

- **Weather vs climate.** A heatwave is a weather event. The UHI is a persistent climatological modification of local climate by urban land. Climate change shifts the background distribution. The UHI adds to that background and, during heatwaves, may interact with it non-additively [li2013-uhi-heatwave-synergy; zhao2018-uhi-heatwave-interactions].
- **Three UHI types.**
  - **Canopy-layer UHI (CUHI):** air temperature below roof level, where people live. It is measured with fixed stations, citizen stations and mobile traverses.
  - **Boundary-layer UHI:** air above roof level. The distinction comes from Oke's Vancouver traverses [oke1976-canopy-boundary].
  - **Surface UHI (SUHI):** radiometric skin temperature (land surface temperature, LST) from satellites.

  These quantities differ in magnitude, timing and drivers. "The diversity of urban heat islands" depends on the medium sensed and the technique used [arnfield2003-review].
- **UHI intensity** is the urban minus "rural" difference. It depends on the choice of reference. In coastal Shanghai, using coastal rural stations reversed the UHI's diurnal cycle [jiang2019-amplified-uhi-heatwave]. Whether urban-rural intensity is even the right metric for mitigation is debated [martilli2020-uhi-relevance] (findings not reviewed).
- **Surface energy balance.** Built materials absorb and store solar energy, which explains much of the UHI [phelan2015-uhi-remedies]. Evapotranspiration and convection efficiency (aerodynamic roughness) are the main determinants that vary with climate [zhao2014-background-climate; manoli2019-uhi-climate-population]. The energy-balance basis was formalised early [oke1982-energetic-basis] (findings not reviewed).
- **Local Climate Zones (LCZ).** 17 standard zone types at the 10^2 to 10^4 m scale, defined by structure, cover and human activity. They replace the "urban/rural" dichotomy in reporting [stewart2012-lcz].
- **Urban dry island and humid heat.** Cities are often drier, which partly offsets the effect of higher air temperature on heat stress. Whether it does depends on background climate [zhang2023-urban-humid-heat; chakraborty2022-urban-humidity].

## Foundational work

- Oke (1976) separated the canopy-layer UHI from the boundary-layer UHI, using car traverses [oke1976-canopy-boundary].
- Oke (1982) set out the energetic basis of the UHI [oke1982-energetic-basis] (findings not reviewed).
- Arnfield (2003) reviewed turbulence, energy and water exchange, and the urban temperature field [arnfield2003-review].
- Stewart and Oke (2012) introduced the LCZ framework [stewart2012-lcz].
- Oke et al. (2017), *Urban Climates*, is the standard textbook synthesis [oke2017-urban-climates].
- Bowler et al. (2010) is an early systematic review of greening and cooling [bowler2010-greening-sr] (findings not reviewed).

## Recent work (last 5 years)

- **Satellites vs air temperature.** Over Europe during the 2019 heatwave, more than 50,000 citizen weather stations showed that satellites overestimated UHI about sixfold (mean SUHI 1.45 °C vs canopy UHI 0.26 °C) [venter2021-crowdsourced-cuhi].
- **Humidity.** Urban humidity reduction weakens daytime urban-rural heat-index differences. Surface temperature was a poor proxy for the intra-urban distribution of heat index. Vegetation's association with heat index was about one sixth of its association with LST [chakraborty2022-urban-humidity].
- **Humid heat in wet climates.** Where summer precipitation exceeds 570 mm, urban daytime wet-bulb temperature is about 0.17 °C higher than rural. That is enough for 2 to 6 extra dangerous heat-stress days per summer [zhang2023-urban-humid-heat]. South Florida's wet season exceeds this threshold, so this is directly relevant to the pilot region. This is inference from the threshold; Miami was not specifically analysed.
- **Morphology.** The UHI scales with city area and building volume or density [li2020-density-morphology].
- **Health burden.** Modelled health impacts attribute about 4.3% of summer deaths in 93 European cities to UHIs [iungman2023-trees-mortality].
- **Pilot-region evidence.**
  - Miami-Dade: Landsat SUHI averaged 3.43 °C (2013 to 2022) and peaked in spring, while air temperature peaks in August. The LST to air-temperature correlation was not significant in summer [muse2024-miami-lst-sat].
  - Miami-Dade urban sites were hotter at lizard microhabitat scale [battles2019-miami-anoles].
  - A Planet and Landsat LST study of Miami [kc2025-miami-planet-landsat].
- **Tree cooling synthesis.** A systematic map of 115 studies from 2018 to 2024 covers tree cooling [alonzo2025-trees-cooling-review].
- **Redlining and surface heat.** In 108 US cities, formerly redlined areas had higher LST (about 2.6 °C nationally) [hoffman2020-redlining-heat]. This is a surface-temperature, area-level association. The design cannot establish causation, despite the causal framing in the abstract. Equity analysis belongs to other divisions; it is noted here because it relies on UHI metrics.

## Systematic reviews and meta-analyses

| Source | Type | Key takeaway |
|---|---|---|
| [schinasi2018-microclimate-meta] | Meta-analysis, 11 studies | Hotter intra-urban areas carry 6% higher heat-related risk (RRR 1.06, 95% CI 1.03 to 1.09). Less vegetated areas carry 5% higher risk (1.00 to 1.11). |
| [alonzo2025-trees-cooling-review] | Systematic mapping, 115 studies | Trees out-cool other vegetation. LST and air-temperature metrics give conflicting conclusions. Tropical climates are under-studied. |
| [bowler2010-greening-sr] | Systematic review | Findings not reviewed. |
| [deilami2018-uhi-sr] | Systematic review | Findings not reviewed. |
| [gunawardena2017-green-bluespace] | Review (self-described meta-analysis; appears qualitative) | Evapotranspiration cooling matters mainly in the canopy layer. Trees give the most relief. Bluespace may warm at night. |
| [heaviside2017-uhi-health] | Narrative review | UHI raises heat-health risk, unequally across groups. |

The evidence is thin in one respect: no quantitative meta-analysis of canopy-layer UHI magnitude was found for humid subtropical or tropical cities.

## Consensus

1. Cities are generally warmer than their surroundings. Magnitude, timing and drivers differ between surface and air UHI [arnfield2003-review; oke1976-canopy-boundary; venter2021-crowdsourced-cuhi].
2. Background climate strongly modulates UHI magnitude, through evapotranspiration and convection efficiency [zhao2014-background-climate; manoli2019-uhi-climate-population].
3. Surface UHI is much larger than canopy-layer UHI and is not a substitute for it [venter2021-crowdsourced-cuhi; li2014-cool-green-roofs].
4. Intra-urban air-temperature variation is substantial. It reached up to 10 °C between locations at the same time in Mid-Atlantic campaigns [shandas2019-ground-satellite] and 3.5 °C in Madison by day [ziter2019-canopy-impervious].
5. Tree canopy is the most effective vegetation type for daytime cooling. Night-time heat is driven more by impervious surface and stored heat [ziter2019-canopy-impervious; alonzo2025-trees-cooling-review; zhao2018-uhi-heatwave-interactions].

## Live disagreements and competing explanations

- **What drives UHI: convection or evaporation?**
  - Zhao et al. attribute daytime SUHI variation mostly to convection efficiency [zhao2014-background-climate].
  - Manoli et al. emphasise evapotranspiration, with nonlinear dependence on precipitation [manoli2019-uhi-climate-population].
  - Venter et al., using air temperature, find evaporative cooling stronger overall during the 2019 heatwave, while confirming a roughness control [venter2021-crowdsourced-cuhi].

  These analyses partly measure different things (LST vs air temperature), so they are not strictly contradictory.
- **Are UHIs and heatwaves synergistic?** Synergy was found in Baltimore [li2013-uhi-heatwave-synergy]. It depends on climate and time of day, and weakens in warmer futures for temperate cities [zhao2018-uhi-heatwave-interactions]. In Chinese megacities, wind-regime shifts such as loss of the sea breeze matter [jiang2019-amplified-uhi-heatwave]. Neither direction can be assumed for South Florida without local data.
- **Is the urban effect on heat stress positive or negative?** Air-temperature UHI may be offset by drier urban air in dry and temperate climates [chakraborty2022-urban-humidity]. In wet climates it is not offset [zhang2023-urban-humid-heat].
- **Is the urban-rural UHI metric relevant for mitigation?** Some argue that intra-urban and absolute temperatures matter more [martilli2020-uhi-relevance] (findings not reviewed).
- **Do mitigation trade-offs matter in humid climates?** Cool and green roofs reduce surface UHI far more than 2 m air UHI and can raise urban humidity [li2014-cool-green-roofs]. In a humid city this could partly offset heat-index benefits. This is inference; it was not tested for Miami.

## Methods and measurement limits

- **Mobile traverses** (car or bicycle) [oke1976-canopy-boundary; ziter2019-canopy-impervious; shandas2019-ground-satellite].
  - Strength: high spatial detail at pedestrian height.
  - Limits: time and space are confounded, so detrending is needed. Only a few campaign days are sampled, typically clear and calm. Results describe those conditions, not seasonal exposure. Sensor radiation shielding and response time matter.
- **Community heat-mapping campaigns.** These use the traverse-plus-machine-learning approach [shandas2019-ground-satellite]. Accuracy is reported for campaign days. Transfer to other days or to humid, cloudy afternoons is untested in the abstract. The NOAA heat.gov campaign page could not be loaded from this environment (blocked host), so campaign coverage for South Florida was not verified.
- **Citizen weather station networks** [venter2021-crowdsourced-cuhi; meier2017-citizen-weather-stations; chakraborty2022-urban-humidity]. They need quality control for siting, solar loading and indoor placement. Their density follows wealth, which is a selection bias that can under-sample low-income, hotter neighbourhoods.
- **Fixed official stations** (ASOS/NWS) are sparse and often sited at airports or open grass, which is unrepresentative of neighbourhoods. The Miami-Dade LST-to-air-temperature study had few stations [muse2024-miami-lst-sat].
- **Choice of rural reference.** In coastal regions, the reference choice (inland, coastal, wetland such as the Everglades, ocean) changes UHI sign and timing [jiang2019-amplified-uhi-heatwave].
- **Models** (WRF-UCM, CLM, PALM) are needed for attribution and scenarios [zhao2014-background-climate; li2014-cool-green-roofs; li2020-density-morphology]. Results depend on parameterisations and are rarely validated in subtropical cities.
- **Spatial autocorrelation and confounding.** Canopy, impervious cover, distance to the coast and income co-vary. Cross-sectional associations between land cover and temperature are not causal effects of interventions.

## Relevant datasets

These are relevant to UHI work. Satellite products are covered in `remote-sensing-gis.md`.

- Local Climate Zone maps derived from the LCZ scheme [stewart2012-lcz]. The WUDAPT and global LCZ map URLs were not verified here.
- Citizen weather station networks, as used in [venter2021-crowdsourced-cuhi; chakraborty2022-urban-humidity]. Access terms were not verified.
- Community heat-mapping campaign outputs, following the method in [shandas2019-ground-satellite]. Availability for South Florida was not verified because the host was blocked.
- Official station data (NOAA ASOS/GHCN). Not verified in this pass; cite via the climate/weather division.

## Case studies (with evidence strength)

| Case | Source | What was measured | Evidence strength |
|---|---|---|---|
| Miami-Dade LST vs air temperature, 2013 to 2022 | [muse2024-miami-lst-sat] | Landsat 8 SUHI 3.43 °C mean, spring peak. LST to air-temperature correlation not significant in summer. | Moderate. Peer-reviewed, local, multi-year; few stations. |
| Miami-Dade microhabitat heat | [battles2019-miami-anoles] | Urban sites more open-canopied and hotter (operative temperature) | Low for human exposure. Ecological, 8 sites. |
| Baltimore, Richmond, DC campaigns | [shandas2019-ground-satellite] | Up to 10 °C intra-urban air-temperature range on hot days | Moderate. Robust method, limited days. |
| Madison bicycle traverses | [ziter2019-canopy-impervious] | Canopy above 40% gives nonlinear daytime cooling at 60 to 90 m scale. Impervious surface drives night heat. | Moderate to high for mechanism; temperate city. |
| Europe 2019 heatwave, 342 clusters | [venter2021-crowdsourced-cuhi] | SUHI about 6 times CUHI | High for the SUHI/CUHI gap; Europe only. |
| Shanghai, Beijing, Guangzhou heatwaves | [jiang2019-amplified-uhi-heatwave] | Heatwave amplification about 0.9 °C; sea-breeze loss | Moderate. Includes a coastal subtropical analogue. |

## Interventions (claimed vs measured effect, evidence grade)

Grades: A = observational air-temperature or health evidence across several sites; B = single-site observation or robust multi-city modelling; C = model or surface-temperature only.

| Intervention | Claimed effect | Measured or modelled effect | Metric | Grade | Notes |
|---|---|---|---|---|---|
| Tree canopy | Strongest daytime cooling | Nonlinear daytime air cooling above 40% canopy [ziter2019-canopy-impervious]. Raising cover to 30% gives modelled −0.4 °C and about 1.8% fewer summer deaths [iungman2023-trees-mortality]. Trees beat other vegetation [alonzo2025-trees-cooling-review]. | Air temperature (traverse); modelled | B | Benefits are weaker at night. In wet climates the gains from evapotranspiration may be smaller [manoli2019-uhi-climate-population]. |
| Cool (high-albedo) roofs | Most cost-effective [phelan2015-uhi-remedies] | Modelled: reduces surface UHI much more than 2 m air UHI. Albedo 0.7 roofs are about equal to irrigated green roofs [li2014-cool-green-roofs]. Albedo management supported in humid climates [zhao2014-background-climate]. | Modelled | C | Raises urban humidity [li2014-cool-green-roofs]. Field air-temperature evidence in South Florida not found. |
| Green roofs | Cooling plus co-benefits | Effective only with soil moisture or irrigation [li2014-cool-green-roofs] | Modelled | C | Water demand; boundary-layer effect. |
| Reducing impervious surface | Night-time cooling | Night air temperature rises with impervious cover [ziter2019-canopy-impervious] | Air temperature | B | One city. |
| Green and blue space | Park cool islands | Canopy-layer cooling depends on size and geometry. Bluespace may warm at night [gunawardena2017-green-bluespace]. | Review | C | Relevant to South Florida canals and lakes. |

The evidence is thin. No measured, air-temperature-based intervention trial was found for Miami-Dade, Broward or Palm Beach.

## Research gaps this app could address

1. Canopy-layer (air temperature and heat index) UHI maps for South Florida that do not rely on daytime LST, given the summer LST-to-air decoupling [muse2024-miami-lst-sat].
2. Night-time UHI and heat-index exposure, since night heat is driven by impervious surfaces and stored heat [ziter2019-canopy-impervious; zhao2018-uhi-heatwave-interactions].
3. Humid-heat (wet-bulb temperature or heat index) urban increments in a wet climate [zhang2023-urban-humid-heat].
4. Effects of the sea breeze and coastal distance, and of choosing an Everglades, coastal or inland reference [jiang2019-amplified-uhi-heatwave].
5. Before-and-after monitoring of tree planting and cool-roof programmes in air temperature, not just LST.
6. Bias-aware integration of citizen sensors, accounting for wealth-skewed density.

## Implications for the Observatory (what the app may and may NOT claim)

The app MAY:

- Label every heat layer by type: surface temperature (LST), air temperature, or heat index / wet-bulb temperature. It must never call LST "air temperature" or "how hot it feels".
- Show the relative intra-regional ranking of daytime surface heat. Spatial patterns of LST are informative [muse2024-miami-lst-sat].
- State that surface UHI magnitudes overstate air-temperature UHI, often several-fold [venter2021-crowdsourced-cuhi].
- Report LCZ classes as descriptors of urban form [stewart2012-lcz].

The app MAY NOT:

- Present LST differences as differences in air temperature or health risk.
- Claim that a mitigation will reduce temperatures by X °C locally, unless supported by measured local air-temperature data. Modelled values (for example −0.4 °C from 30% canopy in Europe) must carry a "modelled, other climate" label.
- Assume UHI and heatwaves are synergistic in South Florida.
- Infer individual exposure from neighbourhood averages (ecological fallacy).
- Present associations between land cover and heat as causal intervention effects.

## Sources

oke1976-canopy-boundary; oke1982-energetic-basis; arnfield2003-review; stewart2012-lcz; oke2017-urban-climates; zhao2014-background-climate; manoli2019-uhi-climate-population; li2013-uhi-heatwave-synergy; zhao2018-uhi-heatwave-interactions; jiang2019-amplified-uhi-heatwave; venter2021-crowdsourced-cuhi; meier2017-citizen-weather-stations; shandas2019-ground-satellite; martilli2020-uhi-relevance; zhang2023-urban-humid-heat; chakraborty2022-urban-humidity; ziter2019-canopy-impervious; bowler2010-greening-sr; gunawardena2017-green-bluespace; heaviside2017-uhi-health; deilami2018-uhi-sr; iungman2023-trees-mortality; li2020-density-morphology; muse2024-miami-lst-sat; battles2019-miami-anoles; kc2025-miami-planet-landsat; hoffman2020-redlining-heat; li2014-cool-green-roofs; phelan2015-uhi-remedies; schinasi2018-microclimate-meta; alonzo2025-trees-cooling-review

Full metadata: `docs/research/_sources/urban-climatology.json`. Claims: `docs/research/_claims/urban-climatology.csv`.
