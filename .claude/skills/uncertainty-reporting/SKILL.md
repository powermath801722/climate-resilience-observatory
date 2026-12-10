---
name: uncertainty-reporting
description: "Attach numeric uncertainty and evidence quality to every number and claim - intervals, model spread, ACS MOE propagation, retrieval error or \"not quantified\" - and show it beside the claim. Apply when writing any figure, layer label or page text."
---

# Uncertainty reporting

## Purpose
Every number the Observatory shows carries five labels, the last of which is uncertainty (docs/research/scientific-uncertainty.md §1).
This skill turns that rule into practice: what kind of uncertainty applies, how to carry it through calculations, and how
to state it in words and on screen.

## When to use
- Writing a claim, chart caption, map legend or "About this layer" panel.
- Deriving an index or ratio from ACS, PLACES or other estimates.
- Reporting climate projections, LST, model estimates or cost figures.
- Reviewing a draft that uses vague words ("likely", "significant", "about") without numbers.

## Inputs
- The source of each number and its data type (observation, reanalysis, satellite retrieval, projection, model estimate,
  survey estimate, official statistic).
- Uncertainty fields from provenance: MOE, CI, model spread, n scenes or pixels (data-quality-and-provenance.md §1).
- The evidence grade and framework for any claim drawn from literature (research-governance.md §2).

## Procedure
1. Fill the five labels: metric, data type, place and scale (weighted or not), time, uncertainty.
2. Pick the uncertainty type that fits:
   - survey estimates: ACS MOE (90%), CV-based suppression above 40% and warning 30-40% (data-quality §5);
   - model-based small-area estimates: PLACES 95% CI, plus "modelled, not observed";
   - regression and epidemiology: 95% CI on the effect size;
   - projections: range across models and scenarios; a single CMIP6 run is not "the forecast" (climate-science.md;
     [hawkins2009-uncertainty], [deser2010-internal-variability]); if a model lacks a variable, report the reduced ensemble size;
   - LST: per-pixel ST uncertainty band and an RMSE of about 2.2-2.3 K at non-urban land sites, urban error not quantified [malakar2018-landsat-lst], clear-sky conditional;
   - costs and present values: discount-rate and VSL sensitivity (economic-evaluation skill);
   - otherwise write "not quantified". Never leave it blank.
3. Propagate, do not drop: ACS MOEs via Census approximation formulas for derived ratios; Monte Carlo for multi-input
   scenarios ([iungman2023-trees-mortality] is the exemplar in research-methodology.md); carry PLACES CIs and CMIP6 spread into derived layers.
4. Put evidence quality next to the claim, not in a footnote: grade, framework, measured or modelled, place and climate.
5. Use numeric ranges rather than vague words (scientific-uncertainty.md §6).
6. When divisions or sources disagree, show both positions and why they differ (research-governance.md §4).

## Quality bar
- No number without its uncertainty or an explicit "not quantified".
- Ranges stated with their meaning (90% MOE, 95% CI, model min-max, scenario spread).
- Point estimates never shown more precisely than their uncertainty allows.
- Modelled figures tagged "modelled" with the place modelled.

## Common failure modes
- ACS MOE dropped when building an index or ranking tracts.
- Single-model, single-member projection shown as a forecast.
- County statistics without a published method shown unlabelled (e.g. "600 excess heat deaths a year" must read "county
  estimate; method not published").
- Global attributable fractions shown as Miami-Dade figures.
- Confidence words used instead of intervals; evidence grade hidden in a methods page.

## Validate
- Every row in `tract_metrics` that is a survey estimate has `moe`; model estimates have `ci_low`/`ci_high`.
- Read the page or claim against scientific-uncertainty.md §1, §2 and §4.
- Statistician signs purely numeric claims; methodology-auditor checks interpretive ones.

## Knowledge
- docs/research/scientific-uncertainty.md
- docs/research/data-quality-and-provenance.md
- docs/research/statistical-methods.md, docs/research/research-methodology.md
- docs/research/climate-science.md (projection uncertainty)
- docs/research-governance.md
- knowledge/climatologist/, knowledge/heat-stress-scientist/, knowledge/urban-climatologist/, knowledge/environmental-justice-researcher/, knowledge/environmental-economist/, knowledge/infrastructure-resilience-engineer/, knowledge/statistician/ (step 8)
