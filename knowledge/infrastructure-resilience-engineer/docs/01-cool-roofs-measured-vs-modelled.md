---
title: Cool roofs - what is measured, what is modelled
agent: infrastructure-resilience-engineer
sources:
  - id: bamdad2023-cool-roofs-climate-zones
  - id: rawat2022-cool-roof-review
  - id: krayenhoff2021-cooling-hot-cities-review
  - id: macintyre2019-cool-roofs-mortality
  - id: li2014-cool-green-roofs
  - id: dutta2020-ahmedabad-cool-roofs
  - id: bunker2024-burkina-cool-roof-trial
  - id: parker1997-florida-roof-reflectance
  - id: akbari2005-california-cool-roofs
  - id: knight2021-urban-greening-review
  - id: jamei2023-green-roof-energy
summary: Reflective roofs reliably lower roof surface temperature and, in hot climates, cooling energy; building-level savings and all city-scale air-temperature and mortality benefits in the bibliography are modelled or mixed, and the one Florida field study was not reviewed.
related: [02-cool-pavements-conflicting-evidence.md, 03-passive-survivability-indoor-heat.md, ../methods/01-infrastructure-intervention-card.md, ../../../docs/research/infrastructure.md]
---

# Cool roofs: measured vs modelled

## Evidence split by tag

| Tag | Finding | Place | Source |
|---|---|---|---|
| MODELLED | Annual energy loads down up to 14% (present) and 22% (future) in tropical and subtropical climates; heating penalty in cool/mild climates today | Australian climate zones, residential archetypes | [bamdad2023-cool-roofs-climate-zones] |
| REVIEW (mixed) | Average energy savings 15-35.7% across climate zones; roof surface temperature down 1.4-4.7 °C | global, narrative review, no risk-of-bias assessment | [rawat2022-cool-roof-review] |
| MODELLED | ~0.2-0.6 °C air cooling per 0.10 neighbourhood albedo increase (afternoon, clear-sky summer), strongly model-dependent | 47 higher-quality modelling studies | [krayenhoff2021-cooling-hot-cities-review] |
| MODELLED | City-wide cool roofs offset ~18% of seasonal UHI-related heat mortality (~7% of total heat mortality); ~0.5 °C mean city-centre daytime air cooling (max ~3 °C) in heatwaves; ~25% less UHI-related mortality during a heatwave; commercial/industrial roofs gave over half the benefit | West Midlands, UK (WRF scenarios) | [macintyre2019-cool-roofs-mortality] |
| MODELLED | Cool and green roofs cut surface UHI much more than 2 m air UHI; both raise urban humidity via advection | one heatwave simulation | [li2014-cool-green-roofs] |
| MEASURED | Reflective paint and insulation reduced indoor temperature in slum homes; magnitude not in the record | Ahmedabad, India | [dutta2020-ahmedabad-cool-roofs] |
| PROTOCOL | Cluster RCT under way; no results | Burkina Faso | [bunker2024-burkina-cool-roof-trial] |
| NOT REVIEWED | Field measurements in Florida homes (1997) and California commercial buildings (2005) | Florida; California | [parker1997-florida-roof-reflectance]; [akbari2005-california-cool-roofs] |

Note the two macintyre numbers (~18% seasonal; ~25% during a heatwave) refer to different periods. `infrastructure.md`
quotes both in different places; always name the period.

## Green roofs (for comparison cards)

- ~2.0 °C average **surface** cooling, influenced by substrate water and plant cover [knight2021-urban-greening-review].
- Mean cooling-load reduction ~10% in hot-humid vs ~50% in temperate climates (scoping review, mixed evidence)
  [jamei2023-green-roof-energy]. Weaker where South Florida sits; depends on irrigation.

## What can and cannot be claimed

- MAY: reflective roofs lower roof surface temperatures and usually reduce cooling energy in hot climates
  (`scientific-uncertainty.md` s.3).
- MAY NOT: specific savings percentages for South Florida homes (the Florida field study was not reviewed); city-wide
  mortality reductions as observed facts; surface cooling as air temperature or health benefit (`infrastructure.md`).

## Grading notes (project rule)

Audit grades (`docs/research/audits/intervention-grades-2026-12-10.md`, rows 4a-4e) replace the dossier's "moderate
(building)":
- 4a Roof surface temperature: **Low**, mixed (narrative review of measured and simulated studies), global.
- 4b Indoor air temperature: **Very low**, measured, Ahmedabad informal housing (seriously indirect).
- 4c Building cooling energy: **Low**, **modelled** (Australia; simulation caps at low).
- 4d Neighbourhood 2 m air temperature: **Very low**, **modelled** (Baltimore-Washington, West Midlands UK, global model
  studies).
- 4e Heat-related mortality: **Very low**, **modelled** (West Midlands, UK).
Reading [parker1997-florida-roof-reflectance] in full is the change most likely to raise 4a (audit 4a).

## Limitations

- No measured South Florida cool-roof performance (indoor temperature, energy) has been reviewed; mobile homes and
  affordable housing are a stated gap (`infrastructure.md`, "Research gaps").
- Humidity: modelled roof interventions raise urban humidity [li2014-cool-green-roofs], so heat-index benefits may be smaller
  than air-temperature benefits; not tested in a humid subtropical city.

## How this applies to the Observatory

- Cool-roof cards carry separate rows: roof surface (measured, other climates), building energy (modelled + mixed review),
  indoor temperature (measured, India; Florida not reviewed), city air temperature (modelled), mortality (modelled, UK).
- Highest-value local evidence: obtain and read [parker1997-florida-roof-reflectance] (evidence-librarian).
