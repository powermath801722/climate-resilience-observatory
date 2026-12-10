---
name: economic-evaluation
description: "Build and review cost-benefit and cost-effectiveness analyses of heat adaptation with discount-rate sensitivity, a stated VSL, energy-burden measures and distributional weights. Apply to any dollar figure, payback or cost panel."
---

# Economic evaluation

## Purpose
Value heat costs and adaptation options (trees, cool roofs, AC access, cooling centres, heat action plans) transparently:
every present value shows its discount rate, every avoided death shows the VSL used, and the distribution of costs and
benefits is visible. Grounded in docs/research/environmental-economics.md.

## When to use
- Cost panels in the adaptation lab; any payback, ROI, NPV or cost-per-outcome figure.
- Energy-burden or AC-access analyses by tract.
- Reviewing literature cost figures before they appear in the app.
- Proposing an equity-weighted cost-benefit tool (a listed research gap).

## Inputs
- A defined option, comparator, time horizon, perspective and population.
- Effect estimates with grades and measured/modelled tags (evidence-grading, causal-inference skills).
- Cost and benefit inputs with source, year and currency base; area-level energy data (DOE LEAD, EIA RECS, AHS are listed
  but unverified/not loaded: environmental-economics.md "Relevant datasets").

## Procedure
1. Write the scope: perspective, horizon, discount rate, price year, outcomes valued and outcomes left unvalued.
2. Discounting: run a central case and a sensitivity range. The dossier cites a median risk-free SDR of 2% as broadly
   acceptable [drupp2018-discounting-disentangled] and notes multi-decade results such as canopy can change sign across plausible rates. Show the
   rate on screen and let users vary it.
3. Mortality valuation: state the VSL value, its source and year; it is a convention, not a measurement [mcdonald2019-tree-cover-value].
   Run sensitivity on it. The value of trees for avoided deaths has fallen as AC spread.
4. Energy burden: share of household income on home energy; >6% is a convention, not a physiological limit [scheier2022-energy-burden-measurement].
   Distinguish energy insecurity from not owning AC. Tract values are area-level and modelled.
5. Distribution: report who bears costs and who gets benefits by income and race/ethnicity groups; if using distributional
   weights, state them and show unweighted results too. VSL/WTP monetisation hides distribution.
6. Effects: use measured effects where they exist; tag modelled effects "modelled" with place, graded no higher than low.
   Cooling centres have no cost-effectiveness evidence (very low); HAP evidence is Montreal DiD and Ahmedabad pre/post.
7. Present results as ranges across the sensitivity grid, with the inputs that drive them.

## Quality bar
- Discount rate, VSL, price year and horizon visible next to every result.
- Sensitivity on discount rate and VSL at minimum; results that flip sign are reported as such.
- Florida dollar costs of heat never presented as observed (none exist; scientific-uncertainty.md §4).
- Distributional table beside the aggregate.

## Common failure modes
- A single NPV with a hidden discount rate.
- Global or national modelled figures (labour hours, GDP shares, US tree values) relabelled as pilot-county costs.
- "Trees or cool roofs pay back everywhere": depends on place, discount rate and VSL [mcdonald2024-tree-inequality].
- Tract energy-burden or AC probability applied to a specific household (ecological fallacy).
- Causal benefits read off cross-sectional overlays; Florida workplace-law claims taken from commentary rather than statute.

## Validate
- Script with saved output reproduces the sensitivity grid (reproducible-research skill).
- Check every dollar figure against environmental-economics.md "May NOT claim".
- Statistician reviews the numbers; policy-programme-researcher is the domain peer; methodology-auditor audits intervention claims.

## Knowledge
- docs/research/environmental-economics.md
- docs/research/environmental-justice.md (distribution), docs/research/public-health.md (effect estimates)
- docs/research/scientific-uncertainty.md, docs/research-governance.md
- docs/research/research-gaps.md (AC and energy burden by tract)
- knowledge/environmental-economist/ (step 8)
