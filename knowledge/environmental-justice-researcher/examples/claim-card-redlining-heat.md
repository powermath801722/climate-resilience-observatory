# Illustrative claim card: redlining and heat (contested topic)

**Status: illustrative.** This shows what a compliant card looks like. It is not a published claim and has not been
through review. It follows `docs/research/scientific-uncertainty.md` and `docs/research-governance.md` section 4
(contested findings shown with both positions).

---

**Claim (app text).** In most US cities that were studied, neighbourhoods graded "hazardous" (D) on 1930s HOLC maps have
higher summer satellite surface temperatures and less tree canopy today than higher-graded neighbourhoods.

| Label | Value |
|---|---|
| Metric | Land surface temperature (LST); tree canopy cover (%) |
| Data type | Satellite retrieval (summer, clear-sky); land-cover data |
| Place and scale | 108 US urban areas (LST) [hoffman2020-redlining-heat]; 37 metros (canopy) [locke2021-redlining-canopy]; HOLC polygons, older urban cores only |
| Time | Present-day imagery vs 1930s map grades |
| Uncertainty | Average LST difference about 2.6 °C, up to 7 °C, across cities (study-level spread, no single CI); canopy averages about 23% (D) vs 43% (A) |
| Evidence grade | Association: low (measured, cross-sectional LST; observational evidence starts low). Rate up to moderate only with a recorded dose-response reason (a consistent A to D gradient), as audit 2a did for canopy and LST (`docs/research/audits/intervention-grades-2026-12-10.md`); no such rating-up is recorded for this card yet. Causation: not established (see below). Framework: project rule, research-governance.md section 2 |

**What this does not say.**
- It is not air temperature or "feels like" temperature; LST and air temperature are not equivalent
  [wilson2020-redlining-heat-management].
- It does not say redlining caused the difference.
- It says nothing about any resident or address.
- It does not describe Miami-Dade, Broward or Palm Beach unless a local HOLC map and local analysis exist (not verified).

**Why causation is debated (both positions).**
- Aaronson et al. find the HOLC maps had lasting effects on homeownership, house values and segregation, using boundary
  and population-cutoff designs [aaronson2021-holc-maps-effects].
- Fishback et al. find the FHA excluded low-income urban neighbourhoods before HOLC maps were drawn, that HOLC lent broadly
  in such areas, and that the maps had little effect on lending [fishback2024-fha-redlining].
- Neither study examines heat. The heat studies compare present-day LST by grade without accounting for 1930s conditions.
- What would change this card: a design that conditions on pre-1930s land cover and housing (e.g. boundary comparisons
  with historical controls) applied to heat or canopy outcomes.

**On-screen phrasing for the map layer.** "HOLC grade (1930s), shown as a marker of historical disinvestment. Not an
estimated cause of present-day heat."

**Needs review by:** environmental-epidemiologist, statistician, methodology-auditor (via the orchestrator).
