# src/styles

Production CSS for the design in `design/visual-direction.md` (VD) and `design/visualization-standards.md` (VS). Load order: tokens, base, components, map. System fonts only (CSP-safe). Not yet run through `design/tools/check_palette.py`, a browser, axe or a CVD simulation. Hex values live in `tokens.css` and `scales.json` and must match the checker.

| File | Class or token | Spec |
|---|---|---|
| tokens.css | colour, type, spacing, radii, theme (`prefers-color-scheme`, `data-theme`), motion (`data-motion="reduce"`), contrast, forced colors | VD 3, 4, 5.1-5.3; VS 2, 4 |
| scales.json | ramps, no-data grey, categorical, inks, patterns, outlines, selection | VS 2, 4, 5.2, 7.11, 7.14 |
| base.css | reset, type, `:focus-visible`, `.skip-link`, `.page`, `.grid-2`, `.layout-atlas`, `.table-scroll` | VD 3, 4, 6.10 |
| components.css | `.value-card*` | VD 6.1 |
| | `.five-label` | VD 6.2 |
| | `.chip[data-type]`, `.tag` | VD 6.3 |
| | `.certainty*` | VD 6.4 |
| | `.status-badge`, `.flag`, `.method-warning`, `.scope-badge` | VD 6.5 |
| | `.caveat-strip`, `.alert-strip`, `.notice*`, `.offline-notice` | VD 6.6 |
| | `.legend-card*`, `.swatch`, `.count-line` | VD 6.7; VS 5.2, 7.7 |
| | `.segmented*`, `.card-state`, `.disagreement*`, `.rank-band*` | VD 6.11 |
| | `.data-table` | VD 6.9 |
| map.css | `.map-controls`, `.map-control`, `.map-plate`, `.map-sheet` | VD 6.8 |
| | `.map-label`, `.map-flag` | VS 7.15; VD 6.11 |
| | `.swatch--caution`, `.swatch--suppressed`, `.swatch--no-data` | VS 5.2 |
| | `.map-compare` | VD 6.12; VS 7.13 |

Notes: the legend toggle is hidden and the body forced open from 900 px. The caveat strip has no close control by design. Rank band must not appear on a snapshot layer (ruling 1j).
