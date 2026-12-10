---
title: How we present projections as multi-model, multi-scenario ranges
agent: climatologist
sources:
  - {id: "hawkins2009-uncertainty"}
  - {id: "deser2010-internal-variability"}
  - {id: "thrasher2022-nex-gddp-cmip6"}
  - {id: "hausfather2022-hot-models"}
  - {id: "riahi2017-ssps"}
summary: The projection presentation spec for the climate dashboard - change versus each model's own history, per-scenario median and spread with ensemble size, labelled "projection"; demonstrated on synthetic numbers in examples/multimodel_range_synthetic.py.
related: [knowledge/climatologist/docs/03-cmip6-scenarios-ensembles-downscaling.md, .claude/skills/uncertainty-reporting/SKILL.md, .claude/skills/accessible-visualization/SKILL.md]
---

# Presenting projection ranges

## Procedure

1. **Ensemble**: list every model with the variable for each scenario (NEX-GDDP-CMIP6: up to 35 models, 4 SSPs
   [thrasher2022-nex-gddp-cmip6]). Record dropped models and the final n per scenario.
2. **Periods**: model historical baseline (state it; 1995-2014 if aligning with AR6 Ch. 4, or 1991-2020 to align with normals)
   and a future window of at least 20 years. One decade (as in the Open-Meteo sample) carries more sampling noise than 20 years
   (statistical reasoning: the variance of a mean falls with more years; not a finding of a cited source). For the size of
   internal variability itself see [deser2010-internal-variability].
3. **Change per model** = model future minus the same model's historical. Optionally add the change to an observed baseline
   ("delta method") and label it so; never difference a model future against ERA5 directly. The synthetic example shows a
   15.0 days/yr error from doing so for a model with a +15 synthetic bias.
4. **Summarise per scenario**: n, median, min-max; P10-P90 only when n >= 5. Show scenarios side by side, never averaged
   together (SSPs carry no probabilities [riahi2017-ssps]).
5. **Hot-model check**: report the range with and without models flagged as running hot, or use global-warming levels
   [hausfather2022-hot-models] (the weighting choice is an open question for the owner and statistician).
6. **Wording**: "Projection (statistically downscaled CMIP6, 0.25 deg grid cell), change in [metric] [future] vs [baseline]:
   median X, range Y to Z across N models, scenario S. Not a forecast." Every value also carries the five labels.
7. **Chart**: range bars or fan per scenario with the median marked, n printed, and a data table beside it
   (`accessible-visualization` skill). No single line labelled "Miami in 2050".

## Checks before review

- Synthetic or illustrative values are visibly labelled.
- The ensemble list and scenario list appear in the provenance sidecar.
- Reviewers: Leila (heat-stress-scientist), Theo (statistician), Ingrid (methodology-auditor).
