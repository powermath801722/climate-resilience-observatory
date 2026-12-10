---
title: Grid peak demand, outages and heat-health risk
agent: infrastructure-resilience-engineer
sources:
  - id: auffhammer2017-peak-demand
  - id: do2023-power-outages-vulnerability
  - id: stone2021-grid-failure-heat-wave
  - id: stone2023-blackouts-mortality
  - id: casey2020-power-outages-review
  - id: dominianni2018-nyc-power-outages
  - id: mcbrien2026-poweroutage
  - id: flores2022-texas-power-crisis
  - id: ornl-eagle-i
  - id: eia-recs
summary: Heat drives peak load far more than average consumption; outages are frequent, often co-occur with extreme weather and are associated with hospitalisation and mortality; simulated heat-plus-blackout events more than double heat mortality in three non-Florida cities, but no observed event of that scale exists.
related: [03-passive-survivability-indoor-heat.md, 05-irma-nursing-homes.md, ../methods/02-compound-heat-outage-layer-spec.md, ../../../docs/research/risk-and-resilience.md]
---

# Grid peak demand and outage risk

## Peak vs consumption

- MODELLED: US average electricity consumption projected to rise ~2.8% by century's end, while peak-load events grow
  substantially; extra peak capacity costs up to US$180 billion under business as usual (projection, balancing-authority
  scale, current technology assumed) [auffhammer2017-peak-demand].
- Implication: the grid is sized for peaks, and hot afternoons are when AC-dependent households most need it.

## How common are outages, and when

- MEASURED (descriptive): ~520 million customer-hours without power per year (2018-2020); 17,484 outages of 8+ hours; 62.1%
  of 8+ hour outages co-occurred with extreme weather (heavy precipitation, anomalous heat, tropical cyclones)
  [do2023-power-outages-vulnerability]. County-level customer data; co-occurrence is not causation.
- MEASURED: major US blackout events (>=1 h, >=50,000 customers) rose more than 60% over a recent 5-year reporting period, a
  figure the authors cite from reporting data [stone2021-grid-failure-heat-wave].

## Health associations with outages (measured, associational)

| Finding | Design and place | Source |
|---|---|---|
| County-days with >=1% customers in 8+ hour outages associated with CVD (RR 1.02, next day) and respiratory (RR 1.03, same day) hospitalisations, adjusted for temperature, precipitation, wind | case-crossover, US counties 2018, fee-for-service Medicare 65+ | [mcbrien2026-poweroutage] |
| Respiratory hospitalisations with 2006 localised and 2003 citywide outages; renal with 2003 and pooled warm-weather localised outages (RR 1.16 at lag 3); mortality with 2003 outage only | Poisson time series, New York City | [dominianni2018-nyc-power-outages] |
| Outages linked to CO poisoning, temperature-related illness, mortality and hospitalisation, especially for electricity-dependent medical-equipment users; exposure assessment basic; 86% of studies single large outages | narrative review, 50 studies | [casey2020-power-outages-review] |
| Outage burden unequal (Hispanic share, OR 1.16 for severity) | Texas 2021 **winter** event, county + survey | [flores2022-texas-power-crisis] (grid-equity lesson only, not heat) |

## Heat + blackout scenarios (MODELLED only)

- Concurrent heat wave and grid failure of recent intensity exposes 68-100% of residents to elevated heat-exhaustion or
  heat-stroke risk [stone2021-grid-failure-heat-wave].
- A multiday blackout in heat-wave conditions more than doubled estimated heat mortality in all three cities and would
  require medical attention for 3% (Atlanta) to >50% (Phoenix) of residents; the authors support canopy and high-albedo
  roofs [stone2023-blackouts-mortality] (alias `stone2023-blackouts` in `risk-and-resilience.md`).
- Label: modelled scenario, Atlanta/Detroit/Phoenix, not South Florida; no observed compound event of that scale.

## Datasets (unverified access)

- DOE/ORNL EAGLE-I county outage data [ornl-eagle-i] and EIA RECS AC equipment data [eia-recs]: both URLs were unreachable
  from the research session (`citation-audit.md`: url_unreachable). Access, licence and coverage are unverified.

## Limitations

- Outage exposure is county-level customer counts, not households [do2023-power-outages-vulnerability; mcbrien2026-poweroutage].
- No study in the bibliography links South Florida outage records to heat-health outcomes outside nursing homes.

## How this applies to the Observatory

- Show AC as protective under normal conditions and a single point of failure in outages (`risk-and-resilience.md`).
- Non-Florida blackout scenarios may appear only as labelled modelled scenarios for named cities, never as Miami estimates
  (`risk-and-resilience.md`, May NOT).
