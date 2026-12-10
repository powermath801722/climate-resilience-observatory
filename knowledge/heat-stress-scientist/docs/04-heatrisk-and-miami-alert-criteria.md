---
title: NWS HeatRisk and the history of NWS Miami heat alert criteria
agent: heat-stress-scientist
sources:
  - {url: "https://www.wpc.ncep.noaa.gov/heatrisk/", retrieved: "2026-12-10", institution: "NOAA/NWS Weather Prediction Center (read via Firecrawl)"}
  - {id: "nws-heatrisk"}
  - {id: "nws-mfl2024-heat-criteria"}
  - {url: "https://www.weather.gov/mfl/HeatCriteriaChangeBroward2024", retrieved: "2026-12-10", institution: "NWS Miami-South Florida WFO (read via Firecrawl; page created 20 June 2024)"}
  - {id: "muscatiello2025-heatrisk-ny"}
  - {id: "vaidyanathan2026-heat-dome-ed"}
  - {id: "hiscox2026-heatrisk-limitations"}
  - {id: "hondula2022-nws-heat-alerts"}
  - {id: "clement2023-miami-hyperlocal"}
summary: HeatRisk is an experimental, 0-4, location- and date-specific 24-hour risk forecast built from gridded Tmax/Tmin against local climatology and CDC heat-health data. NWS Miami has tested lower heat-index alert criteria (105/110 F) in Miami-Dade since 2023 and Broward since July 2024, while Palm Beach kept 108/113 F.
related: [docs/research/atmospheric-science.md, docs/research/south-florida-case-study.md, .claude/skills/heat-stress-metrics/SKILL.md, docs/research/samples/data-sources/nws-alerts-pilot-zones.json]
---

# HeatRisk and Miami alert criteria

## HeatRisk (official page, read 2026-12-10)

- "Experimental" colour-numeric index forecasting the risk of heat-related impacts over a **24-hour period**, for each location,
  from the current date through seven days, based on the NWS high-resolution national gridded forecast database.
- Levels: 0 Little to none (green), 1 Minor (yellow), 2 Moderate (orange), 3 Major (red), 4 Extreme (magenta; "rare and/or
  long-duration extreme heat with no overnight relief").
- Thresholds are unique to each location and date: unusual heat is "the warmest 5% of temperatures" for that date and place,
  from a high-resolution gridded climatology, combined with CDC heat-health data. Uses both high and low temperatures (so
  night-time heat counts). Humidity enters only "in a more general sense" through temperature-dew point relationships, so HeatRisk
  "will differ somewhat from specifically calculated heat index values".
- Available in the Western US since 2014, contiguous US in 2024. NWS watches, warnings and advisories remain the official products;
  HeatRisk is supplementary.
- A versioned overview PDF (HeatRisk v2.6) is linked from the page; not read.

Evidence: higher HeatRisk levels coincided with higher heat-related ED visit rates in New York 2024 [muscatiello2025-heatrisk-ny]
and during the 2026 heat dome [vaidyanathan2026-heat-dome-ed] (associations, not effects of the warning). In central South
Carolina HeatRisk may underestimate risk on some days relative to heat index; the authors suggest heat index remains better for
communication in humid regions [hiscox2026-heatrisk-limitations].

## NWS Miami criteria history (dated facts)

| Period | Zones | Heat Advisory | Warning | Source |
|---|---|---|---|---|
| Before 2023 (standing criteria) | WFO Miami zones | HI >= 108 F for >= 2 h | HI >= 113 F for >= 2 h | weather.gov/mfl/HeatCriteriaChangeBroward2024 (describes "existing" criteria) |
| 2023 onward (pilot) | Miami-Dade: FLZ073, FLZ074, FLZ173, FLZ174 | HI >= 105 F for >= 2 h | HI >= 110 F for >= 2 h | same page; [nws-mfl2024-heat-criteria] |
| From 1 July 2024 (test) | Broward: FLZ071, FLZ072, FLZ172 | 105 F | 110 F | same |
| 2024 heat season | Palm Beach FLZ067, FLZ068, FLZ168 (and Glades, Hendry, Collier, Mainland Monroe) | 108 F | 113 F | same |

- Rationale given: local climatology and recent health data showing significant impacts below the old criteria; evaluation
  "during and after the 2024 heat season" to decide whether changes become official. **Whether they became official, and any
  2025-2026 changes, are unverified.** "Before 2023" dates for the 108/113 criteria are inferred from "existing criteria", not stated.
- The warning product was named "Excessive Heat Warning" on the 2024 page; the heat-stress-metrics skill records a 2025 rename to
  "Extreme Heat" Watch/Warning. Alert filters must match both names.
- Context: 2010-2019 alerts in southern Florida were issued less often than climatology suggests despite high heat-attributable
  mortality [hondula2022-nws-heat-alerts]; Miami-Dade sensor sites often exceeded advisory thresholds with few advisories issued
  [clement2023-miami-hyperlocal].

## How this applies to the Observatory

- Show HeatRisk as an official NWS/CDC experimental product, never as an absolute temperature, a heat index, or as reducing illness.
- Alert-day definitions must be zone- and date-specific: the same HI produced an advisory in Miami-Dade but not Palm Beach in 2024.
  This difference is a possible natural experiment the app may support but not itself assert (south-florida-case-study.md).
- api.weather.gov alerts keep ~7 days of history; the pipeline must log alerts itself (skill step 8).
