---
title: How we specify a heat-stress metric layer (heat index, WBGT, UTCI, Tw, hot nights)
agent: heat-stress-scientist
sources:
  - {id: "anderson2013-heat-index-methods"}
  - {id: "brimicombe2023-wbgt-global"}
  - {id: "brode2012-utci"}
  - {id: "davis2016-humidity-primer"}
  - {id: "simpson2023-indices-disagree"}
  - {id: "armstrong2019-humidity-mortality"}
  - {id: "lo2023-optimal-heat-metric"}
  - {id: "baldwin2023-humidity-debate"}
  - {url: "https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml", retrieved: "2026-12-10", institution: "NOAA/NWS WPC"}
summary: The fields every metric spec must fill before a layer is built, the question each metric answers, and the tests the implementation must pass. Example spec in examples/heat-index-layer-spec.md.
related: [.claude/skills/heat-stress-metrics/SKILL.md, knowledge/heat-stress-scientist/examples/nws_heat_index.py, knowledge/heat-stress-scientist/examples/heat-index-layer-spec.md, .claude/skills/data-provenance/SKILL.md]
---

# Metric spec procedure

1. **Name the question.** Outdoor daytime strain (HI, WBGT, UTCI), night-time recovery (Tmin, hourly night excess), worker
   activity limits (WBGT with its occupational guidance), or alert context (NWS criteria, HeatRisk). One layer per question.
2. **Pick the metric and the exact algorithm**, with version and source URL or [source-id]. For HI: NWS Rothfusz with
   adjustments, reading A of the branch rule, plus the extended heat index beyond Steadman's range (decision pending).
3. **Inputs**: variables, units, temporal resolution (hourly preferred; never daily-mean RH [davis2016-humidity-primer]), data
   type and spatial support (station, sensor, reanalysis, forecast). For WBGT/UTCI: radiation (globe or MRT) and wind source, or
   the explicit assumption (shade, 1 m/s, etc.).
4. **Reference person**: HI = walking adult in shade; UTCI = UTCI-Fiala reference with adaptive clothing [brode2012-utci];
   none represents an older person indoors without AC.
5. **Aggregation**: daily max of hourly HI, hours above threshold, or night-time degree-hours; say which. Area values are area
   exposure, not personal exposure.
6. **Thresholds** shown only with their origin (NWS zone criteria and date, occupational guidance, or study) and never as a
   survival line.
7. **Known disagreement**: indices weigh humidity differently and can reverse conclusions about greening [simpson2023-indices-disagree];
   humidity-inclusive indices have not been shown to predict mortality better than temperature in large pooled studies
   [armstrong2019-humidity-mortality] [lo2023-optimal-heat-metric] [baldwin2023-humidity-debate]. Say so on the layer.
8. **Tests** (heat-stress-metrics "Validate"): unit test table including branch cases and extreme humid cases (see
   examples/nws_heat_index.py); compare with NWS-reported HI for a few station-days; for WBGT, compare two methods on the same
   inputs and report the spread.
9. **Provenance**: algorithm, version, inputs, assumptions in `processing_steps` and `temporal_aggregation` (data-provenance skill).
10. **Review**: Tomas (urban-climatologist), Theo (statistician), Ingrid (methodology-auditor).
