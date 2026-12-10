# Round C peer review: Sable's visual direction, by Wren (ux-designer-apple-hig), 2026-12-10

Saved verbatim by the main session (acting as orchestrator) from the reviewer's returned text.

# Peer review: Sable's visual direction and visualization standards, by Wren

Step 10, Round C. Reviewer: Wren (ux-designer). Files reviewed:
- `/home/user/climate-resilience-observatory/design/visual-direction.md`
- `/home/user/climate-resilience-observatory/design/visualization-standards.md`
- `/home/user/climate-resilience-observatory/design/tools/check_palette.output.txt`

I checked them against my `docs/product/information-architecture.md` and `docs/product/page-specs.md`. I read the eight-type vocabulary at `docs/research/scientific-uncertainty.md` line 11 and the measured/modelled tag rule at line 27. I wrote no files.

**Verdict: accept with required changes.** There are no blockers. Four major findings (F1 to F4) must be closed before the standards are copied into `docs/product/`. The rest are minor. The direction fits my journeys well. It is plain and keeps colour for data. It puts uncertainty beside the value. The problems are at the seams between our two documents, and two of them are my own errors.

## Findings

### F1. Chip vocabulary does not match the eight data types (Major; partly my fault)

**Evidence.**
- scientific-uncertainty.md line 11 lists eight types: station observation, reanalysis, satellite retrieval, forecast, projection, model estimate, survey estimate, official statistic.
- Sable's six chips are Observation, Satellite surface, Reanalysis, Model, Modelled estimate and Projection.
- My C4 in page-specs.md lists six types: observation, reanalysis, forecast, projection, model estimate, survey estimate. It omits satellite retrieval and official statistic, and the LST layer is the product's centre.
- So the vocabulary is wrong in both documents. Sable was right to flag it.

**Problems in Sable's set.**
- "Observation" is ambiguous because a satellite scene is also an observation.
- "Satellite surface" renames "satellite retrieval". Wording belongs to the scientists, and the caution already lives in the fixed second line "Surface, not air temperature".
- "Model" and "Modelled estimate" duplicate each other.
- "Modelled estimate" is really the measured/modelled tag for intervention effects (scientific-uncertainty.md line 27). That is a second axis, not a ninth data type.
- Forecast, survey estimate and official statistic have no chip. Survey estimate matters because every ACS number needs one.

**Fix.**
- Ship exactly eight chips, using the vocabulary's words: Station observation, Satellite retrieval, Reanalysis, Forecast, Projection, Model estimate, Survey estimate, Official statistic.
- Drop "Modelled estimate" as a chip. Add a separate "Measured" / "Modelled · place" tag, used on P14, P15 and P16 effect rows and on any local scenario. That tag is not a data-type chip. It is spec'd in my C4 and absent from Sable's components.
- I will correct my C4 to the same eight.
- Sable needs a border and icon scheme for eight. Border style is a redundant cue. Icon plus words carry identity, so a three-class border (solid, dotted, dashed) is fine if it is documented.
- Open edge case: NWS alerts and HeatRisk (P02) fit none of the eight cleanly. "Official statistic" may not be the right label for an NWS product. This goes to the methodology-auditor.

### F2. Caveat banner contradicts my caveat strip (Major)

**Evidence.**
- visual-direction.md 6.6 says "Dismiss records the state and a one-line 'Caveat hidden' stays".
- My C2 says the strip is not dismissible, and 1.2 and the J4 table keep "Surface, not air temperature" above the fold.
- Sable's own text says "no auto-dismiss". A manual dismiss of the LST caveat still breaks the purpose.
- The name "banner" collides with the banner landmark.

**Fix.**
- The LST and other misreading-risk caveats are fixed and have no dismiss control.
- If Sable wants a dismissible pattern, limit it to non-critical notices such as the offline banner, and name the component differently.
- Keep "caveat strip" as the name, and do not give it `role="banner"`.
- The official NWS alert strip (Home and Climate > Now) is a separate component. Sable asked me to decide placement, and I decide this:
  - It sits above the page content, ahead of the caveat strip.
  - It states issuer and expiry.
  - It uses a plain text-and-link treatment with no info icon, no red, and no pulse.
  - It must read differently from a measurement caveat.
  - Sable styles it.

### F3. Phone legend disclosure: workable, but the spec is self-contradictory (Major)

**Evidence.** Standards 7.7 says the collapsed bar shows "header, chip and high-low range" and also that collapse must not drop the chip or uncertainty entries, which "stay in the Details sheet". It then says a screen reader reads the full legend as a list.

**Problems.**
1. The chip is both kept and moved into a sheet.
2. Content that is visually collapsed but read by a screen reader makes the visible and accessible states differ. Real collapse with `aria-expanded` is cleaner.
3. A sheet over a map is the pattern I already restrict (C10, 2.4.11). A legend that overlays the map hides tiles and risks covering focus.
4. J4 step 3 needs the LST caveat above the fold. It must not live only inside the legend disclosure.

**Position and fix.**
- The legend is not overlaid on the map on phones. It sits in the document flow directly above the map, on an opaque surface.
- Collapsed (default), it is one row: layer name, data-type chip, and the low-to-high range in text. If the layer can show caution, suppressed or flagged areas, it adds the text "Includes suppressed and unreliable areas". It also has a "Legend and caveats" button with `aria-expanded`, 44 px high.
- Expanded, it opens inline and pushes the map down. It shows all classes and the caution, suppressed, flagged and no-data entries, with nothing in a nested sheet.
- The caveat strip, the five-label strip and the alert strip are outside the disclosure and always visible.
- The expanded or collapsed state persists across layer switches (3.3.7). A layer switch announces politely "Legend updated: <layer>", which matches rule 7.8.
- On desktop the legend stays expanded in the side column. I did not check the 900 px two-column breakpoint against my 600 px nav breakpoint. They are probably compatible, since tablets get top navigation with a single column.
- This does not conflict with Sable's rule that Wren decides the pattern. It is the pattern.

### F4. Two-layer overlay has no visual encoding (Major)

**Evidence.**
- P05 block 6 and J3 step 1 require "Show two layers together" (LST plus canopy), with the legend line "Not a risk score".
- visualization-standards.md defines no overlay rendering. Its only combination rule is for risk views (7.12).
- Blending an ember ramp and a teal ramp into a bivariate colour risks exactly the single-risk-colour reading my IA refuses.

**Fix.**
- Sable to propose an encoding. My preference is two small-multiple maps, one layer each, with synchronised selection.
- The alternative is one layer as fill plus a pattern or outline for "high on both", with a legend that names both thresholds in text.
- A blended bivariate fill is not acceptable.
- I would also like the five-label strip to appear once per layer in an overlay.

### F5. Map-first or table-first order on phones (Minor; needs a decision)

**Evidence.**
- visual-direction.md section 4 says phones show "table and summary first, map second".
- My P05 order is title, caveat, search, layer picker, map, legend, then the table link at block 7. P06 is a separate page.

**Position.**
- Summary first, yes. Add a one-paragraph text summary of the active layer above the map.
- I do not want an inline table on Atlas. It pushes the map offscreen, and P06 exists for it.
- Keep the skip link and the visible "View as table" link near the top.
- I have not read design-review section 4, which Sable cites as the source. I will reconcile once I see it.

### F6. Component fit against the page specs (Minor; several gaps)

Components that fit:
- The value card fits C1 and P07.
- The legend card fits P05.
- The evidence badge fits C4. It names its framework, never exceeds Low for modelled effects, and does not use traffic-light colours.
- The tract detail sheet in standards 7.11 matches P07.

Gaps and clarifications:
- **Duplicate labels:** the card embeds all five labels and the strip repeats them. Clarify that the card is for single values and the strip is for charts and maps, so P07 does not render both.
- **Missing label:** furniture item 4 and the card omit "population-weighted or not". C1 requires it. Add it.
- **Placeholder numbers:** the card example uses real-looking figures ("34.1 °C ± 2.2"). They are labelled illustrative, but they imply a quantified urban retrieval error that Round A says is not quantified. Use `<value>`.
- **Components I specify that Sable has not designed:**
  - S-unpublished and S-error cards
  - the offline banner
  - the segmented control (Now / Past / Future)
  - the C9 disagreement block
  - the rank-band display
  - the "Not a Miami-Dade figure" badge
  - the method-warning chip, which must look different from a data-type chip
  - the measured/modelled tag (F1)
- **Status badge:** it mixes three things. "model-based" duplicates the data-type chip. "cloud-contaminated" and "small population" are data flags (standards 5.2), not statuses. "published" never shows, because only published content renders. Split it into status (experimental, archived-unofficial, not yet published) and flags.
- **Grade naming:** the badge says "Certainty: Low" and my text says "evidence grade". Wording belongs to the methodology-auditor.
- **Chip behaviour:** a chip opening a definition sheet nests inside the P07 sheet. I prefer a popover or a link to the Glossary (P20) anchor and P13. The 24 px minimum hit area is valid, but I want 44 px on touch.

### F7. Palette check finding (Major for process, minor for design)

**Evidence.**
- `check_palette.output.txt` shows best-case text on ember class 4 (`#d4613a`) at 4.39:1 and on teal class 4 (`#2f8f8c`) at 4.28:1. Both are below 4.5:1 for normal text.
- The same file says "0 failures", and its trailer note admits this does not count those rows.

**Position.**
- Neither is a live design failure while the rule "no text on fills; opaque label chip only" holds. Sable already states the rule.
- A "0 failures" headline beside two failing rows is a false pass for Quinn's gate.
- Fix the script to report forbidden pairings as FAIL, or move them to a separate "avoided by rule" section.
- Add an enforceable check that no component places text on a class fill. Table cells must not be tinted with a class fill under text, and flag icons at tract centroids need a contrast check against all classes (standards 5.2).
- The alternative of lightening or darkening class 4 so one text colour passes would also work. That is a Sable and Quinn call.

**Other items in the output.**
- Pattern ink is only checked against white, but patterns are drawn on class fills. That is still unchecked.
- Selection-ring contrast against the classes is not run.
- Dark-theme swatch edges against the surface are weak for plum P5 (1.60) and teal T5 (2.13), as well as ember E5 (2.25). Sable's framing rule covers every swatch, so keep it universal rather than ember-only.
- CVD simulation has not been run. I would not ship the diverging blue-orange scale in v1. None of my pages needs a departure-from-reference layer.
- Several NOT RUN labels in visual-direction.md are stale. The output now shows `text-secondary` on canvas at 7.01, dark accent at 7.66, dark focus ring at 8.84, and `border-strong` at 4.60 in light and 6.09 in dark. Update the labels.

### F8. Opt-in streets basemap: my position is no for v1

I do not agree to an opt-in streets basemap in v1.

**Reasons.**
1. **Privacy:** third-party tiles reveal viewport location. Owner decision 2 (place search and privacy) is unanswered, and I cannot write the privacy line for a network-only basemap.
2. **Message:** street detail invites "that's my house", against "area, not you or your household".
3. **Sable's principles:** a street layer behind data adds noise and contrast risk. It also adds a control and a state to carry across Atlas, Table and Export (3.3.7), and a legend rule.
4. **Offline PWA:** a network-only layer is a broken state when offline.
5. **Evidence:** I have no evidence yet that residents cannot orient without streets.

**Condition to the "none by default" rule.** Orientation is a real need for J4 step 2. Meet it from our own geometry: county outlines, coast, city names, major roads and parks from Census geometry bundled in our static tiles, with the searched tract highlighted and labelled.

**What would change my mind.** A comprehension test (open question 1) where residents cannot confirm their tract, plus a privacy decision that permits a self-hosted or non-leaking basemap. Then revisit as an opt-in in v2. I have not re-read ADR-0003 or design-review section 4. Sable calls the latter "settled", and I take that as given.

## What fits well

- **Tabs:** the glass restriction to tab bar and map controls matches my HIG tab bar rules.
- **Pan buttons:** the mandatory pan/zoom buttons satisfy my 2.5.7 requirement.
- **Persistent caveats:** no auto-dismiss, apart from the F2 conflict.
- **Weak data:** the "plainer when data is weak" rule is right.
- **Vocabulary:** the forbidden-words list (9) matches my 1.4. It adds "feels like" for LST, which I will adopt.
- **Map states:** the five map states (caution, suppressed, flagged, no data, water) differ by pattern and text. They map onto S-missing.
- **Furniture:** the seven-item furniture list covers the five labels plus source and status.

## Summary

The components mostly fit the page specs and journeys, and the colour discipline suits the resident journey. Four things must change before the standards are copied into `docs/product/`:
- the chip vocabulary (F1), including my own C4;
- the dismissible caveat banner (F2);
- the phone legend disclosure (F3);
- an overlay encoding (F4).

The palette finding is not a live design failure, but the "0 failures" headline hides it and needs fixing. I do not support an opt-in streets basemap in v1. Orientation should come from our own geometry.

## Uncertainty and limits

- I did not read design-review section 4, ADR-0003, ADR-0017, or the full scientific-uncertainty.md. I read only the vocabulary row, the measured/modelled row and a keyword search.
- I did not re-fetch Apple HIG, and I ran no script.
- I verified contrast values only by reading the recorded output.
- No user test, prototype or assistive-technology test exists. The legend disclosure and basemap positions are hypotheses.
- The basemap and orientation reasoning is my judgement. I have no evidence on whether residents can orient without streets.

## Files changed

None. This is a review returned as text. Follow-up edits to my C4 (F1) and the P05 reading order (F5) go in `docs/product/page-specs.md` after the owner confirms.

## Needs review by

- Quinn (qa-accessibility-engineer): F3 disclosure behaviour, F7 script and rule enforcement, CVD run.
- Methodology-auditor: chip vocabulary (F1), the NWS alert and HeatRisk data-type question, and the "Certainty" naming (F6).
- Sable: responses to F1 to F4 and F6.

## Decisions for the owner

1. Basemap: confirm no opt-in streets basemap in v1, with orientation from our own geometry. This is Wren's position and Sable's alternative.
2. Place search and privacy (existing decision 2), which also gates any future third-party basemap.
3. Chip set: adopt the eight-type vocabulary as the on-screen set, and keep "Measured/Modelled" as a separate tag (F1).
