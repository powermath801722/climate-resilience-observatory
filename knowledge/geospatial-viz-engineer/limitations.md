# Limitations: geospatial-viz-engineer

Last updated 2026-12-10.

## Evidence

- **No cartography or colour-perception literature is in `docs/research/bibliography.json`.** Scale advice rests on the
  matplotlib colormap guide (read as a summary), Apple HIG and WCAG Understanding pages, all fetched 2026-12-10.
- **Conflicting guidance on blue-orange.** Apple HIG Accessibility lists blue-orange as a difficult pairing for some
  colour-blind people; diverging scientific palettes often use it. Unresolved (open-questions.md).
- **WCAG 1.4.11 for map fills.** The Non-text Contrast page was read as a summary; how the 3:1 rule applies between
  adjacent choropleth classes was not confirmed.
- **MapLibre accessibility.** The pages read do not document keyboard handling or ARIA for the map canvas; behaviour
  must be tested, not assumed.
- **`step` boundary.** The spec says "the stop just less than the input"; equality behaviour was not confirmed by a
  render (the examples assume `>=`, matching the legend).

## Data

- The pilot's real layers do not exist yet; both examples use SYNTHETIC tracts (`SYN-xx`) and a placeholder palette.
- LST is clear-sky, late-morning and surface-based; in Miami-Dade summer it is not significantly related to air
  temperature [muse2024-miami-lst-sat]. Any map that invites "how hot is it for me" questions is at risk of misreading.
- Coarse grids (ERA5, POWER, CMIP6) cannot be shown as tract variation; there is no tract-level air-temperature layer.

## Tools

- No browser render was done: style JSON was validated by Node checks only, not loaded in MapLibre.
- No CVD simulation tool was run; no screen-reader test of the table.
- PMTiles Range-request support on Netlify or Supabase Storage is unverified (ADR-0003), and service-worker caching of
  Range (206) responses was not researched.
