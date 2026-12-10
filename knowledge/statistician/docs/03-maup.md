---
title: MAUP and UGCoP - scale and zoning sensitivity
agent: statistician
sources:
  - id: fotheringham1991-maup
  - id: kwan2012-ugcop
  - id: ziter2019-canopy-impervious
  - id: greenland1989-ecological
  - id: robinson1950-ecological-correlations
  - id: brunsdon2020-reproducible-spatial-data-science
summary: Area-level estimates change with the scale and the zoning of units, unpredictably in multivariate regression; the Observatory treats MAUP as a sensitivity analysis to show (block group, tract, ZCTA; several zonings), not a nuisance to hide.
related: [../methods/03-maup-sensitivity-panel.md, ../examples/maup_aggregation_synthetic.py, ../../../docs/research/research-methodology.md]
---

# MAUP

## Definitions

- **MAUP:** results change with the scale and zoning of areal units; in multivariate regression the effect is
  "essentially unpredictable" in intensity and direction [fotheringham1991-maup].
- **UGCoP:** the true contextual area and timing of an individual's exposure are unknown; distinct from MAUP
  [kwan2012-ugcop].
- **Ecological fallacy:** area correlations need not hold for individuals [robinson1950-ecological-correlations];
  ecological adjustment does not remove ecological bias [greenland1989-ecological].

## Domain-specific scale mismatch

Canopy affects air temperature most at 60-90 m radii in Madison [ziter2019-canopy-impervious]; tracts span kilometres
(`research-methodology.md`). Tract averages blur the process scale; aggregating also mixes residential and non-residential
land (water, parks, airports; `statistical-methods.md`).

## What the synthetic extension shows (run 2026-12-10)

`examples/maup_aggregation_synthetic.py` re-uses the repo sample's Moran's I code on a 32x32 synthetic lattice:

- |r(x, y)| rose from 0.528 (1,024 cells) to 0.725 (16 blocks) purely from aggregation;
- Moran's I of y fell from 0.337 to 0.015 (64 blocks) and its permutation p rose to 0.399, then 0.169 (p 0.089) at 16
  blocks - not monotone;
- the slope stayed near the true -0.5 to 64 units (-0.513, -0.494, -0.523) and moved to -0.363 at 16 units;
- zoning at fixed unit count (256: 2x2 blocks vs 1x4 vs 4x1 strips) moved r between -0.571 and -0.592 and residual I
  between 0.107 and 0.194.

These are synthetic numbers that illustrate the mechanism; they say nothing about any place.

## Practice

1. Pre-specify the primary scale with a reason (process scale, data scale, decision scale).
2. Run the sensitivity panel (`methods/03-maup-sensitivity-panel.md`) at all feasible scales and at least one alternative
   zoning (e.g. tract vs ZCTA; hexagons).
3. Report all; never choose the scale with the strongest result.
4. Keep population weighting explicit: describing people (weighted) vs places (unweighted).
5. Publish code and choices; closed tools can hide MAUP-type problems [brunsdon2020-reproducible-spatial-data-science].

## Limitations

- No fix exists in the reviewed sources; [fotheringham1991-maup] does not prescribe one.
- ZCTA-tract crosswalk issues belong to the census-survey-data skill.

## How this applies to the Observatory

- "MAUP sensitivity as a feature" is a listed research gap (`research-methodology.md`, gap 2): the app shows how an
  estimate moves across block group, tract and ZCTA.
