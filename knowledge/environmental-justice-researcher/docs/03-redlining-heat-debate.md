---
title: The redlining-heat debate (Fishback vs Aaronson) and what heat studies can claim
agent: environmental-justice-researcher
sources:
  - id: hoffman2020-redlining-heat
  - id: wilson2020-redlining-heat-management
  - id: locke2021-redlining-canopy
  - id: li2021-redlining-heat-ed
  - id: aaronson2021-holc-maps-effects
  - id: fishback2024-fha-redlining
  - id: swope2022-redlining-scoping-review
  - id: lee2022-redlining-meta-analysis
  - id: manware2022-us-hvi-holc-cejst
summary: HOLC grade D is robustly associated with higher LST and lower canopy today; whether HOLC maps caused anything is contested in economic history (Aaronson et al. yes for housing outcomes; Fishback et al. little effect on lending, FHA mattered more). Neither studies heat. The Observatory describes HOLC grade as a marker of structural disinvestment, never as a cause.
related: [examples/claim-card-redlining-heat.md, docs/research/environmental-justice.md, .claude/skills/causal-inference/SKILL.md]
---

# The redlining-heat debate

## 1. The association (robust)

- Formerly redlined (D-grade) areas have higher summer LST than non-redlined neighbours in 94% of 108 urban areas, about
  2.6 °C on average and up to 7 °C [hoffman2020-redlining-heat]. Metric: **LST**, satellite retrieval, clear-sky summer.
- Same direction in Baltimore, Dallas and Kansas City, with the explicit caution that LST and air temperature are not
  equivalent [wilson2020-redlining-heat-management].
- D-graded areas average about 23% canopy vs about 43% in A-graded areas across 37 metros [locke2021-redlining-canopy].
- In 11 Texas cities, zip codes with more redlined area had higher LST and, after adjusting for social vulnerability,
  slightly higher heat-related ED rates [li2021-redlining-heat-ed] (zip-code scale, small effects).
- A PCA HVI rises from HOLC A to D [manware2022-us-hvi-holc-cejst].

## 2. The causal question (contested), and the two economic-history positions

| | Aaronson, Hartley & Mazumder 2021 [aaronson2021-holc-maps-effects] | Fishback et al. 2024 [fishback2024-fha-redlining] |
|---|---|---|
| Claim | HOLC maps had lasting effects: lower homeownership, house values and rents, more segregation in later decades | FHA excluded low-income urban neighbourhoods *before* HOLC maps existed; HOLC itself lent broadly in such areas; HOLC maps had little effect on the geographic distribution of either programme's lending |
| Design | Quasi-experimental: boundary design, propensity scores, population-cutoff comparison | Historical lending records of both programmes |
| Outcome | Housing and segregation | Lending |
| Limits | Effects estimated near boundaries; outcomes not heat | Lending, not environmental outcomes; contested by other historians |

What the disagreement means for us:

1. If Fishback et al. are right, HOLC grades largely *recorded* pre-existing conditions (older, denser housing, industrial
   proximity, existing Black neighbourhoods) and federal mortgage insurance (FHA) was the more consequential channel. The
   HOLC-heat association would then reflect what HOLC graders saw, not what the maps did.
2. If Aaronson et al. are right, the maps (or what they represent) had causal effects on housing outcomes near boundaries;
   a heat effect would still require a further causal chain (disinvestment → land cover → LST) that no heat study has
   estimated with a design that accounts for 1930s conditions.
3. **Neither paper studies heat.** The heat studies are cross-sectional comparisons of present-day LST by grade
   [hoffman2020-redlining-heat]; they do not condition on 1930s land cover or housing age.

## 3. Synthesis evidence

- A scoping review found near-universal associations between redlining and health-relevant outcomes, with heterogeneous
  designs that preclude comparison, and explicitly weighed the evidence on causality [swope2022-redlining-scoping-review].
- A systematic review/meta-analysis of 12 studies found only **one** heat-outcome study [lee2022-redlining-meta-analysis].
  The heat-health evidence for redlining is thin.

## 4. Coverage limits

HOLC maps exist for about 200 cities and cover only older cores (environmental-justice.md, "Methods and measurement
limits"). Whether HOLC maps exist for Miami and how much of the present tract map they cover was not verified this
session (see open-questions.md). HOLC polygons do not align with tracts; areal interpolation adds error.

## Limitations

Findings for both economics papers come from bibliography abstracts and records, not full texts. Other historians'
critiques of Fishback et al. are noted in the bibliography record but were not read.

## How this applies to the Observatory

- Allowed: "Formerly redlined areas are, on average, hotter (satellite surface temperature) and less treed today in most
  US cities studied" with [hoffman2020-redlining-heat] [locke2021-redlining-canopy].
- Required wording for the cause question: "Whether the 1930s maps caused these differences is debated; HOLC grade is
  shown as a marker of structural disinvestment, not an estimated cause." Cite both positions.
- Forbidden: "redlining caused" a measured temperature difference (scientific-uncertainty.md section 4); "directly
  responsible"; any LST gap presented as an air-temperature or health gap.
- See the illustrative claim card in `examples/claim-card-redlining-heat.md`.
