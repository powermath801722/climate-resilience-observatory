---
title: CMIP6 scenarios, multi-model ranges versus single runs, and downscaling limits (NEX-GDDP-CMIP6)
agent: climatologist
sources:
  - {id: "eyring2016-cmip6-design"}
  - {id: "oneill2016-scenariomip"}
  - {id: "riahi2017-ssps"}
  - {id: "haarsma2016-highresmip"}
  - {id: "hawkins2009-uncertainty"}
  - {id: "deser2010-internal-variability"}
  - {id: "hausfather2022-hot-models"}
  - {id: "vautard2023-europe-heat-faster"}
  - {id: "thrasher2022-nex-gddp-cmip6"}
  - {id: "openmeteo-climate-api"}
  - {id: "ipcc2023-ar6-wg1-ch4"}
summary: Projections are model simulations under scenarios, never forecasts; one model or one member is an illustration. NEX-GDDP-CMIP6 gives 35 models x 4 SSPs at 0.25 deg with statistical bias correction that cannot resolve urban heat.
related: [docs/research/climate-science.md, knowledge/climatologist/methods/02-presenting-projection-ranges.md, knowledge/climatologist/examples/multimodel_range_synthetic.py]
---

# CMIP6, scenarios, ensembles and downscaling

## Building blocks

- **CMIP6** coordinates historical and future experiments across modelling centres [eyring2016-cmip6-design].
- **ScenarioMIP** defines the future scenarios [oneill2016-scenariomip] on the **Shared Socioeconomic Pathways**, narratives
  combined with forcing levels; they carry **no probabilities** [riahi2017-ssps]. Never call SSP5-8.5 "business as usual"
  or "most likely" without a source that says so (none in our bibliography does).
- **HighResMIP** runs global models at >= 50 km atmospheric resolution [haarsma2016-highresmip]. The Open-Meteo Climate API
  serves 7 HighResMIP models, dates only to 2050-12-31 (a 2041-2060 request returned "Invalid date"), no scenario choice, and
  its forcing scenario and any bias correction were **not confirmed** [openmeteo-climate-api] (climate-science.md caveat 5).

## Why ranges, not runs

Projection uncertainty has three sources: internal variability, model uncertainty, scenario uncertainty. For decadal regional
temperature in the next few decades, model uncertainty and internal variability dominate, and model uncertainty outweighs
internal variability [hawkins2009-uncertainty]. A 40-member single-model ensemble showed internal variability alone gives large
regional spread [deser2010-internal-variability]. So:

- One model and one member (our MRI_AGCM3_2_S sample: 26.2 -> 101.4 hot nights per year, model 1991-2020 vs 2041-2050) shows
  only one draw from a wide distribution. It is an illustration (climate-science.md).
- Some CMIP6 models run hot; recognise this by weighting or by global-warming-level framing [hausfather2022-hot-models]
  (commentary; findings beyond the title not reviewed). Conversely, observed Western European heat extremes rose faster than in
  any of 170 simulations [vautard2023-europe-heat-faster]; models can also understate regional change. Neither is a Florida result.

## Downscaling: NEX-GDDP-CMIP6

- Daily, bias-corrected and spatially disaggregated (BCSD), 0.25 deg, 1950-2100, 35 models, historical plus SSP1-2.6, 2-4.5,
  3-7.0, 5-8.5, eight variables [thrasher2022-nex-gddp-cmip6].
- Limits from the same record: inherits GCM circulation errors, assumes a stationary bias relationship, and 0.25 deg does not
  resolve urban heat. Bias correction is fitted against an observational reference; a corrected Tmin distribution is still a
  grid-cell distribution, not a neighbourhood or an airport.
- Not every model provides every variable; drop missing ones and report the reduced ensemble size (skill step 7).
- STAC/Planetary Computer collection id `nasa-nex-gddp-cmip6` is named in the skill; access was **not tested** in this research.

## Interaction with our threshold

Bias correction and the 26.67 C hot-night threshold interact: ERA5 JJA mean Tmin (26.02 C) is within 1 C of the threshold, so the
corrected count is sensitive to the reference dataset used for correction. Report counts for at least one neighbouring
threshold (e.g. 26.0 C and 27.0 C) beside the headline (proposal; statistician to confirm).

## Limitations

- IPCC AR6 chapter text beyond abstracts and SPM A.1 was not read; no AR6 confidence statement may be quoted from this note.
- No CMIP6 multi-model pull exists in the repo yet; example 2 uses synthetic numbers only.

## How this applies to the Observatory

- Default projection product: NEX-GDDP-CMIP6, all models with the variable, >= 2 SSPs, change vs each model's own historical
  baseline, shown as median plus min-max (and P10-P90 if n >= 5) per scenario (methods/02).
- Open-Meteo Climate stays an illustration source for 1950-2050 only.
