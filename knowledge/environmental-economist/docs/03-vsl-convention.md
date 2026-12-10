---
title: The value of a statistical life (VSL) convention
agent: environmental-economist
sources:
  - {url: "https://www.epa.gov/environmental-economics/mortality-risk-valuation", retrieved: "2026-12-10", institution: "U.S. EPA (Mortality Risk Valuation; page modified 2026-11-30 per page metadata)"}
  - id: mcdonald2019-tree-cover-value
  - id: carleton2022-mortality-valuation
summary: Verified on epa.gov this session. EPA's default guidance is a central VSL of $7.4 million in 2006 dollars, updated to the analysis year, applied regardless of age, income or other characteristics until revised guidance is issued. VSL is aggregate willingness to pay for small risk reductions, not the value of a life. We state the value, dollar year, update method and source, and run sensitivity.
related: [docs/01-cba-and-cea.md, docs/05-distributional-weights.md, methods/01-cost-panel-spec.md]
---

# VSL convention

## 1. What EPA says (paraphrased, page retrieved 2026-12-10 via Firecrawl)

- EPA does not place a dollar value on individual lives. It uses estimates of what people are willing to pay for small
  reductions in their risk of dying. Example on the page: 100,000 people each paying $100 for a 1-in-100,000 risk
  reduction sums to $10 million per expected death avoided: the "value of a statistical life".
- **Default:** a central estimate of **$7.4 million (2006 dollars)**, updated to the year of the analysis, used in all
  benefits analyses quantifying mortality risk reduction, regardless of age, income or other population characteristics,
  until revised guidance is available. Earlier values have included $4.6 million (2001$) and an Office of Air and Radiation
  value of $5.5 million (1999$; $6.6 million in 2006$).
- The page also discusses a proposed terminology change to "Value of Mortality Risk" (VMR); the revision's status and any
  numeric value were not read in detail (open-questions.md).

The page does not give the update procedure in the passage read; the inflation index and any income-growth adjustment
used to move $7.4M (2006$) to a current year must come from EPA guidance documents not yet verified. Until then: state
"EPA central VSL $7.4M (2006$), updated to [year] using [index], [source]" and show the 2006-dollar figure alongside.

## 2. Why it matters for heat

- Tree-value studies monetise avoided deaths with a VSL [mcdonald2019-tree-cover-value]; the mortality share of tree value
  falls as AC spreads, so VSL choice and AC context interact.
- Global mortality valuation [carleton2022-mortality-valuation] uses its own valuation and adaptation-cost approach; do not
  mix its outputs with an EPA-VSL calculation.
- Heat deaths skew old; EPA's default applies one value regardless of age. Age-adjusted alternatives (life-years) are a
  value choice; if shown, show the default too.

## 3. Rules for this project

1. State value, dollar year, update method, source on every monetised mortality figure.
2. Sensitivity: at least ±50% or a literature range once verified sources exist; report whether conclusions change.
3. Avoided deaths feeding a VSL must come from a graded effect estimate with interval; a modelled effect is tagged
   "modelled", place stated, graded no higher than low (research-governance.md section 2). Tree mortality inputs
   [mcdonald2019-tree-cover-value] [mcdonald2024-tree-inequality] are audit 2h **very low**, modelled, US national
   (`docs/research/audits/intervention-grades-2026-12-10.md`); a VSL applied to them inherits that grade.
4. Report avoided deaths in natural units beside the dollar value, so readers can apply their own valuation.
5. Never present VSL × deaths as "the cost of heat in Miami-Dade" (no observed Florida dollar costs).

## How this applies to the Observatory

Cost panels default to EPA's convention with the dollar year shown, a sensitivity control, and a natural-units column.
