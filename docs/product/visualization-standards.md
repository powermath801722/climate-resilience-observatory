<!-- Copy of design/visualization-standards.md (Sable, after Round C revision), saved by the main session. The design/ copy is canonical. -->
# Visualization standards (DRAFT, revision C)

Author: Sable. Status: **draft for copy into `docs/product/`** after the main session has rerun the checker and Juno (implements),
Quinn (accessibility), Wren (IA) and the methodology auditor (claim wording) have seen this revision. Companion:
`design/visual-direction.md`. Rules from `docs/research/scientific-uncertainty.md` (five labels, LST vs air, uncertainty beside the
value) and the accessible-visualization skill apply and are not restated beyond what the design needs. The revision record is at the end.

## 0. Verification status (read first)

| Kind of check | Status |
|---|---|
| WCAG contrast ratios in the tables | "computed, recorded" = from `design/tools/check_palette.output.txt` (main-session run of the earlier script) or the knowledge output file; I did not re-run it. "hand-estimated" = my arithmetic, approximate. "NOT RUN" = no check. I had no shell. |
| Tokens and rules new in revision C (light `accent` `#1a5fd0`, no-data grey `#a7adb5`, per-class ink, two-stroke boundary, selection casing, opaque controls) | **No recorded output.** The revised `check_palette.py` (every row has a verdict; FAIL rows are counted and set exit 1) must be rerun by the main session. |
| Luminance order of ramps | ember, plum, teal: computed, recorded. |
| Colour-vision-deficiency (CVD) simulation | **Not run for any palette.** Method proposed by Quinn (Round C, 2D); sources unverified. |
| Greyscale survival | All three ramps monotonic by recorded luminance. No-data grey shares lightness with ember E3 (hand-estimated); separated by hue, pattern and text, not by lightness. |
| Real devices, sunlight, increased-contrast and forced-colors modes | Not tested. |
| Rendering in MapLibre (patterns, strokes, label chips) | Not tested. Juno to confirm feasibility. |

Until the script has run and Quinn has done a CVD simulation, every hex below is a proposal.

## 1. Principles for colour

1. One ramp family per **kind of quantity**, so unlike things look unlike:
   - **Ember** (cream to brown-red): land surface temperature (LST) and other surface-derived heat magnitudes only.
   - **Plum** (pale lilac to deep violet): air temperature, heat index, WBGT, UTCI, heat-day counts from station,
     reanalysis or model data.
   - **Teal** (pale to deep blue-green): everything that is not heat: rates, counts, index scores, canopy, ACS measures.
   - **Neutral grey** (`#a7adb5`): "no value shown" (no data, suppressed). In no ramp.
   - A reader can therefore never compare an ember tract with a plum station by colour; and LST is never drawn in plum.
2. Sequential for magnitude. **No diverging scale in v1** (section 3).
3. Every ramp changes lightness monotonically, so order survives greyscale and most CVD (lightness does not depend on hue).
4. Class count 5 by default (7 maximum). Breaks are written as ranges with units; method (quantile, equal interval, fixed) is
   named in the legend. Layers meant for comparison over time or between places use **fixed breaks**.
5. Colour is never the only carrier: legend ranges in text, values in the table, patterns and text counts for caveat states.
6. Ramps identical in light and dark themes.
7. Heat ramps are never used for UI.
8. **The map is a pattern view, not a lookup.** Adjacent low classes differ by 1.31 to 1.47 (recorded), which glare and some
   vision will not separate. Exact reading is by legend text and the table (Quinn S-18).

## 2. Sequential scales

Light-to-dark order = low-to-high.

### 2.1 Ember (LST)

| Class | Hex | Relative luminance | Status |
|---|---|---|---|
| E1 | `#fff3d6` | 0.902 | computed, recorded |
| E2 | `#fdc98a` | 0.645 | computed, recorded |
| E3 | `#f39a5a` | 0.429 | computed, recorded |
| E4 | `#d4613a` | 0.229 | computed, recorded |
| E5 | `#8f2d1f` | 0.078 | computed, recorded |

Monotonic: PASS (recorded). Adjacent-step ratios 1.37, 1.45, 1.72, 2.17 (recorded).

Against a white panel (recorded): E1 1.10, E2 1.51, E3 2.19 below 3:1 as bare swatches; E4 3.77, E5 8.19 pass. Against dark `surface`:
E1 16.75, E2 12.22, E3 8.43, E4 4.90, E5 2.25 (recorded). **Rule: every swatch and tract legend entry in either theme gets a 1 px
`ink-outline` frame** (16.48:1 on white, 12.63:1 on dark, recorded). The checker reports these as PASS-FRAMED, never as plain PASS.

Text on fills (recorded): dark text on E1 15.02, E2 10.96, E3 7.56 pass; **E4 4.39 below 4.5 for normal text**; light text on E5 7.44
passes. Teal T4 best 4.28 is also below 4.5. **Resolution: rule R-NTF (section 8), no text on class fills at all.** The checker lists
these rows as WAIVED with that reason, not PASS (S-1, S-2). The alternative of darkening E4 and T4 until a text colour passes would
break the monotonic steps and is not taken; Quinn may still prefer it (see Revision record).

### 2.2 Plum (air temperature, heat index, other station/model heat)

| Class | Hex | Relative luminance | Status |
|---|---|---|---|
| P1 | `#f3effa` | 0.877 | computed, recorded |
| P2 | `#cfc3ea` | 0.582 | computed, recorded |
| P3 | `#a692d6` | 0.335 | computed, recorded |
| P4 | `#7658b8` | 0.143 | computed, recorded |
| P5 | `#3f2a7a` | 0.041 | computed, recorded |

Monotonic: PASS (recorded); adjacent 1.47, 1.64, 2.0, 2.12. Against white 1.13, 1.66, 2.73, 5.44, 11.52; against dark surface 16.30,
11.12, 6.78, 3.39, 1.60 (recorded): P1 to P3 need the frame on light, P4 and P5 on dark. Hue chosen far from ember and teal; **not
verified by CVD simulation**. Purple is a common "AI dashboard" colour; here it is confined to air-temperature data and never used on chrome.

### 2.3 Teal (non-heat magnitudes)

| Class | Hex | Relative luminance | Status |
|---|---|---|---|
| T1 | `#eef7f6` | 0.914 | computed, recorded |
| T2 | `#b9e0dc` | 0.688 | computed, recorded |
| T3 | `#78c0ba` | 0.452 | computed, recorded |
| T4 | `#2f8f8c` | 0.221 | computed, recorded |
| T5 | `#0f5456` | 0.071 | computed, recorded |

Monotonic: PASS (recorded); adjacent 1.31, 1.47, 1.85, 2.24. Against white 1.09, 1.42, 2.09, 3.87, 8.67; against dark surface 16.95,
12.98, 8.84, 4.77, 2.13 (recorded).

### 2.4 Neutral grey for "no value shown"

`#a7adb5`, luminance about 0.41 (hand-estimated; checker sections D, E, F, G). Used for **no data** and **suppressed** tracts only. It
is chosen to be far from the near-white lowest class of every ramp (hand-estimated ratio to E1 about 2.05, to T1 about 2.1, to P1 about 2.0;
design threshold 1.8, checked by the checker as section F). It needs the frame on both themes (raw about 2.26 on white).

## 3. Diverging scale: removed from v1

The blue-orange placeholder (`#2f5d8a`, `#8fb2d4`, `#f2f2f2`, `#e3a07b`, `#a8432a`) is **removed** (Quinn S-17, Wren F7). Its orange arm
(D+1 luminance 0.429 against E3 0.429; D+2 0.125) sat in the ember hue range, so a non-heat departure map would read as hot, breaking
principle 1; Apple HIG names blue-orange as a hard pairing for some colour-blind people. Wren's pages need no departure-from-reference layer
in v1. The checker lists the old values as PARKED.

If a later page needs one, constraints: midpoint named in words and units on the legend; the lightest class is the midpoint; **no arm may
use ember or plum hues**; arms labelled "below" and "above" in text; a sign glyph in tooltips and the table; CVD simulation (including
tritan) before any hex is proposed. Purple-teal is not pre-selected, because plum and teal already mean air temperature and non-heat
magnitude.

## 4. Categorical scale

Categories few (max 6) and, whenever possible, **labelled directly** rather than looked up in a legend. Identity is never colour alone:
direct labels, plus marker shape or line style.

Candidate set (Okabe-Ito style): `#E69F00`, `#56B4E9`, `#009E73`, `#F0E442`, `#0072B2`, `#D55E00`, `#CC79A7`, black.
**These hex values are from my memory of the published set; the citation is not in `bibliography.json` and I have not verified them.**
The evidence-librarian must verify a source before adoption. Recorded contrast on white: 2.25, 2.31, 3.42, 1.32, 5.19, 3.87, 3.06, 21.00;
on dark surface: 8.20, 8.00, 5.40, 13.97, 3.56, 4.78, 6.03, 1.14. Four of eight are below 3:1 on a light surface; black is 1.14 on dark.

Rules (revision C):
- Markers, swatches and legend keys carry the 1 px `ink-outline` frame, so the object edge reaches 3:1 (checker J: PASS-FRAMED).
- In dark theme black is replaced by `#f2f4f7`.
- **Line series below 3:1 are WAIVED, not passed**: their identity rests on direct end-of-line labels and line style (solid, dashed,
  dotted), not colour. This waiver is my proposal and stands only if Quinn accepts it (she has not checked the WCAG Understanding text, S-8).
- Orange and vermillion members sit in heat colour space: avoid `#E69F00` and `#D55E00` for non-heat categories.

## 5. Uncertainty and missing data

### 5.1 Principles
- **Numbers first.** Show the interval as text beside the value, with what it is: for example "`<low>` to `<high>` `<unit>`, `<interval
  type>`"; ACS: estimate and MOE and CV. Never a bare "±". Numeric ranges cost little trust (van der Bles 2020
  [vanderbles2020-trust], UK samples, not heat-specific; direct-uncertainty framework [vanderbles2019-uncertainty]).
- **Never** express uncertainty by lowering opacity or saturation of a heat fill. Doing so makes uncertain hot tracts read as
  cooler. Fills keep their class colour; a pattern overlay adds the caveat.
- Absence of a quantified uncertainty is stated: "Uncertainty: not quantified".
- Untested with users; proposals only.

### 5.2 Map states

One shared state list with Wren (Quinn W-2): state, legend text, table text, assistive text, trigger. Thresholds are the statistician's;
final strings are Wren's and the methodology auditor's. The encodings below are mine.

| State | Meaning | Encoding | Legend entry text |
|---|---|---|---|
| Normal | value available, no flag | class fill | range text |
| Use with caution | e.g. ACS CV 30-40 %; thresholds set by the statistician | class fill **kept**, plus dot pattern (3 px dots, 8 px grid) in the per-class ink below | "Dots: estimate unreliable, use with caution" |
| Suppressed | withheld for reliability (e.g. CV above 40 %, under 50 % valid pixels) | neutral grey `#a7adb5` fill, diagonal hatch (1.5 px lines at 45 deg, 6 px spacing) in `ink-outline` `#1f1f1f` | "Grey with hatch: suppressed, insufficient data" |
| Flagged data | `cloud_contaminated`, `small_population`, `no_land` | class fill kept; opaque 20 px flag-icon plate at tract centroid at zoom 11+; also a column in the table | named flag text |
| No data / not covered | outside coverage, not a measured zero | neutral grey `#a7adb5` fill, plain, 1 px dashed `ink-outline` | "Plain grey: no data" |
| Water | open water | no fill | none |

**Why grey (Quinn S-12).** The earlier encoding (`surface` fill, dashed outline) read as the lowest class (E1 is 1.10 against white).
Now no-data and suppressed tracts are mid-grey, so at county zoom, where patterns vanish, they read as "no value" and never as
"coolest". They share one colour and differ by pattern and legend text; the in-view count line (below) separates them in words.
Greyscale lightness collides with E3 (L about 0.41 vs 0.43, hand-estimated); that is why identity is also carried by the achromatic
hue, patterns, text and the table. CVD simulation of this pairing is still to run.

**Per-class pattern ink (Quinn S-4).** Ink = `#1f1f1f` where the fill's luminance is above about 0.209, else `#ffffff` (crossover of the two
inks). Hand-estimated minimum ratio 3.76 or higher on each class; the checker (section G) verifies all 16 fills.

| Family | Dark ink `#1f1f1f` on | White ink `#ffffff` on |
|---|---|---|
| Ember | E1, E2, E3, E4 (E4 about 4.38) | E5 (about 8.2) |
| Plum | P1, P2, P3 | P4 (about 5.4), P5 |
| Teal | T1, T2, T3, T4 (about 4.25) | T5 (about 8.7) |
| Grey | hatch on grey (about 7.3) | n/a |

The dark theme reuses the same per-class ink (ramps identical in both themes). Juno builds `fill-pattern` sprites per class, not one
sprite. Suppressed never uses a class colour.

**Zoom behaviour and the in-view count line (Quinn S-13).** Dots, hatch and dashes cannot render on tracts a few pixels across, and flag
icons appear at zoom 11 and above. Therefore every Atlas map carries, directly above the map and **outside the legend disclosure**, one text line:
"In this view: `<n>` tracts suppressed, `<m>` flagged, `<k>` use with caution, `<j>` no data, `<N>` tracts in total." Zero counts are omitted;
if all are zero it reads "In this view: all `<N>` tracts have values and no flags." It is a polite live region that updates only when the
map has stopped moving and only when a count changed. Because one grey covers no-data and suppressed, the text, not the map, is the
authority at county zoom.

**Flag icons (Quinn S-14).** Each icon sits on an opaque `surface` plate with a 1 px `ink-outline` frame, icon stroke `text-primary`
(16.56:1 on white, recorded); contrast no longer depends on the class beneath.

### 5.3 Charts
- Intervals: a band for series (observation 90 % or stated level, labelled), whiskers or bars for points; level and type
  (MOE, CI, model spread, retrieval error) stated in the legend or subtitle.
- Observations solid line; **projections dashed line with a band for the model/scenario range**, band labelled "range across
  N models, scenario S"; the median is not "the forecast". A vertical rule marks where observations end.
- Missing values are gaps in the line, never interpolated; marked "no data" along the axis.
- Direct labels at line ends; no legend lookup where avoidable.
- Where a point estimate comes with a very wide interval, the interval is drawn at full prominence, not thinner.

## 6. Required chart and map furniture

Every chart and map carries all seven items visibly in the view or in a non-collapsible strip directly beneath. These map to
the five labels plus source and status. A single value in a value card uses the card instead of the strip (no duplicate labels).

| Item | Chart | Map |
|---|---|---|
| 1 Metric (name, with "LST" spelled) | title or y-axis title | layer title in the legend header |
| 2 Units | axis title, e.g. "°C" | legend header and each range |
| 3 Data type | chip next to title (one of the eight) | chip in the legend header |
| 4 Place and scale, **and whether population-weighted or not** | subtitle: "Tract mean, `<county>`; not population-weighted" | legend: unit of area (tract, grid cell size); county outlines labelled |
| 5 Time | subtitle: period and time of day, local or UTC | legend: date or period, scene time |
| 6 Uncertainty | band/whisker plus text line | legend entries for caution/suppressed; "not quantified" if none |
| 7 Source | footer: source, version, data release | legend footer plus data attribution (and basemap attribution if one is ever added) |

Plus on every view: status badge when applicable and data flags where they apply, a text summary (one paragraph, associations without
causal wording), the `ariaLabel`/`ariaDescription` on plot and marks (Observable Plot), and a link "View as table" (sortable, with
GEOID, name, value, MOE, flags). Titles describe the content, not a conclusion ("Land surface temperature by tract, summer 2024", not
"Poor neighbourhoods are hotter"). Axes start at a stated baseline; bars start at zero; a truncated axis on a line chart is
labelled. Gridlines `border-subtle`; mark strokes at least 2 px, points at least 8 px with a 1 px surface halo; every mark
at 3:1 against its background: checked for ember ends only (recorded); otherwise NOT RUN.

Chart text sizes: axis ticks 12 px, titles 15-17 px; no chart text below 12 px.

## 7. Map legend rules

1. **Opaque card**, never glass, **never overlaid on the map**; `surface`, 1 px `border-subtle`. Translucent legends tint with data colour
   and fail contrast (recorded: 2.66 and 3.52:1 over the lightest classes).
2. Header: metric (spell out LST), unit, data-type chip, period. Second line for LST: "Surface, not air temperature".
3. Discrete classes only (5 default). Each swatch 24x16 px minimum with 1 px `ink-outline` frame (both themes); label to the right as a
   range ("`<low>` to under `<high>` `<unit>`"), low at top, high at bottom; decimals consistent; closed on the lower bound, stated.
4. Entries below the classes, always listed when the layer can show them: caution (dots), suppressed (grey with hatch), flagged, no
   data (plain grey). An entry is shown even if no tract currently uses it in view (so the legend is stable).
5. Any future diverging scale: see section 3. None in v1.
6. The legend never relies on colour names ("red areas"); text says "highest class (above X)".
7. **Phone legend disclosure** (Wren F3, Quinn W/S): the legend is **in document flow directly above the map**, on an opaque surface,
   never overlaid and never a sheet over the map.
   - *Collapsed (default)*: one row with layer name, data-type chip and the low-to-high range as text. If the layer can show caution,
     suppressed or flagged areas it adds the text "Includes suppressed and unreliable areas". A button "Legend and caveats" with
     `aria-expanded`, 44 px high.
   - *Expanded*: opens inline and pushes the map down; shows all classes and the caution, suppressed, flagged and no-data entries;
     nothing in a nested sheet. The collapsed state really hides the class list (no visually hidden duplicate for screen readers), so the
     visible and accessible states match.
   - *Always visible, outside the disclosure*: alert strip, LST caveat strip, five-label strip, in-view count line.
   - The expanded or collapsed state persists across layer switches (WCAG 3.3.7). A layer switch announces politely
     "Legend updated: `<layer>`" (rule 8).
   - From 900 px the legend stays expanded in the side column. I did not check the 900 px column breakpoint against Wren's 600 px
     navigation breakpoint; she thinks they are compatible.
8. Switching layers swaps legend and fill together in one frame; a legend from one layer never remains on another.
9. **Basemap: none by default** (settled in design-review section 4). Orientation from our own geometry (county outlines and names, coast,
   city names on label chips, searched tract highlighted and named; major roads and parks as thin supplementary lines at zoom 11+ only if
   they can be bundled in the static tiles). **Opt-in streets basemap is not in v1 as drafted: see Decisions for the owner.** If the owner
   later allows one, it is greyscale, low contrast, opaque, below data, network-only, with a visible offline state and attribution text.
10. The map is never the sole carrier: adjacent table and summary; WebGL-unavailable falls back to the table.
11. **Selection geometry** (Quinn S-5): centred on the tract boundary, 2 px casing, 3 px ring, 2 px casing (7 px total). Ring `focus-ring`
    (light `#0b5fff`, dark `#8ab4ff`); casing `casing` (light `#ffffff`, dark `#111418`). The ring is judged against the casing
    (5.13:1 light, 8.84:1 dark, recorded). The ring against bare fills (recorded by Quinn: 4.65 on E1, 1.36 on E4, 1.60 on E5) is not
    relied on. The detail sheet is opaque and states the tract value with the five labels and "an area estimate, not a statement about any
    resident". Rendering geometry NOT RUN; Juno to confirm with screenshots.
12. Risk views show hazard, exposure and vulnerability as separate layers with separate legends; greening or cooling opportunity
    maps always show displacement-risk context (research-governance.md section 8).
13. **Two-layer comparison** (Wren F4, Quinn W-3): two small-multiple maps, one layer each, stacked on phones and side by side from 900 px.
    - Viewport and selection are synchronised; selecting a tract highlights it in both and announces it once.
    - Each map has its own legend (rule 7 applies to each), own five-label strip and the line "Not a risk score".
    - **No blended or bivariate fill. No pattern for "high on both" in v1** (it would collide with the caution dots and with the
      count line). "High on both" is offered as a table filter with a text column and thresholds named in text.
    - The in-view count line appears once per map.
14. **Tract and county boundaries** (Quinn S-6): tract = two strokes, 1 px `#1f1f1f` and 1 px `#ffffff`; county = 1.5 px `ink-outline`. For
    every class and the grey, at least one of the two tract strokes reaches 3:1 (checker section H, hand-estimated: dark ink on E5 about 2.0 so
    white ink carries it; white ink on E1 is 1.1 so dark ink carries it). Replaces "0.5 px at 60 %". Antialiasing on low-density screens NOT RUN.
15. Text on the map (city names, tract name, selected value) sits on an opaque label chip: `surface` plate, 1 px `border-strong`, 4 px
    padding; MapLibre implementation (sprite with `icon-text-fit`) is **unverified**, Juno to say if feasible.

## 8. Enforcement of "no text on class fills" (R-NTF; Quinn S-2)

- No component places text on a class fill, including table cells, tooltips, legend text and value badges. Table cells are never tinted
  with a class fill.
- `check_palette.py` section C holds a manifest of every text-bearing component and its background token; a background that starts with
  `class:` is a FAIL. Adding a component requires adding a row.
- Rows where text on a class fill would be below 4.5:1 (E4, T4) print as WAIVED with the rule as reason, counted in the summary.
- Juno adds a layer-config test that rejects any MapLibre symbol layer with text but no chip sprite (to be confirmed feasible).
- Quinn's alternative (darken E4 and T4 until text passes) is recorded in the Revision record; I recommend the rule.

## 9. Reviews and next steps

1. Rerun `design/tools/check_palette.py` (main session, `python3 -I`); record the new output. Expect to see FAIL count 0, WAIVED rows for
   E4, T4 text on fill and for line series below 3:1; any FAIL is a design defect to fix by hex change or rule.
2. CVD simulation of all ramps, the grey, and real Atlas screenshots with patterns on (Quinn's method; evidence-librarian verifies
   the sources and tool first; pass criterion fixed before running).
3. Evidence librarian: verifiable source for the categorical set and CVD-safe colour maps (Crameri et al. 2020 is listed as
   unverified); a source on uncertainty visualisation on maps.
4. Methodology auditor: data-type vocabulary edge cases (NWS alerts, HeatRisk), "Evidence grade" wording, "Surface, not air temperature",
   interval wording, pattern thresholds with the statistician.
5. Juno: per-class pattern sprites, label-chip sprites, two-stroke boundary, three-stroke selection, fixed breaks, legend component, the
   layer-config test; Sable reviews against this file.
6. Wren: align page-specs C4 and P05 to the eight chips, phone order and the shared state list.

## Decisions for the owner

- Whether to accept "no brand colour" (colour reserved for data) as the visual identity.
- **Opt-in streets basemap in v1.** Wren's position: **no** for v1 (privacy of viewport location with third-party tiles while owner decision 2
  is open; "that's my house" reading; added control and state to carry across views; broken state offline; no evidence residents cannot
  orient without streets). Orientation from our own bundled geometry instead; revisit in v2 after a comprehension test and a privacy
  decision. Sable's position: orientation is a real need for the resident journey, but I do not have evidence that a streets layer is the
  right answer; I accept no opt-in basemap in v1 provided the bundled orientation layer (county names, coast, city labels on chips,
  highlighted tract; roads and parks if bundleable) is built, and I would keep the opt-in rule in rule 9 ready for v2. The two positions
  are close; the owner decides.
- Whether to adopt the eight-type chip set with the separate Measured/Modelled tag as the on-screen vocabulary (Wren's decision 3).

## Revision record (Round C)

Finding id -> change, or reason not changed. "Checker" = `design/tools/check_palette.py` section. Nothing below has been run by me.

| Id | Change or reason not |
|---|---|
| **Wren F1** | Eight chips in the vocabulary of scientific-uncertainty.md line 11, word for word; three border classes (solid, dotted, dashed) documented; "Modelled estimate" dropped as a chip and rebuilt as the separate Measured / Modelled tag (square corners, no icon); chips are links to Glossary or popovers, never nested sheets; 24 px pointer and 44 px touch. NWS and HeatRisk edge case left to the methodology auditor (visual-direction 6.3). |
| **Wren F2** | "Caveat banner" renamed caveat strip; no dismiss, no collapse, no `role="banner"`. Separate alert strip for NWS (above all content, issuer and expiry, text and link, no icon, no red, no pulse). Dismissible pattern limited to a differently named "notice" (offline). (6.6) |
| **Wren F3** | Legend now in document flow above the map, opaque, collapsed row with chip, range text and "Includes suppressed and unreliable areas", 44 px `aria-expanded` button "Legend and caveats"; expanded inline with no nested sheet; state persists across layer switches; "Legend updated: `<layer>`" announcement; strips and count line outside the disclosure. Contradiction removed (chip is never moved into a sheet; no visually hidden duplicate). (7.7) |
| **Wren F4** | Two small-multiple maps with synchronised viewport and selection, one strip and legend per layer, no blended fill, no overlay pattern, "high on both" as a table filter. (visual-direction 6.12, standards 7.13) |
| **Wren F5** | Accepted with Wren's order: text summary above the map, "View as table" link near the top, no inline table on the Atlas. Visual-direction section 4 rewritten. I have not re-read design-review section 4. Quinn's W-1 (table before map in reading order) is Wren's to resolve; the link and summary precede the map in my order. |
| **Wren F6** | Card is for single values, strip for charts and maps, never both for one view; "population-weighted or not" added to card and furniture item 4; placeholders now `<value>`; missing components specified (S-unpublished and S-error cards, notice, segmented control, C9 disagreement block, rank band, "Not a Miami-Dade figure" scope badge, method-warning chip, Measured/Modelled tag); status badge split from data flags; "model-based" and "published" removed from badges; chip behaviour. Grade naming left to the auditor ("Evidence grade" used meanwhile). |
| **Wren F7** | Checker rewritten (see S-1); text-on-fill rows are WAIVED with the rule, plus a component manifest; pattern ink and ring now checked; swatch frames universal in both themes; diverging removed; stale "NOT RUN" labels replaced by recorded values (visual-direction 5.1, 5.2). |
| **Wren F8** | **Not changed in substance; recorded as an owner decision** (Decisions above). I removed the opt-in streets basemap from v1 defaults in the text and kept the rule ready for v2. Both positions stated. |
| **Quinn S-1** | Checker rewritten: every row prints PASS, PASS-FRAMED, FAIL, WAIVED, PARKED or INFO; FAIL rows counted in summary and exit status 1; WAIVED rows list their reason in the summary. The old "0 failures" line is gone. Output not hand-edited. |
| **Quinn S-2** | Rule R-NTF stated (standards 8, visual-direction principle 8), enforced by the checker manifest (a `class:` background is a FAIL), table cells never tinted, Juno layer-config test requested, E4 and T4 shown as WAIVED-by-rule. Not taken: darkening E4 and T4 (would break monotonic steps). Quinn's chip-sprite feasibility question goes to Juno. |
| **Quinn S-3** | Light `accent` darkened from `#1f6feb` to `#1a5fd0` (hand-estimated about 5.2:1 on chip, about 5.9:1 on white). Checker section A now runs text-primary, text-secondary and accent on surface, canvas and chip in both themes, plus the button label on the accent fill. NOT RUN. |
| **Quinn S-4** | Per-class pattern ink (dark `#1f1f1f` above luminance about 0.209, else white); every class by pattern pair is in checker section G; suppressed hatch ink on grey included. The single `#3d3d3d` is retired. |
| **Quinn S-5** | Selection geometry specified: 2 px casing, 3 px ring, 2 px casing; ring judged against casing (checker I), ring-vs-fill printed as INFO. Quinn's earlier worry "halo inside or outside" answered: both. |
| **Quinn S-6** | Boundary replaced by two strokes (1 px dark, 1 px white); checker H requires at least one stroke at 3:1 on each fill. Low-density antialiasing not measured. Visual weight of a double line may need Juno's judgement. |
| **Quinn S-7** | Dark swatch edges (E5 2.25, T5 2.13, P5 1.60) pass only by frame; the frame rule is universal and the checker reports PASS-FRAMED. Dark text-on-fill rows now exist via section D (same family colours in both themes). |
| **Quinn S-8** | Not resolved: categorical hex still unverified (evidence-librarian). Markers framed; line series below 3:1 shown as WAIVED with the direct-label-and-line-style reason, pending Quinn's acceptance; black replaced on dark. |
| **Quinn S-9** | Accepted in full: map controls and tab bar are opaque plates by default (visual-direction principle 5, 6.8); glass only after measurement; Pip owns the device decision. Open question 5 answered for the default. |
| **Quinn S-10** | `forced-colors` added (visual-direction 5.3): system colours, borders and icons carry meaning; the map canvas ignores it, so the table is the alternative. NOT RUN. |
| **Quinn S-11** | Same as Wren F2. LST caveat strip is non-dismissible. |
| **Quinn S-12** | No-data and suppressed now neutral grey `#a7adb5`, not near-white; checker F requires at least 1.8 against each lowest class (design threshold, not WCAG). Remaining risk: greyscale lightness near E3; CVD run pending. I did not move E1. |
| **Quinn S-13** | In-view text count line above the map, outside the legend disclosure, polite live region updated on map idle (standards 5.2). |
| **Quinn S-14** | Flag icons on opaque 20 px plates with a framed edge; checker C manifest covers the icon. |
| **Quinn S-15** | Value-card placeholder uses `<value>` and `<interval and type, or "not quantified">`; the fake "± 2.2 (retrieval error)" removed from card and standards 5.1; accessible name "from `<low>` to `<high>` degrees Celsius, `<interval type>`". Wording stays with the remote-sensing-specialist and methodology auditor. |
| **Quinn S-16** | Evidence bar: filled = solid `text-primary`, empty = 1 px `border-strong` outline on `surface-chip`; checker K requires 3:1 for both. The text label still carries the grade. |
| **Quinn S-17** | Diverging scale removed from v1; old values PARKED in the checker; constraints for any future scale written (standards 3). I did not choose purple-teal because plum and teal are already assigned meanings. |
| **Quinn S-18** | Statement added (principle 8): the map is a pattern view, not a lookup; legend text and table carry exact values. |
| **Quinn CVD method (2D)** | Adopted as the plan (step 2 in section 9); not run; sources to be verified by the evidence-librarian first. |

### Remaining disagreements and open points

1. **Opt-in basemap (F8)**: Wren no; Sable no for v1 but keeps the rule ready. Owner decides. What would change my mind toward including it: a comprehension test where residents cannot confirm their tract from bundled geometry. What would change Wren's: that test plus a privacy decision permitting a non-leaking basemap.
2. **S-2 resolution**: Quinn is open to either the rule or darkening E4 and T4; I recommend the rule plus an enforced manifest. If Quinn or Juno finds the rule unenforceable in MapLibre, I will darken E4 and T4 and accept the loss of ramp steps.
3. **S-8 waiver for line series** and **S-12 grey with E3 lightness collision** stand only if Quinn accepts them and the CVD run does not contradict them.
4. **Border cue for the eight chips** (solid, dotted, dashed) is my grouping; Wren accepted the principle of three classes but has not seen the grouping, and the methodology auditor may regroup (for example Forecast versus Projection).
5. **Heavier boundary and ring** (two-stroke boundary, 7 px selection) may look busy on dense tract maps; Juno to test, and I may relax the dark stroke at low zoom if the count line carries the state.
