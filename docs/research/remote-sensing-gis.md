# Division dossier: Remote sensing and GIS for urban heat

Division slug: `remote-sensing-gis`. Retrieved 2026-12-10. Literature was found through live OpenAlex searches, with metadata confirmed through Crossref. Findings come only from retrieved abstracts; sources without an abstract are marked "findings not reviewed". Official pages from USGS and Microsoft Planetary Computer were read through Firecrawl because their hosts are blocked or JavaScript-rendered in this environment. A live STAC query for the pilot region is documented in `docs/research/samples/remote-sensing/`.

## Scope

This dossier covers satellite land surface temperature (LST) from Landsat Collection 2 Level-2 Surface Temperature (ST), MODIS and ECOSTRESS. Topics:

- emissivity, cloud masking, overpass-time and view-angle effects, and resolution;
- the relationship between LST and air temperature;
- vegetation indices (NDVI);
- impervious surface and tree canopy products (NLCD, USFS Tree Canopy Cover, high-resolution canopy maps);
- aggregation to census tracts (zonal statistics, MAUP and the uncertain geographic context problem, UGCoP);
- validation approaches.

The pilot region is Miami-Dade, Broward and Palm Beach. It is humid, coastal and frequently cloudy in summer, with an afternoon convective regime.

## Core concepts and terminology

- **LST is not air temperature.** LST is the radiometric skin temperature of whatever the sensor sees: roofs, roads and canopy tops. Air temperature is measured about 2 m above the ground in shade. The two differ in magnitude, diurnal timing and drivers [voogt2003-thermal-rs (findings not reviewed); naserikia2023-lst-air-temp; venter2021-crowdsourced-cuhi].
- **Retrieval is ill-posed.** Thermal radiance depends on both temperature and emissivity, plus atmospheric transmission and path radiance. Algorithms are single-channel (Landsat), split-window (MODIS) or temperature-emissivity separation [li2013-lst-review].
- **Landsat C2 ST.** This is a single-channel product built on TIRS band 10 (Landsat 8/9). It uses radiative-transfer atmospheric correction with reanalysis profiles. Emissivity comes from ASTER GED, adjusted using Landsat NDVI and snow information [malakar2018-landsat-lst; cook2014-landsat-thermal-calibration; usgs-landsat-c2-st-page].
  - Scaling: ST (K) = DN × 0.00341802 + 149.0 [usgs-landsat-c2-st-page].
  - The Landsat thermal archive has native resolutions of 60–120 m [cook2014-landsat-thermal-calibration], but ST is delivered on a 30 m grid (STAC `spatial_resolution: 30`) [mpc-stac-landsat-c2-l2].
- **Emissivity.** ASTER GED v3 has about 1% band error at desert sites [hulley2015-aster-ged]. It is a 2000–2008 climatology, so it is weak where land cover has changed.
- **Stray light.** Landsat 8 TIRS out-of-field radiance caused banding and calibration error, with band 11 about twice as affected as band 10 [montanaro2014-tirs-stray-light]. An operational correction from 2017 reduced the error to about 0.5% [gerace2017-stray-light-correction].
- **Cloud masking.** The QA_PIXEL band holds CFMask/Fmask-derived bit flags. Fmask 4.0 accuracy is about 94.6% for Landsat 8, with reduced commission over bright urban surfaces [qiu2019-fmask4]. The STAC item also exposes `cdist`, the distance to nearest cloud.
- **Overpass time.** Landsat is a single mid-morning to late-morning overpass. For Miami-Dade, Muse et al. report about 11:00–12:00 local clock time [muse2024-miami-lst-sat]. Sources read here did not confirm the exact equatorial crossing time. MODIS Terra/Aqua passes 4× per day at 1 km [phan2018-modis-lst-review]. ECOSTRESS samples varying times of day at about 70 m (38 × 69 m native) [fisher2020-ecostress; hulley2022-ecostress-validation].
- **Surface UHI (SUHI).** The urban–rural LST difference [zhou2018-suhi-review].
- **MAUP.** Statistical results change with the scale and zoning of areal units, unpredictably so in multivariate models [fotheringham1991-maup].
- **UGCoP.** Area-based exposures may not match the true spatial and temporal context people experience [kwan2012-ugcop].

## Foundational work

- Voogt & Oke (2003), thermal remote sensing of urban climates [voogt2003-thermal-rs]. Findings not reviewed.
- Weng et al. (2004), the LST–vegetation abundance relationship [weng2004-lst-ndvi]. Findings not reviewed.
- Imhoff et al. (2010), biome dependence of SUHI [imhoff2010-biomes]. Findings not reviewed.
- Li et al. (2013), review of LST retrieval and validation [li2013-lst-review].
- Fotheringham & Wong (1991), MAUP in multivariate analysis [fotheringham1991-maup].
- Coulston et al. (2012), the pilot for USFS percent tree canopy cover [coulston2012-tree-canopy].

## Recent work (last 5 years)

- **Landsat Collection 2** introduced the first global Level-2 ST inventory, with cloud distribution [crawford2023-landsat-c2].
- **ECOSTRESS validation** found RMSE 1.07 K and a cold bias of about 0.75 K below 295 K [hulley2022-ecostress-validation]. A continental evaluation also exists [hu2022-ecostress-evaluation] (findings not reviewed).
- **Diurnal ECOSTRESS by Local Climate Zone (LCZ):** daytime differences between LCZs were large, while night-time differences were insignificant [chang2021-ecostress-lcz]. A Los Angeles heat-vulnerability index (HVI) used ECOSTRESS [hulley2019-ecostress-la-hvi].
- **LST compared with air temperature:**
  - Europe: SUHI was about 6× the canopy-layer UHI [venter2021-crowdsourced-cuhi].
  - LST was a poor proxy for intra-urban heat index in daytime [chakraborty2022-urban-humidity].
  - Sydney: dense built areas showed insignificant or negative LST–air temperature relationships in summer [naserikia2023-lst-air-temp].
  - **Miami-Dade:** the LST–air temperature relationship was not significant in summer [muse2024-miami-lst-sat].
- **LST equity studies at census-tract level:**
  - 175 US urbanized areas [hsu2021-suhi-exposure].
  - 1,056 counties [benz2021-heat-disparities].
  - 25 cities worldwide [chakraborty2019-income-uhi].
  - Redlining [hoffman2020-redlining-heat].
- **Tree canopy:**
  - European urban trees had LST 0–4 K (south) to 8–12 K (central) lower than urban fabric [schwaab2021-urban-trees-lst].
  - Roughly 1 m canopy-height maps from very-high-resolution imagery [tolan2024-canopy-height].
  - A Florida analogue on vegetation height in Tampa [yu2018-tampa-vegetation-height] (findings not reviewed).
- **MODIS LST anisotropy in urban areas** [he2024-modis-lst-anisotropy] (findings not reviewed).

## Systematic reviews and meta-analyses

| Source | Type | Takeaway |
|---|---|---|
| [zhou2018-suhi-review] | Systematic review of satellite SUHI studies | Research is skewed toward China and summer daytime. Landsat and MODIS account for about 78% of studies. Data and method limits impede application. |
| [phan2018-modis-lst-review] | Bibliometric systematic review, 529 papers | UHI and air-temperature estimation are top MODIS LST uses. |
| [alonzo2025-trees-cooling-review] | Systematic mapping, 115 studies | LST and air-temperature metrics give conflicting conclusions about tree cooling. |
| [schinasi2018-microclimate-meta] | Meta-analysis, 11 studies | Living in hotter (by LST or modeled air temperature) or less-vegetated intra-urban areas raises heat-health risk by about 5–6%. |

Evidence is thin: no meta-analysis quantifying LST–air temperature agreement across climates was found.

## Consensus

1. Landsat C2 ST accuracy was assessed over homogeneous, non-urban validation sites: mean bias 0.7–0.9 K and RMSE about 2.2–2.3 K at SURFRAD for Landsat 5 and 7 [malakar2018-landsat-lst]. This is not urban-site validation.
2. SUHI strongly overstates canopy-layer UHI and is not an air temperature or heat-stress measure [venter2021-crowdsourced-cuhi; chakraborty2022-urban-humidity; naserikia2023-lst-air-temp].
3. Vegetation (NDVI or canopy) and impervious fraction are the dominant correlates of intra-urban LST [zhou2018-suhi-review; chakraborty2019-income-uhi; benz2021-heat-disparities].
4. Tract-level LST disparities by income and race are widespread in the US [hsu2021-suhi-exposure; benz2021-heat-disparities]. Note these are LST disparities.
5. Area-level results are sensitive to the choice of units (MAUP and UGCoP) [fotheringham1991-maup; kwan2012-ugcop].

## Live disagreements and competing explanations

- **Is LST an adequate exposure proxy?**
  - For: many equity and health studies use it, and pooled analyses find hotter-LST areas carry higher risk [schinasi2018-microclimate-meta; hsu2021-suhi-exposure].
  - Against: air-temperature and heat-index studies find weak or no correspondence in daytime and in summer, including in Miami-Dade [muse2024-miami-lst-sat; chakraborty2022-urban-humidity; naserikia2023-lst-air-temp].
  - Reconciliation: LST may index built-environment hazard and radiant load well, while poorly indexing air temperature. Which one matters depends on the outcome.
- **What tree LST effects mean:** canopy LST is leaf-surface temperature. Large LST contrasts (8–12 K) [schwaab2021-urban-trees-lst] are not the air cooling beneath trees, which is smaller and nonlinear [ziter2019-canopy-impervious, cited in the urban-climatology division].
- **Race versus income:** Benz & Burney find racial LST disparities persist after adjusting for income in 71% of counties [benz2021-heat-disparities]. Chakraborty et al. call the income–heat relationship "an incidental consequence of the intra-city distribution of income" [chakraborty2019-income-uhi]. Interpretations of mechanism differ.

## Methods and measurement limits

| Issue | Effect on South Florida analysis | Mitigation |
|---|---|---|
| Cloud contamination | The summer wet season is convective; scene `eo:cloud_cover` < 20% does not mean the area of interest is clear. The 19 summer-2024 scenes include some with 15–20% scene cover. | Mask using QA_PIXEL bits (cloud, dilated cloud, cirrus, shadow), apply a `cdist` buffer, and report the clear-pixel fraction per tract [qiu2019-fmask4]. |
| Clear-sky selection bias | Usable scenes are drier, sunnier days, so LST summaries are clear-sky conditional and not representative of the season. | Label outputs "clear-sky composites"; report the number of observations per pixel. |
| Overpass time | Landsat passes once, late morning (about 11:00–12:00 local in Miami-Dade [muse2024-miami-lst-sat]), which misses afternoon peaks and night. LST peaks in May/June in Miami-Dade while air temperature peaks in August [muse2024-miami-lst-sat]. | Add ECOSTRESS (varying times) and MODIS night (1 km). Never interpolate to a daily maximum. |
| Resolution | Landsat thermal is 60–120 m native [cook2014-landsat-thermal-calibration], resampled to 30 m; ECOSTRESS is 70 m; MODIS is 1 km. Mixed pixels at roof and street scale. | Aggregate to ≥ 90–100 m or to tracts. Do not interpret 30 m pixels as independent. |
| Emissivity | ASTER GED 2000–2008 climatology [hulley2015-aster-ged]. Urban materials are heterogeneous. | Use C2 `emis` and `emsd` and the ST `qa` uncertainty band, and propagate uncertainty. |
| Atmosphere | Humid atmospheres increase single-channel error. Validation in [malakar2018-landsat-lst] is at non-urban sites. | Use the per-pixel `qa` (ST uncertainty, K). Exclude pixels with high uncertainty. |
| Stray light (Landsat 8) | Corrected since 2017 [gerace2017-stray-light-correction]. Use band 10 only. | C2 ST uses band 10. |
| View angle and anisotropy | Urban LST depends on view geometry [voogt2003-thermal-rs; he2024-modis-lst-anisotropy] (findings not reviewed). | Note as an uncertainty. |
| MAUP and zonal statistics | Tract means hide within-tract heterogeneity. Results change with unit choice [fotheringham1991-maup]. | Report tract mean plus a percentile (P90) and the pixel count. Sensitivity-test against block groups and a hexagon grid. Compute population-weighted means where population grids exist. |
| UGCoP | Residence tracts are not where people are exposed (work, commute) [kwan2012-ugcop]. | Label results as residential-area exposure. |
| Spatial autocorrelation | Inflates the significance of tract-level regressions. | Use spatial error/lag models or spatial cross-validation (handled by the statistics division). |
| Temporal mismatch | NLCD and canopy epochs may differ from the LST year. Census ACS is a 5-year average. | Record and display vintages for every layer. |
| Land/water edges | Coastal, canal and Everglades pixels mix water. QA_PIXEL has a water bit. | Mask water before zonal statistics. |

**Validation approaches:**

- T-based validation: in-situ radiometers at overpass [hulley2022-ecostress-validation].
- R-based validation: radiative closure [hulley2022-ecostress-validation; wan2014-modis-c6-lst].
- Cross-sensor comparison.
- For exposure relevance, validation against air temperature from stations or traverses [muse2024-miami-lst-sat; naserikia2023-lst-air-temp].

## Relevant datasets

- **Landsat 8/9 C2 L2 ST** [usgs2020-landsat89-c2l2; usgs-landsat-c2-st-page; crawford2023-landsat-c2], via Planetary Computer STAC [mpc-stac-landsat-c2-l2].
  - **Sample query (summer 2024, pilot bbox [-80.9, 25.1, -80.0, 26.98], `eo:cloud_cover` < 20):** 19 items (11 Landsat 9, 8 Landsat 8). WRS-2 paths 014–016, rows 041–043. One item is Tier 2. Dates run 2024-06-05 to 2024-08-26. Several dates contribute two adjacent rows, so unique acquisition dates are fewer than 19.
  - **Assets per item (25):** `lwir11` (ST_B10; kelvin; scale 0.00341802; offset 149; nodata 0; 30 m), `qa_pixel` (bit flags), `qa` (ST uncertainty, K), `emis`, `emsd`, `trad`, `urad`, `drad`, `atran`, `cdist`, `qa_aerosol`, `qa_radsat`, `coastal`, `blue`, `green`, `red`, `nir08`, `swir16`, `swir22`, `ang`, `mtl.json`, `mtl.txt`, `mtl.xml`, `rendered_preview`, `tilejson`.
  - **Signing:** reading assets requires signing. Asset hrefs are Azure Blob URLs (`landsateuwest.blob.core.windows.net`). Planetary Computer documentation states that "all data assets require a token", obtained anonymously from `/api/sas/v1/token/landsat-c2-l2` or `/api/sas/v1/sign?href=` [mpc-sas-docs]. Public tokens are moving to a 24 h lifetime, so expiry must be checked.
  - **What was tested:** the token endpoint returned a token. The STAC search needed no token. Direct HEAD requests to the blob host, signed or unsigned, could not be tested because this sandbox's proxy blocks `*.blob.core.windows.net`. Unsigned access is therefore documented from the docs, not empirically confirmed here.
- **MODIS LST (MOD11/MYD11 C6/6.1)** [wan2014-modis-c6-lst]. The LP DAAC product page was blocked and not verified.
- **ECOSTRESS L2 LST** [fisher2020-ecostress; hulley2022-ecostress-validation]. The LP DAAC page was blocked and not verified.
- **NLCD** land cover, imperviousness and fractional tree cover at 30 m [homer2020-nlcd2016; yang2018-nlcd]. The mrlc.gov site was blocked; current release versions were not verified.
- **USFS Tree Canopy Cover** at 30 m [coulston2012-tree-canopy]. The data.fs.usda.gov page was blocked and not verified.
- **High-resolution canopy height** at about 1 m [tolan2024-canopy-height]. It covers California and São Paulo in that paper; Florida coverage was not verified.
- **US SUHI database** [chakraborty2020-suhi-database] (findings not reviewed).

## Case studies (with evidence strength)

| Case | Source | Finding | Strength |
|---|---|---|---|
| Miami-Dade Landsat 8 LST vs station air temperature, 2013–2022 | [muse2024-miami-lst-sat] | SUHII 3.43 °C. LST–air temperature R = 0.91 in winter; not significant in summer. | Moderate; directly relevant. |
| Los Angeles ECOSTRESS HVI | [hulley2019-ecostress-la-hvi] | Day and night high-HVI communities identified at sub-block scale | Low–moderate; index weights are subjective. |
| Xi'an ECOSTRESS LCZ diurnal | [chang2021-ecostress-lcz] | LCZ differences large by day, insignificant at night | Moderate; semi-arid climate. |
| US tract-level LST disparities | [hsu2021-suhi-exposure; benz2021-heat-disparities] | People of colour and poorer tracts have higher LST in most cities and counties | High for LST pattern; not air temperature or health. |
| European urban trees | [schwaab2021-urban-trees-lst] | Tree LST 0–12 K lower than urban fabric | High for LST; not air temperature. |

## Interventions (claimed vs measured effect, evidence grade)

Remote sensing measures interventions; it does not deliver them. Relevant evidence:

| Intervention | What remote sensing shows | Limitation | Grade |
|---|---|---|---|
| Tree canopy expansion | Large LST reductions under trees [schwaab2021-urban-trees-lst]; vegetation is the strongest LST correlate [chakraborty2019-income-uhi] | Leaf-surface LST overstates the air cooling people feel [alonzo2025-trees-cooling-review; chakraborty2022-urban-humidity] | C for air temperature, B for LST |
| Cool roofs and pavements | Albedo can be monitored with Landsat SR; ST change detectable | Surface effect larger than air effect (see urban-climatology division); no South Florida monitoring study found | C |
| Targeting by heat-vulnerability indices | ECOSTRESS-based HVI can prioritise blocks [hulley2019-ecostress-la-hvi] | Prioritisation tool, not a measured outcome | C |

## Research gaps this app could address

1. Quantifying how clear-sky selection biases summer LST in South Florida, by reporting observation counts and clear fractions per tract.
2. Systematic LST–air temperature–heat index comparison across seasons and LCZs in the tri-county region, extending [muse2024-miami-lst-sat].
3. Fusing ECOSTRESS and MODIS night LST with Landsat day LST to show diurnal contrasts.
4. Sensitivity analysis of MAUP and zonal statistics (tract vs block group vs hexagon; mean vs P90; population-weighted), surfaced to users.
5. Uncertainty-propagated tract LST, using the C2 `qa` and `emsd` bands.

## Implications for the Observatory (what the app may and may NOT claim)

The app MAY:

- Display Landsat C2 ST as "land surface temperature (clear-sky, late-morning overpass)". It must give the acquisition dates, the clear-pixel fraction and the ST uncertainty.
- Rank tracts by relative surface heat and show its correlation with NDVI, imperviousness and canopy.
- Cite national LST disparity findings as LST disparities.
- Use the Planetary Computer STAC without a key, and sign assets server-side with anonymous SAS tokens. Tokens are short-lived, must not be cached past `msft:expiry`, and must never be embedded in the client bundle.

The app MAY NOT:

- Call LST "air temperature", "feels-like" or "heat exposure" without qualification.
- Claim summer LST maps represent the air temperatures residents experience in Miami-Dade. The summer relationship was not significant [muse2024-miami-lst-sat].
- Present a 30 m pixel value as precise. Native thermal resolution is 60–120 m, and the measured error is an RMSE of about 2.2–2.3 K at non-urban land sites, with urban error not quantified [malakar2018-landsat-lst].
- Present tract-level statistics as individual exposure (ecological fallacy, UGCoP).
- Treat land cover–LST associations as causal effects of interventions.
- Mix data vintages silently.

## Sources

voogt2003-thermal-rs; li2013-lst-review; malakar2018-landsat-lst; cook2014-landsat-thermal-calibration; crawford2023-landsat-c2; hulley2015-aster-ged; wan2014-modis-c6-lst; fisher2020-ecostress; hulley2022-ecostress-validation; hulley2019-ecostress-la-hvi; chang2021-ecostress-lcz; zhou2018-suhi-review; phan2018-modis-lst-review; weng2004-lst-ndvi; imhoff2010-biomes; qiu2019-fmask4; yang2018-nlcd; homer2020-nlcd2016; coulston2012-tree-canopy; tolan2024-canopy-height; fotheringham1991-maup; kwan2012-ugcop; benz2021-heat-disparities; hsu2021-suhi-exposure; chakraborty2019-income-uhi; chakraborty2020-suhi-database; naserikia2023-lst-air-temp; schwaab2021-urban-trees-lst; montanaro2014-tirs-stray-light; gerace2017-stray-light-correction; yu2018-tampa-vegetation-height; hu2022-ecostress-evaluation; he2024-modis-lst-anisotropy; venter2021-crowdsourced-cuhi; chakraborty2022-urban-humidity; muse2024-miami-lst-sat; alonzo2025-trees-cooling-review; schinasi2018-microclimate-meta; hoffman2020-redlining-heat; ziter2019-canopy-impervious; usgs2020-landsat89-c2l2; usgs-landsat-c2-st-page; mpc-sas-docs; mpc-stac-landsat-c2-l2

Full metadata: `docs/research/_sources/remote-sensing-gis.json`. Claims: `docs/research/_claims/remote-sensing-gis.csv`. Sample STAC query: `docs/research/samples/remote-sensing/query_landsat_stac.py` and `landsat_c2l2_southflorida_summer2024.json`.
