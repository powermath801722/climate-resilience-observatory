---
title: Event attribution as probability statements
agent: climatologist
sources:
  - {id: "stott2004-european-heatwave-2003"}
  - {id: "philip2020-attribution-protocol"}
  - {id: "vanoldenborgh2021-attribution-pitfalls"}
  - {id: "otto2023-attribution-review"}
  - {id: "vicedocabrera2021-attribution"}
  - {id: "ipcc2023-ar6-wg1-spm"}
summary: Attribution estimates how human influence changed the probability or intensity of a defined class of events. It is a risk statement, never "caused by"; no formal attribution study of a South Florida heat event exists, so the app cannot make one.
related: [docs/research/climate-science.md, docs/research/scientific-uncertainty.md, knowledge/climatologist/open-questions.md]
---

# Attribution as probability statements

## The idea

- Probabilistic event attribution began with the 2003 European summer: it is very likely (>90% confidence) that human
  influence at least doubled the risk of a summer that hot [stott2004-european-heatwave-2003]. Note the form: a change in
  **risk** of an **event class**, with a confidence level. (A 2005 erratum is recorded by Crossref.)
- The World Weather Attribution protocol: define the event, analyse observations, evaluate models, attribute with multiple
  models and methods, synthesise the hazard, add vulnerability and exposure, communicate [philip2020-attribution-protocol].
  Results depend on the event definition and on models passing evaluation; rapid studies may precede peer review.
- Pitfalls documented from practice [vanoldenborgh2021-attribution-pitfalls]; AR6 treats attribution as a line of evidence and
  methods agree more than debate suggests [otto2023-attribution-review].
- Health-burden attribution is a different quantity: 37.0% (range 20.5-76.3%) of warm-season heat-related deaths across the
  study's locations were attributed to anthropogenic climate change [vicedocabrera2021-attribution]. That is a multi-country
  figure; the claim rules forbid using it as a Miami-Dade figure (scientific-uncertainty.md §4).

## How to word it

| Allowed form (only with a study) | Never |
|---|---|
| "Human-caused warming made a [defined event class] about N times more likely (range a-b) [study]" | "Climate change caused the 2024 hot nights" |
| "No formal attribution study exists for this event" | "This is what climate change looks like" (as a causal claim) |
| "2024 had 83 hot nights in the ERA5 cell, more than any year 1991-2020 (max 68); one year is weather" | "2024 proves acceleration" |

The record-year sentence is an observation of weather against a baseline, not attribution: part of 2024's excess over the
1991-2020 mean (31.1) reflects the within-baseline trend, since 2011-2020 already averaged 44.3 (examples/hot_nights_decadal_check.output.txt).

## Limitations

- No peer-reviewed formal attribution of a South Florida heat or hot-night event was found (climate-science.md).
- AR6 statements on hot-extreme attribution were not re-read here.
- Humid-heat attribution is harder: reanalyses underestimate localized humid extremes (atmospheric-science.md).

## How this applies to the Observatory

- The app may state the global human-caused warming of about 1.1 C [ipcc2023-ar6-wg1-spm] and the observed Florida trends.
- It may not state that any South Florida event was caused by, or made more likely by, climate change until a study exists.
- A formal attribution of Miami hot nights is listed as a gap; it needs event definition, station data, model evaluation and
  external review, and is outside what the climatologist can produce alone (open-questions.md).
