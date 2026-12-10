# Example (ILLUSTRATIVE): intervention card - reflective ("cool") pavement coatings

> **Illustrative example, not a published card.** Layout from `methods/01-infrastructure-intervention-card.md`. Grades
> are the author's provisional reading under the project rule (`docs/research-governance.md` s.2), not yet audited by the
> methodology auditor. Status: draft. No number below describes South Florida; no regional measurement exists.

## Header

| Field | Value |
|---|---|
| Intervention | Solar-reflective coatings on asphalt streets |
| Owner | infrastructure-resilience-engineer (Hugo) |
| Overall status | **Contested** for pedestrian heat (two measured studies disagree in direction) |
| Grading framework | GRADE-style, project rule (research-governance.md s.2) |
| Not yet reviewed | 2026 Phoenix field assessment [king2026-phoenix-reflective-pavement]; review [wang2021-cool-pavements-review]. Card must be re-checked once read. |

## Evidence rows

| # | Outcome metric | Measured / modelled | Place, climate, design | Best numbers (labelled) | Grade | Reasons |
|---|---|---|---|---|---|---|
| 1 | Pavement surface temperature | Measured | Los Angeles (two neighbourhoods, single day) [middel2020-reflective-pavement-mrt]; Pacoima, Los Angeles (one neighbourhood) [taha2024-pacoima-cool-pavement]. Not humid subtropical. | 4-6 °C cooler surface [middel2020-reflective-pavement-mrt]; mean -2.6 to -4.9 °C [taha2024-pacoima-cool-pavement]. Intervals not in records. | Low | Starts low (non-randomised). Consistent direction in both studies; down not applied for inconsistency. Indirect for South Florida (different climate), so low is the ceiling. |
| 2 | Air temperature (pedestrian height) | Measured | as row 1 | ~0.5 °C lower in afternoon, negligible after sunset [middel2020-reflective-pavement-mrt]; typical afternoon -0.2 °C (real-time) and -1.2 °C (difference-of-difference), up to -1.9 °C in a heatwave [taha2024-pacoima-cool-pavement] | Very low | Starts low; down for imprecision (no intervals, short campaigns) and indirectness (climate). Possible conflict of interest in one study. |
| 3 | Mean radiant temperature (radiant heat on pedestrians) | Measured | as row 1 | **Higher**: ~+4 °C at midday, with +118 W/m² more reflected shortwave on average [middel2020-reflective-pavement-mrt]. **Lower**: -0.9 to -1.3 °C, large variability [taha2024-pacoima-cool-pavement] | Very low - **contested** | Two credible measured studies disagree in direction. Candidate reasons (untested): coating albedo, canyon geometry, sidewalk vs street measurement, measurement period, study design, funding source. Neither side shown as correct. |
| 4 | Neighbourhood air temperature (modelled) | **Modelled** | 47 higher-quality modelling studies, hot cities, afternoon clear-sky | ~0.2-0.6 °C per 0.10 neighbourhood albedo increase, pooled for reflective materials (roofs and pavements), strongly model-dependent [krayenhoff2021-cooling-hot-cities-review] | Low (modelled cap) | Modelled; not pavement-specific; not South Florida. |
| 5 | Health outcomes | - | - | No study located that measured or modelled health outcomes from cool pavements in the bibliography | Not graded | No evidence; this is not evidence of no effect. |

## Conflict-of-interest note

The Pacoima project was installed by a pavement-coating manufacturer; the record says the possible conflict of interest
should be checked in the full text [taha2024-pacoima-cool-pavement]. Not yet checked.

## What this card does NOT say (and why)

- Not "cool pavements make streets more comfortable for pedestrians" (forbidden: `scientific-uncertainty.md` s.4).
- Not "cool pavements make streets X °C cooler" without the metric: the surface number is several times the air number.
- No South Florida estimate: no regional measurement exists (`infrastructure.md`, research gaps).

## Plain-language summary (for Wren to place)

Reflective coatings make the pavement surface itself several degrees cooler, and the air just above it slightly cooler, in
two studies in Los Angeles. But they also bounce more sunlight onto people. One study found people standing on the street
received more radiant heat at midday; another found slightly less. Until this is settled, we do not say cool pavements make
walking more comfortable. No measurements exist yet for South Florida.

Needs review by: heat-stress-scientist (MRT), statistician (numbers), methodology-auditor (grades).
