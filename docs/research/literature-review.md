# Cross-division literature review

Synthesis of the twelve division dossiers and the South Florida case study (research completed 2026-12-10).
Every bracketed id is a record in `bibliography.json`; 369 of the 401 records were matched against Crossref and
OpenAlex by `scripts/verify_citations.py` (see `citation-audit.md`). Read the division files for the full argument.

*Revised 2026-12-10 (Step 10 follow-up, research director):* finding 4 rewritten so the individual-level claim cites the
individual-level meta-analysis [bouchama2007-prognostic] with its grade and interval, and the area-level panel
[barreca2016-ac-mortality-decline] is cited only for an area-level association; the finding 6 table follows the auditor's
errata 1-3 and marks contested rows; a disagreement row for the AC grade (owner decision D1) is added. Not yet
re-audited.

## The answer so far to the primary research question

**How do climate change, urban development, environmental conditions and socioeconomic inequality interact to produce
unequal heat exposure and health risk in South Florida, and which interventions work?**

1. **The hazard is rising, and it is rising fastest at night and in humidity, not in very hot days.**
   Florida stations show significant increases in summer heat index and WBGT since 1950, strongest in night-time minima
   and at southern coastal sites including Miami [mcallister2022-florida-summer-heat-stress] [cloutierbisbee2019-florida-heatwaves].
   Rising dewpoint drives most of the Southeast's WBGT increase [milrad2025-southeast-humid-heat]. Statewide there is no clear
   trend in very hot days, but very warm nights in 2020-2024 were about triple the long-term average [stevens2026-state-climate-summaries].
   Our own ERA5 grid-cell count for Miami (nights with Tmin at or above 80 °F) went from 15 a year in 1991-2000 to 44 in
   2011-2020 and 83 in 2024 (`samples/climate/`; reanalysis, not station data, no attribution performed).

2. **Urban form adds to the hazard, but the size of that addition depends on which temperature you measure.**
   Surface heat islands from satellites are several times larger than air-temperature heat islands [venter2021-crowdsourced-cuhi],
   and in Miami-Dade summer land surface temperature is not significantly correlated with air temperature [muse2024-miami-lst-sat].
   In wet climates, cities raise wet-bulb temperature rather than offsetting it with drier air [zhang2023-urban-humid-heat].
   Night-time heat tracks impervious surface and stored heat more than canopy [ziter2019-canopy-impervious].

3. **Exposure is unequal, robustly on the surface and less certainly in the air people breathe.**
   In most US cities lower-income and Black and Hispanic tracts have hotter surfaces and less canopy
   [hsu2021-suhi-disparities] [benz2021-surface-heat-race-class] [mcdonald2021-tree-cover-income], including canopy inequity in
   Miami-Dade [flocks2011-miami-dade-tree-equity]. Almost all of this evidence is satellite surface temperature; air-temperature
   and heat-index disparities are smaller and much less studied [wilson2020-redlining-heat-management]. Redlined areas are hotter
   and less treed on average, but whether the 1930s maps *caused* this is contested [fishback2024-fha-redlining]
   [aaronson2021-holc-maps-effects].

4. **Vulnerability in South Florida is bound up with air conditioning: associated with lower heat-death risk, and a single
   point of failure when the power goes out.**
   *Individual level.* In a meta-analysis of six case-control studies (1,065 deaths; mostly USA and Europe; study periods
   not recorded), working home AC was associated with lower odds of heat-wave death: pooled OR 0.23, 95% CI 0.1-0.6
   [bouchama2007-prognostic]. The interval is from the PubMed abstract as read by the methodology auditor on 2026-12-10; our
   bibliography record does not yet hold it (librarian task V18e). The source warns that this may be confounded by health
   and wealth, which would make the association look stronger than it is. Certainty: **low** (GRADE-style, project rule; measured;
   contested, evidence from other climates). The grade is the owner's decision D1; Moderate and Very low positions are
   recorded (`interviews/round-a/research-director-ac-grade.md` §6).
   *Area level.* Higher AC prevalence was associated with lower heat-mortality risk in the USA 1900-2004 and in Canada,
   Japan, Spain and the USA 1972-2009 [barreca2016-ac-mortality-decline] [sera2020-airconditioning]; certainty **low**
   (measured, ecological). These area-level panels say nothing about any individual. How much of the long-term decline AC
   explains is **very low** certainty (finding 6 table).
   A national tract index that includes AC prevalence as one of four factors rated the Southeast lowest in heat
   vulnerability; it was not validated against health outcomes in that paper [reid2009-heat-vulnerability-mapping]. AC
   access and affordability are unequal [romitti2022-ac-inequality]. After Hurricane Irma (2017), Florida nursing-home
   residents whose facility lost power had higher odds of death within 7 days (OR 1.25, 95% CI 1.05-1.48; Medicare
   retrospective cohort; facility-level power status; an outage-hazard result, not an AC grade)
   [skarha2021-irma-nursing-homes-power]. Death surveillance for Irma recorded power outage among the most common
   circumstances of death (descriptive) [issa2018-irma].
   In simulations for Atlanta, Detroit and Phoenix, heatwave-plus-blackout events more than doubled heat mortality
   (**modelled**) [stone2023-blackouts-mortality]. AC is therefore associated with lower heat-death risk and is also a single point
   of failure.

5. **Heat harms health, but no local exposure-response function exists for the three counties.**
   Heat is associated with higher mortality and with renal, heat-illness and mental-health morbidity across designs and countries
   [gasparrini2015-multicountry] [sun2021-ed] [liu2021-kidney] [liu2021-mentalhealth]. Thresholds are locally adapted
   [gasparrini2015-multicountry]. We found no peer-reviewed heat-mortality or ED study for Miami-Dade, Broward or Palm Beach.
   CDC PLACES tract values are modelled estimates, and CDC warns against using them to evaluate programmes [cdc-places-2025-tract].

6. **The intervention evidence is weaker than the policy discourse suggests.**

   **Grades below were re-graded on 2026-12-10** by the methodology auditor under the single rule in
   `docs/research-governance.md` section 2, separately for each outcome, with every reason recorded in
   `docs/research/audits/intervention-grades-2026-12-10.md`. That file is authoritative; this table is its summary,
   brought in line with its errata 1-3 (2026-12-10: rows 2b and 9a now very low; "2 m" removed from row 2d). All
   evidence is non-randomised, so it starts at low. "Contested" follows the audit's cross-cutting finding 4 (single study,
   single city, other climate or conflicting results), plus rows 1a and 1b, which the auditor has since agreed meet the
   other-climate trigger (`audits/round-a-challenge-2026-12-10-research-director-ac-grade.md`, "Errors in my own audit").

   | Intervention | Outcome | Certainty | Measured or modelled | Key caveat |
   |---|---|---|---|---|
   | Residential AC access | Working home AC vs individual heat-wave death (1a) | Low (audited); **owner decision D1 pending**; contested | Measured (case-control meta-analysis) | OR 0.23, 95% CI 0.1-0.6 [bouchama2007-prognostic]; confounding by health and wealth possible; Moderate and Very low positions recorded |
   | | Population AC prevalence vs heat-mortality risk, direction (1b) | Low; contested | Measured, area-level | Historical and multi-country panels; not South Florida |
   | | Share of the historical mortality decline due to AC (1c) | Very low | Measured, area-level | Studies disagree: most of it, 14-20%, or no city-level effect |
   | | AC access or subsidy programmes in South Florida (1d) | No outcome evidence; not gradable | None | No programme evaluated |
   | Tree canopy | Daytime land surface temperature, direction (2a) | Moderate | Measured (satellite) | Only step up that survives; surface, not air |
   | | Daytime LST cooling per % canopy in South Florida, magnitude (2b) | **Very low** (erratum 1; first recorded as low); contested | Measured, other climates | Humid vs dry studies disagree; tropical cities under-represented; any local figure only as a labelled scenario |
   | | Daytime air temperature, sensor height not recorded (2d) | Low | Measured | Smaller than surface effect; mostly temperate cities (erratum 2: "2 m" was not in the sources) |
   | | Night-time air or surface temperature (2c, 2e) | Very low | Measured | Night heat tracks impervious surface |
   | | Heat index in a humid climate (2g) | Very low | Measured (Europe) | Humidity trade-off untested in Miami |
   | | 40% canopy threshold (2f) | Very low; contested | Measured, one city | Madison, WI only |
   | | Heat mortality (2h) | Very low | Area-level and modelled | No causal estimate |
   | Shade at transit stops | Radiant load at the stop (3a) | Low; contested | Measured (Phoenix) | Arid city, one summer |
   | Cool roofs | Roof surface temperature | Low | Mixed | Florida field study not yet reviewed |
   | | Cooling energy | Low | Modelled | Simulation, other climates |
   | | Indoor temperature | Very low | Measured (Ahmedabad) | No effect sizes in abstract |
   | | Heat mortality | Very low | Modelled (UK) | Does not transfer to air-conditioned Florida |
   | Cool pavements | Surface temperature (5a) | Low; contested | Measured (Los Angeles area) | Manufacturer-installed project (possible conflict of interest) |
   | | Pedestrian radiant load or comfort (5c) | Very low, contested | Measured | Studies conflict; one measured higher radiant load |
   | Heat action plans | Mortality (6a) | Low; contested | Measured | Single-city designs; conditional on Montreal pre-trends |
   | | Miami-Dade plan outcomes | No evaluation | | Process evidence only |
   | Heat warnings alone | Mortality, adults 65+ (7a) | Low certainty of little or no effect; contested | Measured | Value depends on attached actions |
   | Cooling centres | Mortality or illness | Very low | Measured, indirect | Reach studies only |
   | Worker rest, water, shade | Physiological strain (9a) | **Very low** (erratum 3; first recorded as low) | Measured | Evidence does not isolate rest, water and shade; Florida exposure data show need, not effect; Florida preempts local mandates |
   | | Heat illness or death (9b) | Very low | Indirect | |
   | Fans above 35 °C | Core temperature | Low certainty of no meaningful benefit | Measured (review) | Do not rely on fans in extreme heat |

   No intervention has measured air-temperature, heat-index or health evidence from Miami-Dade, Broward or Palm Beach;
   any local effect size in the app must be a labelled scenario or a cited estimate from another place.

## Where the divisions agree

- **Label the metric.** Every division independently concluded the app must never present land surface temperature as air
  temperature, heat stress or health risk.
- **No individual inference.** Tract values describe areas, never residents (ecological fallacy) [greenland1989-ecological].
- **Indices are choices.** Composite vulnerability indices change with weighting and scale and are rarely validated against
  health outcomes [niu2021-hvi-systematic-review] [rufat2019-social-vulnerability-validity] [beccari2016-indicators].
- **Projections are ranges.** Single-model runs are not forecasts; near-term regional spread is dominated by model differences
  and internal variability [hawkins2009-uncertainty].

## Where they disagree, and the app must show both sides

| Question | Positions | Why it matters here |
|---|---|---|
| Does humidity add predictive power for mortality? | Physiology says yes; large epidemiological studies find little added value [armstrong2019-humidity-mortality] [baldwin2023-humidity-debate] | Evidence base skews to cooler countries; Miami is the open case |
| Is 35 °C wet-bulb the survival limit? | Theoretical [sherwood2010-adaptability-limit] vs empirical ~31 °C or lower [vecellio2022-psu-heat] | Show no single threshold |
| Do trees cool more in humid or dry cities? | Dry [yang2022-global-tree-cooling-efficiency] vs humid [yu2025-tree-cooling-229-cities] | Both LST-based; local air data needed |
| Is LST a good exposure proxy? | Used by most equity studies vs decoupled from air temperature in Miami summer [muse2024-miami-lst-sat] | Decides how the heat atlas is labelled |
| Did redlining cause today's heat gaps? | Lasting map effects [aaronson2021-holc-maps-effects] vs FHA, not HOLC [fishback2024-fha-redlining] | Use "marker of disinvestment", not "cause" |
| Is the Southeast less vulnerable? | Lowest score on an index that includes AC prevalence, not validated against outcomes [reid2009-heat-vulnerability-mapping] vs outage fragility (modelled) [stone2023-blackouts-mortality] | Present AC as associated with lower heat-death risk (low certainty, finding 4) and as fragile |
| How certain is the AC and heat-wave death association (row 1a)? | Low (auditor; research director) vs Moderate (case recorded in the audit; `public-health.md`) vs Very low (strict reading of the large-effect rule) [bouchama2007-prognostic] [guyatt2011-grade-rating-up] | Owner decision D1; full text of the meta-analysis would settle it |
| Do heat alerts save lives? | Philadelphia benefit vs national null for older adults | Mixed; do not claim effect |
| Which spatial model handles confounding? | Spatial random effects vs design-based methods [hodges2010-spatial-confounding] [reich2021-spatial-causal-inference-review] | No consensus; prefer quasi-experiments |

## What this means for the Observatory

The research changes the product in four concrete ways:

1. **Lead with night-time and humid heat**, not daytime air temperature, because that is where the measured South Florida trend is.
2. **The heat atlas is three maps, not one:** surface temperature (Landsat), air temperature and heat index (stations, reanalysis,
   sensors where available), each with its own label, date and uncertainty. The summer LST and air-temperature decoupling in
   Miami-Dade is shown to users, not hidden.
3. **The adaptation lab shows evidence grades and a measured / modelled tag on every intervention**, and flags displacement risk
   next to greening opportunity.
4. **Natural experiments are a research feature.** NWS Miami lowered heat-alert thresholds for Miami-Dade (2023) and Broward (2024)
   but not Palm Beach [nws-mfl2024-heat-criteria]; the app can support a comparison-county evaluation without asserting its result.

The full may / may-not claim rules are consolidated in `scientific-uncertainty.md`; open questions are in `research-gaps.md`.
