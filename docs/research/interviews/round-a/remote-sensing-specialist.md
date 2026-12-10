# Priya, remote-sensing specialist: Round A design interview, 2026-12-10

**Revised 2026-12-10** after Ingrid's challenge (`docs/research/audits/round-a-challenge-2026-12-10-remote-sensing-specialist.md`). The revision record is at the end. Changed text is marked "(rev)".

**Owner's question.** Design a defensible method to estimate summer land surface temperature (LST) by census tract for Miami-Dade, Broward and Palm Beach from Landsat Collection 2. Cover scene selection, cloud masking, overpass time, emissivity, resolution, how many scenes we need, and validation against air temperature. Then say plainly what tract-level LST does and does not tell us about the heat people experience.

No app exists yet and no pixel has been read. Everything below is a design. The only real data I have is one saved scene search (summer 2024, retrieved 2026-12-10). Status tags: **Confirmed** (in a source I read), **Proposal** (my design; reviewers must accept it), **Open** (not decided, and I say who decides).

## Short answer

1. Build a **multi-summer, clear-sky, late-morning composite of land surface temperature** from Landsat 8/9 Collection 2 Level-2 ST. Mask every pixel, aggregate to 2020-vintage tracts, and carry counts, spread and a suppression rule with every value.
2. **One summer is not enough.** In the one summer I have queried, the urban Atlantic corridor had one or two candidate scene dates. Plan to pool at least three summers. A counts-only pilot run decides the exact number before any map is shown.
3. **Air temperature cannot validate LST.** They are different quantities, so I run two separate tests: retrieval accuracy, and agreement with air temperature. A Miami-Dade study found the summer LST-air temperature correlation not statistically significant, in a design with few weather stations [muse2024-miami-lst-sat]. Its strength across our tracts is unknown, and I will report whatever we find with an interval. (rev)
4. Tract LST is the **relative surface heat of the tract's land surface (area-weighted, not population-weighted) on clear late-morning summer days**. It is not air temperature, heat index, night heat, indoor heat, or any resident's exposure or health risk.

## 1. The method

| Topic | Rule | Status |
|---|---|---|
| Product | Landsat 8 and 9 `landsat-c2-l2` from Planetary Computer STAC [mpc-stac-landsat-c2-l2]. Surface temperature (ST) comes from thermal band 10 only: the STAC `lwir11` asset is ST_B10 [mpc-stac-landsat-c2-l2], and band 11 is affected by stray light [montanaro2014-tirs-stray-light]. (rev) Stray light on Landsat 8 was corrected from 2017 [gerace2017-stray-light-correction]. | Confirmed |
| Season | June to August (JJA) of each pooled year. A May to September window is a sensitivity test, not the default. | Proposal |
| Scene search | Request spec run by the pipeline, never from my shell. Record id, UTC time, WRS-2 path/row, platform and collection tier. Scene `eo:cloud_cover` is a search filter only, never a statement about our area. | Confirmed (saved sample) |
| Tier 2 scenes | Excluded from the primary composite and kept for a sensitivity run, until someone reads the Level-2 Science Product Guide. The 2024 sample has one (LC08, 2024-06-13, tile 016/042). | Open (mine, after a web-enabled agent fetches the guide) |
| Scaling | K = DN x 0.00341802 + 149.0; DN 0 is null; convert to degrees C only after masking [usgs-landsat-c2-st-page]. The pipeline asserts these constants from STAC metadata on every run. | Confirmed |
| Cloud masking | Mask `qa_pixel` bits 0 (fill), 1 (dilated cloud), 2 (cirrus), 3 (cloud), 4 (shadow), 5 (snow) as per-pixel exclusions. Bit 7 (water) is also a per-pixel exclusion, but it does not define the land denominator (see Land mask). Bit 6 "clear" alone is not enough, because it does not exclude shadow or cirrus [usgs-landsat-c2-qa-bands]. (rev) | Confirmed (USGS bit table) |
| Land mask (rev) | The denominator for tract land area and for the 50% suppression rule is one **static land mask** with a recorded epoch: NLCD, with class 11 (open water) excluded, as `data-quality-and-provenance.md` section 6 specifies. The epoch is recorded and the gap to the LST years stated. The per-scene `qa_pixel` water bit is only an extra per-pixel exclusion. I report, per tract, the share of pixels where the two masks disagree. | Proposal; NLCD epoch Open |
| Residual cloud | Fmask-type masks are about 94.6% accurate for Landsat 8, and the leftover error sits at cloud edges and thin cirrus [qiu2019-fmask4]. Leftover cloud biases LST low. Defences: (a) buffer by `cdist`, distance not yet set; (b) screen on `qa` (ST uncertainty, K), cut-off not yet set (2.0 K is only a placeholder); (c) take the per-pixel median, not the mean; (d) look at every scene used. The USGS ST page notes a known error relative to clouds and possibly cloud shadows [usgs-landsat-c2-st-page; cook2014-landsat-thermal-calibration]. Whether `qa` is built partly from distance to cloud is unverified; to confirm in the Level-2 Science Product Guide. Until then I treat `cdist` and `qa` as separate screens that may or may not overlap, and the sensitivity runs apply each alone and both together, so the data show how much they overlap. (rev 2) | Proposal; cut-offs Open (set from real scene distributions, Theo approves) |
| Overpass time | The 2024 sample was acquired 11:43 to 11:55 EDT (sun elevation 62.7 to 69.1 degrees). Muse et al. report about 11:00 to 12:00 local [muse2024-miami-lst-sat]. Label layers with the observed times, never a generic crossing time. | Confirmed (sample) |
| Emissivity | Take the USGS product as delivered. Its emissivity is an ASTER GED climatology for 2000 to 2008 [hulley2015-aster-ged], adjusted with Landsat vegetation information [malakar2018-landsat-lst]. USGS warns of erroneous ST where vegetation changed a lot since then [usgs-landsat-c2-st-page], which matters for new development and cleared land. I do not run my own retrieval, because I could not validate it. I carry `emis` and `emsd` as diagnostics, flag tracts with much recently changed land (threshold not set), and treat pixels with missing ASTER data as invalid. I quote no "kelvin per 0.01 emissivity" rule, because I have not read one. | Confirmed (product); flag thresholds Open |
| Resolution | Native thermal resolution is 60 to 120 m [cook2014-landsat-thermal-calibration], delivered on a 30 m grid [mpc-stac-landsat-c2-l2]. Adjacent pixels are not independent, so pixel counts are never sample sizes. **Round B decision (rev):** tract vectors are reprojected to EPSG:32617 (the native grid) and zonal statistics use exact coverage-fraction weights, so published tract values involve no raster resampling. Tract and land areas are computed in EPSG:5070. Resampling (area-weighted average) is used only for the hexagon and MAUP sensitivity grids and for display. This answers the auditor's CRS point (m6): UTM is for pixel work, an equal-area CRS is for areas. The size of any distortion from using UTM for coverage fractions at pilot latitudes is not quantified. | Confirmed (resolution); rest Proposal |
| Tract statistics | Area-weighted mean, median, P90, SD, valid land area, clear fraction, median and minimum clear observations, mean `qa`, and an effective cell count (valid area divided by 0.01 km2, one 100 m cell). Water is excluded from the denominator. Valid land is measured against the static land mask. A tract with under 50% valid land pixels is suppressed as "insufficient data" (project convention in `data-quality-and-provenance.md` section 5). Low effective-cell tracts are flagged (threshold not set). The statistic is an area-weighted mean over all land, including roads, roofs, industry, airport aprons, parks and wetland. It is not residential-only and not population-weighted. Rev: I add (a) a population- or building-weighted variant as a second layer or sensitivity, with the weighting method recorded (`data-quality-and-provenance.md` section 6), and (b) a flag for tracts dominated by non-residential cover (rule not set). | Proposal |
| Unit sensitivity | Re-run at block group and hexagon scale (these grids use resampling, recorded). A tract is one scale among several [fotheringham1991-maup]. Hand-off to spatial-statistics. Rev: also run Landsat 8 versus Landsat 9 composites as a sensitivity, because both platforms are pooled. | Planned |
| Validity screens (rev) | Stability does not test bias (see section 2, gate 3). Two screens run beside it. **Land change:** tracts with large land-cover change between recorded NLCD epochs are flagged, because the ASTER GED emissivity climatology (2000 to 2008) may give erroneous ST there [hulley2015-aster-ged; usgs-landsat-c2-st-page]; they are ranked separately, not suppressed, until a rule is set. **Water edge:** native thermal is 60 to 120 m on a 30 m grid [cook2014-landsat-thermal-calibration], so land pixels beside canals, ponds, bays and the Intracoastal may carry a water signal. A buffer of about one native thermal pixel (100 to 120 m) is run as a sensitivity. I report each tract's share of land inside the buffer and how far its rank moves. | Proposal; thresholds Open |

## 2. How many scenes? What the one saved search says

Source: saved STAC search, bbox [-80.9, 25.1, -80.0, 26.98], JJA 2024, scene cloud cover under 20%, retrieved 2026-12-10. It returned 19 items on 13 unique dates, 11 Landsat 9 and 8 Landsat 8, 18 Tier 1 and 1 Tier 2. Scene cloud cover was 4.1 to 19.7%. Cloud cover over land alone had a median of 21.6% and a maximum of 62.5%, and 10 of the 19 items were at or above 20% over land.

| WRS-2 tile (path/row) | Items kept in JJA 2024 | Dates (2024) |
|---|---|---|
| 014/042 | 3 | 06-07, 07-17, 08-26 |
| 014/043 | 5 | 06-07, 07-17, 07-25, 08-10, 08-26 |
| 015/041 | 2 | 07-16, 07-24 |
| 015/042 | 1 | 07-24 |
| 016/041 | 4 | 06-05, 07-07, 07-15, 07-23 |
| 016/042 | 4 (one Tier 2) | 06-05, 06-13, 07-15, 07-31 |

- Dates within each path fall on an 8-day grid (for example path 016: 07-07, 07-15, 07-23, 07-31), which is consistent with Landsat 8 and 9 alternating. That implies roughly 11 to 12 overpasses per path in 92 summer days (92 / 8; a nominal schedule I did not verify). The scene-level filter kept 1 to 5 per tile.
- The bounding boxes of the saved footprints put approximate centres of Miami, Fort Lauderdale and West Palm Beach inside tile 015/042 only (one item: 2024-07-24, 26.1% cloud over land), and West Palm Beach also inside 015/041 (two items). The city coordinates are my approximations, not repository data, and bounding boxes of tilted footprints are generous, so treat this as an indication. The counts-only run will check it against exact footprints and tract polygons.
- **Illustrative arithmetic, not a result.** If the urban corridor has one or two candidate dates per summer and about three-quarters of land pixels survive masking, the expectation is about one clear observation per pixel per summer. Three pooled summers then sit at the proposed minimum of three, so many pixels would fall short. The assumption of randomly placed cloud is wrong in a convective season, so the real counts will be more uneven than this.

**Rule, not a magic number.** The number of scenes is whatever satisfies these gates, measured in a counts-only pilot before any LST map is shown:

1. A pixel is valid with at least 3 clear observations, pooled across summers (project proposal). Per-pixel counts are stored.
2. A tract is shown only with at least 50% valid land pixels.
3. **No tract ranking is published unless it is stable, and stable is not the same as valid.** Compute tract rank agreement between composites from disjoint sets of summers, and give every rank an interval. Theo sets the agreement criterion and the interval method; I have not. This gate detects only error that varies between scenes. Biases that repeat in every scene (emissivity in changed land, water-edge pixels) pass it, so they are handled by the validity screens in section 1, not by this gate. (rev)
3b. **Feasibility comes first (rev).** By the arithmetic below, a split of three summers gives halves of one and two summers, and neither half may reach the pixel gate. A scene bootstrap with 3 to 6 scenes per tract has very few distinct resamples and would understate variance. So the counts-only pilot also reports whether split-half, leave-one-summer-out or scene-stratified split composites reach a stated minimum N. Theo specifies the interval method for small scene counts, with a fallback, before any ranking is attempted. If feasibility needs pooling across the 1 January 2024 atmospheric-input change, I say so and plan the break check below.
4. A single summer is never ranked, on sampling grounds: one or two clear dates per pixel cannot show whether a pattern is typical. (rev: I dropped the night-time hot-night count, which is not evidence about daytime surface conditions.)

**Candidate pooling, to be tested.**
- Primary: 2024 to 2026 JJA, if scenes for 2025 and 2026 exist (not yet queried). USGS changed its atmospheric inputs on 1 January 2024, from FP-IT to GEOS-IT [usgs-landsat-c2-st-page]. The size of any break is unknown, so I do not pool across it silently.
- Secondary: 2022 to 2023 (Landsat 9 flies from February 2022), compared with the primary and flagged if combined.
- Loosen the scene filter (for example to under 50%) so per-pixel masks, not scene averages, decide. This adds observations without removing the clear-sky condition.
- **Representativeness diagnostics (rev).** Cloud is not random, so I tabulate per-tract clear counts, the date mix and suppression status against distance to coast, path coverage and the equity covariates (ACS, with margins of error). Distance to coast matters in a Sydney study [naserikia2023-lst-air-temp]. This goes to Theo and Imani before any LST-disparity statement, because non-random suppression would bias such a statement.
- A day-to-day weather problem remains: if tract A is clear on three hot days and tract B on three cooler days, raw medians mislead. I will compare the raw composite with a scene-anomaly-adjusted one and report how far ranks move. Different paths fly on different days, so the adjustment is weak across paths. Theo decides how to treat this.

## 3. Validation

**A. Is the retrieval accurate?** The published accuracy is an RMSE of about 2.2 to 2.3 K at non-urban land validation sites (Landsat 5 and 7), 0.6 to 0.7 K only over water, and **urban and humid error not quantified** [malakar2018-landsat-lst]. I will not quote a better figure for the pilot. A real test needs an urban skin-temperature radiometer in South Florida, and I know of none in our library. The practical substitute is a cross-sensor check against ECOSTRESS on near-coincident days. ECOSTRESS reported RMSE 1.07 K at 14 sites that are homogeneous, not urban [hulley2022-ecostress-validation]; its cold bias applies below 295 K, which is below typical summer surfaces here, so this check shows consistency, not truth. The number of near-coincident clear ECOSTRESS-Landsat pairs is unknown, and the counts-only pilot reports it. ECOSTRESS and MODIS product versions are unverified because I could not read those pages. (rev)

**B. How does LST agree with air temperature?** This is a comparison, answering "does LST rank places the way air temperature does?", not a validation of LST. Joint design with the urban climatologist (Tomas); Theo approves the statistics.
- Match air temperature to each scene's UTC overpass hour, within a stated window (window not yet chosen). Never compare late-morning LST with a daily maximum or mean.
- Sources: airport stations (MIA, FLL, PBI; an hourly source is not yet specified), hourly ERA5 [hersbach2020-era5], and the urban climatologist's sensors when they exist. ERA5 is one cell of about 31 km and cannot speak for tracts. Three airport stations cannot describe neighbourhoods, because low-cost hyperlocal sensors averaged 3.3 C higher maximum temperature than Miami International Airport in 2018 to 2021 (uncertainty not quantified in our record; sensor siting and calibration caveats) [clement2023-miami-hyperlocal]. (rev)
- Report wet and dry seasons separately. In Miami-Dade, Landsat 8 LST and station air temperature correlated at R = 0.91 in winter and not significantly in summer, over 2013 to 2022 with few stations (no interval in our record) [muse2024-miami-lst-sat]. (rev) Report the number of matched scene-site pairs, rank correlation with intervals clustered by date, and the mean LST minus air difference (a surface-air contrast, not an error). Matched pairs exist only on clear days.
- **What would change my mind (rev).** The criterion is an interval, not a significance test: I would revise "strength unknown, likely modest" if the lower 95% bound of the date-clustered rank correlation at overpass time exceeded a value X that Theo sets. About 29 independent pairs is the floor to detect r = 0.5 at two-sided alpha 0.05 and 80% power (Fisher z); real pairs are autocorrelated, so more are needed. Three stations and a few clear dates cannot do this. The physical point that LST is not air temperature does not depend on Muse.
- Any LST-to-air-temperature model is a separate product. It would need leave-site-out validation, reported error, and to beat a stations-only baseline. I do not propose one.

**C. Is the tract layer stable?** Split-half rank agreement across summers; sensitivity to the `qa` cut-off, `cdist` buffer, N threshold, Tier 2 inclusion, mean versus P90, and tract versus block group versus hexagon; sign check against NLCD impervious cover and canopy (epochs recorded); the validity screens and representativeness diagnostics above; Landsat 8 versus 9.

## 4. What tract LST does and does not tell us

**It does tell us**
- Which tracts had hotter or cooler **surfaces** (roofs, roads, canopy tops) on clear late-morning summer days, relative to other tracts, with stated uncertainty.
- Where that pattern lines up with built-up land and low vegetation, which the literature finds are major LST correlates [zhou2018-suhi-review]; built-up land and less vegetation are the main drivers of the tract disparities in Benz et al. [benz2021-surface-heat-race-class].
- **Literature context, not our layer (rev).** In most US cities, hotter surfaces are on average found in poorer tracts and tracts with more residents of colour: in 175 US urbanized areas, the average person of colour lived in a tract with higher summer daytime SUHI than non-Hispanic whites in all but 6 [hsu2021-suhi-disparities], and the poorest tracts were hotter than the richest in 76% of 1,056 US counties [benz2021-surface-heat-race-class]. These are area-level surface-heat associations, not air-temperature or health findings.

**It does not tell us**
- **Summer air temperature.** Not significantly related in Miami-Dade [muse2024-miami-lst-sat]. LST peaks in May and June there, and air temperature in August. Surface UHI was about six times the canopy-layer UHI across 342 European urban clusters in the 2019 heatwave [venter2021-crowdsourced-cuhi], and dense areas of Sydney showed insignificant or negative summer relationships [naserikia2023-lst-air-temp].
- **Heat index or humid heat.** LST was a poor proxy for intra-urban heat index in a European study, and our record notes that humid subtropics may differ [chakraborty2022-urban-humidity]. I have found no South Florida test.
- **Night.** Landsat gives no night ST [usgs-landsat-c2-st-page], yet Florida station trends are strongest at night [cloutierbisbee2019-florida-heatwaves; mcallister2022-florida-summer-heat-stress; ennis2024-florida-autumn-heat-stress].
- **Cloudy, rainy or afternoon conditions.** The composite is clear-sky and about 11:45 EDT only.
- **What a person experiences.** Nothing indoors, nothing about air conditioning, nothing about where someone works or travels [kwan2012-ugcop]. A tract mean hides variation within the tract and changes with the unit [fotheringham1991-maup].
- **Health.** Pooled studies associate hotter areas (by LST or modelled air temperature) with about 6% higher heat-related risk (RRR 1.06, 95% CI 1.03 to 1.09, 11 studies, mostly high-income countries, area-level, mixed metrics) [schinasi2018-microclimate-meta]. I cannot apply that to our tracts. Health claims go to the environmental epidemiologist.
- **Causes or interventions.** Canopy LST is leaf temperature, not the air under the canopy [schwaab2021-urban-trees-lst], and a mapping review of 115 studies reports conflicting conclusions when cooling is judged by LST rather than air temperature [alonzo2025-trees-cooling-review]. I make no claim about the direction or size of that gap. (rev) Associations between land cover and LST are not intervention effects.

**Label every tract value like this.** "Land surface temperature (satellite retrieval, Landsat 8/9 C2 L2); area-weighted mean over land pixels of tract [GEOID, 2020 vintage], not population-weighted; clear-sky late-morning scenes (about 11:45 EDT), JJA [years], median [n] clear observations per pixel from [n scenes]; sampling interval across scenes [value, or "not yet quantified"]; retrieval RMSE about 2.2 to 2.3 K at non-urban land validation sites (Landsat 5/7) [malakar2018-landsat-lst], urban and humid error not quantified." In plain words: "how hot the surfaces in this neighbourhood were on clear summer late mornings, compared with other neighbourhoods. Not the air temperature, and not anyone's exposure."

## 5. Where I disagree, and what would change my mind

- **The proposed N of at least 3 clear observations "per season" is not reachable from one summer** for the urban corridor, if the 2024 counts are typical (they may not be; other years are unqueried). I recommend pooling summers and loosening the scene filter. A counts-only run on 2022 to 2026 would change my mind either way.
- **"LST may index radiant load well" in the dossier is a hypothesis.** No source in our library tests LST against mean radiant temperature. I would not say it on a page until one does.
- **Kept despite the challenge (rev):** I do not suppress land-change tracts or make the water-edge buffer the default mask. I expect a 100 to 120 m buffer to remove most land in narrow barrier-island and canal-side tracts, which would trade bias for suppression; I have not tested this, and the counts-only pilot will report the share of land inside the buffer so the choice can be made on numbers.
- I am escalating, not deciding: any air-temperature or health use of LST, and any tract ranking from a single season (not made here).

## Summary

Use a pooled, clear-sky, late-morning composite of Landsat 8/9 C2 ST, masked per pixel, aggregated to tracts with counts, spread and suppression, and published as a ranking only if it is stable across independent summer sets. The saved 2024 search suggests one or two candidate dates per summer over the urban corridor, so several summers must be pooled. Tract LST describes relative surface heat on clear late mornings, and it says nothing reliable about summer air temperature, heat index, night, indoor conditions, or any person's health.

## Uncertainty and limits

- No pixel has been read (blob storage blocked in the sandbox). Masking, scaling and compositing are specified and tested only on synthetic values.
- The scene counts come from one saved search (JJA 2024, scene cloud under 20%). Other years, wider filters and exact footprints are unqueried. City positions are my approximations.
- ST uncertainty (`qa`): its confidence level is not stated on the USGS page I read, so I report "uncertainty (K)", not an interval.
- Urban and humid retrieval error is not quantified. Size of the FP-IT to GEOS-IT break is unknown. Tier 2 handling, `qa` and `cdist` cut-offs, emissivity flags and the stability threshold are open.
- MODIS, ECOSTRESS, NLCD and canopy product versions are unverified. I have no web access.
- The dossier-level contrasts on trees and LST (dossier line 146) and the claim that a LST map indexes radiant load (line 87) are not mine to edit; the auditor routes them to the research director.
- The dossier and some knowledge files cite aliases (`hsu2021-suhi-exposure`, `benz2021-heat-disparities`); I used the canonical IDs here.

## Files changed

- `/home/user/climate-resilience-observatory/docs/research/interviews/round-a/remote-sensing-specialist.md` (new; revised 2026-12-10)

## Needs review by

Cyrus (climatologist), Theo (statistician), Ingrid (methodology-auditor).

## Decisions for the owner

1. Approve a counts-only pilot run (request spec, executed by Dev through the pipeline) for JJA 2022 to 2026, with scene filters of 20% and 50%, before any LST map is built.
2. Choose the summer window: JJA (my default) or May to September.
3. Approve the "no ranking unless stable" gate, with Theo setting the threshold.
4. (rev) Ask the evidence librarian (Margo, via Kai) to extend the `usgs-landsat-c2-st-page` x-findings with the caveats read: ST from band 10, the vegetation-change warning, no night ST, and the cloud-error note (not that `qa` is built partly from distance to cloud, which is unverified).
5. Route web research to fetch the Level-2 Science Product Guide (to confirm or refute whether `qa` is built partly from distance to cloud), the USGS known-issues page, and MODIS and ECOSTRESS versions; and ask Tomas for the ground-sensor design that makes the air-temperature comparison worth running.

## Revision record (2026-12-10, author round D20)

| Finding | Response |
|---|---|
| M1 non-significance read as weak | Accepted. Short answer 3 restated; interval-based criterion; power assumptions stated. |
| M2 "residential" framing | Accepted. Wording changed; weighted variant and non-residential flag added. |
| M3 stability gate cannot detect bias | Accepted. Gate 3 says so; land-change and water-edge validity screens added. Disagree on defaults: flag and sensitivity, not suppression or default buffer (reason above). |
| M4 per-scene water denominator | Accepted. Static NLCD land mask; mask disagreement reported. |
| M5 stability infeasible | Accepted. Gate 3b feasibility test; Theo sets small-n interval method. |
| M6 non-random clear sky | Accepted. Representativeness diagnostics added. |
| M7 alonzo2025 attribution | Accepted. Replaced with [schwaab2021-urban-trees-lst] and Alonzo's recorded finding. |
| M8 labels and citations | Accepted. Added [usgs-landsat-c2-qa-bands], [montanaro2014-tirs-stray-light], five-label fixes, label template; librarian request added. |
| m1-m3, m4, m5, m7, m8 | Accepted. |
| m6 CRS | Resolved by the Round B decision (EPSG:32617 tract vectors, no resampling for published values, areas in EPSG:5070). |
| Re-check RS-r1: `qa` built partly from distance to cloud cited to [usgs-landsat-c2-st-page], not in its record | Accepted (2026-12-10, rev 2). No bibliography record contains it (the [usgs-landsat-c2-qa-bands] record does not either), so the statement is reworded as unverified, to confirm in the Level-2 Science Product Guide. Dependent design point changed: `cdist` buffer and `qa` cut-off are no longer assumed to overlap; sensitivity runs apply each alone and both together. The cloud-error caveat stays, cited to what the page says. Night-ST and NDVI-change statements stay, pending the librarian's record extension. Knowledge files `docs/01-landsat-c2-l2-st-product.md` and `docs/02-clear-sky-overpass-emissivity-resolution.md` reworded to match. |
