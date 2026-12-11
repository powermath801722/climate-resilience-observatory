# 12A pipeline LST review, by the remote-sensing specialist, 2026-12-11

Saved verbatim by the main session (acting as orchestrator) from the reviewer's returned text.

STEP 12A peer review (Priya, remote-sensing) of the Landsat LST pipeline.

VERDICT: accept with required changes. Do not release a ranked layer yet.
Tests: `cd pipeline && PYTHONPATH=src python3 -m pytest tests -q` gave 84 passed, 1 skipped. Most are mocks on synthetic arrays. `rasterio_io.py` and `stage_lst_county` are untested.

HIGH
1. `read_window` clips each scene to bbox∩scene. Scenes from different paths or rows get different shapes, so `check_scenes` will raise `LayerError` on real data. Read every scene onto one shared bbox grid, padding with DN 0 and the fill bit. Also check the grid and EPSG of `qa_pixel` and `qa` against `lwir11`, which `stages.py` does not do now.
2. Nothing produces the static land mask. `stages.py` only injects `land_mask_reader`. QA bit 7 already turns water into NaN, so an all-True mask would wrongly suppress coastal tracts. Block publication until the NLCD class 11 mask and its epoch exist, with a test.
3. A tract extending past the read window is not flagged, so `clear_frac` comes out too high. Add a `partial_raster_coverage` flag when the coverage sum falls short of the polygon area.

MEDIUM
4. `clear_frac`, `n_land_px` and `n_valid_px` count any pixel with coverage above 0 as a whole pixel. Weight them by coverage, or document the choice.
5. `qa.py` has no degC range check, which the skill requires.
6. `qa.py` blocks rank-type outputs only for `single_season_snapshot`. Block them for `atmospheric_input_break` too, and record `n_summers`. The minimum number of summers is Theo's to set.
7. N≥3 counts dates pooled across years. Add per-year counts.
8. The test bbox uses 26.9, but the spec says 26.98.

RULINGS
- Slivers below about 1/32 px: accept as approximate. Rename `coverage_method` to say "approximate", because "exact" overclaims. Compare against exactextract once it is installed.
- QA_PIXEL bits 0–5 and 7, including dilated cloud, cirrus, shadow and water: confirmed.
- Scale and offset: confirmed.
- Tier 2 exclusion with the count recorded: confirmed.
- `proj:code` and `proj:epsg` handling: confirmed.
- Observed overpass times: confirmed. Compute them from the kept items, not all items.
- Thresholds N≥3, per-pixel median and cloud <20: accept. Cloud <20 is a search filter only.
- No ST_QA cut-off: accept. Record 2 K and 3 K sensitivity runs as diagnostics, not applied.

LIMITS: the real-data path (`rasterio_io.py`, `stage_lst_county`) was not run. The scene-grid alignment concern comes from reading the code, not from real scenes.
