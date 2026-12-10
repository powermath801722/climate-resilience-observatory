---
title: Liquid Glass and materials - what they are for and how not to break legibility
agent: ui-designer-apple-liquid-glass
sources:
  - {url: "https://developer.apple.com/design/human-interface-guidelines/materials", retrieved: "2026-12-10", institution: "Apple"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/color", retrieved: "2026-12-10", institution: "Apple (section \"Liquid Glass color\")"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/tab-bars", retrieved: "2026-12-10", institution: "Apple"}
  - repo: ".claude/skills/accessibility-audit/SKILL.md (failure mode: translucent glass panels over the map failing contrast)"
summary: Apple's rules for Liquid Glass (controls layer only, sparing use, regular vs clear variants, 35 % dimming layer) and standard materials, and how we translate them to a web map where the background is data.
related: [knowledge/ui-designer-apple-liquid-glass/methods/02-glass-over-map-legibility.md, knowledge/ui-designer-apple-liquid-glass/examples/wcag_contrast_palette.py]
---

# Liquid Glass and materials

## 1. What Apple says (Materials page, 2026-12-10)

- Two material types: **Liquid Glass** (a functional layer for controls and navigation, such as tab bars and sidebars,
  floating above content) and **standard materials** (visual differentiation within the content layer).
- **"Don't use Liquid Glass in the content layer."** Exception: transient interactive controls (sliders, toggles) take a
  glass look while active.
- **Use Liquid Glass effects sparingly**; overuse distracts from the underlying content.
- Variants: **regular** blurs and adjusts luminosity for legibility; use it when the background may cause legibility
  issues or the component has significant text (alerts, sidebars, popovers). **clear** is highly translucent, for
  components over visually rich media; consider a **dark dimming layer of 35 % opacity** if the content beneath is bright.
- Appearance changes with system settings such as reduce transparency and increase contrast.
- Standard materials: choose by semantic purpose, not apparent colour; use vibrant system colours on top; thicker
  (more opaque) materials give better contrast for fine text; thinner ones keep context. iOS: ultraThin, thin, regular,
  thick; avoid quaternary label vibrancy on thin and ultraThin.

## 2. Colour on glass (Color page, 2026-12-10)

Liquid Glass has no inherent colour; it takes colour from content behind it. Apply colour sparingly; for emphasis
colour the background of a primary action, not its text. Over colourful content prefer monochrome toolbars and tab bars.
Larger glass elements appear more opaque to preserve legibility. Keep the resting state legible even if colourful
content scrolls beneath.

## 3. Translation to the Observatory web map

| Element | Layer | Material |
|---|---|---|
| Tab bar / navigation, map control cluster (layers, locate, zoom) | controls | glass-like, **regular** variant equivalent (blur + luminosity) |
| Legend card, tract detail sheet, "About this layer" | content (carries data meaning) | standard material, **thick/opaque** |
| Caveat banners, offline banner | content | opaque |
| Charts, tables | content | opaque surface |

Why opaque for data panels: the background is a heat map whose colours carry meaning. A translucent panel both lowers
text contrast and **tints the panel with data colours**, which is decorative colour implying data. The contrast script
shows white text over a 35 % dimmed clear layer fails 4.5:1 above the two lightest proposed heat classes (2.66, 3.52).

## 4. Web implementation notes (not from Apple; to be verified)

`backdrop-filter: blur()` is the usual CSS approach; support and performance on low-end Android were not researched.
Always provide `@media (prefers-reduced-transparency: reduce)` and `(prefers-contrast: more)` fallbacks to opaque
surfaces; browser support for `prefers-reduced-transparency` is unverified here.

## Limitations

- Apple's guidance targets native rendering; a CSS imitation will not match its adaptive luminosity.
- No Apple page states a numeric contrast floor for glass; WCAG remains the measurable bar.

## How this applies to the Observatory

"Liquid Glass" in the agent's name is a style direction, not a licence to put data behind glass. Glass goes on controls;
data and caveats sit on solid ground.
