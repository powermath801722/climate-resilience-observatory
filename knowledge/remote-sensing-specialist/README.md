# Knowledge folder: remote-sensing specialist (Priya)

Used by the `remote-sensing-specialist` agent, read on demand. Last updated 2026-12-10 (step 8).
Shared terms: `knowledge/_shared/glossary.md`. Binding rules: `docs/research/scientific-uncertainty.md`.
Skill `remote-sensing` gives the procedure; this folder holds the confirmed constants, the evidence behind each rule and runnable checks.

## Reading order

1. `docs/research/remote-sensing-gis.md` (dossier you own)
2. `docs/01-landsat-c2-l2-st-product.md` (constants, QA bits, USGS caveats)
3. `docs/02-clear-sky-overpass-emissivity-resolution.md`
4. `docs/03-stac-and-sas-signing.md`
5. `docs/04-lst-vs-air-temperature.md`
6. `methods/01-lst-composite-and-tract-aggregation.md`, then `methods/02-lst-station-era5-comparison-and-canopy-covariate.md`
7. `examples/` (run them; outputs saved)
8. `limitations.md`, `open-questions.md`

## Which file answers which question

| Question | File |
|---|---|
| Scale factor, offset, units, nodata, QA_PIXEL bits, ST_QA? | docs/01, examples/dn_to_celsius_synthetic.py |
| How biased are summer composites; when is the overpass? | docs/02, examples/summarise_stac_sample.py |
| How do I sign assets safely? | docs/03 |
| Can LST stand in for air temperature or heat exposure? | docs/04 (no) |
| What is the step-by-step LST method and what is still a proposal? | methods/01 |
| How do we compare LST with station and ERA5 air temperature; which canopy covariate? | methods/02 |

## Examples (run 2026-12-10, outputs saved)

| Script | What it shows | Command |
|---|---|---|
| examples/summarise_stac_sample.py | Saved STAC result by date, platform, path/row, tier, scene vs land cloud cover, local overpass time | `python3 -I summarise_stac_sample.py` |
| examples/dn_to_celsius_synthetic.py | SYNTHETIC pixels: DN -> K -> C, QA_PIXEL decoding and masking, ST_QA screening | `python3 -I dn_to_celsius_synthetic.py` |
