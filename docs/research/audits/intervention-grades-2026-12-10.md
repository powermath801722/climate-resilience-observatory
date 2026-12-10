# Audit: re-grading the intervention evidence table

- **Auditor:** methodology-auditor (independent). This is a report. It does not edit the audited files.
- **Date:** 2026-12-10
- **Audited item:** the provisional intervention table in `docs/research/literature-review.md`, finding 6 (10 interventions).
- **Framework:** GRADE-style certainty under the project rule (`docs/research-governance.md` §2, the same text as
  `scientific-uncertainty.md` §5). Risk of bias follows ROBINS-E domains [higgins2024-robins-e]. Rating up follows
  [guyatt2011-grade-rating-up]. These grades are **not** comparable with Navigation Guide grades
  [woodruff2014-navigation-guide], which start observational studies at moderate.
- **Evidence base:** the seven division dossiers named in the brief, plus the `x-study-design`, `x-findings`,
  `x-limitations` and `x-evidence-class` fields in `bibliography.json`. Every reading is at abstract level, so every
  ROBINS-E judgement below is provisional. Records marked "findings not reviewed" are listed under each row and were
  **not** used for any grade.
- **Errata (2026-12-10):** three dated corrections are listed under **Errata** at the end of this file and marked in
  place: rows 2b (grade), 2d (heading) and 9a (grade). The first-recorded value is stated beside each correction. Nothing
  else was changed.

## Summary table

Key: **Up** and **Down** mean the final grade is higher or lower than the provisional grade. **Split** means the
provisional row mixed outcomes and is now graded per outcome. **New** means the provisional table gave no grade for this
outcome.

| # | Intervention | Outcome (metric) | Final certainty | Measured / modelled | Provisional | Change |
|---|---|---|---|---|---|---|
| 1a | Residential AC | Working home AC vs individual heat-wave death (health outcome) | **Low** | Measured (case-control meta-analysis) | Moderate | Down |
| 1b | Residential AC | Population AC prevalence vs heat-mortality risk, direction (health outcome) | **Low** | Measured (historical panel, multi-country time series) | Moderate | Down |
| 1c | Residential AC | Share of the historical decline explained by AC, magnitude (health outcome) | **Very low** | Measured (ecological) | Moderate | Down |
| 1d | Residential AC | AC access or subsidy programmes in South Florida (health outcome) | **No outcome evidence** (not gradable) | None | Moderate (implied) | Down |
| 2a | Tree canopy | Daytime LST, direction and gradient (surface temperature) | **Moderate** | Measured (satellite retrieval, cross-sectional) | Moderate (surface) | Same, narrowed to direction |
| 2b | Tree canopy | Daytime LST cooling per % canopy in South Florida, magnitude (surface temperature) | **Very low** (erratum 1; first recorded as low) | Measured (satellite retrieval) | Moderate (surface) | Down (split) |
| 2c | Tree canopy | Night-time LST (surface temperature) | **Very low** | Measured (satellite retrieval) | Moderate (surface) | Down (split) |
| 2d | Tree canopy | Daytime air temperature, sensor height not recorded (air temperature) (erratum 2; first headed "2 m") | **Low** | Measured (traverses, meta-analysis); modelled values used only as support | Low (air, humid) | Same |
| 2e | Tree canopy | Night-time air temperature (air temperature) | **Very low** | Measured | Low (air, humid) | Down (split) |
| 2f | Tree canopy | ~40% canopy threshold (air temperature) | **Very low** | Measured (one city) | Not graded (caveat only) | New |
| 2g | Tree canopy | Heat index / heat stress in humid climates (heat index) | **Very low** | Measured (Europe) + modelled mechanism | Low (air, humid) | Down (split) |
| 2h | Tree canopy | Heat-related mortality (health outcome) | **Very low** | Measured ecological effect modification + **modelled** HIA | Not graded | New |
| 3a | Transit-stop shade | Radiant load / PET at the stop (thermal index) | **Low** | Measured inputs; PET is a derived index | Moderate | Down |
| 3b | Transit-stop shade | Ridership or rider health (health outcome / behaviour) | **Very low** | Measured (associational) | Moderate | Down (split) |
| 4a | Cool roofs | Roof surface temperature (surface temperature) | **Low** | Mixed (narrative review of measured and simulated studies) | Moderate (building) | Down |
| 4b | Cool roofs | Indoor air temperature (air temperature) | **Very low** | Measured (Ahmedabad informal housing) | Moderate (building) | Down (split) |
| 4c | Cool roofs | Building cooling energy (cost proxy) | **Low** | **Modelled** (Australia) | Moderate (building) | Down |
| 4d | Cool roofs | Neighbourhood 2 m air temperature (air temperature) | **Very low** | **Modelled** (Baltimore-Washington, West Midlands UK, global model studies) | Not graded | New |
| 4e | Cool roofs | Heat-related mortality (health outcome) | **Very low** | **Modelled** (West Midlands, UK) | Low (health) | Down |
| 5a | Cool pavements | Pavement surface temperature (surface temperature) | **Low** | Measured (Los Angeles area) | Very low / contested | Up (split) |
| 5b | Cool pavements | Near-surface air temperature (air temperature) | **Very low** | Measured (Los Angeles area) | Very low / contested | Same |
| 5c | Cool pavements | Pedestrian MRT / thermal comfort (thermal index) | **Very low, contested** | Measured (Los Angeles area) | Very low / contested | Same |
| 5d | Cool pavements | Health outcomes | **No evidence** | None | Not graded | New |
| 6a | Heat action plans | Heat-related mortality (health outcome) | **Low** | Measured (one DiD, one pre/post) | Low | Same (reasons now recorded) |
| 6b | Heat action plans | Miami-Dade plan outcomes (health outcome) | **No outcome evaluation**; process evidence only | None | Not graded | New |
| 7a | Heat warnings alone | Mortality (health outcome) | **Low** certainty of **little or no** mortality reduction in US adults 65+; **very low** for any benefit claim | Measured | Low | Same grade; direction made explicit |
| 7b | Heat warnings alone | Heat-related hospitalisation (health outcome) | **Low** (increase; meaning uncertain) | Measured | Not graded | New |
| 8a | Cooling centres | Mortality or morbidity (health outcome) | **Very low** | Measured, indirect ("visiting cool places") | Very low | Same |
| 8b | Cooling centres | Reach and access (process) | Process evidence; **not graded as an outcome** | Measured (process) | Very low | Clarified |
| 9a | Worker rest, water, shade | Physiological heat strain (core temperature, heat stress) | **Very low** (erratum 3; first recorded as low) | Measured (field and chamber studies) | Moderate (physiology) | Down |
| 9b | Worker rest, water, shade | Heat-related illness or death (health outcome) | **Very low** | Measured, indirect | Not graded | New |
| 10 | Fans above 35 °C | Core temperature (physiological) | **Low** certainty that fans give **no meaningful** core-temperature benefit above 35 °C | Measured (critical review; underlying designs not reviewed) | "Not recommended" (no grade) | New grade; advice against reliance unchanged |

### Cross-cutting findings

1. **Moderate grades in the provisional table were mostly not earned under §2.** The provisional table gave moderate to
   AC, canopy LST, transit shade, cool-roof building effects and worker physiology. Under the project rule all of that
   evidence starts at low. Only one rate-up is supported by the records: the dose-response gradient for canopy and
   daytime LST (row 2a). The other candidate rate-ups are either undercut by confounding that biases away from the null
   (AC) or offset by single-site imprecision and indirectness (transit shade).
2. **Two "best evidence" citations in the provisional table are simulations.** [bamdad2023-cool-roofs-climate-zones] is
   a building-energy simulation, so the cool-roof energy row is capped at low. The Florida and California field studies
   [parker1997-florida-roof-reflectance] [akbari2005-california-cool-roofs] are "findings not reviewed" and cannot
   carry a grade.
3. **Dossier grades that exceed the rule.** The following must not be copied into the app:
   - `environmental-economics.md`: heat action plans "Moderate", and AC "Moderate–high".
   - `public-health.md`: cooling centres "Low-moderate". This relies on "visiting cool places" OR 0.34
     [bouchama2007-prognostic], which is not a cooling-centre exposure.
   - `infrastructure.md`: cool roofs "Building-level: moderate", bus-stop shade "Moderate (physical)", and fans
     "Moderate".
   - `public-policy.md`: occupational controls "Moderate (physiology)".
   - `urban-climatology.md`: an A/B/C scale. This is a second, incompatible grading scheme and conflicts with
     `research-governance.md` §2 ("the single grading rule").
   - `research-methodology.md` and `public-policy.md`: Montreal "moderate" is a per-study strength rating, not the
     certainty of the body of evidence for South Florida.
4. **Contested status (governance §4).** Rows 2b, 2f, 3a, 5a to 5c, 6a and 7a rest on a single study, a single city or
   another climate, or on conflicting results. They must be shown as **contested**, with both positions where there are
   two.
5. **No row is graded above low for South Florida magnitude.** No measured air-temperature, heat-index or health-outcome
   intervention evidence was found for Miami-Dade, Broward or Palm Beach. Every local effect size in the app must
   therefore be a labelled scenario or a cited estimate from another place.

---

## Per-row reasoning

Each row gives: outcome; starting level; each rate-up and rate-down with its reason; the final grade; measured or
modelled; place and climate; indirectness to humid subtropical South Florida; sources relied on; sources excluded; and
how the grade differs from the provisional one.

### 1. Residential air-conditioning access

Provisional: **Moderate**, from the long-run US mortality decline [barreca2016-ac-mortality-decline].

**1a. Working home AC vs individual heat-wave death**
- **Start:** low. The evidence is a meta-analysis of 6 case-control studies, which is non-randomised.
- **Rate-up considered and withheld: large effect.** OR 0.23 is about a 4-fold reduction, which passes the ≥2-fold
  threshold in [guyatt2011-grade-rating-up]. That guidance applies only when plausible confounding cannot explain the
  effect. Here the record names confounding by health and wealth, and recall/proxy reporting. People who are healthier
  and wealthier are more likely to have working AC, so this confounding biases **away from** the null and could produce
  much of the observed effect.
- **Risk of bias (ROBINS-E), serious:** confounding (health, wealth, functional status), and exposure classification
  (proxy reporting after death). No downgrade beyond low is applied, because the large-effect upgrade was withheld for
  the same reason. Counting the same problem twice would be double penalising.
- **Indirectness:** some. The studies are mostly from the USA and Europe, and heat-wave deaths are concentrated in
  low-AC settings. In South Florida AC ownership is near-universal, so the operative exposure is **working, affordable**
  AC. The NYC case series fits that framing: none of 26 heat-stroke decedents with known status had working AC
  [ito2018-equitable-ac-nyc]. It is commentary, n is small, and it was not used to grade.
- **Final:** **Low**. Measured, at individual level. Place: mostly US and European temperate cities. Metric: health
  outcome (heat-wave death).
- **Sources:** [bouchama2007-prognostic]; context only: [ito2018-equitable-ac-nyc].

**1b. Population AC prevalence vs heat-mortality risk (direction)**
- **Start:** low. The evidence is a historical state-month panel [barreca2016-ac-mortality-decline] and a multi-country
  DLNM time series with meta-regression [sera2020-airconditioning]. The records do not describe either as one of the
  quasi-experimental designs §2 lists, so the quasi-experiment upgrade does not apply.
- **Rate-up considered and withheld: large effect.** About a 75% decline is attributed to AC. The record itself flags
  that AC diffusion is correlated with other modernisation, so the large effect is not secure.
- **Rate-up considered and withheld: dose-response.** No gradient is reported in the records.
- **Consistency of direction:** consistent. Both studies associate higher AC prevalence with lower heat-mortality risk.
  No downgrade.
- **Risk of bias, serious but not downgraded further:** ecological effect modification and area-level AC prevalence.
  The direction is consistent, and the low starting level already reflects the design.
- **Final:** **Low**. Measured, ecological. Place: USA 1900-2004, and Canada, Japan, Spain and USA 1972-2009.
  Indirectness: the historical diffusion of AC is not the South Florida question, where AC is already near-universal.
- **Sources:** [barreca2016-ac-mortality-decline] [sera2020-airconditioning].

**1c. Share of the decline explained by AC (magnitude)**
- **Start:** low.
- **Inconsistency, serious (−1):** one study finds AC explains "essentially the entire" decline
  [barreca2016-ac-mortality-decline]. Another finds AC explains about 14-20% (16.7% in the USA)
  [sera2020-airconditioning]. A third finds no significant evidence that cities with larger AC increases had larger
  declines (105 US cities, 1987-2005) [bobb2014-adaptation].
- **Final:** **Very low**. Measured, ecological. The app should not state that AC "explains" most of the decline. It may
  state that AC is associated with lower heat mortality (low certainty).
- **Sources:** [barreca2016-ac-mortality-decline] [sera2020-airconditioning] [bobb2014-adaptation].

**1d. AC access or subsidy programmes in South Florida**
- No outcome evaluation of an AC provision, subsidy or bill-assistance programme was found in any dossier.
  `environmental-economics.md` says the same.
- Modelled support only: AC averted about 36-47% of heat deaths in seven Japanese cities
  [chua2023-ac-net-mortality]. Modelled evidence is capped at low, it comes from a different housing stock and country,
  and it is not a programme evaluation.
- **Final:** **no outcome evidence; not gradable**.
- **Caveats to show:** AC is a single point of failure in outages. Power loss after Irma was associated with Florida
  nursing-home mortality, OR 1.25 [skarha2021-irma-nursing-homes-power]. That is measured, for the hazard rather than
  for AC programmes. Blackouts during heat waves more than double heat mortality in simulations
  [stone2023-blackouts-mortality], which is modelled for Atlanta, Detroit and Phoenix. AC access is also unequal
  [romitti2022-ac-inequality], measured with modelled tract probabilities.

**Difference from provisional:** Moderate → Low (1a, 1b), Very low (1c), not gradable (1d). The provisional grade
treated a confounded historical panel as if it earned a rate-up. Under §2 it starts low and no upgrade survives the
confounding. `scientific-uncertainty.md` §3 allows "Residential AC strongly protects against heat death". That wording
should carry "low certainty (GRADE-style, project rule)" and "association". This is a borderline call. A reviewer
could argue for moderate, based on the large individual-level effect and consistent direction across three designs and
several countries. I record that position for the research director. I do not adopt it, because the confounding is
plausibly large and biases away from the null.

### 2. Tree canopy

Provisional: **Moderate (surface), low (air, humid)**.

**2a. Daytime LST: direction and gradient**
- **Start:** low. The evidence is cross-sectional satellite regressions:
  - 293 European cities [schwaab2021-urban-trees-lst];
  - 510 cities worldwide [yang2022-global-tree-cooling-efficiency];
  - 229 cities in four climate zones [yu2025-tree-cooling-229-cities].
- **Rate-up (+1): dose-response gradient.** Both global studies report a consistent per-percent gradient, about
  0.063 °C LST per 1% tree cover, and 0.25 °C per 10%. The direction is the same across more than 1,000 cities and
  three independent teams.
- **Risk of bias, some concerns but not serious; no downgrade:** cross-sectional confounding by income, density,
  elevation and water. Bivariate models overestimate the effect, but multivariable cooling efficiency stays positive
  [yang2022-global-tree-cooling-efficiency]. Treeless green space cools 2-4 times less than trees
  [schwaab2021-urban-trees-lst], which argues against a simple "greenness" confounder.
- **Indirectness of the outcome:** none. The outcome *is* LST.
- **Final:** **Moderate**, for "more canopy is associated with lower daytime LST". Measured (satellite retrieval).
  Place: Europe and global. The mapping review notes tropical zones are under-represented
  [alonzo2025-trees-cooling-review]. Metric: surface temperature only.
- **Sources:** [schwaab2021-urban-trees-lst] [yang2022-global-tree-cooling-efficiency] [yu2025-tree-cooling-229-cities]
  [alonzo2025-trees-cooling-review].
- **Excluded:** [bowler2010-greening-sr], findings not reviewed.

**2b. Daytime LST cooling per % canopy in South Florida (magnitude)**
- **Start:** low.
- **Rate-up (+1): dose-response,** as in 2a.
- **Inconsistency (−1):** the studies disagree on whether humid or dry cities cool more per unit canopy
  [yang2022-global-tree-cooling-efficiency] vs [yu2025-tree-cooling-229-cities].
- **Indirectness (−1):** no humid subtropical US city is singled out, and tropical cities are under-represented.
- **Final:** **Very low** (erratum 1, 2026-12-10; first recorded as low, which the steps above do not reach). Measured,
  other climates. A per-tract LST cooling figure for Miami-Dade may only be shown as a labelled scenario.

**2c. Night-time LST**
- **Start:** low.
- **No dose-response upgrade:** the coefficient is small, about 0.007 °C per % and 0.04 °C per 10%.
- **Risk of bias, serious (−1):** bivariate regressions overestimated cooling efficiency "especially at night"
  [yang2022-global-tree-cooling-efficiency].
- **Final:** **Very low**. Measured. This matters because the South Florida trend is in night-time heat
  (literature-review finding 1).

**2d. Daytime air temperature** (erratum 2, 2026-12-10: first headed "Daytime 2 m air temperature"; the
[ziter2019-canopy-impervious] record gives no sensor height)
- **Start:** low. The evidence is:
  - bicycle traverses in one city [ziter2019-canopy-impervious];
  - a meta-analysis of mostly temperate measured studies, which finds air under trees on average 0.8 °C cooler
    [knight2021-urban-greening-review];
  - a field study in a humid tropical park [chow2016-tropical-urban-forest-comfort].
- **Rate-up (+1): dose-response.** Ziter reports a canopy gradient (non-linear), and the direction agrees with the
  meta-analysis.
- **Indirectness, serious (−1):** the evidence is temperate (Madison, mainly Europe). In humid climates, transpiration
  is limited by stomatal response and a non-transpiring tree can warm 2 m air [meili2021-tree-effects-partition]. That
  study is **modelled**, so it is used only to explain why indirectness is serious, not as effect evidence.
- **Supporting modelled range:** about 0.3 °C per 0.10 canopy [krayenhoff2021-cooling-hot-cities-review]. It is
  modelled and not used to raise the grade.
- **Final:** **Low**. Measured. Place: Madison, WI (temperate continental) and mainly temperate studies. No measured
  air-temperature canopy study in South Florida was found [muse2024-miami-lst-sat; urban-climatology.md].

**2e. Night-time air temperature**
- **Start:** low.
- **Inconsistency or null:** canopy effects at night were "limited", and impervious surface drove night heat
  [ziter2019-canopy-impervious]. Treed areas can be warmer at night [knight2021-urban-greening-review].
- **Indirectness (−1):** temperate evidence.
- **Final:** **Very low** for any night-time air cooling benefit.

**2f. ~40% canopy threshold**
- **Start:** low.
- **Imprecision / single study (−1):** one city, one summer.
- **Indirectness (−1):** temperate mid-sized city at block scale.
- The two multi-city studies report roughly linear LST slopes, not a threshold.
- **Final:** **Very low**. Measured, Madison, WI. Contested (governance §4). Matches the "may not" rule that 40% is a
  proven threshold.

**2g. Heat index / heat stress in humid climates**
- **Start:** low. The evidence is crowdsourced station analysis, about 600 European clusters, 2019 heatwave
  [chakraborty2022-urban-humidity]. Vegetation's association with heat index is about one sixth of its association
  with LST.
- **Indirectness, serious (−1):** European heatwave, not humid subtropics. The one humid tropical study found humidity
  to be the most uncomfortable variable, but did not quantify a canopy effect on heat index
  [chow2016-tropical-urban-forest-comfort].
- **Final:** **Very low**. Measured, Europe and Singapore. This is the most important open question for Miami
  (`urban-ecology.md`).

**2h. Heat-related mortality**
- **Start:** low.
- **Risk of bias, serious (−1):** the measured evidence is city-level ecological effect modification. Heat RR is 1.19
  in greener vs 1.46 in less green cities, and the authors say causality was not assessed; a corrigendum exists
  [choi2022-greenness-heat-mortality]. A second study finds green space associated with a lower heat effect across 340
  cities [sera2019-urban]. Neither is an intervention study.
- **Indirectness (−1):** between-city comparison, not planting. General greenness-mortality, HR 0.96 per 0.1 NDVI
  with I² 95%, is not heat-specific [rojasrueda2019-greenspace-mortality-meta].
- **Modelled evidence, low at most and then indirect:** a health impact assessment modelled 0.4 °C cooling and 1.84%
  fewer summer deaths from 30% tree cover in 93 European cities [iungman2023-trees-mortality]. A valuation modelled
  245-346 deaths avoided per year across 97 US cities, with value falling as AC spread [mcdonald2019-tree-cover-value].
- **Final:** **Very low**. Measured ecological plus **modelled** (Europe; 97 US cities). Matches the "may not" rule on
  "N trees prevent Z deaths".

**Difference from provisional:** "Moderate (surface)" holds only for the direction of daytime LST cooling (2a). It
falls to very low for South Florida magnitude (erratum 1; first written as low) and to very low at night. "Low (air)"
holds for daytime air temperature only. Night-time air temperature, the threshold, heat index and health are very low,
and the provisional table did not grade them.

### 3. Shade at transit stops

Provisional: **Moderate** [dzyuban2021-phoenix-transit-heat].

**3a. Radiant load / PET at the stop**
- **Start:** low. The evidence is micrometeorological measurement at bus stops of varying design, in one summer.
- **Rate-up (+1): large effect.** PET was 19 °C lower on average under shade.
- **Imprecision / single study (−1):** one city, one summer.
- **Inconsistency within the study:** a vegetated awning gave no significant afternoon reduction, so the effect depends
  on the design.
- **Indirectness:** serious for magnitude. Phoenix is hot-dry, and PET is a derived index. In humid South Florida, more
  diffuse radiation and higher humidity would likely shrink the shade benefit expressed as PET. The direction of the
  effect (shade lowers radiant load) is not climate-dependent, so no further downgrade is applied for direction.
- **Final:** **Low**. Measured inputs to a derived thermal index. Place: Phoenix, AZ (hot desert). The 19 °C figure is
  **very low** certainty as a South Florida magnitude.

**3b. Ridership or rider health**
- **Start:** low. The evidence is a multilevel ridership regression in Austin, TX [lanza2021-bus-stop-shade].
- Shelters did not moderate heat's effect on ridership. Canopy moderated it only slightly (1.6% vs 1.7% decrease).
- **Risk of bias (−1):** one weather station for exposure.
- **Indirectness (−1):** ridership is not heat exposure or health.
- **Final:** **Very low**. Measured, associational. Place: humid subtropical Texas, the closest climate analogue in this
  table.

**Difference from provisional:** Moderate → Low (3a) and very low (3b). A single-summer, single-city measurement
cannot be graded moderate under §2 once the large-effect upgrade is offset by imprecision. It is also contested under
§4 (single city, different climate).

### 4. Cool roofs

Provisional: **Moderate (building), low (health)** [bamdad2023-cool-roofs-climate-zones].

**4a. Roof surface temperature**
- **Start:** low. The only reviewed source is a narrative review: 1.4-4.7 °C roof surface reduction, mixing measured
  and simulated studies, with no risk-of-bias assessment [rawat2022-cool-roof-review].
- No rate-up: the measured component cannot be separated from the simulated one.
- **Final:** **Low**. Mixed. Place: global. Indirectness is modest: roof temperature physics transfers well to sunny
  South Florida.
- **Excluded:** [parker1997-florida-roof-reflectance] and [akbari2005-california-cool-roofs], findings not reviewed.
  Reading the Florida study in full is the single change most likely to raise this grade.

**4b. Indoor temperature**
- **Start:** low. Measured indoor temperature with data loggers, comparing intervention and non-intervention roofs in
  Ahmedabad slum homes [dutta2020-ahmedabad-cool-roofs].
- **Imprecision (−1):** the abstract reports no effect sizes.
- **Indirectness:** serious. Uninsulated tin and asbestos sheet roofs are not South Florida housing stock (most homes
  have AC). Mobile homes are a partial exception that has not been studied.
- **Final:** **Very low**. Measured. Place: Ahmedabad, India (hot semi-arid). The cluster RCT
  [bunker2024-burkina-cool-roof-trial] is a protocol with no results and contributes nothing yet.

**4c. Building cooling energy**
- **Start:** low, which is also the **cap**, because the evidence is a building-energy simulation. It found up to 14%
  (present) and 22% (future) annual energy savings in tropical and subtropical climates
  [bamdad2023-cool-roofs-climate-zones]. The narrative review figure of 15-36% savings mixes measured and simulated
  studies [rawat2022-cool-roof-review].
- **Indirectness:** Australian residential archetypes, though the subtropical climate is comparable. Not downgraded
  further: the climate match is reasonable and the direction is consistent.
- **Final:** **Low**, **modelled** (Australia). No South Florida savings percentage may be shown as observed
  (`infrastructure.md` may-not list).

**4d. Neighbourhood 2 m air temperature**
- **Start:** low, which is also the cap (modelled). The evidence is:
  - 0.2-0.6 °C cooling per 0.10 albedo in higher-quality modelling studies, with strong model dependence
    [krayenhoff2021-cooling-hot-cities-review];
  - surface UHI reduced much more than 2 m air UHI, with urban humidity raised (Baltimore-Washington)
    [li2014-cool-green-roofs];
  - about 0.5 °C daytime 2 m cooling (West Midlands) [macintyre2019-cool-roofs-mortality].
- **Inconsistency (−1):** results depend "strikingly" on model choice.
- **Indirectness:** the humidity increase is relevant in Miami because it may offset heat-index benefit. This is
  inference.
- **Final:** **Very low**, modelled.

**4e. Heat-related mortality**
- **Start:** low, which is also the cap (modelled). City-wide cool roofs offsetting about 18% of UHI-related seasonal
  heat mortality is a WRF simulation with exposure-response functions [macintyre2019-cool-roofs-mortality].
- **Indirectness, serious (−1):** a temperate UK city with low AC prevalence, compared with humid, near-universally
  air-conditioned South Florida.
- **Final:** **Very low**, **modelled**, West Midlands, UK. The cool-roof part of the blackout scenarios
  [stone2023-blackouts-mortality] is also modelled.

**Difference from provisional:** "Moderate (building)" → Low (surface, energy) and very low (indoor). The provisional
citation is a simulation, which §2 caps at low. "Low (health)" → very low, because modelled evidence from a temperate,
low-AC country is seriously indirect.

### 5. Cool pavements

Provisional: **Very low / contested**.

**5a. Pavement surface temperature**
- **Start:** low. The evidence is two field studies:
  - 4-6 °C cooler surface, one summer day, two neighbourhoods [middel2020-reflective-pavement-mrt];
  - 2.6-4.9 °C cooler surface, multi-platform, with difference-of-difference comparisons
    [taha2024-pacoima-cool-pavement].
- **Consistency:** good for direction and rough size. Taha's difference-of-difference comparison is not a
  well-described DiD design in the record, so no quasi-experiment upgrade.
- **Risk of bias (−1):** the Pacoima project was installed by the coating manufacturer, a possible conflict of
  interest.
- **Rate-up (+1): large, consistent effect** relative to measurement error.
- **Final:** **Low**. Measured. Place: Los Angeles area (Mediterranean, dry summer). Indirectness to South Florida is
  modest for surface temperature.

**5b. Near-surface air temperature**
- **Start:** low.
- **Imprecision (−1):** small effects: about −0.5 °C in the afternoon [middel2020-reflective-pavement-mrt]; −0.2 °C
  real-time and −1.2 °C difference-of-difference [taha2024-pacoima-cool-pavement].
- **Risk of bias:** as in 5a.
- **Final:** **Very low**. Measured.

**5c. Pedestrian mean radiant temperature / comfort**
- **Start:** low.
- **Inconsistency, serious (−1):** the direction conflicts. One study measured MRT about 4 °C higher at midday
  [middel2020-reflective-pavement-mrt]. The other measured MRT 0.9-1.3 °C lower [taha2024-pacoima-cool-pavement].
- **Risk of bias:** conflict of interest, and short campaigns.
- **Final:** **Very low, contested**. Show both positions (governance §4).

**5d. Health outcomes:** no evidence found.

**Excluded (findings not reviewed):** [king2026-phoenix-reflective-pavement] and [wang2021-cool-pavements-review].

**Difference from provisional:** the provisional single grade is split. Surface temperature goes **up** to low. Air
temperature and pedestrian MRT stay very low (MRT contested). The may-not rule on pedestrian comfort is unchanged.

### 6. Heat action plans

Provisional: **Low**.

**6a. Heat-related mortality**
- **Start:** low.
- **Rate-up (+1): quasi-experiment.** The Montreal evaluation is a difference-in-differences design on 2000-2007 death
  registry data [benmarhnia2016-montreal-hap], which is a design §2 names. **Recorded reason:** DiD on complete
  registry mortality, with effect heterogeneity in the expected direction (larger among older people and low-education
  neighbourhoods). The upgrade is **conditional**: the record notes reliance on parallel trends, and the comparison
  structure and pre-trend checks have not been read in full text.
- **Imprecision / single study:** Ahmedabad is pre/post with no control city, so no upgrade. Max RR at 47 °C fell from
  2.34 to 1.25, with about 1,190 deaths avoided per year (95% CI 162-2,218) [hess2018-ahmedabad-hap].
  `public-policy.md` reports a non-significant post-period IRR for Tmax > 40 °C of 0.95 (0.73-1.22). Secular trends,
  including AC uptake, may confound.
- **Supporting reviews:** both are weak. One reports generally reduced effects but with methodological problems
  [boeckmann2014-planned-adaptation-sr]. The other finds limited evidence [toloo2013-hws-systematic-review].
- **Indirectness, serious (−1):** temperate Canada and hot-semi-arid, low-AC India. Neither resembles humid
  subtropical, highly air-conditioned Miami-Dade. HAPs are also bundles, so components cannot be identified.
- **Final:** **Low**. Measured. Place: Montreal (humid continental) and Ahmedabad (hot semi-arid). Contested under §4:
  single cities, and different climates.

**6b. Miami-Dade plan outcomes**
- The local paper is a practice report on how the plan was developed, co-authored by the Chief Heat Officer
  [uejio2024-miami-dade-heat-action-plan]. Its vulnerability analysis is ecological and LST-based. Workshop
  recommendations are not effectiveness evidence.
- **Final:** **no outcome evaluation**. This is process evidence and is not graded as an outcome (evidence-grading
  skill quality bar).
- The NWS threshold change for Miami-Dade and Broward but not Palm Beach [nws-mfl2024-heat-criteria] is a candidate
  natural experiment, not evidence.

**Difference from provisional:** same grade, with reasons now recorded. `environmental-economics.md` ("Moderate") and
the Montreal "moderate" ratings in `research-methodology.md` and `public-policy.md` grade a single study, not the body
of evidence for South Florida. They must not be shown as the certainty of the evidence.

### 7. Heat warnings alone

Provisional: **Low** ("Mixed").

**7a. Mortality**
- **Start:** low.
- **Best-designed evidence:** a matched-day analysis of NWS alerts across 2,817 counties, 2006-2016, in Medicare adults
  65+ [weinberger2021-heat-alerts-medicare]. RR 1.005 (95% CI 0.997-1.013), a precise null. It covers US counties,
  including Florida. **ROBINS-E: some concerns.** Only 54.6% of alert days could be matched, and alerts are bundled
  with other actions.
- **Conflicting evidence:** about 2.6 lives saved per warning day in Philadelphia, from a single-city regression with a
  trend-line counterfactual [ebi2004-philadelphia-hhws]. **ROBINS-E: serious**, because of confounding by heat-wave
  characteristics. In the systematic review, 6 of 15 studies reported fewer deaths, and mostly pre/post designs
  [toloo2013-hws-systematic-review].
- **Inconsistency:** explained largely by risk of bias, so the grade follows the better study rather than being
  downgraded for inconsistency.
- **Final:** **Low** certainty that warnings alone produce **little or no** mortality reduction in US adults 65+.
  **Very low** certainty for any claim of benefit. Measured. Place: USA nationwide, and Philadelphia.
- **Indirectness:** moderate. The evidence covers older adults only, and the national alert thresholds differ from NWS
  Miami's lowered experimental criteria [nws-mfl2024-heat-criteria].

**7b. Heat-related hospitalisation**
- More admissions for heat stroke (RR 1.094) and fluid/electrolyte disorders (RR 1.040) on alert days
  [weinberger2021-heat-alerts-medicare]. This possibly reflects care-seeking, and the meaning is uncertain.
- **Final:** **Low**, measured.

**Difference from provisional:** same grade, but the direction must be explicit. "Low" here means low certainty of
little or no effect, not low certainty of benefit. This supports the may-not rule.

### 8. Cooling centres

Provisional: **Very low** ("reach studies only").

**8a. Mortality or morbidity**
- **Start:** low.
- **Indirectness, serious (−1):** the only outcome-linked estimate is "visiting cool places", OR 0.34, from 6
  case-control studies [bouchama2007-prognostic]. That exposure includes any cool place, not a cooling-centre
  programme.
- **Risk of bias, serious (−1):** confounding by health and mobility. People well enough to go out are less likely to
  die.
- **Final:** **Very low**. Measured, indirect. Place: mostly USA and Europe.

**8b. Reach and access**
- Visitors to 53 Maricopa County centres were often homeless or unemployed [berisha2016-maricopa-cooling-centers].
- About one third of the New York State population lives within walking distance of a centre
  [nayak2019-cooling-center-access].
- Access barriers are financial, physical and cultural, from qualitative interviews [sampson2013-cooling-behaviors].
- This is process evidence. It is reported descriptively and **not graded as an outcome**. Place: Phoenix area (hot
  desert), New York State and four US cities. None are humid subtropical.
- **Not relied on:** [gettel2025-maricopa-cooling-center-survey]. Its results beyond the abstract context were not
  reviewed. The Maricopa trend of deaths rising while centres doubled is context, not an effect estimate.

**Difference from provisional:** same grade (very low). `public-health.md`'s "Low-moderate" mislabels "visiting cool
places" as cooling-centre evidence and must not be used.

### 9. Worker rest, water and shade

Provisional: **Moderate (physiology)**.

**9a. Physiological heat strain**
- **Start:** low. The two reviews do not state that their included studies are randomised:
  - 21 studies, small and heterogeneous, including chamber simulations, finding that combined cooling gear plus rest
    cycles reduces heat stress [chicas2020-cooling-interventions-outdoor];
  - an umbrella review of 36 systematic reviews whose top-rated measures are cooling garments, acclimation, fitness and
    cold-water immersion [morris2020-occupational-heat-umbrella]. These are **not** rest, water or shade.
- **Indirectness (−1):** the evidence does not isolate rest, water and shade, and it uses chamber and healthy-adult
  outcomes.
- **Rate-up considered and withheld:** randomisation is not confirmed in the records.
- **Withdrawn by erratum 3 (2026-12-10).** The first text read: "Not downgraded below low: the direction is consistent
  with the physiology, and Florida field data show the need. On an average workday, 49% of Florida agricultural workers
  exceeded 38 °C core temperature [mac2021-florida-agricultural-workers]. In another sample, 66% were dehydrated and
  they took fewer breaks than recommended [rudner2025-florida-agworkers-heat]. These are exposure studies, not
  intervention evaluations." Neither reason is a rate-up the project rule allows, so it cannot cancel the −1 above. The
  Florida exposure figures stay as context for need, not as evidence for the grade.
- **Final:** **Very low** (erratum 3; first recorded as low). Measured. Place: global; the need data are from Florida
  (humid subtropical).

**9b. Heat-related illness or death**
- **Start:** low.
- **Indirectness (−1):** no intervention study on these endpoints. Exposure exceeded limits in all 14 fatalities in an
  OSHA case series [tustin2018-occupational-heat-limits]. Heat stress raises the odds of heat strain about 4-fold
  [flouris2018-occupational-heat-strain]. Both concern exposure, not the effect of controls.
- **Final:** **Very low**.

**Policy context, not evidence:** Florida bars political subdivisions from requiring private-employer heat protections
from 1 July 2024 [flsenate2024-hb433].

**Difference from provisional:** Moderate → Very low (erratum 3; first written as Low). The cited review supports
combined gear plus rest, not rest/water/shade as a package. The umbrella review's strongest measures are different
interventions, and randomisation is not established from the records.

### 10. Electric fans above 35 °C

Provisional: "Not recommended" (no certainty grade).

- **Outcome:** core temperature reduction from fan use at air temperature above 35 °C.
- **Start:** low. The source is a critical review, not a systematic one [meade2024-fans-critical-review], and the
  designs of the underlying studies are not in the record. Randomised laboratory trials probably exist, but they cannot
  be credited from the records.
- **Indirectness:** some. Humidity interactions are not quantified in the abstract. In humid South Florida, a fan's
  evaporative benefit is plausibly smaller, not larger, so this does not threaten the direction. No downgrade.
- **Related evidence:** a randomised crossover lab trial of indoor overheating in 16 older adults (Ottawa) found
  meaningful core-temperature rises at 31 °C and 36 °C [meade2024-indoor-overheating-rct]. It concerns indoor
  temperature, not fans, so it is used only to show that the 35 °C+ indoor scenario is physiologically relevant. That
  scenario applies to South Florida during outages, since outdoor air rarely exceeds 35 °C.
- **Final:** **Low** certainty that fans give no meaningful core-temperature benefit above 35 °C. Measured
  (review-level). Place: global laboratory and field evidence.
- **Recommendation:** "Do not rely on fans above 35 °C" stands. It is a precautionary recommendation, which can be
  strong even when certainty is low. The app must not present it as a high-certainty finding.

**Difference from provisional:** now graded. `infrastructure.md`'s "Moderate" cannot be confirmed from the record.

---

## What would change these grades

- **Raise:** full-text review of [parker1997-florida-roof-reflectance] (4a, 4c). Full-text check of the Montreal DiD
  comparison and pre-trends (6a). Local paired air-temperature and heat-index measurements under canopy and at shaded
  vs unshaded Miami-Dade Transit stops (2d, 2g, 3a). Underlying-trial designs for the fan review (10).
- **Lower:** a failed parallel-trends check in Montreal (6a → very low). Confirmation of a material conflict of interest
  in Pacoima (5a).
- **Before these grades reach the app:** the claims register needs a `grade` column, as the evidence-grading skill
  plans for step 8. The literature-review table should be replaced by the per-outcome rows above, each with the
  framework label "GRADE-style, project rule". Rows flagged contested need their two-sided presentation.

## Sources relied on

No new sources were added. Every id below exists in `bibliography.json` as an id or an `x-aliases` entry.

barreca2016-ac-mortality-decline; bouchama2007-prognostic; sera2020-airconditioning; bobb2014-adaptation;
chua2023-ac-net-mortality; ito2018-equitable-ac-nyc; romitti2022-ac-inequality; skarha2021-irma-nursing-homes-power;
stone2023-blackouts-mortality; schwaab2021-urban-trees-lst; yang2022-global-tree-cooling-efficiency;
yu2025-tree-cooling-229-cities; alonzo2025-trees-cooling-review; ziter2019-canopy-impervious;
knight2021-urban-greening-review; krayenhoff2021-cooling-hot-cities-review; meili2021-tree-effects-partition;
chakraborty2022-urban-humidity; chow2016-tropical-urban-forest-comfort; choi2022-greenness-heat-mortality; sera2019-urban;
rojasrueda2019-greenspace-mortality-meta; iungman2023-trees-mortality; mcdonald2019-tree-cover-value; muse2024-miami-lst-sat;
dzyuban2021-phoenix-transit-heat; lanza2021-bus-stop-shade; rawat2022-cool-roof-review; bamdad2023-cool-roofs-climate-zones;
dutta2020-ahmedabad-cool-roofs; bunker2024-burkina-cool-roof-trial; li2014-cool-green-roofs; macintyre2019-cool-roofs-mortality;
middel2020-reflective-pavement-mrt; taha2024-pacoima-cool-pavement; benmarhnia2016-montreal-hap; hess2018-ahmedabad-hap;
boeckmann2014-planned-adaptation-sr; toloo2013-hws-systematic-review; uejio2024-miami-dade-heat-action-plan;
nws-mfl2024-heat-criteria; weinberger2021-heat-alerts-medicare; ebi2004-philadelphia-hhws; berisha2016-maricopa-cooling-centers;
nayak2019-cooling-center-access; sampson2013-cooling-behaviors; chicas2020-cooling-interventions-outdoor;
morris2020-occupational-heat-umbrella; mac2021-florida-agricultural-workers; rudner2025-florida-agworkers-heat;
tustin2018-occupational-heat-limits; flouris2018-occupational-heat-strain; flsenate2024-hb433; meade2024-fans-critical-review;
meade2024-indoor-overheating-rct; guyatt2011-grade-rating-up; higgins2024-robins-e; woodruff2014-navigation-guide.

**Cited but explicitly not relied on (findings not reviewed or results not reviewed):** parker1997-florida-roof-reflectance;
akbari2005-california-cool-roofs; king2026-phoenix-reflective-pavement; wang2021-cool-pavements-review; bowler2010-greening-sr;
gettel2025-maricopa-cooling-center-survey (context figure only).

---

## Errata

All three are dated 2026-12-10 and were made by the methodology auditor, who wrote this audit. Each is marked in place
above with its first-recorded value. No other text was changed.

### Erratum 1. Row 2b: final grade corrected from low to very low

- **What was wrong:** row 2b records four steps: start low, +1 dose-response, −1 inconsistency, −1 indirectness. It
  then records the final grade as **low**. Applied as written, those steps reach **very low** (low → moderate → low →
  very low). No reason for a different result was written on the row.
- **Rule:** `docs/research-governance.md` §2 lists the starting levels and the reasons to rate up and down. It sets no
  other rule for combining steps. The `bibliography.json` record for [guyatt2011-grade-rating-up] lists the rate-up
  reasons only and says nothing about how they combine with downgrades. I am not relying on any further GRADE guidance
  from memory.
- **Robustness:** the corrected grade does not depend on whether a dose-response rate-up should count for a magnitude
  question that has serious inconsistency. Without the rate-up, low −1 −1 also ends at very low, the floor.
- **Unchanged:** 2a (moderate, direction of daytime LST only). 2b stays contested (cross-cutting finding 4). A per-tract
  LST cooling figure for Miami-Dade may still be shown only as a labelled scenario. Cross-cutting finding 5 still holds.
- **How it was found:** the research director raised it as a query in revision 1 of
  `docs/research/report-template-and-flow.md` (revision record, "Raised by me while revising"). The query was correct.
- **Copies that still say "2b low".** Each owner corrects their own copy, routed through Kai:
  - research director: `docs/research/report-template-and-flow.md` §9 row C1a-SF; `knowledge/research-director/examples/synthesis-paragraph-canopy.md` (line 20); `knowledge/research-director/examples/publication-decision-record.md` (line 13);
  - urban ecologist: `knowledge/urban-ecologist/docs/01-tree-cooling-by-metric.md` (line 67); `knowledge/urban-ecologist/examples/street-trees-intervention-card.md` (row 2); `knowledge/urban-ecologist/open-questions.md` (item 6);
  - orchestrator: the copy at `docs/product/report-template-and-flow.md`;
  - mine, as historical records left unedited: `docs/research/audits/knowledge-cross-review-2026-12-10.md` (line 41) and `docs/research/audits/round-c-report-template-review-2026-12-10.md` ("What passes"). Both are corrected by this erratum.

### Erratum 2. Row 2d: "2 m" removed from the outcome label

- **What was wrong:** the 2d heading and summary row said "Daytime 2 m air temperature". The
  [ziter2019-canopy-impervious] record says "daytime air temperature" measured by bicycle traverses and gives no sensor
  height. The [knight2021-urban-greening-review] record says "air temperature under trees" and also gives no height.
  "2 m" was my wording, not the sources'.
- **Corrected label:** "Daytime air temperature (sensor height not recorded)". The grade (low) and its steps are
  unchanged.
- **Unaffected:** the 2d mention of "2 m air" for [meili2021-tree-effects-partition], whose record states 2 m, and row
  4d, whose records ([li2014-cool-green-roofs], [macintyre2019-cool-roofs-mortality]) state 2 m.
- **Copy that still says "2 m" for Ziter:** `knowledge/research-director/examples/synthesis-paragraph-canopy.md`
  (line 22), owned by the research director.
- **How it was found:** my own Round C review, finding m4.

### Erratum 3. Row 9a: final grade corrected from low to very low

- **What was wrong:** row 9a records start low and indirectness (−1). It then says "not downgraded below low" because
  the direction is consistent with physiology and Florida exposure data show the need. Neither is a reason the project
  rule allows for rating up (large effect, dose-response gradient, or confounding that would bias toward the null;
  governance §2). So the reason cannot cancel the −1. The steps reach **very low**.
- **Unchanged:** 9b (very low). The Florida exposure figures stay as context for need. The HB 433 policy note is
  unchanged.
- **Downstream:** a search of `docs/` and `knowledge/` for "9a" found no copies. Dossier text that grades occupational
  controls (for example `public-policy.md` "Moderate (physiology)", already flagged in cross-cutting finding 3) must not
  be raised to "low" because of the old row 9a.
- **How it was found:** I re-checked every row's arithmetic while answering the 2b query. No one raised it. I am
  recording it here so it is not corrected silently.
- **Other rows checked:** every other row's steps reach its recorded grade, or the row records a reason not to apply a
  step: 1a and 1b (no double counting for confounding, already disputed in
  `round-a-challenge-2026-12-10-research-director-ac-grade.md`), 3a (indirectness applied to magnitude only), 4b (floor)
  and 7a (inconsistency explained by risk of bias).
