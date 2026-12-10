---
title: Distribution and distributional (equity) weights in heat-adaptation appraisal
agent: environmental-economist
sources:
  - id: carleton2022-mortality-valuation
  - id: mcdonald2024-tree-inequality
  - id: schmeltz2016-hri-hospitalization-costs
  - id: ipcc2023-ar6-wg2-ch6-cities
  - id: scheier2022-energy-burden-measurement
  - {url: "https://www.epa.gov/environmental-economics/mortality-risk-valuation", retrieved: "2026-12-10", institution: "U.S. EPA"}
summary: WTP-based CBA weights everyone's dollars equally, so benefits to richer groups count more; the evidence says heat damages and adaptation benefits fall unequally. We always show a distributional table; weighted results are an optional, labelled view with the unweighted result beside them. No verified source for specific weight values exists in the bibliography.
related: [docs/01-cba-and-cea.md, docs/03-vsl-convention.md, methods/01-cost-panel-spec.md]
---

# Distribution and distributional weights

## 1. The problem

Standard CBA sums willingness to pay; WTP rises with income, so an unweighted sum gives more weight to benefits for richer
people (environmental-economics.md "Valuation limits"). EPA's default VSL deliberately applies one value regardless of
income (EPA page, retrieved 2026-12-10), which removes one source of income bias for mortality but not for other benefits
(property, energy, comfort).

Evidence that distribution matters for heat: climate damages and adaptation benefits fall unequally across income and race
[carleton2022-mortality-valuation] [ipcc2023-ar6-wg2-ch6-cities]; tree cooling benefits are smaller in POC neighbourhoods
and planting ROI is higher in low-canopy areas [mcdonald2024-tree-inequality]; mean HRI hospitalisation costs were higher for
racial and ethnic minorities [schmeltz2016-hri-hospitalization-costs]; energy poverty is concentrated among Black, Hispanic
and Native American households [scheier2022-energy-burden-measurement].

## 2. What we always do (no weights needed)

A **distributional table** beside every aggregate: costs and benefits by income group (e.g. tract income quintile) and by
race/ethnicity composition group, in natural units and dollars, with the area-level caveat. This answers "who pays, who
benefits" without any value judgement about weights.

## 3. Distributional weights (optional view)

- Idea: multiply each group's net benefit by a weight that is higher for lower-income groups, commonly of the form
  (reference income / group income)^η, where η expresses aversion to inequality. **This functional form and any η value
  are not sourced in the bibliography**; treat them as unverified until the evidence librarian adds a government or
  peer-reviewed source (open-questions.md).
- If shown: state the formula, η, the income measure and reference; show unweighted and weighted results side by side;
  let users set η = 0 (unweighted). Weights are a value judgement for the owner and users, not a finding.
- Do not double-count: if benefits are already in natural units by group (e.g. avoided ED visits), weighting dollars and
  also highlighting group shares can exaggerate the equity case.

## Limitations

No source in the bibliography gives recommended weight values or government guidance on distributional weighting.

## How this applies to the Observatory

Cost panels always show the distributional table; weighted NPV is an opt-in view with η visible and the unweighted NPV
beside it (economic-evaluation skill step 5).
