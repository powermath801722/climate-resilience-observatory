---
title: Cool pavements - conflicting field evidence on pedestrian heat
agent: infrastructure-resilience-engineer
sources:
  - id: middel2020-reflective-pavement-mrt
  - id: taha2024-pacoima-cool-pavement
  - id: king2026-phoenix-reflective-pavement
  - id: wang2021-cool-pavements-review
  - id: krayenhoff2021-cooling-hot-cities-review
summary: Reflective pavement coatings consistently lower pavement surface temperature, but two Los Angeles field studies disagree on whether pedestrians' mean radiant temperature goes up or down; the claim rules forbid saying cool pavements improve pedestrian comfort.
related: [../examples/cool-pavements-intervention-card.md, 01-cool-roofs-measured-vs-modelled.md, ../../../docs/research/infrastructure.md, ../../../docs/research/scientific-uncertainty.md]
---

# Cool pavements

## Why surface cooling is not pedestrian cooling

A reflective surface absorbs less shortwave radiation, so its surface temperature drops; it also **reflects** more of that
radiation upward, onto people. Mean radiant temperature (MRT), which combines short- and longwave fluxes on a body, can
therefore rise even as the surface cools (`infrastructure.md`, "Core concepts").

## The two measured studies

| | Middel et al. 2020 | Taha et al. 2024 |
|---|---|---|
| Source | [middel2020-reflective-pavement-mrt] | [taha2024-pacoima-cool-pavement] |
| Place | Los Angeles, two neighbourhoods | Pacoima, Los Angeles, one neighbourhood |
| Design | field biometeorological observations | multi-platform field observation, real-time and difference-of-difference |
| Duration | single day | campaign including a heatwave (details beyond record not reviewed) |
| Surface temperature | 4-6 °C cooler | mean -2.6 to -4.9 °C |
| Reflected shortwave | +118 W/m² on average (+168 W/m² at noon) | not in record |
| MRT | ~4 °C **higher** at midday | -0.9 to -1.3 °C (predominantly cooling), large variability |
| Air temperature | ~0.5 °C lower in afternoon; negligible after sunset | -0.2 °C (real-time) and -1.2 °C (difference-of-difference) typical afternoon; up to -1.9 °C in a heatwave |
| Flags | single day; specific coating albedo and canyon geometry | installed by a pavement-coating manufacturer; possible conflict of interest to check in full text |

Unreviewed: a 2026 Phoenix field assessment [king2026-phoenix-reflective-pavement] and a cool-pavement review
[wang2021-cool-pavements-review] (no abstracts). They could change the picture; get them read before any card is published.

## Candidate explanations for the conflict (none tested)

Listed in `infrastructure.md` "Live disagreements": coating albedo, canyon geometry, sidewalk vs street measurement
position, measurement period, funding source. Add: the difference-of-difference design in Taha vs paired comparison in
Middel may estimate different quantities. All are hypotheses; neither study's full text was reviewed here.

## Modelled context

Modelling studies find ~0.2-0.6 °C air cooling per 0.10 neighbourhood albedo increase, strongly model-dependent
[krayenhoff2021-cooling-hot-cities-review]. This is air temperature, not MRT, and it pools roofs and pavements.

## Claim status

- Forbidden: "cool pavements improve pedestrian comfort" (`scientific-uncertainty.md` s.4).
- Contested finding (`docs/research-governance.md` s.4: two credible sources disagree; single neighbourhoods): show both
  positions, each with design and likely reason for the difference.
- Allowed: "Reflective pavement coatings lowered pavement surface temperature by about 2.6-6 °C (low certainty, measured,
  Los Angeles area; audit 5a) in two Los Angeles field studies; their effect on the radiant heat people feel was opposite in the two studies."

## Limitations

- Both measured studies are in one metropolitan area, outside humid subtropical climate.
- No pedestrian MRT measurement before and after a cool-pavement pilot exists for the region (`infrastructure.md`, gaps).

## How this applies to the Observatory

- The card shows surface, air and MRT rows separately, with the MRT row marked "contested" (see the example card).
- If a South Florida pilot happens, the app can host a before/after MRT measurement design (heat-stress scientist for MRT
  methods; statistician for the comparison design).
