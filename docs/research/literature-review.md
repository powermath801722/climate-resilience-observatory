# Cross-division literature review

Synthesis of the twelve division dossiers and the South Florida case study (research completed 2026-12-10).
Every bracketed id is a record in `bibliography.json`; 369 of the 401 records were matched against Crossref and
OpenAlex by `scripts/verify_citations.py` (see `citation-audit.md`). Read the division files for the full argument.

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

4. **Vulnerability in South Florida is shaped by air conditioning, which protects until the power fails.**
   Residential AC is strongly protective against heat death [barreca2016-ac-mortality-decline], which is why national indices rate
   the Southeast as less vulnerable [reid2009-heat-vulnerability-mapping]. But AC access and affordability are unequal [romitti2022-ac-inequality], and
   after Hurricane Irma, Florida nursing homes that lost power had higher mortality [skarha2021-irma-nursing-homes-power] [issa2018-irma].
   Simulated heatwave-plus-blackout events in other US cities more than double heat mortality [stone2023-blackouts-mortality].
   AC is therefore both protection and a single point of failure.

5. **Heat harms health, but no local exposure-response function exists for the three counties.**
   Heat is associated with higher mortality and with renal, heat-illness and mental-health morbidity across designs and countries
   [gasparrini2015-multicountry] [sun2021-ed] [liu2021-kidney] [liu2021-mentalhealth]. Thresholds are locally adapted
   [gasparrini2015-multicountry]. We found no peer-reviewed heat-mortality or ED study for Miami-Dade, Broward or Palm Beach.
   CDC PLACES tract values are modelled estimates, and CDC warns against using them to evaluate programmes [cdc-places-2025-tract].

6. **The intervention evidence is weaker than the policy discourse suggests.**

   **Grades below were re-graded on 2026-12-10** by the methodology auditor under the single rule in
   `docs/research-governance.md` section 2, separately for each outcome, with every reason recorded in
   `docs/research/audits/intervention-grades-2026-12-10.md`. That file is authoritative; this table is its summary. All
   evidence is non-randomised, so it starts at low.

   | Intervention | Outcome | Certainty | Measured or modelled | Key caveat |
   |---|---|---|---|---|
   | Residential AC access | Working AC vs individual heat-wave death | Low | Measured | Strong confounding by health and wealth; research director to confirm (a case for Moderate is recorded) |
   | | Share of the historical mortality decline due to AC | Very low | Measured, area-level | Studies disagree: most of it, 14-20%, or no city-level effect |
   | Tree canopy | Daytime land surface temperature, direction | Moderate | Measured (satellite) | Only step up that survives; surface, not air |
   | | Daytime air temperature | Low | Measured | Smaller than surface effect; mostly temperate cities |
   | | Night-time air or surface temperature | Very low | Measured | Night heat tracks impervious surface |
   | | Heat index in a humid climate | Very low | Measured (Europe) | Humidity trade-off untested in Miami |
   | | 40% canopy threshold | Very low | Measured, one city | Madison, WI only |
   | | Heat mortality | Very low | Area-level and modelled | No causal estimate |
   | Shade at transit stops | Radiant load at the stop | Low | Measured (Phoenix) | Arid city |
   | Cool roofs | Roof surface temperature | Low | Mixed | Florida field study not yet reviewed |
   | | Cooling energy | Low | Modelled | Simulation, other climates |
   | | Indoor temperature | Very low | Measured (Ahmedabad) | No effect sizes in abstract |
   | | Heat mortality | Very low | Modelled (UK) | Does not transfer to air-conditioned Florida |
   | Cool pavements | Surface temperature | Low | Measured (Los Angeles area) | |
   | | Pedestrian radiant load or comfort | Very low, contested | Measured | Studies conflict; one measured higher radiant load |
   | Heat action plans | Mortality | Low | Measured | Single-city designs; conditional on Montreal pre-trends |
   | | Miami-Dade plan outcomes | No evaluation | | Process evidence only |
   | Heat warnings alone | Mortality (adults 65+) | Low certainty of little or no effect | Measured | Value depends on attached actions |
   | Cooling centres | Mortality or illness | Very low | Measured, indirect | Reach studies only |
   | Worker rest, water, shade | Physiological strain | Low | Measured | Agricultural workers; Florida preempts local mandates |
   | | Heat illness or death | Very low | Indirect | |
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
| Is the Southeast less vulnerable? | High AC [reid2009-heat-vulnerability-mapping] vs outage fragility [stone2023-blackouts-mortality] | Present AC as protective and fragile |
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
