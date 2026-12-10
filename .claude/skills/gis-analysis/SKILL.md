---
name: gis-analysis
description: "Prepare tract boundaries, CRS handling, zonal statistics and population weighting for pilot-county layers. Apply whenever rasters, grids or points are aggregated to tracts or joined to census attributes."
---

# GIS analysis

## Purpose
Turn rasters, grids and points into tract values that are correct in geometry, units and vintage, and that carry the counts
and spread needed to judge them. Rules come from docs/research/data-quality-and-provenance.md §3 and §6 and
docs/research/remote-sensing-gis.md.

## When to use
- Zonal statistics of Landsat LST, NLCD impervious or tree canopy cover to tracts or block groups.
- Joining ACS, PLACES, SVI, NRI or archived CEJST/EJScreen attributes to geometries.
- Computing population-weighted exposure.
- Building geometries or tiles for the map (pipeline step 6 "aggregate", docs/architecture/research-pipeline.md).

## Inputs
- Tract geometries of the declared vintage: TIGER/Line 2025 `tl_2025_12_tract.zip` for 2020-vintage tracts; cartographic
  boundary files for display so polygons exclude water (docs/research/dataset-inventory.md).
- Pilot counties: Miami-Dade 12086, Broward 12011, Palm Beach 12099.
- Native CRS of every input recorded: Landsat on Planetary Computer EPSG:32617, NLCD/TCC CONUS Albers, TIGER EPSG:4269.

## Procedure
1. Store and exchange vectors in EPSG:4326; display in EPSG:3857; compute areas, buffers and zonal stats in an equal-area
   CRS (EPSG:5070, or EPSG:32617 for pilot-only raster work). Never compute areas in degrees.
2. Reproject rasters with the resampling recorded: nearest for categorical land cover; average for continuous fractions and LST.
3. Mask before aggregating: Landsat cloud, shadow and water via QA_PIXEL; exclude NLCD class 11 water from denominators.
4. Zonal statistics: area-weighted mean in the equal-area CRS, plus SD, a percentile (P90) and the valid pixel count; record
   coverage fraction. Suppress a tract ("insufficient data") when under 50% of land pixels are valid (data-quality §5).
5. Population weighting is a modelling choice: spread ACS block-group counts over developed NLCD pixels or use building
   footprints (`ms-buildings`); record which. Unweighted = places; weighted = people.
6. Coarse grids (ERA5, POWER, CMIP6) are regional covariates tagged `spatial_support=coarse`; never disaggregate them onto a
   tract choropleth. Stations are points, not tract values.
7. Join on 11-digit GEOID with matching vintage; 2010-based layers go through the 2010-to-2020 relationship file
   (census-survey-data skill).
8. Write provenance: `crs`, `spatial_unit`, `geography_vintage`, `processing_steps[]` with commit hash (data-quality §1).

## Quality bar
- Every tract value has unit, vintage, CRS lineage, pixel count and spread.
- LST labelled land surface temperature, clear-sky, with overpass time; never air temperature.
- Results labelled residential-area exposure (UGCoP) and area-level (no individual inference).

## Common failure modes
- Mean in EPSG:4326 or Web Mercator (area distortion).
- Water and park pixels pulling tract LST down, or airports pushing it up, with no flag.
- 30 m pixels treated as independent or precise (native thermal 60-120 m, RMSE about 2.2-2.3 K at non-urban land sites [malakar2018-landsat-lst]).
- 2010 and 2020 GEOIDs joined as if identical.
- Upsampled ERA5 shown as intra-county variation.

## Validate
- Area check: sum of tract land areas against TIGER `ALAND` within tolerance; no empty or invalid geometries.
- Spot-check a few tracts by hand; confirm GEOID match rate and list unmatched IDs.
- Re-run aggregation for MAUP comparison (block group, tract, ZCTA, hexagon) and hand to spatial-statistics.
- Reviewer per roster (e.g. remote-sensing-specialist for pipeline work; statistician for aggregation choices).

## Knowledge
- docs/research/data-quality-and-provenance.md
- docs/research/remote-sensing-gis.md
- docs/research/dataset-inventory.md, docs/research/api-inventory.md
- docs/architecture/research-pipeline.md, docs/architecture/data-architecture.md
- docs/research/samples/remote-sensing/query_landsat_stac.py
- knowledge/urban-climatologist/, knowledge/remote-sensing-specialist/, knowledge/environmental-justice-researcher/, knowledge/urban-ecologist/, knowledge/infrastructure-resilience-engineer/, knowledge/statistician/, knowledge/data-pipeline-engineer/, knowledge/geospatial-viz-engineer/ (step 8)
