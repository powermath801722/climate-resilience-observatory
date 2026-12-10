# Limitations: infrastructure-resilience-engineer

Last updated 2026-12-10.

## Evidence

1. **Modelled dominates.** Heat-blackout mortality [stone2021-grid-failure-heat-wave; stone2023-blackouts-mortality],
   city-scale cool-roof mortality [macintyre2019-cool-roofs-mortality], climate-zone energy savings
   [bamdad2023-cool-roofs-climate-zones] and peak-demand costs [auffhammer2017-peak-demand] are simulations
   (`infrastructure.md`). No observed US heat-blackout of the simulated scale exists.
2. **No reviewed South Florida building measurements.** The 1997 Florida roof study [parker1997-florida-roof-reflectance]
   was not reviewed; no measured cool-roof data for mobile homes or affordable housing.
3. **Cool pavements are contested** in direction for MRT [middel2020-reflective-pavement-mrt; taha2024-pacoima-cool-pavement];
   two further sources unreviewed [king2026-phoenix-reflective-pavement; wang2021-cool-pavements-review].
4. **Indoor thresholds come from a temperate lab population** [meade2024-indoor-overheating-rct]; indoor humidity effects not
   represented in any reviewed passive-survivability source.
5. **Irma evidence is one storm**, with facility-level power status and exclusion of evacuated residents
   [skarha2021-irma-nursing-homes-power]; mechanism not isolated [dosa2020-irma].
6. **No evaluation of backup-power rules**; implementation was uneven [hutton2020-emergencypower].
7. **Outage exposure is county-level** [do2023-power-outages-vulnerability; mcbrien2026-poweroutage].
8. **Short campaigns**: one day, one summer, one heat event (`infrastructure.md`, methods limits).

## Data

- EAGLE-I [ornl-eagle-i] and RECS [eia-recs] URLs unverified (`citation-audit.md`: url_unreachable).
- NRI: the bibliography holds the archived v1.19.0 record [fema-nri-dataverse-v1190]; FEMA now serves v1.20 (December 2025)
  through RAPT/OpenFEMA (fetched 2026-12-10; docs/06). `fema-nri-techdoc` URL in the bibliography is outdated.
- NRI heat-wave frequency counts NWS warnings/advisories, whose thresholds differ by forecast office (FEMA technical
  documentation section 12.8, fetched 2026-12-10).
- Facility power-status data used in the Irma studies: access and currency unknown (`risk-and-resilience.md`).

## Tools

- No shell (`.claude/agents/infrastructure-resilience-engineer.md`). The synthetic example in `examples/` was run by the
  knowledge builder in step 8; any re-run goes through the statistician or orchestrator.
- The synthetic 1R1C model ignores humidity, stratification, ventilation and multi-zone effects; it is not evidence.
