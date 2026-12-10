# Component spec: map legend card on a phone (ILLUSTRATIVE)

Status: **illustrative** worked example of what a good Sable spec looks like. Not approved; colours are the proposals
tested in `wcag_contrast_palette.py` (output saved beside it). Claim wording inside the card belongs to the scientists;
flow and placement belong to Wren.

## Purpose

Show, on a phone, the legend for one tract layer with its five labels, so nobody has to leave the map to know what the
colours mean and what they do not mean.

## Anatomy (top to bottom)

| Part | Content | Token / rule |
|---|---|---|
| Title | Metric + units, e.g. "Land surface temperature (LST), °C" | `text-primary`; never the word "temperature" alone for LST |
| Badge row | data type badge ("Satellite retrieval"), status badges (`experimental`, `model-based`) | text badges, not colour dots |
| Classes | 5 rows: swatch (24x24 CSS px with 1 px `tract-outline` border) + range text with units + tract count | swatch border required: 3 of 5 proposed light swatches are below 3:1 against white (1.10, 1.51, 2.19) |
| No-data row | hatch swatch + "Insufficient data" | pattern, not colour |
| Time + place | "Clear-sky scenes, Jun-Aug 2024, late morning; tract means" | `text-secondary` (7.58:1 on light surface) |
| Uncertainty line | e.g. "RMSE about 2.2-2.3 K at non-urban sites (urban error not quantified); n clear scenes per tract in table" | always present; "not quantified" if none |
| Caveat | "Surface temperature, not the air temperature you feel." | always present for LST |
| Actions | "Table", "About this layer" | targets ≥ 44x44 pt (HIG default control size), which exceeds WCAG 2.5.8's 24x24 CSS px minimum |

## Material and placement

- The card is a **content-layer** element (it carries data meaning), so per Apple HIG Materials it uses a standard
  material or an opaque surface, **not Liquid Glass**. Liquid Glass is for the floating controls layer (layer picker,
  locate, zoom buttons).
- Over the map, prefer an opaque or thick material. The contrast script shows why: white text on a 35 % dimmed clear
  layer over the two lightest heat classes reaches only 2.66:1 and 3.52:1 (need 4.5:1).
- No text is drawn directly on heat fills: on class 4 (`#d4613a`) neither dark text (4.39:1) nor light text clears
  4.5:1 in the proposal. Tract labels, if any, sit on a halo or chip.
- Card must not cover the focused element when keyboard focus moves on the map (WCAG 2.2 SC 2.4.11); collapsing to a
  one-line summary is the default state on small screens.

## States

| State | Change |
|---|---|
| Collapsed | title + "Show legend" button; still shows metric and units |
| Expanded | full anatomy |
| Offline | adds release version and build date line (Pip's offline label) |
| Increase Contrast (iOS) / `prefers-contrast: more` | swatch borders 2 px; secondary text uses primary colour |
| Reduce Transparency | all materials opaque |
| Dark appearance | dark tokens; re-run the contrast script with dark surfaces before sign-off |

## Acceptance checks

1. Contrast script passes for text and non-text tokens in light and dark (swatches pass by border).
2. CVD simulation screenshots of the expanded card (not yet done).
3. VoiceOver reads: title, badges, each class range with count, no-data row, time, uncertainty, caveat, in that order.
4. Reviewed by Wren (flow) and Quinn (accessibility); Juno confirms the legend uses the same breaks as the map.
