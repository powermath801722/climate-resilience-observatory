---
title: Apple HIG principles that matter for a scientific heat platform
agent: ui-designer-apple-liquid-glass
sources:
  - {url: "https://developer.apple.com/design/human-interface-guidelines/accessibility", retrieved: "2026-12-10", institution: "Apple"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/color", retrieved: "2026-12-10", institution: "Apple"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/charting-data", retrieved: "2026-12-10", institution: "Apple (page new 2022-09-23)"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/tab-bars", retrieved: "2026-12-10", institution: "Apple (change log to 2026-06-08)"}
  - repo: docs/research/scientific-uncertainty.md; docs/research-governance.md section 7
summary: The HIG guidance we adopt (text sizes, contrast table, control sizes, colour meaning, charts), adapted to a web PWA, and where HIG advice must yield to the claim rules.
related: [knowledge/ui-designer-apple-liquid-glass/docs/02-liquid-glass-and-materials.md, knowledge/ux-designer-apple-hig/docs/01-hig-navigation-search-and-charts.md]
---

# Apple HIG for a calm, credible scientific UI

The Observatory is a **web** PWA, not a native app. HIG values are in points (pt) for native platforms; on the web we
translate them to CSS px and still meet WCAG. Where HIG and WCAG differ, use the stricter.

## 1. Accessibility page (fetched 2026-12-10)

| HIG guidance | Value | Our token / rule |
|---|---|---|
| Let text enlarge by at least 200 % (Dynamic Type) | iOS default 17 pt, minimum 11 pt | body 17 px, never below 11 px; layouts reflow at 200 % zoom |
| Thin font weights are harder to read | aim larger than recommended sizes | no thin weights below 20 px |
| Contrast (Accessibility Inspector uses WCAG AA) | up to 17 pt: 4.5:1; 18 pt: 3:1; bold any size: 3:1 | we use WCAG's own large-text rule (18 pt or 14 pt bold); docs/03 |
| Increase Contrast | provide a higher-contrast scheme if defaults don't meet minimums; check light and dark | `prefers-contrast: more` tokens |
| Convey information with more than colour | red-green and **blue-orange** pairings named as hard for some colour-blind people | patterns, labels, shapes; docs/04 |
| Control size | iOS default 44x44 pt, minimum 28x28 pt | 44x44 CSS px targets; never below 24x24 (WCAG 2.5.8) |
| Spacing | about 12 pt padding around bezeled elements; about 24 pt around unbezeled | spacing scale includes 12 and 24 |
| Offer alternatives to gestures | e.g. a button for swipe actions | map: zoom/pan buttons; WCAG 2.5.7 |
| Minimise time-boxed UI | prefer explicit dismissal | no auto-dismissing toasts for data caveats |

## 2. Color page (fetched 2026-12-10)

- "Avoid using the same color to mean different things." The heat ramp means **magnitude of the mapped metric only**; it
  must not double as the accent, link or warning colour.
- Every colour needs light, dark and increased-contrast variants; even single-appearance apps should provide light and
  dark for Liquid Glass adaptivity.
- Test under varied lighting (bright outdoor light makes colours darker and muted): relevant for residents in Florida sun.
- Culture: red is not universally "bad" (Stocks shows red for up in Chinese). Do not rely on red = danger.
- Liquid Glass picks up colour from the content beneath; apply colour sparingly; avoid similar colours in control labels
  over colourful content (a heat map is colourful content).

## 3. Charting data page (fetched 2026-12-10)

- Make every chart accessible: accessibility labels for values and components, not only visual description.
- A descriptive headline/summary helps, "but it doesn't take the place of accessibility labels".
- If data only needs to be provided, a scrollable, searchable, sortable table may be better than a chart.
- Keep charts simple; reveal detail progressively; keep consistent colours across charts of the same data.

## 4. Where HIG yields to the claim rules

| HIG tendency | Observatory rule |
|---|---|
| Glanceable headline summaries ("Chance of light rain in the next hour") | a headline about heat must carry the five labels or link to them; no unlabeled "It's hot here" |
| Personalised, place-based framing | tract values never describe a resident or home (research-governance.md section 8) |
| Expressive colour and personality | no decorative colour that implies data (roster: Sable never decides "decorative colour that implies data") |

## Limitations

- HIG is written for native platforms; pt-to-px equivalence on the web is an approximation.
- HIG "Charts" (component page) was not read, only "Charting data".

## How this applies to the Observatory

Design tokens are named by role (`text-primary`, `surface`, `focus-ring`, `heat-1..5`, `diverging-1..5`, `flag-hatch`),
each with light, dark and increased-contrast values, and every pair is checked with `examples/wcag_contrast_palette.py`.
