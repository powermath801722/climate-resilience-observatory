---
title: How we draft an infrastructure intervention card (roofs, pavements, backup power, transit shade)
agent: infrastructure-resilience-engineer
sources:
  - id: higgins2024-robins-e
  - id: krayenhoff2021-cooling-hot-cities-review
  - id: middel2020-reflective-pavement-mrt
  - id: taha2024-pacoima-cool-pavement
summary: Card layout for building and grid interventions - one row per outcome metric (surface, air, radiant/MRT, indoor, energy, health), each tagged measured or modelled with place, climate, design, grade and reasons - plus rules for contested rows and conflicts of interest.
related: [../examples/cool-pavements-intervention-card.md, ../../urban-ecologist/methods/01-greening-intervention-card.md, ../../../docs/research-governance.md, ../../../.claude/skills/evidence-grading/SKILL.md]
---

# Drafting an infrastructure intervention card

Same flow as every card (`docs/collaboration-matrix.md`): owner drafts with grade and measured/modelled tag, then
methodology-auditor, then Wren, then geospatial-viz engineer. Reviewers of this role: heat-stress-scientist,
environmental-epidemiologist, statistician, methodology-auditor.

## 1. Rows by outcome metric

| Row | Typical metric | Why separate |
|---|---|---|
| Surface | surface temperature (IR, LST) | largest, best-measured, least relevant to people |
| Air | 2 m air temperature | what most heat-health studies use |
| Radiant | mean radiant temperature, PET, UTCI | where pavements and shade differ in sign or size |
| Indoor | indoor air temperature | the exposure in many heat deaths (docs/03) |
| Energy / peak load | kWh, peak kW, % savings | building and grid benefit, not health |
| Health | deaths, hospitalisation, ED visits | almost always modelled for these interventions |
| Resilience | performance during outages or storms | compound-hazard relevance |

## 2. Fields per row

Metric; measured or modelled; place and climate; design and duration (e.g. "single day", "one summer"); best number(s)
with five labels; grade under the project rule; framework; reasons; sources; **funding / conflict of interest note**
(required for any manufacturer-installed or manufacturer-funded study, e.g. [taha2024-pacoima-cool-pavement]).

## 3. Contested rows

When two credible measured studies disagree in **direction** (as for pavement MRT: [middel2020-reflective-pavement-mrt]
vs [taha2024-pacoima-cool-pavement]), the row is marked **contested** (`docs/research-governance.md` s.4):

- show both results side by side, each with design, place and duration;
- list candidate reasons for the difference as hypotheses;
- grade "very low (contested)" and do not average the two;
- no summary sentence may pick a side.

## 4. Modelled rows

Modelled results (WRF, EnergyPlus-type, HIA) are capped at **low**, carry the place modelled, and note model dependence:
cooling estimates depend strikingly on model choice and scale [krayenhoff2021-cooling-hot-cities-review]. A synthetic
teaching model (e.g. `examples/indoor_temp_outage_synthetic.py`) is never cited as evidence on a card.

## 5. Risk of bias

For observational exposure studies (outage-mortality cohorts) record ROBINS-E domain judgements and the predicted
direction of bias [higgins2024-robins-e]; e.g. exclusion of evacuated residents in the Irma cohort is a selection-bias
item (docs/05).

## 6. Mandatory may-not checks for this role (`scientific-uncertainty.md` s.4; `infrastructure.md`)

- cool pavements improve pedestrian comfort;
- backup-power mandates shown to save lives;
- fans adequate above 35 °C;
- NRI/HVI score as probability of harm;
- specific South Florida energy-savings percentages;
- surface cooling stated as air temperature or health benefit.
