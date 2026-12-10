# Round B, Wave 3 peer review: geospatial section, by Sable (ui-designer-apple-liquid-glass), 2026-12-10

Saved verbatim by the main session (acting as orchestrator) from the reviewer's returned text.

PEER REVIEW: Juno's geospatial section (design-review.md section 4 and docs/plans/design-review/geospatial-viz-engineer.md), reviewed by Sable (ui-designer). Scope: colour scales, uncertainty and missing-data encoding, max zoom and simplification, basemap (reconciliation point 5), and how LST is labelled.

Method: I read both documents in full, plus my own knowledge files (docs/04 heat and uncertainty scales, limitations.md, open-questions.md, and the example contrast script and its output). Nothing was run and nothing was fetched. The palettes in my knowledge examples are placeholders, not final. So "no conflict" below means no conflict with the placeholders and the rules in docs/04.

VERDICT: APPROVE WITH CHANGES. There are no blocking findings. Juno correctly leaves palettes to me and does not specify colours. There are 4 major findings and 5 minor ones. The four major ones need an owner-side action in the design-review text, not a redesign.

FINDINGS

1. MAJOR. The suppressed-tract encoding is incomplete. It also conflicts with the "use with caution" encoding.
- Evidence: Juno section 8 says suppressed tracts use "a hatch pattern plus a legend entry plus a table row". Section 4 of design-review.md drops the hatch entirely. My docs/04 lines 40-41 define two separate encodings: a hatch with no fill for suppressed tracts, and a dot or hatch overlay for unreliable estimates. If both used a hatch, they would be confusable. Also, "suppressed below 50% valid land" (LST) and "CV above 40%" (ACS) are different rules that produce the same visual state.
- Fix: Reserve the following in the spec, pending my token work.
  - Suppressed: diagonal hatch on a neutral fill, with the token name `suppressed-hatch`. The hatch ink must be at least 3:1 against the neutral fill and against the adjacent class colours.
  - Caution: a dot overlay on the data colour.
  - The legend keeps the two rows separate. The tract panel and table state the reason (`low_valid_fraction`, `no_land` or high CV).
- Juno should restore the hatch sentence in section 4 of design-review.md. For MapLibre, a hatch is a `fill-pattern` from a sprite, so it needs a sprite image (the CSP `img-src` point Juno already notes). I could not check MapLibre fill-pattern behaviour against official docs, because it is not in my knowledge files.

2. MAJOR. Missing-data and flag states are not drawn at the display level required by Juno's own rules. Two cases:
- The `no_land` and `small_population` flags are described as "shown on the map". The design never says how. A flag must not fall back to the lowest colour class.
  - Fix: they get the same hatch as suppressed, or the dot overlay, per the finding 1 rule. I will specify the token.
- Large sparse tracts (Everglades) dominate a choropleth. Juno flags this and defers to Sable.
  - Position: I will not hide or shrink them. I will give them a lighter outline weight and not add emphasis to area. A text note in the legend card says "large area does not mean larger exposure". I could not test this without real data.

3. MAJOR. The maximum zoom of z12-13 needs a stated rule, because the zoom numbers are ambiguous.
- Evidence: Juno section 5 derives ground size per pixel for 256-px tiles and notes that MapLibre uses 512-px tiles, so its zoom numbers are one lower. The proposal "z12-z13" does not say which scheme it uses. In design-review.md section 4 it is repeated without that caveat.
- Design view: I agree with capping the choropleth at a coarse zoom. A tract mean implies no street-level precision. I support the cap on legibility and honesty grounds. But a hard cap hurts users who want to find their own tract. My recommendation:
  - State the cap in MapLibre zoom numbers.
  - Past the cap, do not zoom further. Offer the table row and an address-free tract lookup instead.
  - Do not silently stop the pinch gesture. Show a short note: "Tract averages are not shown at finer scales."
- Open for Wren. How the user finds their tract belongs to Wren (information architecture), not me.
- What would change my mind: a measured display-geometry file where the shapes look wrong at the cap. That is Juno's T5 test.

4. MAJOR. The LST label on maps is correct in substance, but the design never states the abbreviation rule or the on-map placement.
- Evidence: Juno section 4.1 gives the label "Land surface temperature (clear-sky, late-morning overpass)" and section 8 lists the five labels and the caveat. That agrees with the skill and the claim rules. Gaps: (a) the label text must sit inside the legend card title, so it travels with a screenshot. It must not live only in a tooltip or an "About" panel. (b) "LST" must be spelled out the first time and read aloud correctly. (c) The unit in the legend is "degrees Celsius", with "°C" visible.
- Fix: put the full label and the one-line caveat in the legend card, per my legend-card spec. The unit and overpass date range go in the card subtitle. Tooltip-only labelling is not acceptable.

5. MINOR. The basemap position is sound for the architecture. My presentation view:
- I accept the settled architecture: no basemap, own outlines, and basemap tiles network-only. The reconciliation (point 5) correctly passes the opt-in choice to Sable and Wren.
- Design position: no basemap by default, with an opt-in streets layer if Wren agrees on the orientation need.
  - The data layer stays dominant.
  - A streets layer would be drawn desaturated and low contrast. It must not change how the choropleth classes read, and it must not carry colour that implies data (for example, green parks reading as "cool").
  - The basemap must have an opaque attribution control. Glass panels over a streets basemap are the case I flagged in my glass-legibility method (basemap water, class 1, class 5 and hatch are all test cases).
- Open: I cannot recommend a specific basemap style or host, because I have no verified source in my knowledge files and the CSP is Vera's call. The reconciliation says this goes to the owner only if Sable and Wren disagree. I do not disagree, so, pending Wren, I record no objection to "none by default, opt-in streets".

6. MINOR. Contrast rule for adjacent classes. Juno defers WCAG 1.4.11 on adjacent choropleth classes to Quinn.
- I agree this is unconfirmed (my limitations.md says the same).
- My approach: classes are separated by a thin neutral outline (the `tract-outline` token, 3:1 against both neighbouring fills where possible). The legend states the class ranges as text, and the table carries the values, so no information depends on telling adjacent fills apart.

7. MINOR. Sequential vs diverging is not stated in section 4 of design-review.md. Juno's section 8 does say "sequential for magnitude, diverging only around a meaningful midpoint".
- LST magnitude gets sequential. A diverging scale is allowed only for something with a real midpoint (for example, a deviation from the regional mean, or change over time) and the midpoint must be named in the legend.
- Colour-vision rule: no red-green. Whether blue-orange diverging is acceptable is still open (my limitations.md and open question 1). It needs a CVD simulation and Quinn's test before it is final.
- Also, a heat palette should not carry alarm semantics for measurements (my docs/04).

8. MINOR. Simplification as the user sees it.
- Topology-preserving, shared-arc simplification is the right call, and the ban on per-polygon Douglas-Peucker is correct. White seams or slivers between tracts would read as missing-data holes, and that is a visible honesty problem. T3 and the visual-regression snapshots cover it.
- Request: I want the same snapshots to include hatch and dot overlays at the zoom cap, since patterns can alias on simplified edges.
- "No tile may drop a tract" (T6) is important for me too: a dropped small tract would look like unmapped data.

9. MINOR. Uncertainty in the choropleth itself.
- Juno puts the uncertainty fields (`n_scenes`, `valid_frac`, SD, P90, MOE or CV) in the tract panel and table, not on the fill. That is fine. For the first release I agree there is no bivariate or uncertainty-by-opacity fill. I do not support lightening the fill to show low confidence (lighter reads as "cooler"; see docs/04).
- A tract panel must open by keyboard and touch, not only on hover.

AGREEMENTS (no change needed)
- Palette ownership with Sable is respected. Juno renders the specified scale and escalates changes.
- Table-first with the map as progressive enhancement matches the rule that the map is never the sole carrier of a finding.
- Suppression below 50% valid land is labelled a project convention. That wording is honest.
- Never showing pixel-level LST, and the line "area average; not a measure of any person's exposure", fit the ecological-fallacy guard.

UNCERTAINTY AND LIMITS
- No official page was fetched, so MapLibre fill-pattern and zoom semantics, and WCAG 1.4.11 as applied to adjacent classes, are unverified.
- The palettes are placeholders. No CVD simulation has been run on a final scale, so I make no accessibility claim about them.
- Nothing about real tract shapes, file sizes or the visual result of simplification is measured.

FILES CHANGED: none (review returned as text).

NEEDS REVIEW BY: Wren (max-zoom behaviour, tract lookup, opt-in basemap), Quinn (1.4.11 adjacent classes, CVD test of the final scales, glass legibility over map), Vera (CSP for any streets host and sprite images).

DECISIONS FOR THE OWNER: none from me. The basemap goes to the owner only if Wren disagrees with "none by default, opt-in streets".
