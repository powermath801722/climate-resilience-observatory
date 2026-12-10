---
title: Project glossary
agent: all
sources:
  - repo: docs/research/atmospheric-science.md, urban-climatology.md, remote-sensing-gis.md, climate-science.md,
          public-health.md, environmental-justice.md, risk-and-resilience.md, statistical-methods.md,
          research-methodology.md, data-quality-and-provenance.md, scientific-uncertainty.md, research-governance.md
summary: Definitions used across the Observatory. Each points to the dossier that explains it with sources.
related: [knowledge/_shared/README.md, docs/research/scientific-uncertainty.md]
---

# Glossary

Definitions are short; the cited dossier holds the evidence and sources. If a term is used differently in a source, say so.

## Temperature and heat stress (atmospheric-science.md, urban-climatology.md, remote-sensing-gis.md)

| Term | Meaning here | Do not confuse with |
|---|---|---|
| Air temperature | Temperature of the air, normally measured about 2 m above ground in a shaded, ventilated shelter | Land surface temperature |
| Land surface temperature (LST) | Radiometric temperature of surfaces (roofs, roads, leaves) retrieved from satellite thermal bands; clear-sky only; Landsat overpass is late morning | Air temperature or "feels like". In Miami-Dade summer, LST is not significantly related to air temperature |
| Heat index (HI) | Apparent temperature from air temperature and humidity in shade (NWS algorithm); state the algorithm used | WBGT |
| WBGT | Wet-bulb globe temperature: an occupational heat-stress index including humidity, radiation and wind; usually estimated, and estimation methods differ | Heat index |
| UTCI | Universal Thermal Climate Index: a model-based equivalent temperature for outdoor thermal stress | Air temperature |
| Wet-bulb temperature (Tw) | Lowest temperature reachable by evaporative cooling. No single Tw is "the" survival limit; theoretical and empirical limits differ | A safety threshold |
| Apparent temperature | Generic "feels like" family; Open-Meteo's formula was not confirmed in this research | Heat index (unless the algorithm is stated) |
| Hot night | Here, a night whose minimum temperature stays at or above a stated threshold (e.g. 80 °F), with data type stated | A heatwave |
| Surface UHI (SUHI) | Urban-rural difference in LST; typically several times larger than the air-temperature UHI | Canopy-layer UHI |
| Canopy-layer UHI | Urban-rural difference in air temperature below roof level | Surface UHI |
| HeatRisk | NWS/CDC experimental product rating heat relative to local climate, levels 0-4 | An observed health outcome |

## Climate data (climate-science.md)

| Term | Meaning here |
|---|---|
| Station observation | Measured at a weather station (e.g. Miami Intl, GHCN-Daily). Point value, subject to siting changes |
| Reanalysis (ERA5) | Model-assimilated gridded estimate; not station data. ERA5 daily highs ran about 2 °C below Miami airport in early July 2024 (samples) |
| Climate normal | 30-year average for a baseline period, currently 1991-2020 |
| Projection | Model simulation of a future under a scenario; shown as a range across models and scenarios, never one run |
| SSP | Shared Socioeconomic Pathway: a CMIP6 scenario family; results depend on the scenario |
| Attribution | Statement about how climate change altered the probability or intensity of an event; a risk statement, not a deterministic cause |

## Risk, exposure and vulnerability (risk-and-resilience.md, environmental-justice.md)

| Term | Meaning here |
|---|---|
| Hazard | The physical heat event or condition |
| Exposure | Presence of people or assets where the hazard occurs |
| Sensitivity | How strongly exposed people or systems are affected |
| Adaptive capacity | Ability to adjust, cope or recover (e.g. working AC, income, social contact) |
| Vulnerability | Sensitivity and (lack of) adaptive capacity; not the same as exposure |
| Risk | Combination of hazard, exposure and vulnerability, shown as separate layers |
| Composite index | A built score (e.g. SVI, HVI, NRI) whose ranks depend on indicator and weighting choices; not a probability of harm |

## Health (public-health.md)

| Term | Meaning here |
|---|---|
| Time-series / case-crossover | Standard designs for short-term heat-health associations |
| DLNM | Distributed lag non-linear model: captures non-linear and lagged temperature effects |
| MMT | Minimum mortality temperature; locally adapted, so no national threshold is imported |
| Attributable fraction | Share of outcomes attributed to temperature under a model; model-dependent |
| CDC PLACES | Model-based small-area estimates of health measures; not observed tract counts; CDC cautions against using them to evaluate programmes |

## Statistics and inference (statistical-methods.md, research-methodology.md)

| Term | Meaning here |
|---|---|
| Association | A statistical relationship; never called an "effect" or "impact" from cross-sectional data |
| Ecological fallacy | Inferring individual-level facts from area-level data; forbidden |
| MAUP | Modifiable areal unit problem: results change with the units (block group, tract, ZCTA) |
| Moran's I / LISA | Global and local spatial autocorrelation; local maps are exploratory and need multiplicity control (FDR) |
| FDR (Benjamini-Hochberg) | False discovery rate control for many tests |
| MOE / CV | ACS margin of error (published at the 90% level) and coefficient of variation; high-CV estimates are suppressed or flagged |
| E-value | Strength of unmeasured confounding needed to explain away an association |

## Evidence (research-governance.md)

| Term | Meaning here |
|---|---|
| Certainty grade | GRADE-style: high, moderate, low, very low. Non-randomised evidence starts low; well-designed quasi-experiments may reach moderate; modelled effects never above low |
| ROBINS-E | Risk-of-bias tool for non-randomised studies of exposures |
| Measured / modelled | Tag on every intervention effect: field-measured or simulated, with the place |
| Claim confidence | In the evidence register: the author's confidence that a claim faithfully reflects its source. Not the certainty grade |
| Contested finding | Credible sources disagree, or reviewer and author disagree after one revision, or the evidence is one study, one city or another climate |
