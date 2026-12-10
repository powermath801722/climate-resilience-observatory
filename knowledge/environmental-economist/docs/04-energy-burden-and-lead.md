---
title: Energy burden, cooling poverty and the DOE LEAD tool
agent: environmental-economist
sources:
  - id: scheier2022-energy-burden-measurement
  - id: jones2023-phoenix-energy-burden
  - id: romitti2022-ac-inequality
  - id: doe-lead-tool
  - id: eia-recs
  - id: census-ahs
  - {url: "https://www.energy.gov/scep/slsc/lead-tool", retrieved: "2026-12-10", institution: "U.S. DOE (redirects to https://www.energy.gov/cmei/scep/slsc/lead-tool; page modified 2 June 2025; body text did not render in the fetch)"}
summary: Energy burden = share of household income spent on home energy; >6% is a convention for "energy poverty", not a physiological limit. LEAD provides modelled area-level burden; its page exists (fetched 2026-12-10) but its definitions, income brackets and vintage were not readable and remain unverified. Area burden never describes a household.
related: [docs/05-distributional-weights.md, methods/01-cost-panel-spec.md, docs/research/environmental-economics.md]
---

# Energy burden and LEAD

## 1. Definitions (from the bibliography)

- **Energy burden:** share of household income spent on home energy; above 6% is the usual US "energy poverty"
  convention [scheier2022-energy-burden-measurement]. About 16% of US households are energy-poor by that measure; more than
  5.2 million households above the federal poverty line face energy poverty, disproportionately Black, Hispanic and Native
  American households [scheier2022-energy-burden-measurement]. The estimates rely on modelled expenditure, not bills.
- **Energy insecurity / cooling poverty:** cannot meet cooling needs safely because of cost, equipment or housing; distinct
  from not owning AC [jones2023-phoenix-energy-burden] [romitti2022-ac-inequality]. In South Florida, near-universal but
  unequally affordable AC makes this distinction central (environmental-economics.md scope).
- **AC access:** tract-level AC is lower in urban cores, correlating with social vulnerability and surface UHI
  [romitti2022-ac-inequality] (modelled probabilities, area level).

## 2. DOE LEAD tool: what was and was not verified

- The bibliography describes LEAD as modelled tract-level energy burden by income bracket and housing type, not billing
  data, and marks it **unverified** [doe-lead-tool].
- On 2026-12-10 the DOE page was fetched via Firecrawl: it exists (title "LEAD Tool", redirected to
  `/cmei/scep/slsc/lead-tool`, modified 2 June 2025; description: helps users understand low-income household and energy
  characteristics). **The body text did not render**, so the following remain unverified: the exact energy-burden formula,
  income bracket definitions (AMI or FPL categories), data vintage, geography levels, download terms.
- Do not state LEAD definitions in app text until a readable source (LEAD documentation or the OpenEI data page) is
  verified (open-questions.md).

## 3. Measurement cautions

- Modelled burden is an area estimate; never "this household is energy-poor" (ecological fallacy; environmental-economics.md
  "May NOT claim").
- Annual burden vs daily heat risk: temporal mismatch.
- Low burden can mean under-consumption (households not running AC to save money), which the ratio hides; pair burden with
  AC access and, when available, outage exposure (research-gaps.md Tier 2).
- RECS [eia-recs] and AHS [census-ahs] could supply AC prevalence for Florida/Miami but are unverified and not loaded.

## How this applies to the Observatory

An energy-burden layer, once verified, is shown as "modelled average share of income on home energy, [income group],
[vintage]; 6% is a convention", beside AC probability, labelled area-level, with no household inference.
