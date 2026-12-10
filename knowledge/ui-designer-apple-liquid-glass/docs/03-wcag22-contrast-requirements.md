---
title: WCAG 2.2 contrast and colour requirements, with the exact formula
agent: ui-designer-apple-liquid-glass
sources:
  - {url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html", retrieved: "2026-12-10", institution: "W3C WAI"}
  - {url: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html", retrieved: "2026-12-10", institution: "W3C WAI (read as page summary)"}
  - {url: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html", retrieved: "2026-12-10", institution: "W3C WAI (read as page summary)"}
  - {url: "https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/", retrieved: "2026-12-10", institution: "W3C WAI"}
  - repo: docs/research-governance.md section 7 (WCAG 2.2 AA is the Quality gate)
summary: SC 1.4.3 thresholds and definitions, the relative-luminance and contrast-ratio formulas, the no-rounding rule, SC 1.4.11 and 1.4.1, and the WCAG 2.2 focus-appearance figures, as implemented in examples/wcag_contrast_palette.py.
related: [knowledge/ui-designer-apple-liquid-glass/examples/wcag_contrast_palette.py, knowledge/ux-designer-apple-hig/docs/02-wcag22-criteria-for-flows.md]
---

# WCAG 2.2 contrast requirements

WCAG 2.2 became a W3C Recommendation on 5 October 2023 (new-in-22 page). Our Quality gate is WCAG 2.2 AA.

## 1. SC 1.4.3 Contrast (Minimum), AA

- Text and images of text: at least **4.5:1**.
- **Large-scale** text: at least **3:1**. Large scale = at least 18 point, or 14 point bold (or CJK equivalent).
- No requirement: incidental text (inactive components, pure decoration, invisible, part of a picture with significant
  other visual content) and logotypes.
- Thresholds are **not rounded**: 4.499:1 does not meet 4.5:1.
- Evaluate with the colours from the markup/stylesheets, not anti-aliased screen pixels.

## 2. The formulas (definitions on the same page)

- Relative luminance for sRGB: `L = 0.2126 R + 0.7152 G + 0.0722 B`, where each channel `c = C8bit / 255` is linearised
  as `c / 12.92` if `c <= 0.04045`, else `((c + 0.055) / 1.055) ^ 2.4`. (Before May 2021 the threshold read 0.03928;
  W3C notes no practical effect.)
- Contrast ratio `(L1 + 0.05) / (L2 + 0.05)`, L1 the lighter; range 1:1 to 21:1.
- Almost all systems assume sRGB; use it unless another colour space is known.

## 3. Other colour criteria

| SC | Level | Requirement (as read) | Use here |
|---|---|---|---|
| 1.4.1 Use of Color | A | colour is not the only visual means of conveying information (summary) | legends with text ranges; hatch for no data; outlines for selection |
| 1.4.11 Non-text Contrast | AA | UI components and graphical objects needed to understand content: at least 3:1 against adjacent colours (summary) | focus ring, control borders, legend swatch borders, chart marks |
| 1.4.6 Contrast (Enhanced) | AAA | 7:1 (mentioned on the 1.4.3 page) | target for body text where possible |
| 2.4.13 Focus Appearance | AAA | indicator area at least a 2 CSS px perimeter and 3:1 between focused and unfocused pixels | adopt as our focus-ring spec even though AAA |
| 2.4.11 Focus Not Obscured (Minimum) | AA | focused component not entirely hidden by author content | sticky glass toolbars and sheets |

## 4. Practical consequences for our palette (from the example run)

- Light heat swatches (1.10, 1.51, 2.19 against white) need a 1 px dark border to be perceivable as objects.
- Text cannot sit directly on mid-range heat fills (class 4: dark text 4.39:1; light text lower). Use chips or halos.
- Clear glass with a 35 % dim fails over light heat classes; use opaque panels for text over the map.

## Limitations

- SC 1.4.11 and 1.4.1 pages were read as summaries; exact exception wording not quoted.
- WCAG contrast does not model colour-vision deficiency; it is a luminance measure only. APCA is mentioned by Apple HIG
  as an alternative standard but is not part of WCAG 2.2.

## How this applies to the Observatory

Every design-token pair that can appear together is listed in a table and checked by script in light, dark and
increased-contrast modes; results are attached to the design review for Wren and Quinn.
