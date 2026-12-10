# Example (ILLUSTRATIVE): reviewing five greening sentences against the claim rules

> Illustrative model output. The "draft" sentences are invented examples of common errors, not quotes from any project
> file. Rewrites cite only `bibliography.json` records. Rules: `docs/research/scientific-uncertainty.md` (s.1 labels, s.2
> distinctions, s.4 forbidden claims).

| # | Draft sentence (problem) | Rule broken | Rewrite that passes |
|---|---|---|---|
| 1 | "Trees cool cities by up to 12 degrees." | s.2 LST vs air temperature; s.1 missing place, time, data type | "In European cities, satellite land surface temperature of tree-covered areas was 0-4 K (southern Europe) to 8-12 K (central Europe) below dense urban fabric [schwaab2021-urban-trees-lst]. This is surface temperature, not the air temperature people feel." |
| 2 | "Miami-Dade needs 40% canopy to beat the heat." | s.4: 40% is not a proven threshold for South Florida | "In Madison, Wisconsin, daytime air temperature fell most steeply where canopy exceeded about 40%, measured at block scale over one summer [ziter2019-canopy-impervious]. Whether a similar pattern exists in South Florida has not been tested." |
| 3 | "Planting 10,000 trees in Little Havana will prevent heat deaths." | s.4: N trees prevent Z deaths without a local scenario | "No study has estimated heat deaths avoided by tree planting in South Florida. A modelled European assessment estimated that raising tree cover to 30% could prevent 2,644 summer deaths (95% CI 2,444-2,824) across 93 European cities [iungman2023-trees-mortality]; that model does not transfer to Miami." |
| 4 | "The canopy effect on LST is -0.25 °C per 10% in humid regions, so shade will cut heat stress for residents." | s.2 association vs effect; LST vs heat stress; individual inference | "Across 229 cities, 10 percentage points more tree cover was associated with 0.25 °C lower daytime surface temperature [yu2025-tree-cooling-229-cities]. In European stations, vegetation's association with heat index was about one-sixth of its association with surface temperature [chakraborty2022-urban-humidity]." |
| 5 | "Greener neighbourhoods have 19% lower heat mortality, so greening saves lives." | s.2 association vs causation; misreads a ratio | "Across 452 locations in 24 countries, heat-mortality risk was lower in the greenest tercile (RR 1.19) than in the least green (RR 1.46); the authors did not assess causality [choi2022-greenness-heat-mortality]. A published correction exists for this paper (citation audit flag 'erratum'); check it before reusing these numbers." |

## Reviewer notes

- Sentence 5's draft also implies a percentage that the source does not state; ratio-of-ratios arithmetic should not be
  invented on the source's behalf.
- Every rewrite names metric, place and design; where the source record lacks an interval, the rewrite does not add one.
- Verdict: drafts 1-5 **revise**; rewrites acceptable for in_review, subject to the methodology auditor.
