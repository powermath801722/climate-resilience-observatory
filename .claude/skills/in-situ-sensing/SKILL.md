---
name: in-situ-sensing
description: "Quality-control and interpret ground air-temperature data (airport stations, low-cost and crowdsourced sensors, mobile traverses) for canopy-layer heat in the pilot. Use when sensor or traverse data enters an analysis, validates LST or reanalysis, or maps street-level heat."
---

# Stations, sensors and traverses

## Purpose
Canopy-layer air temperature and heat index are what residents experience, and daytime LST cannot stand in for them in
Miami-Dade summers. Ground data fills that gap, but each source has siting, radiation, timing and sampling biases.
This skill makes those biases explicit and corrected or disclosed before any map or claim.

## When to use
- Loading GHCN-Daily for MIA, FLL or PBI, a citizen weather station network, a low-cost sensor deployment or a
  heat-mapping traverse campaign.
- Validating Landsat LST, ERA5 or an LST-to-air-temperature model against ground data.
- Designing a hyperlocal network or traverse for the tri-county area, or choosing a UHI reference site.

## Inputs
- Raw readings with timestamps (time zone known), sensor model, shielding, mounting height and site description.
- Station metadata and history for homogeneity checks (moves, instrument changes).
- Tract geometry and ACS income for coverage checks (with MOE; see `census-survey-data` for ACS rules).
- The intended claim: regional temporal signal, intra-urban contrast, or validation.

## Procedure
1. Classify each source: official station (point, sparse, airport/open grass), citizen weather station, low-cost research
   sensor, or mobile traverse. Keep the class in `quantity_kind`/`status_flags`.
2. Official stations: use for regional temporal signal and validation, not as tract values
   (docs/research/data-quality-and-provenance.md §6). Require >= 90% seasonal completeness; check homogeneity before trends.
3. Citizen and low-cost sensors: screen for siting, solar loading (unshielded or sunlit units read high), indoor placement,
   and drift; calibrate (proposed method, statistician to
   approve: against a reference station or co-located reference) before use (docs/research/urban-climatology.md;
   clement2023-miami-hyperlocal). Flag and drop failed sensors; never fill silently.
4. Density bias: citizen networks follow wealth and can under-sample low-income, hotter neighbourhoods. Map sensor count per
   tract against income and canopy before any spatial summary; report tracts with no sensor as "no data", not as cool.
   Proposed method (statistician to approve): weight or stratify so dense affluent clusters do not dominate a regional
   mean, and record the method.
5. Mobile traverses: time and space are confounded, so detrend to a common reference time (proposed method: against a fixed
   station; the statistician approves the method before use) and record it. Campaigns sample few, typically clear and calm days; results describe those conditions, not seasonal exposure.
   Check sensor response time against vehicle speed and shielding.
6. Reference choice: in a coastal megacity the choice of reference and sea-breeze regime changed UHI behaviour (shown for
   Shanghai [jiang2019-amplified-uhi-heatwave]; untested in South Florida). Name the inland, coastal or Everglades
   reference and test an alternative.
7. Humidity: carry dew point or specific humidity so `heat-stress-metrics` can compute indices; sensor RH needs the same QC.
8. Validation use: when comparing with LST or ERA5, match times (Landsat overpass ~late morning; ERA5 hourly UTC) and report
   error statistics. Any LST-to-air-temperature model must be documented and validated with error reported.
9. Store raw files with checksums and a provenance sidecar (`data-provenance`); heavy processing runs in GitHub Actions
   (ADR-0002), not in Postgres.

## Quality bar
- Each map or number says which sensor class, how many sensors, which days and hours, and the QC steps applied.
- Intra-urban contrasts given with sensor count and uncertainty; coverage gaps by income shown alongside.
- Station-to-neighbourhood differences cited as measured (e.g. +3.3 C Tmax and +6.1 C max heat index vs MIA in 2018-2021,
  clement2023-miami-hyperlocal, docs/research/climate-science.md) with its low-cost, non-random siting caveat.
- Area results not stated as individual exposure.

## Common failure modes
- Treating Miami International Airport as "Miami's temperature" for neighbourhoods.
- Averaging crowdsourced stations without density or wealth correction, so poor hot areas vanish.
- Unshielded sensor readings or indoor units included; no calibration record.
- Traverse snapshot from one calm clear evening presented as typical summer heat.
- Interpolating sparse points to a smooth tract choropleth without stating interpolation error.
- Claiming a UHI value without naming the rural reference.

## Validate
- QC report: sensors in, flagged, dropped, with reasons; completeness per station.
- Calibration residuals against reference station; detrending residuals for traverses.
- Coverage table: sensors per tract vs income quintile.
- Statistician review of interpolation or spatial models; urban-climatologist peer review per docs/collaboration-matrix.md.

## Knowledge
- docs/research/urban-climatology.md (methods and measurement limits, research gaps 1-6)
- docs/research/climate-science.md and docs/research/atmospheric-science.md (hyperlocal Miami-Dade evidence)
- docs/research/remote-sensing-gis.md (validation approaches)
- docs/research/dataset-inventory.md (NOAA NCEI stations); docs/research/samples/data-sources/ncei-ads-daily-summaries.json
- docs/research/data-quality-and-provenance.md; docs/research/scientific-uncertainty.md
- knowledge/urban-climatologist/ (step 8)
