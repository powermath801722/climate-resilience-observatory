---
title: Adaptation-lab cost panel specification (how we show a cost or benefit here)
agent: environmental-economist
sources:
  - id: drupp2018-discounting-disentangled
  - id: mcdonald2024-tree-inequality
  - id: scheier2022-energy-burden-measurement
  - {url: "https://www.epa.gov/environmental-economics/mortality-risk-valuation", retrieved: "2026-12-10", institution: "U.S. EPA"}
summary: "Field-by-field spec for any cost panel: scope block, inputs with provenance and grades, central result with sensitivity grid (rate 1-7%, VSL, effect size), sign-change flag, natural units, distributional table, unvalued list, and required labels. Partly illustrated by examples/tree_programme_pv_discount_sensitivity.py (rate grid, benefits +/-30% at every rate, survival; no VSL axis because its benefit line is a synthetic lump with no VSL basis)."
related: [docs/01-cba-and-cea.md, docs/02-discounting.md, docs/03-vsl-convention.md, docs/05-distributional-weights.md, examples/cost-panel-review.md]
---

# Cost panel specification

## 1. Scope block (always visible)

| Field | Example |
|---|---|
| Option vs comparator | 1,000 street trees vs no programme |
| Place | Tract group or county; "scenario" if not calibrated locally |
| Perspective | Society / county budget / household |
| Horizon | 40 years |
| Price year, real or nominal | 2025 dollars, real |
| Discount rate | 2% central [drupp2018-discounting-disentangled]; slider 1-7% |
| Timing convention | Year-0 flows undiscounted; later flows at end of year, discounted by (1 + r)^t |
| VSL | EPA central $7.4M (2006$), updated to price year by [index] (EPA page, 2026-12-10) |
| Status | "Scenario using modelled inputs" unless effects are measured locally |

## 2. Inputs table

Each input: value, range, unit, source id, data type (measured / modelled / assumed / SYNTHETIC), place the evidence comes
from, evidence grade. Effects from outside Florida carry the place (e.g. "Montreal DiD", "US national model").

## 3. Results

1. NPV and B/C at the central rate; for CEA, cost per unit outcome.
2. Sensitivity grid: rate {1..7%} × effect size {low, central, high} × VSL {−50%, central, +50%} (or verified range).
3. **Sign-change flag:** if NPV changes sign anywhere in the grid, the headline reads "Result depends on assumptions"
   with the break-even rate or effect size.
4. Natural units beside dollars (deaths avoided, ED visits avoided, kWh) with intervals.
5. Distributional table by income and composition groups (docs/05); weighted view optional.
6. "Not valued" list (docs/01 section 4).

## 4. Labels and prohibitions

- Required: "Modelled scenario, not an observed cost for [county]." (No observed Florida heat costs exist.)
- Required where trees are involved: "Benefits vary by neighbourhood; in many places costs exceed modelled benefits"
  [mcdonald2024-tree-inequality]; "hurricane losses to canopy not included" unless modelled.
- Forbidden: a single NPV without rate; "pays back everywhere"; household-level energy-burden statements
  [scheier2022-energy-burden-measurement]; cooling-centre cost-effectiveness claims (no evidence).

## 5. Review

Statistician (numbers, sensitivity code), policy-programme-researcher (domain), methodology-auditor (intervention claims),
via the orchestrator.
