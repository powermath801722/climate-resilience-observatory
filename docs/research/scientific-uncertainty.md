# Scientific uncertainty and the Observatory's claim rules

This is the binding rulebook for anything the app shows or any agent writes. It consolidates the "may / may not"
sections of every division dossier. The methodology auditor enforces it; a violation blocks a release.

## 1. Every number carries five labels

| Label | Allowed values | Example |
|---|---|---|
| Metric | air temperature, land surface temperature (LST), heat index, WBGT, UTCI, wet-bulb, apparent temperature, count, rate, index score | "Land surface temperature" |
| Data type | station observation, reanalysis, satellite retrieval, forecast, projection, model estimate, survey estimate, official statistic | "Satellite retrieval (Landsat 8/9 C2 L2)" |
| Place and scale | point, grid cell (size), tract, county; population-weighted or not | "Mean over tract 12086000107" |
| Time | date or period, time of day, local or UTC | "Clear-sky scenes, Jun-Aug 2024, late-morning overpass (about 11:45 EDT in the 2024 sample)" |
| Uncertainty | interval, model spread, MOE, retrieval error, or "not quantified" | "RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7) [malakar2018-landsat-lst]; urban error not quantified" |

## 2. Distinctions that must never blur

| Never confuse | With | Rule |
|---|---|---|
| Weather | Climate | Climate claims need 30-year baselines or explicit trend methods |
| LST | Air temperature or "feels like" | Always name LST; summer LST is not significantly related to air temperature in Miami-Dade |
| Exposure | Vulnerability or risk | Risk = hazard × exposure × vulnerability; show each layer separately |
| Association | Causation | Cross-sectional coefficients are "associations", never "effects" or "impacts" |
| Statistical significance | Practical importance | Effect sizes with intervals first, p-values second |
| Projection | Observation or forecast | Projections are ranges across models and scenarios, labelled as such |
| Area estimate | Individual fact | No statement about a resident from a tract value |
| Modelled intervention effect | Measured effect | Tag every intervention claim "measured" or "modelled" and give the place |

## 3. The app MAY state (with citation)

- Florida stations show significant increases in summer heat index and WBGT since 1950, strongest at night and on southern coasts.
- Global warming of about 1.1 °C since 1850-1900 is human-caused.
- Heat is associated with higher mortality and several kinds of illness in US and multi-country studies (pooled estimates with CIs).
- Satellite surface temperatures are, on average, higher in lower-income and majority Black or Hispanic tracts in most US cities.
- Residential AC strongly protects against heat death, and AC access is unequal.
- Florida nursing homes that lost power after Hurricane Irma had higher mortality.
- Reflective roofs lower roof surface temperatures and usually reduce cooling energy in hot climates.
- Shade lowers radiant heat load at transit stops.
- Dated, sourced policy facts: Miami-Dade Chief Heat Officer (2021); HB 433 effective 1 July 2024 bars local mandates on private
  employers; OSHA heat rule proposed 30 Aug 2024, not final as of Aug 2026; NWS Miami experimental thresholds.
- That EJScreen and CEJST were removed from federal websites in early 2025, per archivists, and where archives exist.

## 4. The app MAY NOT state

- That any resident, household or building faces a given risk because of its tract's values.
- That 35 °C wet-bulb is "the" survival limit, or any single threshold is.
- That a summer LST map shows the air temperature residents experience.
- That 2024's record hot nights were caused by climate change (no attribution performed).
- That a single-model CMIP6 run is "the forecast", or projections beyond what the data source covers.
- That redlining caused a measured temperature difference.
- That cool pavements improve pedestrian comfort; that cooling centres or heat warnings reduce deaths; that any Miami-Dade
  programme reduced harm; that backup-power mandates have been shown to save lives.
- That planting N trees will lower temperature by Y or prevent Z deaths, unless shown as a labelled local scenario with uncertainty.
- That 40% canopy is a proven threshold for South Florida.
- That fans are adequate protection above 35 °C.
- That a composite index (SVI, HVI, NRI) is a probability of harm or "the" measure of vulnerability.
- Florida dollar costs of heat as observed figures (none exist).
- County statistics such as "600 excess heat deaths a year" without the label "county estimate; method not published".
- Global attributable fractions as Miami-Dade figures.
- Unadjusted local hot-spot (LISA) maps as findings.

## 5. Evidence grading

Same rule as `docs/research-governance.md` §2:

- GRADE-style certainty: high, moderate, low, very low. Risk of bias assessed with ROBINS-E.
- Randomised evidence starts at **high**. All non-randomised evidence starts at **low**; a well-designed quasi-experiment
  (difference-in-differences, interrupted time series with a control, regression discontinuity, synthetic control) may be
  rated up to **moderate**, with the reason recorded.
- **Modelled or simulated effects are never graded above low** as evidence of a real-world outcome, and always carry the tag
  "modelled" with the place modelled.
- Because the Navigation Guide starts observational studies at moderate, grades from sources that use it are not comparable;
  the app says which framework produced each grade.

## 6. Communicating uncertainty

Show numeric ranges rather than vague words; evidence suggests this costs little public trust. Show evidence quality next to the
claim, not in a footnote. When divisions disagree, show both positions and the reason they differ.
