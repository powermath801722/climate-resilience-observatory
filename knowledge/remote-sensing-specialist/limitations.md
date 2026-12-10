# Limitations: remote-sensing specialist

Last updated 2026-12-10.

| # | Limitation | Consequence | Source |
|---|---|---|---|
| 1 | No pixel has been read: blob storage was blocked in the research sandbox; signed/unsigned reads untested | Masking, scaling and composites are specified and tested on synthetic values only | sample `signing_check`; examples/dn_to_celsius_synthetic.py |
| 2 | Summer LST not significantly related to air temperature in Miami-Dade | LST cannot represent summer air temperature or heat stress | [muse2024-miami-lst-sat] |
| 3 | Clear-sky selection: JJA 2024 gave 19 items on 13 dates; land cloud cover up to 62.5% on items with scene cover < 20% | Composites are clear-sky conditional and may have few observations per pixel | examples/summarise_stac_sample.output.txt |
| 4 | Single late-morning overpass (11:43-11:55 EDT observed); no night ST from Landsat | Afternoon peaks and night heat are invisible | USGS C2 ST page; sample |
| 5 | RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7) [malakar2018-landsat-lst]; 0.6-0.7 K only over water; urban and humid error not quantified; humid atmospheres raise single-channel error | Urban, humid-season error is not quantified; never quote a better figure for the pilot | [malakar2018-landsat-lst] |
| 6 | ASTER GED emissivity is a 2000-2008 climatology; USGS documents erroneous ST where NDVI changed since | New development or clearing may carry ST errors | USGS C2 ST page; [hulley2015-aster-ged] |
| 7 | Thermal native resolution 60-120 m resampled to 30 m | Pixel-level precision and independence are illusory | [cook2014-landsat-thermal-calibration] |
| 8 | ST_QA confidence level not stated on the USGS page read | Report as "uncertainty (K)", not as a CI | USGS QA bands page |
| 9 | Atmospheric input changed from FP-IT to GEOS-IT on 1 Jan 2024 | Possible discontinuity across 2023/2024 composites (size unknown) | USGS C2 ST page |
| 10 | Fmask-type cloud masks leave ~5% error, concentrated at edges in convective summers | Residual cloud contamination biases LST low | [qiu2019-fmask4] |
| 11 | MODIS, ECOSTRESS, NLCD and USFS canopy product pages were blocked in research; versions unverified | Night/diurnal fusion and canopy covariates not yet specified | remote-sensing-gis.md "Relevant datasets" |
| 12 | Remote-sensing specialist has no web access | New docs come via a web-enabled agent through the orchestrator | .claude/agents/remote-sensing-specialist.md |
