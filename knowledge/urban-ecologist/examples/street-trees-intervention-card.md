# Example (ILLUSTRATIVE): greening intervention card - street trees

> **Illustrative example, not a published card.** It shows the adaptation-lab format from
> `methods/01-greening-intervention-card.md`. Rows 1-7 copy the final grades of the methodology auditor's report
> (`docs/research/audits/intervention-grades-2026-12-10.md`, rows 2a-2h) under the project rule
> (`docs/research-governance.md` section 2). Rows 8-9 are not audited. Status: draft.
> No number below describes Miami-Dade, Broward or Palm Beach; the pilot has no local measurement yet.

## Card header

| Field | Value |
|---|---|
| Intervention | Street-tree planting and canopy expansion along streets and sidewalks |
| Owner | urban-ecologist (Oren) |
| Displacement risk | See the displacement-risk layer (environmental-justice researcher). Greening is not equity-neutral [anguelovski2019-green-climate-gentrification; rigolon2019-green-gentrification-parks]. |
| Grading framework | GRADE-style, project rule (research-governance.md s.2). Not comparable with Navigation Guide grades. |
| Local evidence in the pilot | None. Local test specified in `methods/02-local-canopy-threshold-test-spec.md`, not run. |

## Evidence rows

| # | Outcome metric | Measured / modelled | Place and climate of evidence | Best numbers (labelled) | Grade | Reasons |
|---|---|---|---|---|---|---|
| 1 (audit 2a) | Land surface temperature, daytime: direction and gradient | Measured (satellite retrieval) | 293 European cities; 510 cities worldwide; 229 cities in four climate zones | ~0.063 °C lower LST per 1 pp tree cover, city-level regression, uncertainty not quantified in record [yang2022-global-tree-cooling-efficiency]; 0.25 °C lower per 10 pp, associational [yu2025-tree-cooling-229-cities]; tree LST 0-4 K (southern Europe) to 8-12 K (central Europe) below dense urban fabric [schwaab2021-urban-trees-lst] | Moderate (audit 2a) | Starts low; up one for the consistent per-percent dose-response gradient across >1,000 cities and three teams; confounding judged some concerns, not serious. Applies to direction only ("more canopy, lower daytime LST"); tropical cities under-represented [alonzo2025-trees-cooling-review]. Surface temperature, not air. |
| 2 (audit 2b) | Land surface temperature, daytime: magnitude per % canopy in South Florida | Measured (satellite retrieval), other climates | As row 1; no humid subtropical US city singled out | No South Florida coefficient; any per-tract figure is a labelled scenario | **Very low** (audit 2b, erratum 1, 2026-12-10; first recorded as low); contested | Up one for dose-response; down one for inconsistency (humid vs dry cities [yang2022-global-tree-cooling-efficiency] vs [yu2025-tree-cooling-229-cities]); down one for indirectness. Erratum 1: "Applied as written, those steps reach very low (low → moderate → low → very low)." |
| 3 (audit 2d) | Air temperature, daytime (sensor height not recorded; erratum 2, 2026-12-10: first headed "2 m") | Measured (mobile traverses; meta-analysis of mostly measured studies; one humid tropical park) | Madison, Wisconsin (temperate); mostly temperate studies; Singapore | Within-city daytime range 3.5 °C, non-linear decline with canopy, one summer, uncertainty not quantified in record [ziter2019-canopy-impervious]; ~0.8 °C cooler under trees on average [knight2021-urban-greening-review] | Low (audit 2d) | Starts low; up one for dose-response; down one for serious indirectness (temperate evidence; humid-climate transpiration limits, a modelled mechanism [meili2021-tree-effects-partition], used only to explain indirectness). No measured South Florida study. |
| 4 (audit 2f) | ~40% canopy threshold (air temperature) | Measured (one city) | Madison, Wisconsin, block scale (60-90 m), one summer | Cooling steepest above ~40% canopy [ziter2019-canopy-impervious]; multi-city LST studies report roughly linear slopes, not a threshold | Very low (audit 2f); contested | Down for single study and indirectness. A hypothesis to test locally (`methods/02`), never a target. |
| 5 (audit 2c, 2e) | Night-time temperature (LST and air) | Measured | 510 cities (LST); Madison (air temperature) | Night LST ~0.007 °C per 1 pp [yang2022-global-tree-cooling-efficiency]; limited canopy effect at night, impervious surface dominated [ziter2019-canopy-impervious]; treed areas can be warmer at night [knight2021-urban-greening-review] | Very low (audit 2c night LST; 2e night air) for any night-time cooling benefit | 2c: no dose-response up-rating, serious risk of bias (bivariate overestimates "especially at night"). 2e: limited or null effects, temperate evidence. Relevant because the South Florida trend is strongest at night (literature-review.md, point 1). |
| 6 (audit 2g) | Heat index (humid heat stress) | Measured (crowdsourced stations) | European cities, 2019 heatwave; one Singapore park | Vegetation association with heat index ~1/6 of its association with surface temperature [chakraborty2022-urban-humidity]; humidity the most uncomfortable variable in a humid tropical park [chow2016-tropical-urban-forest-comfort] | Very low (audit 2g) | Starts low; down for indirectness (European summer; tropical single site) and imprecision (no interval in record). Heat-index effect in humid South Florida not measured. |
| 7 (audit 2h) | Health (heat deaths) | **Modelled** (health impact assessment, Monte Carlo) | 93 European cities, summer 2015 | Raising tree cover to 30% modelled to cool cities by mean 0.4 °C and prevent 2,644 deaths (95% CI 2,444-2,824) **in Europe** [iungman2023-trees-mortality]; measured evidence is city-level ecological effect modification only [choi2022-greenness-heat-mortality] | Very low (audit 2h) | Modelled: capped at low; down for indirectness (European climate, baseline mortality and AC prevalence). Not an observed effect and not a Miami figure. |
| 8 | Hurricane resilience | Measured (post-storm field surveys) | South Florida (Jeanne, Charley 2004); Florida panhandle; Puerto Rico | Palms survived significantly better than other trees in Jeanne and Charley; natives better than exotics; trees in groups and with >7 m² rooting space fared better; urban forest loss 13-18% [duryea2007-hurricanes-urban-forest-2]; laurel oak inconsistent across storms [duryea2007-hurricanes-urban-forest-1; duryea2007-hurricanes-urban-forest-2] | Low (starts low; not yet audited) | Observational post-storm surveys with no recorded rate-up. Regional, repeated across storms for some species; rankings are relative, not survival probabilities. The dossier's "moderate" is not used. |
| 9 | Establishment (survival) | Measured (review of 56 studies) | Mostly North America and Europe; few subtropical | Median annual mortality ~4.4-6.5% for planting cohorts, highest in first five years; stewardship and maintenance most cited factors [hilbert2019-urban-tree-mortality-review] | Low (starts low; not yet audited) that early maintenance matters; effect size uncertain | Observational studies in a review not described as systematic, no recorded rate-up; indirect for South Florida. The dossier's "moderate" is not used. |

## Fixed lines

- **Night-time:** Canopy effects at night are small; night-time heat tracks impervious surface [ziter2019-canopy-impervious].
- **Humidity:** Heat-index effect in humid South Florida has not been measured.
- **Maintenance:** Cooling depends on trees surviving establishment; plan and fund maintenance for at least the first five
  years [hilbert2019-urban-tree-mortality-review].
- **Trade-off (inference, not measured):** wind-resistant palms likely give less shade than broad-crowned trees; shade was
  not measured in the Florida hurricane studies [duryea2007-hurricanes-urban-forest-2].

## What this card does NOT say (and why)

- No "°C cooler in your neighbourhood": no local model exists (`scientific-uncertainty.md` s.4).
- No "N trees prevent Z deaths": the only health number is a European model (row 7).
- No canopy target: 40% is a temperate-city finding (row 4) and is forbidden as a South Florida threshold.
- No statement about any household or street: evidence is area-level or from other cities.

## Plain-language summary (for Wren to place)

In studies of hundreds of cities, more tree cover goes with cooler **surfaces** in daytime (moderate certainty). How much they cool the **air** people
breathe, and especially how much they reduce **humid heat stress**, has not been measured in South Florida and may be
smaller here because trees add moisture to the air. Trees do little for night-time heat. Some species, such as palms and
several natives, survived Florida hurricanes better, and young trees need years of care to survive. Greening can raise
housing costs; see the displacement layer.

Needs review by: urban-climatologist, statistician, methodology-auditor.
