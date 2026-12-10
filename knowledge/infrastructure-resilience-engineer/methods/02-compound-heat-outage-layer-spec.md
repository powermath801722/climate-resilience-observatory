---
title: Spec - compound heat + power-outage component for the Observatory
agent: infrastructure-resilience-engineer
sources:
  - id: do2023-power-outages-vulnerability
  - id: mcbrien2026-poweroutage
  - id: skarha2021-irma-nursing-homes-power
  - id: stone2023-blackouts-mortality
  - id: ornl-eagle-i
  - id: casey2020-power-outages-review
  - id: romitti2022-ac-inequality
summary: Specification (not built) for a hazard-and-outage component supplied to the vulnerability work - separate layers for heat hazard, observed outage history and facility locations, kept unmerged, labelled by data type, with no risk score for individuals or facilities.
related: [../docs/04-grid-peak-demand-outage-risk.md, ../docs/05-irma-nursing-homes.md, ../docs/06-fema-nri-and-compound-hazards.md, ../../../docs/research/risk-and-resilience.md]
---

# Spec: compound heat + outage component

Status: specification only; no data pulled. Index design belongs to the environmental-justice researcher; this component
supplies inputs. Pipeline work goes to the data-pipeline engineer (ADR-0002: heavy processing in GitHub Actions).

## 1. Principle: show layers, do not multiply them into one score

`risk-and-resilience.md` research gap: "combine outage data, heat and facility locations as a compound-risk layer" while
keeping hazards distinct. Risk = hazard x exposure x vulnerability must be shown layer by layer
(`scientific-uncertainty.md` s.2). This spec therefore delivers three aligned layers and a co-occurrence count, not an index.

## 2. Layers

| Layer | Content | Data type | Unit | Source status |
|---|---|---|---|---|
| A. Heat hazard days | days per year meeting a stated heat-index or NWS-alert criterion | station observation / reanalysis (heat-stress scientist decides metric) | county or grid cell | to be specified |
| B. Outage history | customer-hours out; count of 8+ hour outage-days | official statistic (utility/DOE) | county (likely the finest available) | EAGLE-I [ornl-eagle-i] access unverified; county-level as in [do2023-power-outages-vulnerability; mcbrien2026-poweroutage] |
| C. Co-occurrence | count of days with both A and B (8+ h outage) | derived | county | derived from A and B |
| D. Facility locations | nursing homes, assisted living, dialysis (points) | official register | point | source not identified; must be public and verified |
| E. AC prevalence (context) | modelled tract AC probability | model estimate | tract | [romitti2022-ac-inequality] method; dataset not verified |

## 3. Rules

- Outage exposure is county-level; do not downscale it to tracts by area weighting and present the result as tract
  outage risk (ecological and MAUP problems).
- Facility points carry location only. No facility receives a risk score; area data say nothing about a given building
  (`infrastructure.md`, May NOT).
- Modelled blackout scenarios [stone2023-blackouts-mortality] may be shown only as "modelled, Atlanta/Detroit/Phoenix",
  never re-scaled to South Florida.
- The Irma association [skarha2021-irma-nursing-homes-power] may be shown as context text, with OR, CI, design and
  selection caveat.
- Health outcomes (ESSENCE, vital statistics) are out of scope unless a data-use agreement exists (health-data-governance
  skill; environmental epidemiologist).

## 4. Heat-after-hurricane indicator (research idea, `risk-and-resilience.md` gaps)

Post-landfall view combining (a) expected outage duration and (b) forecast heat index. Both inputs are forecasts or
estimates; the indicator would be a **scenario**, labelled as such, and needs the heat-stress scientist for (b). No
outage-duration forecast source has been identified or verified.

## 5. Validation

- Outage data: compare county customer-hours against the descriptive national pattern in
  [do2023-power-outages-vulnerability] for plausibility only.
- Exposure assessment in outage-health studies is basic [casey2020-power-outages-review]; any later health linkage must
  state the exposure definition.

## 6. Open items

Data source and licence for outages (B) and facilities (D); outage definition (customers vs share of customers; the
>=1% of customers in 8+ hour outages definition from [mcbrien2026-poweroutage] is a candidate); heat criterion for A.
