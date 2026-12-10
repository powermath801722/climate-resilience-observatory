---
name: heat-stress-metrics
description: "Compute, choose and label heat index, WBGT, UTCI, wet-bulb and hot-night metrics with their inputs and assumptions stated. Use whenever a layer, claim or alert combines temperature with humidity, wind or radiation, or uses NWS heat alerts or HeatRisk."
---

# Heat-stress metrics and their assumptions

## Purpose
Make every humid-heat number in the Observatory traceable to a named algorithm, named inputs and a reference person, so
heat index, WBGT, UTCI, wet-bulb temperature and air temperature are never confused, and no index is stretched into a
survival line or a measure of personal exposure.

## When to use
- Building a heat index, WBGT, UTCI, wet-bulb or hot-night layer for the pilot, or reviewing one.
- Writing text about "dangerous", "survivable" or "feels like" heat.
- Ingesting NWS alerts, forecasts or HeatRisk; comparing them with local exceedances.
- Choosing a metric for a health, worker or infrastructure question.

## Inputs
- Air temperature plus a mass-based humidity variable (dew point or specific humidity preferred over daily RH;
  docs/research/atmospheric-science.md, davis2016-humidity-primer), at hourly resolution where possible.
- For WBGT and UTCI: wind and radiation (globe temperature or mean radiant temperature), or an explicit assumption.
- Data type and support of each input (station, sensor, reanalysis, forecast) from `climate-data-analysis` or `in-situ-sensing`.

## Procedure
1. Name the question first: physiological strain outdoors, night-time recovery, worker activity limits, or alert context.
   Night-time and daytime metrics answer different questions; show them as separate layers.
2. Heat index: state the exact algorithm (e.g. NWS polynomial with adjustments, or the extended heat index,
   lu2022-extended-heat-index). The NWS polynomial underestimates by up to 10 C (20 F) in severe heat
   [romps2022-heatwaves-underestimated]; algorithms diverge at extremes [anderson2013-heat-index-methods]. Record inputs,
   units and the shade/walking-adult reference.
3. WBGT: state the estimation method; it is almost never measured. Methods differ in quality and some (ACSM87) are
   inadequate [brimicombe2023-wbgt-global]. Say whether sun or shade is assumed. ERA5-Land WBGT has a night-time warm bias
   in the Southeast [thompson2026-wbgt-southeast].
4. UTCI: requires mean radiant temperature and wind; uses the UTCI-Fiala reference with adaptive clothing [brode2012-utci].
   ERA5-HEAT supplies gridded UTCI at 0.25 deg; label it grid-cell, not street level.
5. Wet-bulb temperature: a thermodynamic quantity, not a physiological index. Present no single survival threshold. Cite the
   range of positions: theoretical 35 C [sherwood2010-adaptability-limit], empirical lab limits near 30.6 C mean [vecellio2022-psu-heat],
   age- and humidity-dependent limits [vanos2023-survivability-liveability] [lu2023-heat-index-fatal]. Miami's routine conditions are far below 35 C Tw but within ranges
   where heat illness occurs.
6. Hot nights: state the definition (absolute Tmin threshold, percentile, or hourly night-time excess) and that a daily Tmin
   count counts days, not night hours.
7. Never derive heat stress from LST (docs/research/atmospheric-science.md "May NOT").
8. NWS data (api.weather.gov): send a User-Agent (empty UA returned 403). Normalise units per field: hourly `temperature`
   is degF, `dewpoint` is degC in the same object. Filter alerts on both "Excessive Heat" and "Extreme Heat" Watch/Warning
   (renamed in 2025) plus "Heat Advisory". Alerts history is 7 days; log alerts yourself. Pilot zones are listed in
   docs/research/dataset-inventory.md.
9. HeatRisk: experimental, 0-4 categories relative to local climatology and season; show as an official NWS/CDC product,
   never as an absolute temperature or as reducing illness.
10. Record algorithm, version, inputs and assumptions in the layer's `processing_steps` and `temporal_aggregation`.

## Quality bar
- Each metric labelled with inputs (shade/sun, wind assumption), data source, temporal resolution and algorithm.
- Reference-person caveat present: neither heat index nor UTCI represents an older person indoors without AC.
- Gridded or county metrics described as area exposure, not personal exposure.
- Humidity-index superiority for mortality not claimed [armstrong2019-humidity-mortality] [lo2023-optimal-heat-metric]; disagreement shown [baldwin2023-humidity-debate].

## Common failure modes
- Presenting 35 C wet-bulb as "the" limit or a safe/unsafe line.
- Unnamed heat index formula; Open-Meteo `apparent_temperature` passed off as NWS heat index.
- Averaging RH over a day then computing an index.
- WBGT shown without method, or shade WBGT presented as sun exposure.
- Alert filters that match only "Excessive Heat" and silently miss 2025+ alerts; degF/degC mixed.
- Claiming greening lowers heat stress when indices disagree on humidity weight [simpson2023-indices-disagree].

## Validate
- Unit tests with known input/output pairs for the chosen heat index and WBGT implementations, including extreme humid cases.
- Compare computed station heat index with NWS-reported values for a few days; note discrepancies.
- Check alert ingestion against docs/research/samples/data-sources/nws-alerts-fl.json and nws-no-user-agent.json.
- Methodology-auditor review against docs/research/scientific-uncertainty.md §4 before release.

## Knowledge
- docs/research/atmospheric-science.md (metric definitions, limits, may/may-not)
- docs/research/climate-science.md (Florida heat-stress trends, hot-night sample)
- docs/research/urban-climatology.md (urban humidity, humid heat in wet climates)
- docs/research/api-inventory.md §3-4; docs/research/dataset-inventory.md (NWS, HeatRisk)
- docs/research/data-quality-and-provenance.md §2 and §7; docs/research/scientific-uncertainty.md
- knowledge/heat-stress-scientist/ (step 8)
- https://www.weather.gov/documentation/services-web-api
