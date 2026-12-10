# Visual direction: Climate Resilience and Urban Heat Intelligence Observatory

Author: Sable (UI designer). Status: **draft proposal, revision C plus auditor rulings of 2026-12-10 (1, 2, 3, 5)** (after Wren's and Quinn's Round C reviews; revision record in
`design/visualization-standards.md`). No app exists; this is design only. Companion: `design/visualization-standards.md`
(scales, chart and map rules).

## 0. How to read the evidence labels in this document

- **Computed (recorded)**: a ratio that appears in `design/tools/check_palette.output.txt` (main-session run of the earlier
  script, 2026-12-10) or in `knowledge/ui-designer-apple-liquid-glass/examples/wcag_contrast_palette.output.txt`. I did not re-run it.
- **Hand-estimated**: my arithmetic with the WCAG formula. Approximate.
- **NOT RUN**: proposed value, no check performed. The revised `design/tools/check_palette.py` runs every pair listed here and
  gives each row a verdict; someone with a shell must run it (`python3 -I design/tools/check_palette.py`) before any token is adopted.
- Tokens changed in revision C (`accent` light, no-data grey, ink rules, ring and boundary geometry) have **no recorded output yet**.
- No colour-vision-deficiency (CVD) simulation, no increased-contrast or forced-colors check, no device or sunlight test has been done.

## 1. Direction in one paragraph

A printed-journal-meets-Apple-HIG look: quiet neutral surfaces, system typography, thin rules instead of shadows, and **colour
reserved for data**. Nothing glows, pulses, gradients or sparkles. The interface is the frame; the number, its unit, its
interval, its data type and its source are the picture. Where the data is weak, the design gets plainer and says so in words.

## 2. Principles

1. **Colour means data, and only one thing.** Heat ramps are used for the mapped metric and nowhere else (not buttons, links,
   brand, alerts). Same colour never means two things (Apple HIG, Color). Neutral grey means "no value shown" and is in no ramp.
2. **Uncertainty is visible, beside the value.** Every figure shows its interval or "not quantified" on the same line, in the
   same type size class. Never a footnote, never fade-to-pale (pale reads as "cooler").
3. **LST must not look like air temperature.** Different ramp family, different geometry (tract fill vs station point), a
   permanent data-type chip, and a fixed second line "Surface, not air temperature".
4. **Measurements are not warnings.** No red alert icons, pulsing or "danger" semantics on LST, ACS or model layers. Official
   warnings come only from NWS products and use the alert strip (6.6), which looks different from a measurement caveat.
5. **Opaque where data lives, and opaque by default for controls.** Legends, tract sheets, caveats, charts, tables, map controls and
   the tab bar sit on solid plates. Translucent "glass" is a later enhancement, allowed only on navigation and map controls and
   only after legibility is measured over every map class (6.8). Default ship state: opaque.
6. **Plain over clever.** Words state the pattern; the chart supports it. Table and text summary exist for every chart and map.
7. **Calm density.** Whitespace separates meaning, not decoration. One idea per card.
8. **No text on a data fill.** Text never sits directly on a class fill. It sits on an opaque label chip or a surface (rule R-NTF,
   enforced in the checker's component manifest and by a layer-config test, see the standards file section 8).

## 3. Typography

System stack (`-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif`); no web-font
download (offline PWA, speed, no licence question). Numerals use `font-variant-numeric: tabular-nums`. GEOIDs and codes use
`ui-monospace`. Sizes are CSS px at default; all text scales with user settings and layouts reflow at 200 % zoom and 320 px.
HIG basis: default 17 pt body, minimum 11 pt (knowledge docs/01; HIG pages fetched 2026-12-10; pt to px is approximate).

| Token | Size / line | Weight | Use |
|---|---|---|---|
| `type-caption` | 12 / 16 | 400 | source lines, axis ticks. Floor is 12 px, one step above HIG's 11 pt minimum |
| `type-footnote` | 13 / 18 | 400 | chart furniture, legend class ranges, chip text (500) |
| `type-body-s` | 15 / 22 | 400 | table cells, secondary text |
| `type-body` | 17 / 26 | 400 | default reading text |
| `type-label` | 15 / 20 | 600 | metric names, form labels |
| `type-title-3` | 20 / 28 | 600 | card titles |
| `type-title-2` | 24 / 32 | 600 | section headings |
| `type-title-1` | 30 / 38 | 600 | page title |
| `type-figure` | 34 / 40 | 600, tabular | the one headline value in a value card |
| `type-figure-unit` | 17 / 24 | 400 | unit, directly after the figure, never separated |

No weight below 400. No thin weights anywhere. Sentence case; units written as "°C" with a space after the number;
"LST" is spelled out once per view as "land surface temperature (LST)".

## 4. Spacing, shape, elevation, layout

- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64. HIG: about 12 around bezeled, 24 around unbezeled elements.
- Targets 44x44 on touch (never below 24x24, WCAG 2.5.8). Gap between adjacent targets 8.
- Radii: 6 (chips, inputs), 10 (cards), 14 (sheets), 0 (tags and method-warning chips, so they cannot be mistaken for data-type chips).
- Elevation: 1 px border, no drop shadows on data surfaces. Sheets over the map get a 1 px border plus one soft shadow only to
  separate from the map; shadow never carries meaning.
- **Phone order on the Atlas** (agreed with Wren's F3/F5, her page-spec order governs): alert strip, LST caveat strip, title, search,
  layer picker, one-paragraph text summary of the active layer, "View as table" link, then the in-flow legend, the in-view
  count line, and the map. No inline table on the Atlas; the table is its own page. Two columns from 900 px (text and
  furniture left, legend expanded in the side column, map right). Wren decides the final order; this file only fixes the look.

## 5. Colour tokens

Neutral UI tokens. Heat and data ramps are in `visualization-standards.md` and are **identical in light and dark** so a
screenshot of a layer means the same thing in either theme; only the surround (ink, frame, casing) changes.

### 5.1 Light

| Token | Hex | Use | Check |
|---|---|---|---|
| `surface` | `#ffffff` | cards, legend, tables | reference |
| `canvas` | `#f5f6f8` | page background | NOT RUN (checker section A) |
| `surface-chip` | `#eef1f5` | data-type chips, caveat strip, notices | NOT RUN (checker section A) |
| `border-subtle` | `#d5dae1` | dividers (decorative, no ratio required) | n/a |
| `border-strong` | `#6b7686` | input borders, chip borders, tag borders | 4.60:1 on `surface` (computed, recorded); canvas and chip NOT RUN, hand-estimated about 4.3 and 4.1 |
| `text-primary` | `#1b1f24` | body | 16.56:1 on `surface`; 14.62:1 on chip (computed, recorded) |
| `text-secondary` | `#4a5563` | captions, source lines | 7.58:1 on `surface`, 7.01:1 on `canvas` (computed, recorded) |
| `accent` | **`#1a5fd0`** (was `#1f6feb`) | links, primary action fill | previous value failed on `canvas` (4.29) and chip (4.09), recomputed by Quinn. New value hand-estimated about 5.2:1 on chip and about 5.9:1 on white; white label on the fill about 5.9:1; NOT RUN |
| `focus-ring` | `#0b5fff` | 2 px ring + 2 px offset | 5.13:1 on `surface` (computed, recorded); hand-estimated about 4.5 on chip |
| `ink-outline` | `#1f1f1f` | swatch frame, no-data outline, dark pattern/boundary ink | 16.48:1 on `surface` (computed, recorded) |
| `ink-light` | `#ffffff` | light pattern/boundary ink on dark classes | see per-class table in the standards, section 5.2 |
| `casing` | `#ffffff` | selection casing | with ring 5.13:1 (same pair as focus ring on white) |

`pattern-ink` is no longer one token: dots, hatch and boundaries use `ink-outline` or `ink-light`, whichever the per-class rule picks
(standards 5.2). The old single `#3d3d3d` failed on E4 and E5 (recomputed by Quinn: 2.88 and 1.33).

### 5.2 Dark

| Token | Hex | Use | Check |
|---|---|---|---|
| `surface` | `#111418` | cards, legend, tables | reference |
| `canvas` | `#0b0e11` | page background | NOT RUN |
| `surface-raised` | `#1a1f26` | chips, sheets, notices | NOT RUN |
| `border-subtle` | `#2a313b` | dividers | n/a |
| `border-strong` | `#8a95a5` | input borders, tag borders | 6.09:1 on `surface`, 5.46:1 on raised (computed, recorded) |
| `text-primary` | `#f2f4f7` | body | 16.76:1 on `surface`; 15.03:1 on raised (computed, recorded) |
| `text-secondary` | `#aab4c3` | captions | 8.82:1 on `surface`, 7.91:1 on raised (computed, recorded) |
| `accent` | `#6ea8ff` | links, primary action | 7.66:1 on `surface`, 6.87:1 on raised (computed, recorded) |
| `focus-ring` | `#8ab4ff` | 2 px ring + 2 px offset | 8.84:1 on `surface`, 7.93:1 on raised (computed, recorded) |
| `ink-outline` | `#d0d6df` | swatch frame, no-data outline | 12.63:1 on `surface` (computed, recorded) |
| `casing` | `#111418` | selection casing | ring `#8ab4ff` on it 8.84:1 (computed, recorded) |

Dark-theme swatch edges against `surface` are weak for ember E5 (2.25), teal T5 (2.13) and plum P5 (1.60) (computed, recorded), so
**every** swatch and tract legend entry in either theme carries the frame, not only ember (Wren F7). The checker reports these as
PASS-FRAMED.

### 5.3 Increased contrast, reduced transparency, forced colors

- `prefers-contrast: more`: `text-secondary` becomes `text-primary`; `border-subtle` becomes `border-strong`; pattern density doubles.
- `prefers-reduced-transparency: reduce`: any glass surface becomes opaque `surface`. Because controls are opaque by default
  (5, principle 5) this is a no-op unless glass is later enabled. Browser support for the media query was not verified, so an in-app
  "Reduce transparency" setting also exists.
- `forced-colors: active` (Windows high contrast, added in revision C): chips, tags, strips and cards use system colours
  (`CanvasText`, `Canvas`, `ButtonBorder`, `LinkText`) and keep their 1 or 2 px borders and icons; no meaning rests on a background
  fill. The map canvas does not honour forced colors, so the table and text summary are the alternative there.
- All of the above are NOT RUN.

### 5.4 Deliberately absent

No brand colour, no success green, no warning yellow, no error-red-for-data. System feedback (form error, offline) uses
text + icon on `surface-chip` with a `text-primary` left rule. The only saturated colours in a screenshot are data. This
answers knowledge open question 7 provisionally; the owner decides if a brand colour is wanted.

## 6. Components

Naming rule (Wren F2/F6): "banner" is not used for any component, to avoid the banner landmark. None of these components takes
`role="banner"`.

### 6.1 Value card (the unit of display)

Used for **a single value** (tract sheet, P07). It carries all five labels itself plus population weighting. A five-label strip
(6.2) is used under charts and maps and is **not** rendered beside a value card for the same view. Order is fixed; no part may be
hidden at any breakpoint (collapse only to a "Details" disclosure that stays reachable and keeps the first four rows visible).

```
Land surface temperature (LST)            <- type-label: metric, never "temperature" or "heat" alone
[ Satellite retrieval ]                   <- data-type chip (6.3); status badge and flags (6.5) only when they apply
<value> °C                                <- type-figure + unit
<uncertainty line 1: sampling, this tract's composite>   <- type-body, never smaller than 15 px
<uncertainty line 2: retrieval accuracy, fixed text>      <- same size class as line 1
<place and scale; population-weighted or not> · <time period and time of day>   <- type-footnote
Surface, not air temperature. Not a statement about any resident.   <- fixed caution line for LST
Source: <source and version>, release <release> · Method and limits   <- type-caption, link
```
All content above is **placeholder structure, not data and not a claim**. The earlier "34.1 ± 2.2 (retrieval error)" example is
removed: it modelled a quantified urban retrieval error that Round A says is not quantified (Wren F6, Quinn S-15). Interval wording
belongs to the remote-sensing-specialist and methodology-auditor.

**LST uncertainty lines (auditor ruling 5, 2026-12-10; wording owner Priya, audited by Ingrid).** Two separate statements, neither
written with "±":
1. Sampling. If the interval method has passed V21: "`<low>` to `<high>` °C: 95% scene-bootstrap interval over `<n_unique_dates>`
   clear-sky dates (sampling only)." Otherwise: "Sampling uncertainty not quantified (`<n_unique_dates>` clear-sky dates)."
2. Retrieval accuracy, fixed text: "Retrieval accuracy: RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7); error
   over urban and humid-subtropical surfaces not quantified [malakar2018-landsat-lst]. A sensor-validation figure, not an interval for
   this tract." The over-water clause stays out of the card (it lives in `uncertainty_text` and "Method and limits").
Never on the card: RMSE as bounds or "± 2.2"; pixel spread (SD, P90) on the uncertainty lines (if shown elsewhere: "Spread within the
tract (pixel variation, not uncertainty)"); `st_unc_mean_K` as an interval.
Accessible names: with interval "from `<low>` to `<high>` degrees Celsius, 95 percent scene-bootstrap interval, sampling only"; without
"sampling uncertainty not quantified"; line 2 is read as written.

Other value types: "±" only where the source defines a symmetric interval: ACS "± `<MOE>` (90% margin of error, ACS)"; PLACES
"`<low>` to `<high>`, 95% interval (model-based)". Interval type is always named on the same line. Never a bare "plus or minus".

Spec: `surface`, 1 px `border-subtle`, radius 10, padding 16 (24 on 2-column), gap 8.

### 6.2 Five-label strip

A compact definition list under any chart or map: Metric, Data type, Place and scale (with population-weighted or not where
relevant), Time, Uncertainty (scientific-uncertainty.md section 1). `type-footnote`, label in `text-secondary` 600, value in
`text-primary`. Required on every chart and map; not collapsible; always outside any legend disclosure. In a two-layer comparison
(6.12) one strip appears **per layer**.

### 6.3 Data-type chips (exactly eight)

Neutral fill (`surface-chip`), 1 px `border-strong`, radius 6, text `text-primary` 13 px weight 500, icon 16 px at left. **Type is carried
by words and icon; border style is a redundant cue and never hue.** The eight chips use the vocabulary of
scientific-uncertainty.md section 1 (line 11) word for word. Three border classes (Wren F1):
**solid** = measured or counted quantity as reported; **dotted** = model-derived estimate of past or present; **dashed** = forward-looking.

| Chip text | Icon (proposal) | Border | Note |
|---|---|---|---|
| Station observation | map-pin | solid | |
| Satellite retrieval | satellite-grid | solid | LST layers keep the permanent second line "Surface, not air temperature" |
| Reanalysis | grid-cell | dotted | |
| Forecast | clock-arrow | dashed | |
| Projection | range-arrow | dashed | a range across models and scenarios |
| Model estimate | cube-outline | dotted | |
| Survey estimate | clipboard-lines | solid | shows MOE or CV beside the value |
| Official statistic | ledger | solid | |

**NWS products (auditor ruling 2, 2026-12-10): no ninth chip.** "Official" names the issuer, which goes in the source line, not a type.
- **HeatRisk** carries the **Forecast** chip (dashed border) and the **`experimental`** status badge (6.5). Metric text: "index score
  (HeatRisk level 0-4, relative to local climate)". Issuer line "NWS with CDC". Place as displayed (grid cell or zone). Time: forecast
  day and issue time with time zone. Uncertainty: "not quantified". Keeps "not an observed health outcome". Observed or retrospective
  HeatRisk is not designed; if added it returns to the auditor.
- **NWS alert strip (6.6): no data-type chip and no hazard number** (no heat index figure). An alert is a categorical issued statement.
  If a later design quotes a value it returns to the auditor.

Behaviour: a chip is not a nested sheet. It is a link to its Glossary (P20) anchor, or a popover where a popover does not sit inside a
sheet. Hit area 24 px minimum on pointer, 44 px on touch (Wren F6).

**Measured / Modelled tag** (separate axis, not a ninth chip; scientific-uncertainty.md line 27): square corners (radius 0), no icon, 1 px
`border-strong`, `type-footnote` 600, text "Measured" or "Modelled · `<place>`". Used on intervention-effect rows (P14, P15, P16) and any
local scenario. It appears beside, never in place of, the data-type chip.

### 6.4 Certainty-of-evidence badge (renamed; auditor ruling 3, 2026-12-10)

Text first: "Certainty of evidence: `<grade>`" (high, moderate, low, very low). Never "Evidence grade", "Quality", "Strength" or
"Confidence" as a label; never a bare "Certainty: Low" (the words "of evidence", or "that `<question>`" on the card, are always
present, visibly or in the chip's accessible name). Card line 1 keeps claim-provenance form: "Certainty that `<graded question>`:
`<grade>` (`<n>` studies). GRADE-style, project rule." Beside the text a four-segment bar: filled segment = solid `text-primary`,
empty segment = 1 px `border-strong` outline with no fill, both on `surface-chip` (checker section K). Not a traffic light.
Beneath, the framework line reads **"GRADE-style, project rule"** (not "ROBINS-E", which is a risk-of-bias tool). "Navigation Guide"
never appears in the badge; only in the panel, as "the source's own rating, not comparable". "Not graded" is replaced by the state
vocabulary of `docs/product/claim-provenance-display.md` section 1d. The badge displays the audited grade; any mismatch raises a
validation warning to the auditor (no display cap). A modelled intervention effect still carries the Modelled tag plus the place.

### 6.5 Status badge and flags (split, Wren F6)

- **Status badge**: outlined text label, `border-strong`, radius 6: `experimental`, `archived-unofficial`, `not yet published`. Not
  "model-based" (the data-type chip carries that) and not "published" (published content never shows a badge).
- **Data flags** are a different component: text label with a small icon, square corners, 1 px `border-strong`: `cloud-contaminated`,
  `small population`, `no_land`. They come from provenance and are shown, never hidden. Same text appears in the table flags column.
- **Method-warning chip and scope badge**: square corners, **2 px** solid `text-primary` border, text-only, lead word "Caution:" for method
  warnings; the scope badge reads "Not a Miami-Dade figure" with the place named. Visibly unlike a data-type chip (radius 6, icon, 1 px).

### 6.6 Caveat strip and alert strip (replaces "caveat banner"; Wren F2, Quinn S-11)

**Caveat strip.** Opaque `surface-chip`, 4 px left rule `text-primary`, icon "info" (never a warning triangle), text 15 px. Holds
misreading-risk caveats such as the LST line. **Fixed: no dismiss control, no collapse, no auto-dismiss.** It sits outside any
legend disclosure and above the fold. `role="note"`, no `role="banner"`.

**Alert strip** (official NWS alert, Home and Climate > Now; placement decided by Wren). Above all page content, ahead of the caveat
strip. `surface`, 1 px `text-primary` rule above and below, **no icon, no red, no pulse, no left rule**, text 15 px. First words: issuer
and product ("National Weather Service, `<product>`"), then expiry time with time zone, then a text link to the full alert. **No
data-type chip and no hazard value** (ruling 2). Visibly
unlike the caveat strip so a measurement caveat is never read as a warning and the reverse. `role="region"` with an accessible name;
live announcement only on change, politely.

**Notice** (dismissible, non-critical, e.g. offline): `surface-chip`, 1 px `border-strong`, close button 44 px, `role="status"`. Only
non-critical notices may be dismissed. An offline notice that is dismissed leaves "Offline" text in the affected component (S-offline).

### 6.7 Legend card

Opaque `surface`, **in document flow above the map on phones**, side column on desktop. Spec and disclosure behaviour live in
`visualization-standards.md` section 7. Never on glass and never overlaid on the map.

### 6.8 Controls and navigation

Map control cluster (layers, locate, zoom in/out/pan buttons) and the tab bar sit on **opaque plates** (`surface`, 1 px
`border-strong`, radius 10), monochrome icons `text-primary`, 44x44 targets, 8 px gaps. A pan/zoom button alternative is mandatory
(WCAG 2.5.7). Reason (Quinn S-9): an icon needs 3:1 over any class from E1 (L 0.90) to E5 (0.08), which a single icon colour cannot
meet over a translucent plate; recorded sanity check: white text on 35 % dimmed clear glass scored 2.66 and 3.52:1 over the two lightest
classes. If glass is later enabled for the tab bar only, it must be re-measured and the pwa-mobile-engineer owns the device decision
(open question 5); the default is opaque and needs no waiting for measurement. Controls carry no text over the map except on a plate.

### 6.9 Tables and charts

Table is a first-class component: sticky header, 44 px rows on touch, right-aligned tabular numerals, MOE column adjacent to
value column, flags column. **Table cells are never tinted with a class fill** (R-NTF). Flag text sits in the cell, not on a coloured
background. Chart specs are in `visualization-standards.md` section 6.

### 6.10 Focus

2 px `focus-ring`, 2 px offset, on every interactive element, including map features reached by keyboard. Proposed adoption
of the WCAG 2.4.13 AAA figures (2 px perimeter, 3:1) as our own spec (open question for Quinn). Focus is never hidden under a
sticky toolbar or sheet (2.4.11).

### 6.11 Further components (Wren F6, previously missing)

All opaque, no heat colours, no red; wording is Wren's and the scientists'.

- **Unpublished card (S-unpublished)** and **error card (S-error)**: same footprint as the content they replace, `surface-chip`, 4 px
  left rule `text-primary`, heading, one cause line, one action ("Try again", "Open the table"). No values, no placeholders that look
  like data. Error card moves focus only when the user's own action caused the failure (Quinn W-7).
- **Segmented control (Now / Past / Future)**: three equal segments, 44 px high, radio-group semantics. Selected = `surface` with 2 px
  `text-primary` border and a bold label; unselected = `surface-chip` with 1 px `border-strong`. The selection is carried by border
  weight and bold, not by colour. "Future" segment shows the projection chip in its content area, not in the control.
- **Source-disagreement block (C9)**: two value cards side by side (stacked on phones), each with its own chip, interval and source, in
  a `surface-chip` frame headed "Sources differ". No average, no winner, no arrow between them.
- **Rank-band display**: text first ("In the highest fifth of tracts in this release"), plus a five-cell strip with **one marker in the
  occupied cell** (outlined empty cells, a `text-primary` dot in one). Unlike the evidence bar, which fills segments. Neutral ink, never
  heat colours, so it cannot read as a risk score.
- **Offline notice**: the dismissible notice of 6.6.
- **Label chip on the map**: opaque `surface` plate, 1 px `border-strong`, `type-footnote`, 4 px padding.
- **Flag icon on the map**: 20 px opaque `surface` plate with 1 px `ink-outline` frame, icon in `text-primary`; contrast against every
  class is therefore the plate's, not the fill's (Quinn S-14).

### 6.12 Two-layer comparison

Rendered as **two small-multiple maps**, one layer each, side by side from 900 px and stacked on phones, with synchronised viewport and
synchronised selection (one selected tract highlights in both, announced once). Each map has its own legend, own five-label strip and
own "Not a risk score" line. **No blended or bivariate fill, no pattern for "high on both" in v1**. A "high on both" list is offered
as a table filter with a text column. Details in standards 7.13.

### 6.13 Map furniture states

Count line, legend entries and table words for caution, suppressed, flagged, no-data and water are defined once in the standards (5.2)
and must match the shared state vocabulary Wren and I own (Quinn W-2).

## 7. Motion and reduced motion

- Purpose only: state change, hierarchy, continuity. Never to draw attention to a number.
- Durations 120 ms (hover, toggle), 200 ms (sheet, disclosure), `ease-out`; no spring or bounce.
- No animated heat: no pulsing, shimmering, flowing or auto-playing time-lapse of a measurement. A time slider changes on
  user action only; any play button is opt-in and has Pause and step buttons.
- Layer switch: fill cross-fade 150 ms at most, legend updates in the same frame so a stale legend never sits over a new layer.
- `prefers-reduced-motion: reduce`: all transitions become instant (0 ms), map `flyTo`/`easeTo` become jumps, skeleton
  shimmer becomes a static placeholder, no parallax. An in-app "Reduce motion" setting mirrors the OS.
- Loading: static text "Loading land surface temperature, release `<release>`" over a neutral placeholder; no spinner as sole signal.
- Verified: nothing; this is spec. Quinn to test with the OS setting.

## 8. Map and chart look (summary; rules in the standards file)

- Default map has **no streets basemap**: tract fills, county outlines and coast from our own geometry (design-review section 4,
  settled). Orientation comes from the same bundled geometry: county names, coast, city names on label chips, major roads and parks
  as thin supplementary lines at zoom 11 and above if the data-pipeline-engineer confirms they can be bundled, and the searched
  tract highlighted and named. **Opt-in streets basemap: Wren says no for v1, I do not insist; owner decides (standards, Decisions).**
- Classes on a single-summer snapshot LST map are **fixed °C breaks, never quantiles** (ruling 1k; values in standards 1 and 2.1).
- Tract boundary: **two strokes**, 1 px `ink-outline` (dark) and 1 px `ink-light` (white); on every class fill at least one stroke reaches
  3:1 (checker section H). County boundary 1.5 px `ink-outline`. Replaces the earlier "0.5 px at 60 %", which could not reach 3:1.
- Selection: three strokes, centred on the tract boundary: 2 px casing, 3 px ring, 2 px casing (7 px total). The ring is `focus-ring`, the
  casing is `casing` (white in light, `#111418` in dark). The ring is judged against the casing (5.13:1 light, 8.84:1 dark, recorded);
  the casing separates ring from fill. Ring versus fill is not required to reach 3:1 and is printed by the checker as INFO.
- Labels on the map sit on opaque label chips, not on fills (recorded: dark text on ember class 4 is 4.39:1; teal class 4 is 4.28:1;
  both are below 4.5:1 and are WAIVED by rule R-NTF, not passed).

## 9. What to avoid (the "generic AI dashboard" list)

- Purple-to-blue gradients, glow, neon on near-black, glassmorphism cards behind data, 3D, blobs.
- Sparkle icons, chat-bubble hero, "AI insight" cards, confident one-line verdicts with no interval.
- Giant KPI numbers with no unit, place, time or interval; sparklines without axes; donut and gauge charts for exposure.
- Rainbow/jet, red-green, red = danger on measurements, thermometer-emoji or flame icons, pulsing hotspots.
- Transparency or saturation used as uncertainty on a heat ramp (uncertain-hot tracts would look cooler).
- Tooltip-only values; colour-only legends; text laid directly on map fills or table cells tinted with a class fill; auto-dismissing or
  dismissible measurement caveats.
- Decorative colour near data: no accent colour in the heat/orange family; the plum ramp is reserved for air temperature and heat
  index data, so it is not used on UI chrome either.
- A blended two-layer colour that reads as one "risk" colour.
- Words: "impact", "effect" on associations; "feels like" anywhere near LST; "at risk" about a tract's residents.

## 10. Open questions and handoffs

| # | Question | Owner |
|---|---|---|
| 1 | Run the revised `check_palette.py`; add CVD simulation (named tool, method and pass criterion fixed first) on sequential ramps, no-data grey and real screenshots | main session for the run; Quinn for CVD method; evidence-librarian to verify CVD sources |
| 2 | Diverging scale: removed from v1 (standards 3); revisit only if a page needs a departure-from-reference layer | Wren, Sable |
| 3 | Closed 2026-12-10 (rulings 2 and 3): HeatRisk = Forecast chip plus `experimental`; alert strip no chip; wording is "Certainty of evidence". Wren aligns page-specs C4(c) | Wren |
| 4 | Phone order of summary, table link and map (Wren's P05 governs) | Wren |
| 5 | Glass on the tab bar after measurement; default is opaque | pwa-mobile-engineer |
| 6 | Brand colour: none proposed | owner |
| 7 | MapLibre feasibility: label-chip sprites, per-class pattern sprites, two-stroke boundary and three-stroke selection | Juno |
| 8 | Whether roads and parks can be bundled in static tiles for orientation | data-pipeline-engineer, Juno |
| 9 | Opt-in streets basemap in v1 | owner (positions in standards Decisions) |

Sources read this session: repo knowledge and rule files, the two Round C reviews, and `design/tools/check_palette.output.txt`.
Apple HIG and WCAG statements are as summarised in `knowledge/ui-designer-apple-liquid-glass/docs/` (fetched 2026-12-10 by an
earlier step). I did not fetch any web page myself in this task.
