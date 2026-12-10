---
title: Cost-benefit and cost-effectiveness analysis of heat adaptation
agent: environmental-economist
sources:
  - id: mcdonald2019-tree-cover-value
  - id: mcdonald2024-tree-inequality
  - id: hess2018-ahmedabad-hap
  - id: benmarhnia2016-montreal-hap
  - id: wondmagegn2019-healthcare-costs-heat
  - id: carleton2022-mortality-valuation
  - id: barreca2016-ac-mortality-decline
  - id: jones2023-phoenix-energy-burden
  - id: sampson2013-cooling-behaviors
  - {url: "https://www.epa.gov/environmental-economics/mortality-risk-valuation", retrieved: "2026-12-10", institution: "U.S. EPA"}
summary: "CBA monetises all outcomes and asks whether benefits exceed costs; CEA keeps health outcomes in natural units and asks cost per unit outcome. In heat adaptation the binding constraint is the effect estimate, not the arithmetic: most effects are modelled, single-site, or absent."
related: [docs/02-discounting.md, docs/03-vsl-convention.md, docs/05-distributional-weights.md, methods/01-cost-panel-spec.md]
---

# CBA and CEA

## 1. Definitions as used here

- **Cost-benefit analysis (CBA):** all costs and benefits in money, discounted to a present value; reports NPV and B/C
  ratio. Benefit-cost analysis compares total willingness to pay for risk reductions with the costs people bear (EPA
  mortality-risk-valuation page, retrieved 2026-12-10).
- **Cost-effectiveness analysis (CEA):** costs in money, outcomes in natural units (heat-illness ED visits avoided,
  deaths avoided, person-hours of cooling access); reports cost per unit outcome, or an incremental ratio between options.
  CEA avoids a VSL but cannot say whether an option is worth doing at all, only which is cheaper per outcome.
- Both need: option and comparator, perspective (county budget, society, household), horizon, price year, discount rate,
  outcomes valued, outcomes left unvalued (economic-evaluation skill step 1).

## 2. Which fits which question

| Question | Method | Binding problem |
|---|---|---|
| Is a tree programme worth it? | CBA (multi-benefit, long-lived) | Benefits are modelled; sign depends on place, rate and VSL [mcdonald2024-tree-inequality]; tree mortality inputs are audit 2h **very low** (modelled, US national) |
| Cheapest way to reduce heat-illness visits among people without AC: cooling centres vs AC vouchers vs outreach? | CEA | No quantitative effectiveness evidence for cooling centres [sampson2013-cooling-behaviors] (environmental-economics.md) |
| Value of a heat action plan | CBA or CEA | Effects: Montreal DiD [benmarhnia2016-montreal-hap], Ahmedabad pre/post [hess2018-ahmedabad-hap]: audit 6a **Low**, measured, Montreal (humid continental) and Ahmedabad (hot semi-arid), contested; Miami-Dade plan outcomes not evaluated (audit 6b); transfer to Florida unknown |
| AC subsidy / efficiency upgrades | CEA (energy burden, health) | AC associated with lower heat mortality: audit 1a **Low** (individual home AC, measured, mostly US and European temperate cities); share of the historical US decline explained by AC **very low** (audit 1c, ecological; USA 1900-2004) [barreca2016-ac-mortality-decline]; AC access or subsidy programmes in South Florida: **no outcome evidence** (audit 1d); upgrade savings modelled [jones2023-phoenix-energy-burden] |

Grades in this table are from the methodology audit (`docs/research/audits/intervention-grades-2026-12-10.md`, rows cited as "audit NN").

## 3. Evidence that exists for valuation inputs

- **Trees:** current US tree cover avoids an estimated 245-346 deaths a year; avoided mortality, morbidity and electricity
  worth US$1.3-2.9 billion a year ($21-49 per capita), with the mortality value falling as AC spread
  [mcdonald2019-tree-cover-value]. An ambitious programme could yield about US$9.6 billion a year in total benefits, but
  in many neighbourhoods planting and maintenance costs exceed benefits, except low-canopy (often majority POC) areas
  [mcdonald2024-tree-inequality]. All modelled; neither captures hurricane risk to South Florida canopy.
- **Healthcare costs:** no study estimated a temperature-cost exposure-response function [wondmagegn2019-healthcare-costs-heat].
- **Mortality valuation including adaptation costs:** about 3.2% of global GDP in 2100 under high emissions
  [carleton2022-mortality-valuation] (global, modelled; never a county figure).

## 4. What is often left unvalued (list it on every panel)

Distribution across groups; non-fatal illness not reaching hospitals; lost wages; learning; comfort and sleep; energy
burden borne by households; outage risk; displacement risk from greening (environmental-justice-researcher).

## How this applies to the Observatory

Cost panels are scenario tools: synthetic or literature-based inputs, labelled "modelled", with the effect evidence grade
beside the result and the sensitivity range visible (methods/01). No Florida dollar costs of heat are presented as observed
(scientific-uncertainty.md section 4).
