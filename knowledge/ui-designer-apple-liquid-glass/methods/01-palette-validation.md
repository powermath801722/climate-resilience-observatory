---
title: How we validate a palette before hand-off
agent: ui-designer-apple-liquid-glass
sources:
  - {url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html", retrieved: "2026-12-10", institution: "W3C WAI"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/color", retrieved: "2026-12-10", institution: "Apple"}
  - repo: .claude/skills/accessible-visualization/SKILL.md (Validate section)
summary: The ordered checks a palette passes before Juno implements it - contrast pairs, scale ordering, CVD simulation, appearance variants, device check - and what to attach to the review.
related: [knowledge/ui-designer-apple-liquid-glass/examples/wcag_contrast_palette.py]
---

# Palette validation

1. **List every pair that can co-occur**: text on surfaces (light, dark, increased contrast), focus ring on surfaces and
   on map colours, swatches on legend panel, chips on map fills, badges on panels.
2. **Run the contrast script** (`examples/wcag_contrast_palette.py`, add your pairs). Text ≥ 4.5:1 (3:1 large); non-text
   ≥ 3:1. No rounding.
3. **Fix failures by structure before colour**: border on light swatches, chip behind text on fills, opaque panels over
   the map. Changing ramp colours to pass a text check can wreck the ramp's ordering.
4. **Scale ordering**: sequential luminance strictly monotonic; diverging midpoint lightest and both arms ordered.
   Record adjacent-step contrasts; very small steps (the proposal's minimum is 1.37) mean fewer classes or wider steps.
5. **Colour-vision simulation** (protan, deutan, tritan) of legend and map screenshots; confirm classes stay ordered and
   distinguishable. Not yet done for any palette (limitations.md).
6. **Greyscale screenshot**: ordering survives.
7. **Appearance variants**: light, dark, increased contrast, reduced transparency.
8. **Outdoor check on a phone** in bright light (HIG Color: colours look darker and muted in bright surroundings); record
   as not done if not done.
9. **Attach** the script output, screenshots and a statement of what was not tested to the review (Wren, Quinn).

Ownership: Sable picks colours; scientists pick breaks; Juno implements; Quinn signs accessibility.

## Limitations

Contrast is a luminance measure and does not prove a palette works for colour-vision deficiency; steps 5 and 8 have not yet been done for any palette.

## How this applies to the Observatory

No colour token reaches Juno's code without the script output and the screenshot set attached to the review.
