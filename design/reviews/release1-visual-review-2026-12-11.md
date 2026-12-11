# Release 1 visual review (Step 12A)

Reviewer: Sable (ui designer). Date: 2026-12-11. Scope: `src/ui`, `src/map`, `src/charts`, `src/client`, `src/data/layers.js`, `src/build/pages.mjs`, generated `src/_site/{atlas,offline,500}/index.html`, against `src/styles/*`, `scales.json`, `design/visual-direction.md`, `design/visualization-standards.md`.

Method and limits. Read-only: source and generated HTML. I did not run a browser, a screen reader, a CVD simulation or `check_palette.py`. Text and border contrast values below are from the recorded `design/tools/check_palette.output.txt`. The two ratios marked "(hand)" are my own arithmetic and need a checker row. There is no real data release in the repo (test fixtures are invented), so nothing below about distributions is checked against data.

Severity: **block** = do not release until fixed; **fix** = fix in Release 1 if possible, otherwise log; **note** = record, no action needed now.

## 1. Rulings on the builder's assumptions

### 1.1 Fixed breaks (`src/data/layers.js:10`)

**LST: keep 30, 33, 36, 39 °C as the provisional Release 1 breaks, but only for the summer midday snapshot, with these conditions.**

- Five classes, equal 3 °C steps, round numbers a reader can remember. Classes are under 30, 30 to under 33, 33 to under 36, 36 to under 39, 39 and above. The lowest and highest classes are open-ended, so no tract is off the scale. Equal steps match the near-equal lightness steps of the ember ramp. No new hex is needed.
- I cannot confirm the range against the release: no release exists, and the pipeline only checks a 5 to 70 °C plausibility range (`pipeline/.../thresholds.py:10`). I will not cite tract LST values from memory. The breaks are therefore provisional. Remote-sensing-specialist (Theo) must state the observed range of `lst_mean_degC` of the first release. The acceptance test is: the breaks stay as set, and the legend reports how many tracts fall in each class. If class 1 or class 5 holds most tracts, the breaks are changed by a visible revision, not silently. Never re-cut breaks to even out the classes. That would be a quantile map by another route (ruling 1k).
- `breaksFor` applies 30 to 39 to every layer with `isLst` (`layers.js:30`), whatever the season or date range. A winter, spring or multi-date layer would fall almost entirely in class 1 and look uniformly "cool". Fix: read the breaks from the sidecar (`display_breaks`, with a `display_breaks_basis` sentence), and use 30 to 39 only when the sidecar says summer midday. A layer with no declared breaks shows the table and no map colour. It must not inherit the summer breaks. Owner of that sidecar field: data-pipeline-engineer with Theo. Not a Sable decision.
- Labels: show whole numbers for the LST and percent breaks (see F-9).

**Percent layers: 20, 40, 60, 80 is acceptable only for shares that can span 0 to 100** (canopy, impervious cover, land-cover share). It is wrong as a blanket rule for ACS rates and CDC PLACES prevalences, which sit mostly in the lower half of the scale. Under those, most tracts land in classes 1 and 2 and the spatial pattern disappears. Those layers need per-layer fixed breaks in the sidecar, set by the scientist who owns the layer's meaning (statistician or epidemiologist), from the physical or policy range and not from the tract distribution. Decision for the owner (section 5). Until set, a layer without breaks shows a table and no map.

**Equal-interval fallback** (`layers.js:34-35`): see F-4. As built, it is not a fixed scale.

### 1.2 Not built (accepted for Release 1)

| Item | Ruling |
|---|---|
| Flag icons on the map | Accepted, but the legend must not promise them. See B-1. |
| County outlines | Accepted. Tract boundaries plus the county filter and the count line carry place. Add when Juno builds the 1.5 px outline. |
| "High on both" filter | Accepted. Not a design item. Wren owns the information architecture. |
| LST value sort | Accepted. Correct under ruling 1. The note text is already shown. |
| Rank bands | Accepted. Waits for auditor ruling 1j. `.rank-band` CSS is present and unused, which is correct. |

## 2. Findings

### Blocks

**B-1 (block). The legend shows dots for "Flagged data", but the map draws no mark for flagged tracts.**
`src/ui/components.js:126-127`. The "Flagged data" row is built with `swatch--caution`, the same dot pattern as "Use with caution". On the map, dots appear only where `state === 'Use with caution'` (`src/map/style.js:37`). Flagged tracts (cloud-contaminated, small population, no land) show a plain class colour. The legend therefore describes an encoding that does not exist and merges two different meanings under one symbol. Colour is not the only cue, but the symbol is wrong, which is worse than missing.
Exact change: until flag icons exist, drop the swatch from this row (no `.swatch` span) and use the text: "Flagged data: marked in the table only (cloud-contaminated scene, small population, no land)". When Juno ships the `.map-flag` icon (20 px plate, 1 px `ink-outline`), the row gets that icon. Add a unit test that every legend swatch kind has a matching map layer.

**B-2 (block). The offline notice is overwritten and never seen on the Atlas.**
`src/client/atlas.js:33` writes the offline text into `#map-note`. `drawMaps` then replaces the same element at `atlas.js:84`, `85`, `87` and `91` (every path). A reader looking at a saved copy of the map is not told it is saved. The saved release date is the thing they must see (the standards require the data release and its date on every view).
Exact change: mount the offline text in its own element above the legend, using the existing component: `<p class="offline-notice" role="status"><span class="offline-label">…</span></p>`. This is what `atlas-table.js:38` and `tract.js:29` already do. Do not write it into `#map-note`. In `src/styles/components.css:135` delete `.offline-label::before { content: "Offline: "; }`. The generated text already begins "You are offline", so the page reads "Offline: You are offline." and generated content is not reliably read by screen readers.

**B-3 (block). The map view carries no uncertainty label, and time and place are hidden by default on phones.**
`src/ui/components.js:128-133`, `src/client/atlas.js:58-61`. The five labels are metric, data type, place and scale, time, uncertainty. The legend summary (always visible) shows metric and unit (heading), data type (chip), the range, and "Surface, not air temperature" for LST. Source and date sit in `legend-card__body`, which is collapsed on phones (`hidden`). Place is only in the count line. Uncertainty appears nowhere in the map view. The "Includes suppressed and unreliable areas" line is a coverage statement, not an uncertainty statement.
Exact change (layout; wording by the methodology auditor and Theo, not by me):
1. In `legend-card__summary`, after the chip line, add one `t-footnote` paragraph with place and time: "All counties · {temporal_coverage}" (place from `scopeName()`, time from the sidecar).
2. In the same summary add a `t-footnote` uncertainty line. For LST: "Uncertainty: not quantified for a tract; see the table and About this layer". For ACS layers: "Margins of error are in the table". Use "not quantified" when nothing exists, as the skill requires. Never "±" for LST (ruling 5).
3. Keep Source and release version in the body, but add the release version: `Source: {source}; {date}; release {version}`. The release version is currently absent from the legend. It is in the footer line only.

### Fixes

**F-1. No-data is distinct from the lowest class but not from the middle class, and its dashed outline is hidden.**
- Colour: no-data `#a7adb5` against E1 `#fff3d6` is clearly distinct (hand: luminance 0.414 against 0.902, ratio about 2.1). Good. But no-data luminance 0.414 is almost the same as E3 `#f39a5a` (0.429) and near T3 and P3 (hand: ratio about 1.04 with E3). In greyscale, and for some CVD, a grey no-data tract cannot be told from a middle-class tract by colour. The design relies on the dashed outline for this (`scales.json` `patterns.noData`).
- That outline is invisible. `src/map/style.js:35` adds `line-nodata` before `tract-dark` and `tract-light` (`style.js:39-41`), and the solid 1 px dark line at the same position paints over the dashes.
Exact change: in `layerSpecs`, push `line-nodata` after `tract-light`, change its `line-width` to 2, keep `line-dasharray: [3, 2]` and the dark ink, so the dashes sit on top of the boundary. If Juno cannot get a visible dash at zoom 7 to 9, add a second light dash layer under it. Do not add a new hex.
Checker: add a row to `check_palette.py` for no-data against each ramp's middle class so the near-equal luminance is recorded as "distinct by pattern only", the same way the R-NTF waivers are recorded.

**F-2. Legend swatches for states do not match the map ink rule.** `map.css:43`. In the legend the dots sit on a transparent swatch (white or dark surface), but on the map they sit on a class fill with per-class ink. That is acceptable for a key, but the row text says "Dots: estimate unreliable" and shows dark dots in dark theme, where a dark dot on `#111418` is nearly invisible (dots `#1f1f1f` on `#111418` is about 1.1:1, hand). Exact change: `map.css:43`, set `--dots` to `var(--ink-outline)` for `.swatch--caution` without `data-ramp` (this token is `#1f1f1f` in light and `#d0d6df` in dark). Keep the per-class overrides at `map.css:53-56`.

**F-3. Legend expand control has no visual state.** `components.css:150-151` styles `.legend-card__chevron`, but `components.js:131` never renders it, so the "Legend and caveats" button looks the same open or closed. Exact change: add `<svg class="legend-card__chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false" width="16" height="16"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>` inside the button. On phones the legend starts collapsed, so the map colours are unexplained until the button is pressed. Because B-3 puts the key facts in the summary, that is acceptable.

**F-4. Equal-interval fallback is recomputed per county filter and per layer.** `src/data/layers.js:56-59` calls `breaksFor(meta, vals)` with `vals` taken from rows already filtered by `county`. Choosing "Broward" moves the break values, so the same colour means a different number from one view to the next, and a two-layer compare cannot be read across. This breaks the fixed-breaks rule for comparisons. Exact change: compute the fallback over the whole release (all counties) and pass that to the filtered rows. Better, remove the fallback for Release 1, per the percent ruling above (no breaks in the sidecar means no map colour).

**F-5. State cards used as ordinary cards.** `src/build/pages.mjs:110` renders Adapt list items as `<li class="card-state">`. The 4 px left rule and chip background mean "caveat or state" everywhere else, so every intervention card reads as a warning. Exact change: add `.card` to `components.css` (`background: var(--surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-card); padding: var(--space-4)`) and use it there.

**F-6. Atlas controls and navigation are unstyled.**
- No rule styles `button`, `select`, `input` (`base.css:18, 86-89` only set font and size). They fall back to the browser's own look, which differs by platform and ignores `--border-strong`. Exact change: add to `base.css` a rule that gives `button, select, input:not([type=checkbox]):not([type=radio])` `background: var(--surface-chip); color: var(--text-primary); border: 1px solid var(--border-strong); border-radius: var(--radius-chip); padding: var(--space-1) var(--space-3)`. Border contrast against surface, canvas and chip is recorded at 4.06 to 6.38, all above 3.
- The pan and zoom buttons (`atlas.js:92`) do not use `.map-control` or `.map-plate`, so those classes and `.map-controls` are unused. At the minimum they need item 1 above. Moving them onto an opaque plate over the map is a Release 2 item.
- No style for `nav a[aria-current="page"]`. The current tab is exposed to assistive technology but is invisible. Exact change: `base.css`, `nav a[aria-current="page"] { font-weight: var(--fw-semibold); text-decoration-thickness: 2px; }` (not colour alone).
- `ul.cluster` and `ol.cluster` lists (main nav, footer, `layout.js:40, 46`) keep the default bullet and `padding-inline-start: 1.25em` from `base.css:17`, because a flex container's `li` children remain list items. Exact change: `base.css`, `ul.cluster, ol.cluster { list-style: none; padding: 0; }` (verify in a browser; I did not run one).
- Inline nav and footer links are about 26 px tall on touch, above the 24 px floor but below the 44 px target in the spec. Add `@media (pointer: coarse) { nav a { display: inline-block; min-block-size: var(--target-touch); padding-block: var(--space-2); } }`.

**F-7. Raw colours outside the tokens.** The CSS files are clean (no hex outside `tokens.css`, comments excepted). The JavaScript is not:
- `src/map/style.js:30` `'background-color': '#ffffff'`. Add `"mapGround": "#ffffff"` to `scales.json` (my file; I will add it on request) and read it from there. Note: this is a white rectangle inside the dark theme. It is intended, because the ramps and the 1 px white boundary stroke are measured on white, but it should be a named token.
- `src/charts/plot.js:7` uses `#1f1f1f` (use `ink-outline`), `#78c0ba` (teal-3) and `#8a95a5` (dark-theme `border-strong`). The last measures about 2.9:1 on white (hand), below 3:1, so the plot frame fails non-text contrast in light theme. Exact change: read the values from CSS custom properties (`getComputedStyle(document.documentElement).getPropertyValue('--ink-outline')`) so the chart follows the theme, and use `--border-strong` for the frame (4.60:1 on white, 6.09:1 on dark surface, recorded). Teal is correct for a non-heat scatter, but make the fill depend on the x-axis metric: if either axis is LST, the dots must not be teal-and-heat mixed. Keep dots neutral (`ink-outline` stroke, `surface` fill) for scatter plots that mix kinds. That removes any implied magnitude from colour.
- `src/ui/layout.js:31` and `public/manifest.webmanifest:9-10`: `theme-color` and `theme_color` are `#0b3d5c`, a blue that appears nowhere in the design system. Exact change: two meta tags, `<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">` and `<meta name="theme-color" content="#111418" media="(prefers-color-scheme: dark)">`, matching `--surface` in each theme. The manifest value is a single colour, so set it to `#ffffff` (the `background_color` already is). Owner of the manifest: pwa-mobile-engineer.

**F-8. Map height on desktop and touch scrolling on phones.**
- `map.css:5-6`: `.map-canvas` (height `min(70vh, 40rem)`) is never applied. The map container has only `min-block-size: 20rem`, so the map is 320 px high at every width. Exact change: add the `map-canvas` class to the `.map-region` elements, or set `block-size: min(70vh, 40rem)` on `.map-region`.
- A one-finger drag on a full-width map captures the page scroll on a phone. A reader can get stuck in it. Check the MapLibre documentation for the `cooperativeGestures` option and use it on coarse pointers (two-finger pan, one-finger scroll); I have not verified the option name against the current docs in this review. The pan buttons already provide the alternative required by 2.5.7.

**F-9. Legend number formats.** `layers.js:38-42` formats with one decimal for every layer: "Under 30.0 °C", "20.0 %". One decimal implies a precision the breaks do not have. Exact change: choose decimals from the break step (`dec = Number.isInteger(step) ? 0 : 1`), giving "Under 30 °C", "30 to under 33 °C", "20 to under 40 %". The range line (`atlas.js:60`) then reads "Under 30 °C to 39 °C and above". Rewrite as "Under 30 °C up to 39 °C and above" or leave it out, since the full list is in the body. Update the test at `tests/visual/layers.test.mjs:27`.

**F-10. Increased-contrast tokens lose to the dark theme.** `tokens.css:123-125` sets `--text-secondary` and `--border-subtle` at `:root` specificity (0,1,0). The dark blocks at `tokens.css:79` and `97` have higher specificity, so under OS dark mode plus "more contrast" the override never applies. The same applies to the forced-colors block (`tokens.css:128-136`), where the browser adjusts colours anyway. Exact change: put the overrides in a selector with equal or higher specificity (`:root:root`, or repeat them inside the dark selectors). Low user impact: `text-secondary` on dark surface is already 8.82:1 (recorded).

**F-11. Source line at 12 px.** `components.css:19`: `.value-card__source` is `--fs-caption` (12 px). Source and release version are provenance, and the value card is a phone-first component. Exact change: use `--fs-footnote` (13 px). The pair `text-secondary` on `surface` is 7.58:1 (recorded), so contrast is not the problem; size is.

### Notes

**N-1.** The `tract-dark` and `tract-light` boundaries start at zoom 7 (`style.js:40-41`). With about a thousand tracts across three counties, a solid 1 px dark line at zoom 7 to 8 may dominate the class colours. Check on a device. If so, raise `minzoom` to 8 (the zoom the page ruling allows).
**N-2.** The `.layout-atlas` two-column grid (`base.css:74`) and `.map-compare` (`map.css:65`) are defined but not applied in `atlas.js` or `pages.mjs:71`. At 900 px and wider the legend stays in flow above the map, and two compared maps stack. That works and is readable; side-by-side compare is a Release 2 item. Wren owns the layout decision.
**N-3.** `.data-table thead th { position: sticky }` sits inside `.table-scroll` (`overflow-x: auto`), so the header sticks to the wrapper and not the viewport. Acceptable. No action.
**N-4.** `#geoid-err` (`atlas.js:19`) is plain text with `role="alert"`. It states the fix, which is right, and uses no red. Add a leading "Problem:" word so the message is identifiable without position or colour.
**N-5.** The legend heading is `meta.title` from the sidecar. Add a build-time test that an LST layer's title contains "land surface temperature" or "LST" and never a bare "temperature" or "heat" (the project rule: LST is never air temperature). I could not check real titles because there is no release.
**N-6.** The eight data-type chips share one icon (`components.js:15`). The words and border style (solid, dotted, dashed) carry the type, which meets the "never hue" rule. Different icons would help scanning in Release 2.

## 3. Checklist results

| Check | Result |
|---|---|
| Tokens used, not raw colours | CSS: pass. JS and head: fail, see F-7. |
| Text contrast on every surface, both themes | Pass, all pairs from recorded `check_palette.output.txt` section A and C (lowest: accent on surface-chip light 5.16, accent label on dark chip 6.87, border-strong on chip light 4.06 against a 3.0 need). No text sits on a class fill (rule R-NTF holds in `components.css` and `map.css`). |
| Legend: metric, units, data type | Pass. LST always carries "Surface, not air temperature" in the summary and the caveat strip above. |
| Legend: place, time, source, release | Partial. Source and date only in the collapsed body, place only in the count line, release version absent. See B-3. |
| Legend: uncertainty | Fail. See B-3. |
| No-data distinct from lowest value | Pass by colour (about 2.1:1, hand). Weak against the middle class; the dashed outline is hidden. See F-1. |
| States listed in legend match the map | Fail for "Flagged data". See B-1. |
| no_release | Pass. `releaseProblem` renders `stateCard('unpublished')`: chip background, 4 px ink rule, heading and plain explanation, no red, no icon, no motion. It repeats the same message in `#atlas-summary` and `#map-note`; harmless, but one statement is enough. Reduce `#map-note` to "No map is shown." |
| error | Pass. Same footprint, no red. `role="alert"` is used only when the reader caused it (`userAction`), `role="status"` otherwise. Calm and clear. |
| offline (page `/offline`, `/500`) | Pass. Plain text, links, no alarm. `/500`: "Something went wrong on our side. Try again in a moment…" |
| offline (in-page notice) | Fail on the Atlas. See B-2. Table and tract pages use the component correctly. |
| Phone layouts at 320 to 600 px | Mostly pass. Single column, 44 px legend toggle, `.five-label` collapses below 360 px, 34 px figure with unit `nowrap`, table scrolls inside a labelled, focusable region, `h1` shrinks below 360 px. Open: F-6 (nav targets, unstyled controls), F-8 (map height, scroll capture). Not tested in a browser or at 200 % zoom. |

## 4. What I could not verify

- Nothing was rendered. Colour, layout, bullet markers, MapLibre behaviour and focus rings are judged from source. A device pass by qa-accessibility-engineer (Quinn) is still needed, with a CVD simulation screenshot of the three ramps beside the no-data grey, which the palette file still lists as pending.
- The LST and percent distributions of a real release.
- The MapLibre `cooperativeGestures` option name and behaviour (to check against the official docs).
- Three ratios are my arithmetic, not checker output: no-data against E1 and E3, `#1f1f1f` on dark surface, `#8a95a5` on white. They should be added to `design/tools/check_palette.py` and the output re-run by an agent with a shell.

## 5. Decisions for the owner

1. LST breaks 30, 33, 36, 39 °C: accept as provisional for the summer midday snapshot only, with the sidecar `display_breaks` condition in 1.1 (Theo confirms the range).
2. Percent layers: accept 20, 40, 60, 80 only for 0 to 100 shares; assign per-layer breaks to the layer's scientific owner for ACS and PLACES rates; until then those layers show the table only.
