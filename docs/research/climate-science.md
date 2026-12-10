# Division dossier: Climate science and attribution (`climate-science`)

Retrieved 2026-12-10. All literature was found via live OpenAlex searches and checked against Crossref (and Europe PMC where abstracts were missing). Findings are stated only from abstracts (or full text where noted). Where only a title was seen, this is marked "findings not reviewed". Several official hosts could not be reached from this environment (ipcc.ch, globalchange.gov, weather.gov, wpc.ncep.noaa.gov, open-meteo.com documentation, pnas.org, nature.com, journals.ametsoc.org). For the documents on those hosts, only the DOI metadata or abstracts were used.

## Scope

This dossier covers the physical-climate background behind heat exposure in the pilot region (Miami-Dade, Broward and Palm Beach counties):
- observed warming and heat-extreme trends in Florida and the Southeast US, including hot nights;
- climate normals and baselines;
- event attribution of heatwaves;
- CMIP6 projections, SSP scenarios and downscaling;
- reanalysis (ERA5) compared with station records;
- IPCC AR6 WG1 framing;
- model uncertainty.

Human heat-stress metrics (heat index, WBGT, UTCI, wet-bulb limits) and HeatRisk are covered in the companion `atmospheric-science` dossier. This dossier does not cover urban heat island mechanisms, health epidemiology or interventions in depth. Those belong to other divisions.

## Core concepts and terminology

- **Weather vs climate.** A single hot day or season is weather. Climate is the statistical distribution (typically 30 years). A record year such as 2024 is an observation of weather. It is evidence of a changed climate only when interpreted against a baseline and trend.
- **Climate normal.** NOAA's official 1991-2020 U.S. Climate Normals are 30-year averages and statistics from almost 15,000 stations, recomputed every 10 years [ncei-us-climate-normals-1991-2020]. In a warming climate a normal lags current conditions. The 1991-2020 normal already contains part of the recent warming, so "anomaly vs normal" understates change relative to pre-industrial.
- **Observation, reanalysis, projection.**
  - Station observations are point measurements.
  - Reanalysis (ERA5) is a model-based reconstruction constrained by assimilated observations. Its output is hourly at ~31 km grid resolution [hersbach2020-era5].
  - ERA5-Land reruns the land model at higher resolution with ERA5 forcing [munozsabater2021-era5land].
  - Projections are model simulations of the future under scenarios. They are not forecasts.
- **CMIP6, ScenarioMIP, SSPs, HighResMIP.**
  - CMIP6 coordinates historical and future model experiments [eyring2016-cmip6-design].
  - ScenarioMIP supplies the future scenarios [oneill2016-scenariomip]. These are built on the Shared Socioeconomic Pathways [riahi2017-ssps]. SSPs are narratives without probabilities.
  - HighResMIP runs global models at ≥50 km atmospheric resolution [haarsma2016-highresmip].
- **Downscaling.**
  - Statistical downscaling example: NEX-GDDP-CMIP6 uses daily BCSD at 0.25° for 35 models and 4 SSPs [thrasher2022-nex-gddp-cmip6].
  - Dynamical downscaling uses a regional model.
  - Neither approach resolves within-city heat at 0.25°.
- **Uncertainty sources.** Projection uncertainty comes from three sources: internal variability, model uncertainty and scenario uncertainty [hawkins2009-uncertainty]. Internal variability alone can produce large spread in regional outcomes [deser2010-internal-variability].
- **Event attribution.** Attribution estimates how human influence changed the probability or intensity of an event class. It does not establish that an event was "caused" deterministically [stott2004-european-heatwave-2003] [philip2020-attribution-protocol].
- **Hot night (as used here).** A calendar day with daily minimum 2 m air temperature ≥ 80 °F (26.67 °C). This is an absolute threshold, not a percentile threshold. Literature definitions vary (e.g. Hong Kong uses Tmin ≥ 28 °C; see atmospheric-science).

## Foundational work

- **Stott et al. 2004** introduced probabilistic event attribution. It is very likely (>90% confidence) that human influence at least doubled the risk of a European summer as hot as 2003 [stott2004-european-heatwave-2003]. A 2005 erratum is recorded by Crossref.
- **Hawkins & Sutton 2009** partitioned projection uncertainty. For decadal regional temperature over the next few decades, model uncertainty and internal variability dominate, and model uncertainty outweighs internal variability [hawkins2009-uncertainty].
- **Deser et al. 2010** used a 40-member single-model ensemble. Internal variability is a major source of regional uncertainty [deser2010-internal-variability].
- **Meehl et al. 2012** examined the late-20th-century US "warming hole": a slight cooling of annual mean temperature over the Southeast. In CCSM3 it was mostly attributable to internal decadal variability linked to the tropical Pacific [meehl2012-warming-hole].
- **Misra et al. 2012** studied Southeast station trends. Tmin warmed faster at urban stations (~7 °F/century) than rural ones (~5.5 °F/century). Irrigation damped Tmax warming [misra2012-southeast-trends].
- **CMIP6 / ScenarioMIP / SSP / HighResMIP design papers (2016-2017)** [eyring2016-cmip6-design] [oneill2016-scenariomip] [riahi2017-ssps] [haarsma2016-highresmip].
- **Arguez & Vose 2011** discussed the definition of the WMO standard normal. Findings not reviewed [arguez2011-wmo-normals].

## Recent work (last 5 years)

- **Florida summer heat stress, 1950-2020, 8 stations** [mcallister2022-florida-summer-heat-stress]:
  - Heat index and WBGT rose at most stations.
  - Daily minimum HI and WBGT rose significantly at all eight stations.
  - Increases were largest at coastal central and southern sites (including Miami and Key West).
  - "Danger" HI and high WBGT days now exceed 20% of summer days at coastal Peninsula and Keys sites, especially since 2000.
  - There was no conclusive relationship with urbanization change.
- **Florida autumn heat stress** [ennis2024-florida-autumn-heat-stress]:
  - WBGT increased significantly.
  - In central and southern Florida, night-time increases exceeded daytime increases.
  - Peninsula and Keys sites gained more than 1.5 extreme autumn heat-stress days per decade.
- **Florida heat waves, 1950-2016, 7 airports** [cloutierbisbee2019-florida-heatwaves]:
  - Frequency and duration increased significantly at most stations, especially for minimum- and mean-temperature events.
  - Increases were most prominent at Tallahassee, Tampa, Miami and Key West.
- **Southeast US extremes, 1948-2012**: extreme minimum temperatures warmed and extreme maxima cooled, narrowing the diurnal range [powell2015-southeast-extremes].
- **Contiguous US, MERRA-2 reanalysis, 1980-2018**: night-time heat-wave days rose faster than daytime ones. Night-time events are linked to clouds, humidity and warm advection [thomas2020-day-night-heatwaves].
- **Southeast apparent temperature**: no significant summer apparent-temperature trend 1979-2015. A substantial mid-century increase is projected, under which much of the Southeast would resemble present-day southern Florida [diem2017-southeast-heat].
- **Global heatwave trends**: frequency is the fastest-changing heatwave metric almost everywhere, and trends have accelerated [perkinskirkpatrick2020-heatwave-trends]. Drivers, especially dynamical and regional ones, remain poorly understood [barriopedro2023-heatwaves-review].
- **Reanalysis vs stations for health** [mistry2022-station-vs-reanalysis]: ERA5 generally compares well with stations. However, performance is lower in tropical regions and heat-related excess mortality is likely underestimated. A correction to this paper was published.
- **Humid heat extremes** are highly localized and substantially underestimated by reanalyses [raymond2020-humid-heat-emergence].
- **Miami-Dade hyperlocal sensors, 2018-2021** [clement2023-miami-hyperlocal]: county sites averaged 3.3 °C (6 °F) higher maximum temperature and 6.1 °C (11 °F) higher maximum heat index than the Miami International Airport NWS station.
- **Models can underestimate regional heat trends.** In Western Europe, observed heat extremes rose faster than in any of 170 simulations because of circulation trends [vautard2023-europe-heat-faster]. This is not a Florida result. It is a warning about relying on model trends.
- **Percentile-threshold bias.** Running seasonal windows bias percentile-based extreme counts and can overstate future heatwave changes by up to 30% in some regions [brunner2024-extremes-pitfalls].
- **Event attribution methodology has matured**:
  - the World Weather Attribution protocol [philip2020-attribution-protocol];
  - lessons learned from applying it [vanoldenborgh2021-attribution-pitfalls];
  - a review in which IPCC AR6 treats attribution as a line of evidence and different methods give more similar results than debate suggests [otto2023-attribution-review].
- **CMIP6 "hot models"**: a commentary argues that some CMIP6 models run hot and that this must be recognized when using projections. Findings not reviewed beyond the title [hausfather2022-hot-models].

## Systematic reviews and meta-analyses

The evidence here is thin. No formal systematic review or meta-analysis of observed heat trends specific to Florida or the Southeast was found. The available syntheses are:
- IPCC AR6 WG1 assessment [ipcc2023-ar6-wg1]:
  - SPM: 2011-2020 was 1.09 °C above 1850-1900, with land at 1.59 °C [ipcc2023-ar6-wg1-spm].
  - Ch. 11 on extremes [ipcc2023-ar6-wg1-ch11].
  - Ch. 4 on scenario projections for near/mid/long term [ipcc2023-ar6-wg1-ch4].
  - Only the abstracts and SPM section A.1 could be read here. AR6's specific confidence statements on hot extremes were not re-read and should be checked before quoting.
- Narrative reviews: heat-wave physics [barriopedro2023-heatwaves-review] and event attribution [otto2023-attribution-review].
- The Fifth National Climate Assessment Southeast chapter exists [hoffman2023-nca5-southeast]. Its findings were not reviewed (host blocked).

## Consensus

1. Global surface temperature has risen about 1.1 °C since 1850-1900, with land warming faster than ocean, and this is human-caused (high confidence; [ipcc2023-ar6-wg1-spm]).
2. Heatwave frequency, duration and cumulative heat have increased in most regions [perkinskirkpatrick2020-heatwave-trends] [barriopedro2023-heatwaves-review].
3. In Florida, station records show increasing heat waves and heat stress, with the strongest signals in minimum (night-time) values and at coastal southern sites [cloutierbisbee2019-florida-heatwaves] [mcallister2022-florida-summer-heat-stress] [ennis2024-florida-autumn-heat-stress].
4. Attribution can quantify changes in the probability of heat events, but it is a statement about risk, not deterministic cause [stott2004-european-heatwave-2003] [otto2023-attribution-review].
5. Near-term regional projection uncertainty is dominated by model differences and internal variability, not by scenario choice [hawkins2009-uncertainty].

## Live disagreements and competing explanations

- **Causes of the Southeast "warming hole" and suppressed daytime maxima.**
  - Internal Pacific variability [meehl2012-warming-hole].
  - Land use and irrigation [misra2012-southeast-trends].
  - Aerosols (papers seen in search but not reviewed here).
  - These are not mutually exclusive, and their relative roles are unresolved.
- **Role of urbanization in Florida heat trends.**
  - Ennis & Milrad suggest links to urbanization and SST [ennis2024-florida-autumn-heat-stress].
  - McAllister et al. found no conclusive urbanization relationship [mcallister2022-florida-summer-heat-stress].
  - Misra et al. found urban Tmin warming faster [misra2012-southeast-trends].
  - Station siting changes are a confounder in all three.
- **CMIP6 climate sensitivity.**
  - The "hot model" concern [hausfather2022-hot-models] calls for model weighting, or for global-warming-level framing [ipcc2023-ar6-wg1-ch11].
  - Conversely, some regions warm faster than models simulate [vautard2023-europe-heat-faster].
- **Reanalysis fitness for heat-health work.**
  - Reanalysis is adequate in many regions [mistry2022-station-vs-reanalysis].
  - It is underestimated in the tropics and for localized humid extremes [raymond2020-humid-heat-emergence].
- **Heat extreme definitions.** Percentile thresholds with running windows are biased [brunner2024-extremes-pitfalls]. Absolute thresholds (e.g. 80 °F nights) are policy-friendly but very sensitive to small biases near the threshold (see sample below).

## Methods and measurement limits

- **Temporal mismatch.** Normals (1991-2020), reanalysis eras, and projection baselines (1995-2014 in AR6 Ch. 4 [ipcc2023-ar6-wg1-ch4]) differ. Comparisons must state the baseline.
- **Spatial support.**
  - ERA5 at ~31 km [hersbach2020-era5] and NEX-GDDP at 0.25° [thrasher2022-nex-gddp-cmip6] are grid-cell averages.
  - Coastal cells mix land and sea.
  - These products do not represent the urban heat island. The hyperlocal Miami data show >3 °C differences from the airport station alone [clement2023-miami-hyperlocal].
- **Station inhomogeneity.** Airport stations have moves, instrument changes and land-use changes. Trend studies rarely fully homogenize humidity data.
- **Single-model and single-member results** are dominated by model error and internal variability [hawkins2009-uncertainty] [deser2010-internal-variability]. Use ensembles and report the spread.
- **Daily-minimum semantics.** "Tmin ≥ 26.67 °C" counts days, not night hours. Hourly night-time excess metrics behave differently (see atmospheric-science).
- **Attribution limits.** Results depend on event definition and on models passing evaluation. Rapid studies may precede peer review [philip2020-attribution-protocol].

### Illustrative live data pull: Miami ERA5 and one CMIP6 model (run 2026-12-10)

**Files.**
- Script: `docs/research/samples/climate/miami_era5_cmip6.py`.
- Real output: `miami_era5_cmip6_output.txt` and `miami_results.json`.
- Trimmed samples: `sample_*.json` (first 10 days of each response).
- The script was first run live. After Open-Meteo's free-tier hourly limit was hit, it was re-run, and the final output was regenerated from the cached live responses of that session to add the decadal summary.

**Data and methods.**
- Data: Open-Meteo Historical API with `models=era5` [openmeteo-historical-api].
- Requested point: 25.77, −80.19. Served ERA5 grid cell: 25.75 N, 80.25 W, elevation 10 m.
- Daily values use the local calendar day (America/New_York).
- **These are ERA5 reanalysis grid-cell values, not station observations.**

| Quantity (ERA5 grid cell) | 1991-2020 | 2024 |
|---|---|---|
| Days with Tmin ≥ 26.67 °C (80 °F), mean per year | **31.1** (range 6-68) | **83** |
| Decadal means of that count | 15.1 (1991-2000), 34.0 (2001-2010), 44.3 (2011-2020) | n/a |
| OLS trend of count within 1991-2020 | +16.3 days/decade | n/a |
| Mean daily Tmax / Tmin (°C) | 26.83 / 22.54 | 27.38 / 23.32 |
| JJA mean Tmax / Tmin (°C) | 29.67 / 26.02 | 30.10 / 26.80 |
| JJA mean apparent temp. max / min (°C) | 35.15 / 30.14 | 35.64 / 31.12 |

2024's count (83) exceeds every year in 1991-2020 (maximum 68 in 2020).

**CMIP6 illustration** [openmeteo-climate-api]:
- Model: MRI_AGCM3_2_S, one of the HighResMIP models [haarsma2016-highresmip]. Served grid cell: 25.80 N, 80.20 W.
- The API accepts dates only through 2050-12-31. The 2041-2060 request returned "Invalid date", so 2041-2050 was used.
- Daily values are by GMT day (no timezone parameter), so they are not directly comparable day-for-day with the ERA5 local-day values.

| MRI_AGCM3_2_S grid cell | Model 1991-2020 | Model 2041-2050 |
|---|---|---|
| Days with Tmin ≥ 26.67 °C, mean/yr (range) | 26.2 (1-61) | 101.4 (69-129) |
| JJA mean Tmin (°C) | 25.76 | 26.98 |
| JJA mean Tmax (°C) | 29.49 | 30.54 |

**Caveats (must accompany any use of these numbers):**
1. **Point vs grid.** The ERA5 cell is a ~25-30 km average that likely includes water and suburban land. It is not Miami International Airport, a neighbourhood, or indoor conditions. Hyperlocal values can be several °C higher [clement2023-miami-hyperlocal].
2. **Threshold sensitivity.** The JJA mean Tmin (~26.0 °C) sits just below the 26.67 °C threshold, so small biases or shifts produce large changes in the count. ERA5-Land has a documented night-time warm bias in the Southeast for WBGT [thompson2026-wbgt-southeast]. Reanalyses underestimate localized humid extremes [raymond2020-humid-heat-emergence]. The sign of the net bias at this cell is unknown without station comparison. Comparing against NOAA station normals for MIA is a recommended next step [ncei-us-climate-normals-1991-2020].
3. **One year vs a 30-year mean.** 2024 is a single year in a strongly trending series. Its excess over the 1991-2020 mean partly reflects the within-baseline trend (2011-2020 already averaged 44 days). One year cannot by itself establish a climate change signal or attribute it.
4. **"Apparent temperature" here is Open-Meteo's computed variable.** Its formula could not be confirmed (documentation host unreachable). It should not be equated with the NWS heat index.
5. **The CMIP6 values are a single model and single run.** The forcing scenario, and any downscaling or bias correction applied by Open-Meteo, were not confirmed. The appropriate comparison is model-future vs model-historical, a change of about +75 nights per year or +1.2 °C in JJA Tmin. Model-future vs ERA5 is not appropriate. With one model, scenario and internal-variability uncertainty are not represented [hawkins2009-uncertainty]. This is an illustration, not a projection for planning.
6. **The model's historical mean (26.2) is close to ERA5's (31.1)** but differs year by year. Free-running models do not reproduce observed year-to-year sequences.

## Relevant datasets

| Dataset | Use | Notes |
|---|---|---|
| NOAA U.S. Climate Normals 1991-2020 [ncei-us-climate-normals-1991-2020] | official station baselines (MIA, FLL, PBI) | station point data; NCEI reported access delays |
| ERA5 [hersbach2020-era5] / ERA5-Land [munozsabater2021-era5land] | consistent hourly history since 1950 | grid-cell; no urban physics |
| Open-Meteo APIs [openmeteo-historical-api] [openmeteo-climate-api] | easy JSON access for the PWA | rate-limited; climate API ends 2050; processing details unconfirmed |
| NEX-GDDP-CMIP6 [thrasher2022-nex-gddp-cmip6] | multi-model, multi-SSP daily projections at 0.25° | statistical downscaling assumptions |
| CMIP6 / ScenarioMIP archives [eyring2016-cmip6-design] [oneill2016-scenariomip] | full ensembles | heavy; use global-warming-level framing |
| Station-based Florida heat-stress series [mcallister2022-florida-summer-heat-stress] [ennis2024-florida-autumn-heat-stress] | validation of trends | published results, not open data per se |

## Case studies (with evidence strength)

1. **Miami-Dade hyperlocal heat, 2018-2021** [clement2023-miami-hyperlocal]. Sensor sites ran 3.3 °C hotter in maximum temperature and 6.1 °C higher in maximum heat index than the airport station. Heat-advisory thresholds were exceeded often, while few advisories were issued. Evidence strength: moderate. The direct local measurement is a strength. Limitations are low-cost sensors and non-random siting.
2. **Florida station heat-stress trends, 1950-2020/2022** [mcallister2022-florida-summer-heat-stress] [ennis2024-florida-autumn-heat-stress] [cloutierbisbee2019-florida-heatwaves]. These show consistent increases, especially at night and in southern coastal sites. Evidence strength: moderate-high for the direction of trends. It is low for attributing causes (urbanization vs SST vs global warming).
3. **2003 European heatwave attribution** [stott2004-european-heatwave-2003]. This is the methodological template, not a local case. Evidence strength: high for the method's foundational status.
4. **Western Europe heat trends exceeding models** [vautard2023-europe-heat-faster]. This is an analogue showing projection limits. Evidence strength: moderate. Transferability to Florida is unknown.

No peer-reviewed formal attribution study of a South Florida heat event was found in this search. This is a gap.

## Interventions (claimed vs measured effect, evidence grade)

This division studies hazards, so its "interventions" are information and decision interventions rather than physical ones.

| Intervention | Claimed effect | Measured effect | Evidence grade |
|---|---|---|---|
| Use multi-model ensembles / global-warming levels instead of single models | More robust planning ranges | Uncertainty partitioning shows single models misrepresent the spread [hawkins2009-uncertainty] [deser2010-internal-variability]; hot-model concern [hausfather2022-hot-models] | Moderate (methodological) |
| Hyperlocal observation networks to supplement airport stations | Better exposure estimates and alert calibration | Large documented station-to-neighbourhood differences [clement2023-miami-hyperlocal]; no outcome evaluation | Low-moderate |
| Rapid event attribution for local communication | Improves public understanding of climate links | Protocol documented [philip2020-attribution-protocol]; effect on behaviour not measured in reviewed sources | Low |
| Corrected percentile thresholds | Avoids biased extreme counts | Up to 30% overestimation of future changes avoided [brunner2024-extremes-pitfalls] | Moderate (methodological) |

## Research gaps this app could address

- Formal attribution of South Florida humid-heat and hot-night events (none found).
- Systematic comparison of ERA5 / ERA5-Land vs MIA/FLL/PBI station Tmin and dew point. This would quantify the bias that drives the threshold sensitivity described above.
- Neighbourhood-scale hot-night climatology combining sensors [clement2023-miami-hyperlocal] with reanalysis.
- Multi-model, multi-SSP hot-night projections for the three counties, using NEX-GDDP-CMIP6 [thrasher2022-nex-gddp-cmip6] with transparent bias correction.
- Separating urbanization, SST and global-warming contributions to Florida night-time warming. Current evidence disagrees.

## Implications for the Observatory (what the app may and may NOT claim)

**May claim:**
- Florida stations show significant increases in heat waves and heat stress since 1950, strongest at night and on the southern coasts [cloutierbisbee2019-florida-heatwaves] [mcallister2022-florida-summer-heat-stress].
- Global warming of ~1.1 °C is human-caused [ipcc2023-ar6-wg1-spm].
- In the ERA5 grid cell over Miami, days with Tmin ≥ 80 °F averaged 31 per year in 1991-2020 and numbered 83 in 2024. This must be labelled as reanalysis grid-cell values with the caveats above.

**May NOT claim:**
- That 2024's count is "caused by" climate change (no attribution performed).
- That ERA5 values equal what residents experience.
- That a single-model CMIP6 run is "the forecast for 2050".
- Projections for 2051-2060 from the Open-Meteo climate API (not available).
- IPCC heat-extreme confidence statements not re-read here.

**Must:**
- show baselines and data type (station / reanalysis / model) on every chart;
- present projections as ranges across models and scenarios;
- distinguish air temperature from land-surface temperature and from heat-stress indices.

## Sources

hersbach2020-era5; munozsabater2021-era5land; eyring2016-cmip6-design; oneill2016-scenariomip; riahi2017-ssps; haarsma2016-highresmip; hausfather2022-hot-models; hawkins2009-uncertainty; deser2010-internal-variability; thrasher2022-nex-gddp-cmip6; stott2004-european-heatwave-2003; philip2020-attribution-protocol; vanoldenborgh2021-attribution-pitfalls; otto2023-attribution-review; ipcc2023-ar6-wg1; ipcc2023-ar6-wg1-spm; ipcc2023-ar6-wg1-ch11; ipcc2023-ar6-wg1-ch4; perkinskirkpatrick2020-heatwave-trends; barriopedro2023-heatwaves-review; hoffman2023-nca5-southeast; arguez2011-wmo-normals; cloutierbisbee2019-florida-heatwaves; powell2015-southeast-extremes; misra2012-southeast-trends; meehl2012-warming-hole; thomas2020-day-night-heatwaves; mistry2022-station-vs-reanalysis; clement2023-miami-hyperlocal; vautard2023-europe-heat-faster; brunner2024-extremes-pitfalls; mcallister2022-florida-summer-heat-stress; ennis2024-florida-autumn-heat-stress; raymond2020-humid-heat-emergence; diem2017-southeast-heat; ncei-us-climate-normals-1991-2020; openmeteo-historical-api; openmeteo-climate-api.

thompson2026-wbgt-southeast (cross-listed with atmospheric-science).
