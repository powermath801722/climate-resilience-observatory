---
title: Landsat Collection 2 Level-2 Surface Temperature - constants, bands and QA
agent: remote-sensing-specialist
sources:
  - {url: "https://www.usgs.gov/landsat-missions/landsat-collection-2-surface-temperature", retrieved: "2026-12-10", institution: "USGS (read via Firecrawl)"}
  - {url: "https://www.usgs.gov/landsat-missions/landsat-collection-2-quality-assessment-bands", retrieved: "2026-12-10", institution: "USGS (read via Firecrawl)"}
  - {id: "usgs-landsat-c2-st-page"}
  - {id: "usgs2020-landsat89-c2l2"}
  - {id: "mpc-stac-landsat-c2-l2"}
  - {id: "malakar2018-landsat-lst"}
  - {id: "cook2014-landsat-thermal-calibration"}
  - {id: "hulley2015-aster-ged"}
  - {id: "qiu2019-fmask4"}
summary: Confirmed constants - ST(K) = DN x 0.00341802 + 149.0, unit kelvin, DN 0 = nodata, uint16 on a 30 m grid; ST_QA uncertainty in kelvin (scale 0.01, nodata -9999 in STAC); QA_PIXEL Landsat 8-9 bit table; inputs, product availability and USGS-stated caveats.
related: [knowledge/remote-sensing-specialist/examples/dn_to_celsius_synthetic.py, .claude/skills/remote-sensing/SKILL.md, docs/research/remote-sensing-gis.md]
---

# Landsat C2 L2 Surface Temperature

## Constants (confirmed 2026-12-10 on two independent sources)

| Item | Value | Where confirmed |
|---|---|---|
| Scale | ST (K) = DN x 0.00341802 + 149.0 | USGS C2 ST page; saved STAC metadata `lwir11.raster:bands` |
| Unit | kelvin | USGS page ("in Kelvin"); STAC |
| Nodata | 0 | STAC `lwir11` (`nodata: 0`) |
| Data type / grid | uint16, 30 m | STAC (native thermal resolution 60-120 m [cook2014-landsat-thermal-calibration]) |
| Encodable range | DN 1 -> 149.003 K; DN 65535 -> 373.00 K | computed (examples/dn_to_celsius_synthetic.output.txt) |
| ST uncertainty band | ST_QA, kelvin; STAC asset `qa`: scale 0.01, nodata -9999, int16 | USGS QA page; STAC |
| Emissivity | STAC `emis`, `emsd`: scale 0.0001, nodata -9999 | STAC |
| Cloud distance | STAC `cdist`: kilometre, scale 0.01, nodata -9999 | STAC |

USGS notes C2 Level-2 fill values and scale factors differ from Collection 1. Celsius = K - 273.15, applied after masking.

## What ST_QA is

The USGS QA bands page (read via Firecrawl 2026-12-10) describes ST_QA as the uncertainty of the ST band, in Kelvin
[usgs-landsat-c2-qa-bands]. A wording on that page that ST_QA is "generated using uncertainty values and distance to cloud values" was
read in that session but is **not** contained in the bibliography record of any source, so it is **unverified; to confirm in the Level-2
Science Product Guide**. Do not state that ST_QA is built partly from distance to cloud, and do not assume `qa` and `cdist` overlap.
The page does not state whether it is a standard deviation or another confidence level (unverified); report it as
"ST_QA uncertainty (K)", not as a 95% interval.

## QA_PIXEL bits (Landsat 8-9, USGS QA bands page)

| Bit | Flag | 1 means |
|---|---|---|
| 0 | Fill | fill data |
| 1 | Dilated cloud | cloud dilation |
| 2 | Cirrus | high-confidence cirrus |
| 3 | Cloud | high-confidence cloud |
| 4 | Cloud shadow | high-confidence shadow |
| 5 | Snow | high-confidence snow |
| 6 | Clear | cloud and dilated-cloud bits not set |
| 7 | Water | water |
| 8-9 | Cloud confidence | 00 none, 01 low, 10 medium, 11 high |
| 10-11 | Cloud shadow confidence | 00 none, 01 low, 10 reserved, 11 high |
| 12-13 | Snow/ice confidence | as above |
| 14-15 | Cirrus confidence | as above |

Note "Clear" (bit 6) only means the cloud and dilated-cloud bits are unset; it does not exclude shadow, cirrus or water, so mask
those bits explicitly. QA_PIXEL derives from CFMask/Fmask-type detection; Fmask 4.0 overall accuracy ~94.6% for Landsat 8
[qiu2019-fmask4], so ~5% residual error remains, concentrated at cloud edges.

## Inputs and availability (USGS C2 ST page)

- Generated from C2 Level-1 thermal bands, TOA reflectance and brightness temperature, ASTER GED emissivity, ASTER NDVI and
  reanalysis atmospheric profiles: GEOS-IT from 1 Jan 2024; FP-IT 2000-2023; MERRA-2 1982-1999. So 2023 and 2024 scenes use
  different atmospheric inputs: note this in any multi-year comparison.
- Landsat 9 from February 2022, Landsat 8 from April 2013 (and earlier missions).
- Algorithm basis: single-channel radiative-transfer retrieval [malakar2018-landsat-lst]; ASTER GED v3 ~1% band error at desert
  sites [hulley2015-aster-ged].

## USGS-stated caveats (summarised)

- Missing ASTER GED gives missing ST.
- "Blockiness" over small surface targets.
- ASTER GED is a 2000-2008 average; an anomaly in the vegetation adjustment gives erroneous ST where NDVI changed significantly
  between the ASTER and Landsat eras (relevant to new development and cleared land in the pilot).
- Night acquisitions cannot be processed to ST (optical data needed).
- Known error near clouds and possibly cloud shadows [cook2014-landsat-thermal-calibration].

## How this applies to the Observatory

- Pipeline QA asserts the scale/offset from STAC metadata at run time and fails if they differ from these constants.
- Mask bits 0, 1, 2, 3, 4, 5, 7; DN 0 to null; record the ST_QA cut-off used (threshold not yet approved: open-questions.md).
- Cite the dataset as [usgs2020-landsat89-c2l2].
