---
title: FEMA National Risk Index (heat wave) - method and limits; compound hazards for South Florida
agent: infrastructure-resilience-engineer
sources:
  - {url: "https://www.fema.gov/sites/default/files/documents/fema_national-risk-index_technical-documentation.pdf", retrieved: "2026-12-10", institution: "FEMA (National Risk Index Technical Documentation, v1.20, December 2025; sections 3 and 12 read)"}
  - {url: "https://www.fema.gov/flood-maps/products-tools/national-risk-index", retrieved: "2026-12-10", institution: "FEMA"}
  - id: zuzak2022-nri
  - id: fema-nri-dataverse-v1190
  - id: fema-nri-techdoc
  - id: chakraborty2024-nri
  - id: meng2025-helene
  - id: beccari2016-indicators
  - id: rufat2019-social-vulnerability-validity
  - id: tate2012-svi-uncertainty
  - id: ipcc2023-wg2-ch1
  - id: simpson2021-complexrisk
  - id: ruane2022-cid
  - id: jane2020-compoundflood
  - id: raymond2020-humid-heat-emergence
summary: NRI heat-wave risk is a monetised, relative national percentile built from NWS heat warnings/advisories (event-days), SHELDUS county losses and CDC mortality; scores are not probabilities, the heat-wave record is inconsistent across forecast offices by design, and compound heat-outage risk is not in the NRI at all.
related: [04-grid-peak-demand-outage-risk.md, 05-irma-nursing-homes.md, ../methods/02-compound-heat-outage-layer-spec.md, ../../../docs/research/risk-and-resilience.md]
---

# FEMA NRI heat wave and compound hazards

## Status of the documentation

`risk-and-resilience.md` (and `fema-nri-techdoc` in the bibliography, `x-verified: unverified`) could not reach FEMA. In this
session the **v1.20 technical documentation (December 2025)** was fetched from fema.gov (URL above, via Firecrawl scrape on
2026-12-10) and sections 3 and 12 were read. The FEMA overview page (also fetched) says v1.20 data are served through the
Resilience Analysis and Planning Tool (RAPT) and OpenFEMA, and that the former NRI web application is no longer available.
The bibliography record for the archived v1.19.0 dataset [fema-nri-dataverse-v1190] is therefore one release behind.
The old `hazards.fema.gov/nri/...` host now redirects to a FEMA RAPT page (observed 2026-12-10).

## How NRI scores are defined (technical documentation, section 3)

- **Values** for Risk and Expected Annual Loss (EAL) are dollars: average economic loss from natural hazards per year.
- EAL = exposure (value of population, buildings, agriculture) x annualized frequency x historic loss ratio
  (also [zuzak2022-nri]).
- Risk Value = EAL x a Community Risk Factor that scales up communities with higher Social Vulnerability and/or lower
  Community Resilience.
- **Scores** are national percentile rankings among communities at the same level (county or tract), 0-100. The document
  stresses that scores are "national percentiles, not absolute measurements" and can change because other communities
  change. **Ratings** are quintiles (Very Low to Very High).

## Heat wave component (technical documentation, section 12)

- Definition used: a period of abnormally hot and unusually humid weather, typically two or more days, with heat
  classification **set by each local NWS forecast office**.
- Occurrence data: archived NWS alerts from the Iowa Environmental Mesonet; only **Warnings and Advisories** for
  "Excessive Heat" or "Heat" count (watches excluded). Alert polygons are re-sourced to NWS public forecast zones or county
  boundaries; historical zone shapes are not archived, so simplified shapes are used where needed.
- Unit: **event-days** (a day counts if the alert covers >= 6 hours of it, with rules for shorter spans). Annualized
  frequency = event-days intersecting a Census block / period of record (19.0 years), then area-weighted to tract and county.
- Losses: SHELDUS county-level losses (events 1996-2023; perils "Heat" and "Heat Wave"), supplemented by CDC Compressed
  Mortality data for fatalities; consequence types building, population and agriculture; Bayesian-adjusted historic loss
  ratios; exposure from Hazus 6.0.
- FEMA's own stated limitations (section 12.8):
  - warnings and advisories use regionally determined thresholds, so the record of dangerous heat is **inconsistent across
    offices** (the document gives Florida vs Alaska as the example);
  - CDC mortality is suppressed where there are fewer than 10 fatalities and is by residence, not place of death;
  - no adequate injury data, so injuries share the fatality loss ratio;
  - only underlying (not contributing) causes of death are used.

## Consequences for the pilot (our reasoning, not FEMA's)

- NWS Miami lowered heat-alert criteria for Miami-Dade (2023) and Broward (2024) but not Palm Beach
  (`literature-review.md`, citing [nws-mfl2024-heat-criteria]; URL verified, record read 2026-12-10). Because NRI frequency counts
  advisories and warnings, a change in criteria could change counted event-days without any change in weather. Whether
  v1.20's period of record includes those years in a way that matters is **unverified**.
- Heat-wave EAL is dollars of expected loss, not deaths or ED visits; it is not interchangeable with epidemiological burden
  (`risk-and-resilience.md`).
- Scores are tract- or county-relative percentiles; never present them as a probability of harm or as describing a
  resident (`scientific-uncertainty.md` s.4).
- Index construction choices drive results; only 19% of 106 disaster-index methods ran any sensitivity analysis
  [beccari2016-indicators]; validity depends on the outcome predicted [rufat2019-social-vulnerability-validity;
  meng2025-helene]. Index uncertainty reference [tate2012-svi-uncertainty] was not reviewed.
- Applied use: NRI heat-wave frequency and EAL are higher in tracts with larger Hispanic and American Indian shares
  [chakraborty2024-nri] - this is an association with modelled hazard/loss, not observed health outcomes.

## Compound hazards relevant to South Florida

| Compound | Evidence | Source |
|---|---|---|
| Heat + power outage | Florida nursing homes after Irma (measured); heat + blackout scenarios (modelled, other cities) | docs/04, docs/05 |
| Heat + humidity | 35 °C wet-bulb reported at some coastal subtropical stations (35 °C is not a survival threshold; harm begins far lower, and Miami conditions are far below it: `atmospheric-science.md`, `risk-and-resilience.md`); extreme humid heat more than doubled since 1979; reanalysis underestimates peaks | [raymond2020-humid-heat-emergence] |
| Rain + ocean level + groundwater (flooding) | dependence among drivers in Miami-Dade; designs highly sensitive to sea-level rise projection | [jane2020-compoundflood] |
| Cascading / complex risk | total risk can differ from the sum of individual risks; responses can create risk | [ipcc2023-wg2-ch1; simpson2021-complexrisk] |
| Framing | climatic impact-drivers are neutral until combined with exposure and vulnerability | [ruane2022-cid] |

The NRI treats its 18 hazards separately (hurricane wind is separate from flooding, per section 13 of the technical
documentation). It contains no compound heat-after-hurricane or heat-plus-outage component.

## How this applies to the Observatory

- The app may show NRI heat-wave values as "FEMA's relative, monetised estimate (v1.20), percentile among US tracts", with
  link and version, beside, never merged into, the Observatory's own hazard layers.
- The infrastructure engineer supplies hazard and outage components; the environmental-justice researcher owns index
  design (`.claude/agents/infrastructure-resilience-engineer.md`).
- Ask the evidence librarian to update `fema-nri-techdoc` to the fema.gov PDF URL and to add a v1.20 dataset record
  (open-questions.md).
