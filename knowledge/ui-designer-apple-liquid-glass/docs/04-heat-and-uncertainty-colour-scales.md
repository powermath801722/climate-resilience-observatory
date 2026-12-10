---
title: Heat and uncertainty colour scales
agent: ui-designer-apple-liquid-glass
sources:
  - {url: "https://matplotlib.org/stable/users/explain/colors/colormaps.html", retrieved: "2026-12-10", institution: "Matplotlib project (page summary)"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/accessibility", retrieved: "2026-12-10", institution: "Apple"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/color", retrieved: "2026-12-10", institution: "Apple"}
  - repo: docs/research/scientific-uncertainty.md sections 1, 2 and 6
  - id: [vanderbles2019-uncertainty]
  - id: [vanderbles2020-trust]
  - id: [muse2024-miami-lst-sat]
summary: Design rules for the colour of heat quantities (separate ramps for different metrics, sequential vs diverging, no alarm semantics on measurements) and for showing uncertainty (numbers first, visual encodings that do not rely on colour alone).
related: [knowledge/geospatial-viz-engineer/docs/03-colour-scales-colour-vision-safe.md, knowledge/ui-designer-apple-liquid-glass/methods/01-palette-validation.md]
---

# Heat and uncertainty colour scales

## 1. Heat scales

| Rule | Reason |
|---|---|
| **Different metrics get visibly different ramps** (LST vs air temperature vs heat index vs heat-day count) | the claim rules forbid blurring LST and air temperature; a shared ramp invites comparison of unlike quantities [muse2024-miami-lst-sat] |
| Sequential ramps change lightness monotonically | perceptual ordering and greyscale survival (matplotlib guide) |
| Diverging only around a stated, meaningful midpoint, neutral and lightest at the midpoint | accessible-visualization skill; checked in the example |
| No red-green; treat blue-orange with caution and test | Apple HIG Accessibility names both as hard pairings for some colour-blind people |
| Measurements are not warnings: no "danger" semantics (pulsing, alert icons) on LST or ACS layers | official warnings come only from NWS products |
| Heat ramp colours are reserved: not used for buttons, links, brand | HIG Color: same colour must not mean different things |
| Provide light, dark and increased-contrast variants | HIG Color |

## 2. Uncertainty

Evidence base: [vanderbles2019-uncertainty] gives a framework (direct uncertainty about numbers vs indirect uncertainty
about evidence quality, nine expressions of direct uncertainty) and finds limited evidence of harm from communicating it;
[vanderbles2020-trust] found numeric ranges reduced trust only slightly while verbal uncertainty reduced it more (UK
samples, not heat-specific). Project rule: show numeric ranges next to the claim (scientific-uncertainty.md section 6).

| Situation | Encoding (proposal) | Not this |
|---|---|---|
| Value with interval (ACS MOE, PLACES CI) | value ± range in text and table; optional interval bar in charts | fading colour only |
| Unreliable estimate (e.g. ACS CV 30-40 %) | dot or hatch pattern overlay + "use with caution" text | lighter fill that reads as "cooler" |
| Suppressed (CV > 40 %, < 50 % valid pixels) | hatch, no fill, "insufficient data" | lowest colour class |
| Projection range across models | band/range chart; map shows median with range in legend and table | single-model colours |
| Evidence quality (GRADE) | text badge "Low certainty" next to the claim | colour-coded traffic lights alone |

Danger to avoid: transparency/saturation as uncertainty on a heat ramp makes uncertain hot tracts look cooler, which is
a data-implying decorative effect.

## Limitations

- No peer-reviewed source on colour scales or uncertainty visualisation is in `bibliography.json` beyond the two
  van der Bles papers, which concern communication, not visual encodings.
- Proposed encodings are untested with users.

## How this applies to the Observatory

Sable defines tokens `heat-lst-1..5`, `heat-air-1..5` (if an air-temperature layer is ever mapped at a suitable scale),
`diverging-1..5`, `uncertain-pattern`, `suppressed-hatch`, each validated with the contrast script and a CVD simulation
before Juno implements them.
