---
title: NWS Miami experimental heat-alert criteria by county (natural experiment)
agent: policy-programme-researcher
sources:
  - {url: "https://www.weather.gov/mfl/HeatCriteriaChangeBroward2024", retrieved: "2026-12-10", institution: "NOAA National Weather Service, WFO Miami (page created 20 June 2024 per metadata)"}
  - id: nws-mfl2024-heat-criteria
  - id: weinberger2021-heat-alerts-medicare
  - id: tustin2018-occupational-heat-limits
summary: Verified on weather.gov this session. Miami-Dade zones have used experimental criteria since 2023 (Heat Advisory HI ≥105 °F for ≥2 h; Excessive Heat Warning HI ≥110 °F for ≥2 h); Broward joined from 1 July 2024; Palm Beach zones kept 108/113 °F. NWS planned an evaluation during and after the 2024 season. This creates a staggered-adoption comparison, but treatment is "an alert at a lower heat index", bundled with whatever actions follow alerts.
related: [docs/05-evaluation-designs-did-its.md, methods/02-comparison-county-evaluation.md, examples/evaluation-protocol-miami-dade-vs-palm-beach.md]
---

# NWS Miami threshold change

## 1. The record (weather.gov page, fetched via Firecrawl 2026-12-10)

| Zones (UGC) | Criteria | Since |
|---|---|---|
| Miami-Dade: FLZ073 Inland, FLZ074 Metro, FLZ173 Coastal, FLZ174 Far South | Heat Advisory HI ≥ 105 °F for ≥ 2 h; Excessive Heat Warning HI ≥ 110 °F for ≥ 2 h | Pilot "in place since 2023" (start date within 2023 not given on this page) |
| Broward: FLZ071 Inland, FLZ072 Metro, FLZ172 Coastal | Same as Miami-Dade | 1 July 2024 |
| Palm Beach: FLZ067 Inland, FLZ068 Metro, FLZ168 Coastal; also Glades, Hendry, Collier, Mainland Monroe | Heat Advisory HI ≥ 108 °F for ≥ 2 h; Excessive Heat Warning HI ≥ 113 °F for ≥ 2 h | Existing criteria (as of the 2024 notice) |

Stated rationale: better alignment with local climatology and recent health data indicating significant health impacts at
heat index values below the old criteria. NWS said evaluation would take place during and after the 2024 heat season to
decide whether to make the change official.

**Not verified:** the exact 2023 start date for Miami-Dade; whether the criteria were made official, extended to Palm Beach,
or changed after 2024; any published NWS evaluation. NWS renamed "Excessive Heat" products to "Extreme Heat" in 2025
(data-quality-and-provenance.md section 7), which affects alert-text parsing across the period.

## 2. What "treatment" means

The treated condition is: on days when forecast heat index reaches 105 <= HI < 108 °F (advisory) or 110 <= HI < 113 °F (warning) for 2 h,
Miami-Dade (and later Broward) zones get an alert that Palm Beach zones would not get. Effects, if any, run through what
alerts trigger: media, county Heat Season actions, employer behaviour, individual behaviour. Nationally, NWS alerts were
not associated with lower mortality among adults ≥65 (RR 1.005, 95% CI 0.997-1.013) but were associated with more heat
stroke and fluid/electrolyte hospitalisations, possibly more care-seeking [weinberger2021-heat-alerts-medicare]. So a
plausible local effect is an *increase* in heat-illness visits (care-seeking), not only a decrease: pre-register both
directions.

## 3. Why it is a useful natural experiment

- Adjacent counties share weather systems and the same forecast office.
- Criteria differ by zone, not by forecaster discretion.
- Staggered adoption (Miami-Dade 2023, Broward 2024) gives a second treated unit; Palm Beach is the never-treated
  comparison as long as its criteria stayed unchanged (verify each season).

## Limitations

The heat index is an air-temperature-and-humidity index in shade; occupational literature prefers WBGT, with HI as a
screening proxy [tustin2018-occupational-heat-limits].

## How this applies to the Observatory

The app may state the criteria with dates and the NWS source. It may support (not assert) an evaluation; until one is
published, "lower thresholds" is a policy fact, not an effect.
