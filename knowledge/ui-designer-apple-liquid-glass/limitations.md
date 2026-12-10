# Limitations: ui-designer-apple-liquid-glass

Last updated 2026-12-10.

## Evidence

- Apple HIG pages (Accessibility, Color, Materials, Charting data, Tab bars) were fetched 2026-12-10; they are written
  for native apps. Point sizes do not map exactly to CSS px.
- WCAG Understanding pages for 1.4.11 and 1.4.1 were read as summaries only; 1.4.3 was read in full.
- No colour-science or cartography source is in `bibliography.json`; the only uncertainty-communication sources are
  [vanderbles2019-uncertainty] and [vanderbles2020-trust] (UK samples, not heat-specific, not about visual encodings).
- Apple names blue-orange as a hard pairing for some colour-blind people; many scientific diverging maps use it. Unresolved.

## Data and tools

- The palette in the example is a proposal; it fails 6 of 24 checks as designed-for-learning (light swatches without
  borders, text on class 4, clear glass over light classes).
- No colour-vision-deficiency simulation was run; no device or outdoor test.
- The glass check composites 35 % black in sRGB; real Liquid Glass blurs and adapts luminosity.
- Browser support for CSS `backdrop-filter` and `prefers-reduced-transparency` was not researched.
- Sable has no shell (roster tools); the contrast script must be run by an agent with Bash or in CI.
