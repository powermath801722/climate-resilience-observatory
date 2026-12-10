---
title: Colour-vision-safe sequential and diverging scales for heat maps
agent: geospatial-viz-engineer
sources:
  - {url: "https://matplotlib.org/stable/users/explain/colors/colormaps.html", retrieved: "2026-12-10", institution: "Matplotlib project (read as page summary; docs v3.11.2)"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/accessibility", retrieved: "2026-12-10", institution: "Apple"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/color", retrieved: "2026-12-10", institution: "Apple"}
  - {url: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html", retrieved: "2026-12-10", institution: "W3C WAI (read as page summary)"}
  - {url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html", retrieved: "2026-12-10", institution: "W3C WAI (read as page summary)"}
  - repo: .claude/skills/accessible-visualization/SKILL.md (step 4)
summary: Which scale type to use for which heat quantity, what makes a scale readable for people with colour-vision deficiency, and the checks to run. Final palette values belong to the UI designer; this note is the engineering contract.
related: [knowledge/ui-designer-apple-liquid-glass/docs/04-heat-and-uncertainty-colour-scales.md, knowledge/geospatial-viz-engineer/examples/legend_and_table.mjs]
---

# Colour scales

## 1. Scale type follows the data (matplotlib "Choosing Colormaps", summary)

| Data | Scale | Observatory example |
|---|---|---|
| Ordered magnitude | **sequential**, lightness changing monotonically | LST median, impervious %, canopy %, heat-day count |
| Values around a meaningful midpoint | **diverging**, neutral at the midpoint | tract LST minus county median; change between two periods |
| Categories | qualitative | land-cover class (never for magnitude) |
| Cyclic | cyclic | not expected |

The matplotlib page recommends perceptually uniform maps, judges them by lightness (L*), and advises avoiding red-green
combinations. A scale whose lightness rises monotonically also survives greyscale printing.

Diverging only when the midpoint is meaningful and stated in the legend ("0 = county median"), per the
accessible-visualization skill. Projected change shown as a diverging map still needs the multi-model range in the table.

## 2. Colour-vision deficiency

- Apple HIG Accessibility: people who are colour blind "may have particular difficulty with pairings such as red-green
  and blue-orange"; offer shapes or icons in addition to colour; consider letting people customise chart colours.
- Apple HIG Color: avoid relying solely on colour to differentiate objects or communicate essential information.
- WCAG 2.2 SC 1.4.1 Use of Color (summary): colour must not be the only visual means of conveying information.
- WCAG 2.2 SC 1.4.11 Non-text Contrast (summary): graphical objects needed to understand content need at least 3:1
  against adjacent colours. Adjacent choropleth classes are not each required to reach 3:1 against each other in every
  reading of the criterion; how it applies to map fills is an open question for the qa-accessibility-engineer.

Note the tension: HIG names **blue-orange** as a difficult pairing, while many scientific diverging maps use blue-orange
or blue-red. Do not settle this by assertion: simulate the candidate palette for protan, deutan and tritan views and
test with users (open question for Sable and Quinn).

## 3. Engineering rules (what Juno enforces in code)

1. One source of truth for breaks and colours, shared by style, legend and table (`examples/choropleth_style.mjs`).
2. Classed (`step`) choropleths with fixed, documented breaks per layer; class boundaries printed in the legend with units.
3. Missing or suppressed data is never a colour class: transparent fill plus hatch layer plus "insufficient data" text.
4. Legend text never names colours ("darker = higher", not "red = hot") so it reads the same for everyone.
5. Selection and focus use outline width, not colour change only.
6. Heat is not "red = danger" by default: an LST map is a measurement, not a warning. Reserve alarm semantics for NWS
   alerts, which are official products.
7. Uncertainty is never encoded only by fading colour: show it as a separate marker or pattern and in the table.

## 4. Checks before review

- Contrast of every swatch against the map background and panel surface (Sable's palette script).
- Monotonic luminance across sequential steps.
- CVD simulation screenshots (protan, deutan, tritan) attached to the PR.
- Greyscale screenshot: classes remain ordered.

## Limitations

- No colour or cartography source is in `bibliography.json`; the matplotlib page and WCAG Understanding pages were read
  as summaries only.
- The placeholder palette in the examples has not been simulated for CVD.

## How this applies to the Observatory

Juno implements and tests the scale mechanics; Sable chooses the colours; scientists choose breaks and the midpoint
(what a layer means is theirs, roster rule).
