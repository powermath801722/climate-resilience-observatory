# Infrastructure: building science, energy systems and heat

> **Grading notice (2026-12-10).** Some certainty grades in this dossier were set before the single project rule was
> applied and are higher than it allows. The authoritative grades are in
> `docs/research/audits/intervention-grades-2026-12-10.md`; do not copy grades from this file into the app.


Division slug: `infrastructure`. Retrieved 2026-12-10. All DOIs were resolved via Crossref. Findings come only from abstracts read via OpenAlex or Europe PMC. Sources whose abstract was unavailable say "findings not reviewed". Sources: `_sources/infrastructure.json`. Claims: `_claims/infrastructure.csv`.

**Convention used throughout:** each effect is tagged **[MEASURED]** (field or lab observation), **[MODELLED]** (simulation or projection), or **[REVIEW]** (synthesis, which may mix both). The two are not interchangeable.

## Scope

This division covers:
- Cool and reflective roofs: indoor and outdoor temperature effects, energy savings, how results depend on climate zone, and the winter heating penalty.
- Cool pavements, including the pedestrian radiant-load trade-off.
- Green roofs.
- Passive cooling and indoor overheating in homes without AC.
- Peak electricity demand during heatwaves, grid failure, and concurrent heatwave–blackout risk.
- Backup power.
- Transit and bus-stop shade.

Pilot region: South Florida, which is humid subtropical with a hurricane-exposed grid, near-universal AC dependence, and many mobile homes [uejio2024-miami-dade-heat-action-plan].

## Core concepts and terminology

- **Solar reflectance (albedo) and thermal emittance.** These determine how hot a surface gets. A "cool roof" is high on both.
- **Surface temperature vs air temperature vs mean radiant temperature (MRT).** Cutting surface temperature does not automatically cut the air temperature people breathe or the radiant load they feel. Reflective pavement can raise MRT [middel2020-reflective-pavement-mrt].
- **Albedo cooling effectiveness (ACE) and vegetation cooling effectiveness (VCE).** Metrics that normalise modelled cooling per 0.10 change in albedo or canopy cover [krayenhoff2021-cooling-hot-cities-review].
- **Heating penalty.** Extra winter heating energy caused by reflective roofs. It is negligible in subtropical climates [bamdad2023-cool-roofs-climate-zones].
- **Passive survivability.** A building's ability to stay at safe temperatures without mechanical cooling, for example during an outage [baniassadi2019-passive-survivability].
- **Peak load vs consumption.** The grid is sized for peak load, and heat drives peaks more than it drives average use [auffhammer2017-peak-demand].
- **Compound event.** A heatwave and grid failure happening at the same time [stone2021-grid-failure-heat-wave; ipcc2023-ar6-wg2-ch6-cities].

## Foundational work

- Field measurements of reflective roofs and cooling energy in Florida homes [parker1997-florida-roof-reflectance] and California commercial buildings [akbari2005-california-cool-roofs]. Findings not reviewed: no abstract was available. Obtain the full text before using any savings figure. The Florida study is directly relevant to the pilot region.
- **[MODELLED]** Climate-driven increases in US peak electricity demand imply up to US$180 billion in extra peak capacity costs by 2100. Average consumption rises only about 2.8% [auffhammer2017-peak-demand].
- **[MEASURED]** Power outages in New York City were associated with renal and respiratory hospitalisations and, for the 2003 citywide blackout, with mortality [dominianni2018-nyc-power-outages].

## Recent work (last 5 years)

- **Grid failure + heat [MODELLED].** Simulations for Atlanta, Detroit and Phoenix find that a concurrent heatwave and blackout would expose 68–100% of residents to elevated heat-exhaustion or heat-stroke risk [stone2021-grid-failure-heat-wave]. Estimated heat mortality more than doubles. Between 3% (Atlanta) and over 50% (Phoenix) of the population would need medical attention [stone2023-blackouts-mortality]. A companion Phoenix-only indoor-exposure study was found but not reviewed [stone2021-phoenix-blackout-indoor]. Major US blackouts rose more than 60% over a recent 5-year reporting period, a figure the authors cite from reporting data.
- **Outages are frequent and co-occur with heat [MEASURED, descriptive].** 2018–2020 averaged 520 million customer-hours without power per year. 62% of outages lasting 8+ hours co-occurred with extreme weather, including anomalous heat and tropical cyclones [do2023-power-outages-vulnerability].
- **Florida [MEASURED].** Nursing homes that lost power after Hurricane Irma had 25% higher odds of 7-day mortality [skarha2021-irma-nursing-homes-power].
- **Cool pavements: conflicting field results [MEASURED].** In Los Angeles, a coating lowered surface temperature by 4–6 °C but raised midday MRT by about 4 °C [middel2020-reflective-pavement-mrt]. A Pacoima installation showed mostly small reductions in air temperature and MRT [taha2024-pacoima-cool-pavement]; the project was installed by the coating manufacturer, and possible conflict of interest needs checking. A 2026 Phoenix field study was not reviewed [king2026-phoenix-reflective-pavement].
- **Cool roofs and health [MODELLED].** City-wide cool roofs could offset about 18% of UHI-related seasonal heat mortality in the West Midlands, UK [macintyre2019-cool-roofs-mortality]. In simulations, cool roofs save up to 14% (present) and 22% (future) of annual energy in tropical and subtropical climates, but increase demand in cool climates today [bamdad2023-cool-roofs-climate-zones].
- **Cool roofs in low-income housing.** **[MEASURED]** Reflective paint and insulation reduced indoor temperature in Ahmedabad slum homes; effect sizes were not given in the abstract [dutta2020-ahmedabad-cool-roofs]. A cluster RCT is under way in Burkina Faso; the published paper is a protocol with no results [bunker2024-burkina-cool-roof-trial].
- **Indoor overheating without AC.** **[MEASURED]** Older public-housing residents without central AC averaged 25.6 °C vs 23.2 °C indoors, with disrupted sleep and raised heart rate [williams2019-cambridge-public-housing]. **[MEASURED, RCT lab]** Core temperature rose meaningfully at 31 °C and 36 °C but not at 26 °C [meade2024-indoor-overheating-rct]. **[MODELLED]** Overheating hours in homes without AC could rise up to 25% by mid-century [baniassadi2019-passive-survivability].
- **Fans [REVIEW].** Fans do not meaningfully lower core temperature above 35 °C [meade2024-fans-critical-review].
- **Transit.** **[MEASURED]** Shade reduced PET by 19 °C at Phoenix bus stops [dzyuban2021-phoenix-transit-heat]. **[MEASURED, associational]** In Austin, shelters did not moderate heat's effect on ridership, while tree canopy did slightly [lanza2021-bus-stop-shade].

## Systematic reviews and meta-analyses

| Source | Type | Key result |
|---|---|---|
| [krayenhoff2021-cooling-hot-cities-review] | Systematic review of 146 modelling studies | ~0.2–0.6 °C air cooling per 0.10 albedo increase; ~0.3 °C per 0.10 canopy increase; results strongly model-dependent [MODELLED] |
| [knight2021-urban-greening-review] | Systematic review and meta-analysis, 308 studies | Green roofs: about 2 °C surface cooling on average; trees: 0.8 °C air cooling [mostly MEASURED, temperate] |
| [jamei2023-green-roof-energy] | Scoping review | Green-roof cooling-load reduction: mean 10% in hot-humid vs 50% in temperate climates [mixed] |
| [rawat2022-cool-roof-review] | Narrative review | 15–36% energy savings; 1.4–4.7 °C roof surface reduction [mixed] |
| [casey2020-power-outages-review] | Narrative review, 50 studies | Outages are linked to temperature-related illness, mortality and hospitalisations; exposure assessment is basic |
| [meade2024-fans-critical-review], [jay2021-lancet-cooling-strategies] | Critical/series reviews | Limits of fans; reliance on AC alone is unsustainable |
| [wang2021-cool-pavements-review], [santamouris2015-uhi-power-demand-review] | Reviews | Findings not reviewed |

## Consensus

1. Reflective roofs reliably lower roof surface temperatures and, in hot climates, cooling energy. Annual savings depend on climate, and subtropical climates like South Florida are favourable with a negligible heating penalty [bamdad2023-cool-roofs-climate-zones; rawat2022-cool-roof-review].
2. Heat drives grid peak demand. Outages co-occur with extreme weather and harm health, especially for people who depend on electricity [auffhammer2017-peak-demand; do2023-power-outages-vulnerability; casey2020-power-outages-review; skarha2021-irma-nursing-homes-power].
3. Indoor temperature, not outdoor temperature, is the exposure that matters for many heat deaths. Homes without working AC overheat [williams2019-cambridge-public-housing; baniassadi2019-passive-survivability].
4. Shade cuts radiant heat load at transit stops sharply [dzyuban2021-phoenix-transit-heat].
5. Modelled cooling magnitudes depend heavily on the model [krayenhoff2021-cooling-hot-cities-review].

## Live disagreements and competing explanations

- **Cool pavements for pedestrians.** Middel et al. measured higher MRT over reflective pavement [middel2020-reflective-pavement-mrt]. Taha measured small MRT reductions [taha2024-pacoima-cool-pavement]. Possible explanations include different coating albedo, canyon geometry, sidewalk vs street measurement, measurement period, and funding source. The evidence does not settle the question.
- **AC dependence vs passive resilience.** AC is protective but fails during blackouts and raises energy demand [jay2021-lancet-cooling-strategies; stone2023-blackouts-mortality].
- **Building codes.** Newer codes perform better in extreme heat but worse in moderate weather in simulations [baniassadi2019-passive-survivability].
- **Green roofs in humid climates.** Savings are much smaller than in temperate climates and depend on irrigation [jamei2023-green-roof-energy].
- **Fans.** Guidance since 2021 suggested fans help up to 40 °C. A 2024 critical review rejects this above 35 °C [meade2024-fans-critical-review].

## Methods and measurement limits

- **Modelled vs measured is the central issue.** The heatwave–blackout mortality estimates [stone2021-grid-failure-heat-wave; stone2023-blackouts-mortality], city-scale cool-roof mortality benefits [macintyre2019-cool-roofs-mortality], climate-zone energy savings [bamdad2023-cool-roofs-climate-zones] and peak-demand costs [auffhammer2017-peak-demand] are all simulations. No observed heatwave–blackout of the simulated scale exists in a US city.
- **Surface vs air vs radiant temperature.** Surface cooling (LST or IR) overstates the benefit to people [knight2021-urban-greening-review; middel2020-reflective-pavement-mrt].
- **Short field campaigns.** One day [middel2020-reflective-pavement-mrt], one summer [dzyuban2021-phoenix-transit-heat], one heat event [williams2019-cambridge-public-housing].
- **Selection and exposure misclassification.** The Irma study excluded evacuated residents, and power status was assigned at facility level [skarha2021-irma-nursing-homes-power]. Outage data are county-level customer counts [do2023-power-outages-vulnerability].
- **Transferability.** Most evidence is from hot-dry Phoenix, temperate UK/NYC/Ottawa, or informal housing in India and Africa. Humid South Florida evidence is scarce, apart from the unreviewed 1997 Florida roof study [parker1997-florida-roof-reflectance].
- **Conflicts of interest.** Manufacturer-installed pavement trials [taha2024-pacoima-cool-pavement].

## Relevant datasets

- [ornl-eagle-i] DOE/ORNL EAGLE-I: county-level outage data.
- [eia-recs] RECS: AC equipment and cooling energy.

Both URLs were blocked in this environment and are marked `unverified`. Also relevant: utility outage reports, the Florida Public Service Commission, and building-footprint and roof-albedo data. None were verified here.

## Case studies (with evidence strength)

1. **Hurricane Irma, Florida nursing homes (2017).** Power loss was associated with mortality (7-day OR 1.25) [skarha2021-irma-nursing-homes-power]. Strength: moderate (large cohort, observational, in the pilot state).
2. **Simulated heatwave + blackout in Atlanta, Detroit and Phoenix.** Heat mortality more than doubles [stone2021-grid-failure-heat-wave; stone2023-blackouts-mortality]. Strength: modelled only. Useful for scenarios, not as observed fact.
3. **Reflective pavement, Los Angeles (Middel) vs Pacoima (Taha).** Conflicting measured MRT effects [middel2020-reflective-pavement-mrt; taha2024-pacoima-cool-pavement]. Strength: low–moderate (short campaigns, single sites).
4. **Phoenix bus stops.** Measured PET reduction from shade [dzyuban2021-phoenix-transit-heat]. Strength: moderate for the physical effect.
5. **2021 Texas power crisis.** Disparities in outage exposure [flores2022-texas-power-crisis]. Strength: moderate (descriptive). This was a cold event, included for grid-equity lessons only.

## Interventions (claimed vs measured effect, evidence grade)

| Intervention | Claimed effect | Measured effect | Modelled effect | Evidence grade |
|---|---|---|---|---|
| Cool roofs (residential/commercial) | Lower indoor temperature and cooling energy; city cooling; fewer deaths | Indoor temperature reductions in Ahmedabad slum homes, magnitude not reported in abstract [dutta2020-ahmedabad-cool-roofs]; Florida/California field studies not reviewed | Up to 14–22% annual energy savings in (sub)tropical climates [bamdad2023-cool-roofs-climate-zones]; 0.2–0.6 °C air cooling per 0.10 albedo [krayenhoff2021-cooling-hot-cities-review]; ~25% less UHI-related heatwave mortality [macintyre2019-cool-roofs-mortality] | Building-level: moderate. City-level health: low (modelled only). RCT pending [bunker2024-burkina-cool-roof-trial] |
| Cool pavements | Lower street and air temperature | Surface −4 to −6 °C but MRT +4 °C midday [middel2020-reflective-pavement-mrt]; air −0.2 to −1.2 °C mean, MRT −0.9 to −1.3 °C [taha2024-pacoima-cool-pavement] | — | Low; direction of effect on pedestrian comfort is contested |
| Green roofs | Building cooling; UHI reduction | ~2 °C surface cooling on average [knight2021-urban-greening-review] | 10% mean cooling-load reduction in hot-humid climates (mixed evidence) [jamei2023-green-roof-energy] | Low–moderate; weaker in humid climates; depends on irrigation |
| Indoor temperature limit (~26 °C) / maintaining cooling | Prevents physiological strain | Lab RCT: no meaningful core rise at 26 °C, rise at 31–36 °C [meade2024-indoor-overheating-rct] | — | Moderate (small lab RCT, temperate population) |
| Electric fans as substitute for AC | Cheap cooling | Ineffective for core temperature above 35 °C [meade2024-fans-critical-review] | — | Moderate (against use above 35 °C) |
| Grid resilience / backup power for vulnerable facilities | Prevents outage-related deaths | Power loss linked to higher nursing-home mortality [skarha2021-irma-nursing-homes-power] | Blackouts double heat mortality (simulated) [stone2023-blackouts-mortality] | Moderate that harm occurs; no direct evaluation of backup-power mandates found (thin) |
| Bus-stop shade (trees/shelters) | Lower rider heat exposure | PET −19 °C on average [dzyuban2021-phoenix-transit-heat]; small ridership moderation by trees only [lanza2021-bus-stop-shade] | — | Moderate (physical); low (health/ridership) |

## Research gaps this app could address

- Field-measured cool-roof performance in South Florida housing, especially mobile homes and affordable housing. None was reviewed.
- An observed record of indoor temperatures during South Florida outages, e.g. post-hurricane. Low-cost sensor networks could supply this.
- Mapping electricity-dependent residents, outage history and passive survivability together. Datasets exist but were not verified here.
- Evaluation of backup-power requirements and resilience hubs.
- Pedestrian MRT measurements before and after any cool-pavement pilot in the region.
- Bus-stop shade inventory for Miami-Dade Transit, combined with rider exposure.

## Implications for the Observatory (what the app may and may NOT claim)

**May claim**
- Reflective roofs lower roof surface temperatures, and in hot climates usually reduce cooling energy.
- Shade measurably lowers radiant heat load at bus stops.
- Power outages are associated with excess mortality and hospitalisation, including in Florida nursing homes after Irma.
- Simulations project that heatwave–blackout events could more than double heat mortality. Label these as modelled scenarios for non-Florida cities.

**May NOT claim**
- That cool pavements improve pedestrian comfort. Measured evidence conflicts, and higher MRT has been observed.
- City-wide mortality reductions from cool roofs or trees as observed facts. They are modelled.
- Specific energy-savings percentages for South Florida homes. The Florida field study was not reviewed.
- That a specific building is safe or unsafe in an outage based on area-level data.
- That fans are adequate protection above 35 °C.
- Surface or LST cooling as if it were air temperature or a health benefit.
- Every intervention card in the app should carry a measured/modelled tag and an evidence grade.

## Sources

stone2021-grid-failure-heat-wave; stone2023-blackouts-mortality; stone2021-phoenix-blackout-indoor; auffhammer2017-peak-demand; middel2020-reflective-pavement-mrt; taha2024-pacoima-cool-pavement; king2026-phoenix-reflective-pavement; wang2021-cool-pavements-review; krayenhoff2021-cooling-hot-cities-review; macintyre2019-cool-roofs-mortality; dutta2020-ahmedabad-cool-roofs; bunker2024-burkina-cool-roof-trial; bamdad2023-cool-roofs-climate-zones; rawat2022-cool-roof-review; parker1997-florida-roof-reflectance; akbari2005-california-cool-roofs; baniassadi2019-passive-survivability; williams2019-cambridge-public-housing; meade2024-indoor-overheating-rct; meade2024-fans-critical-review; jay2021-lancet-cooling-strategies; skarha2021-irma-nursing-homes-power; dominianni2018-nyc-power-outages; casey2020-power-outages-review; do2023-power-outages-vulnerability; flores2022-texas-power-crisis; lanza2021-bus-stop-shade; dzyuban2021-phoenix-transit-heat; knight2021-urban-greening-review; jamei2023-green-roof-energy; santamouris2015-uhi-power-demand-review; ipcc2023-ar6-wg2-ch6-cities; uejio2024-miami-dade-heat-action-plan; ornl-eagle-i; eia-recs
