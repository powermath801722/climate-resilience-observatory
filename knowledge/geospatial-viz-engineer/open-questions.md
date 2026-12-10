# Open questions: geospatial-viz-engineer

Last updated 2026-12-10.

| # | Question | Who resolves |
|---|---|---|
| 1 | Final sequential palette for LST and other magnitudes, and diverging palette for anomalies; is blue-orange acceptable given the HIG warning? Needs CVD simulation and user testing | Sable (ui-designer) proposes; Quinn (qa-accessibility) tests |
| 2 | Class breaks and midpoints per layer (fixed physical breaks vs quantiles per release) | Owning scientist (remote-sensing-specialist for LST; statistician for classing method) |
| 3 | How does WCAG 2.2 SC 1.4.11 apply between adjacent choropleth classes and against the basemap? | Quinn |
| 4 | Does MapLibre v6 provide keyboard pan/zoom and accessible names for its controls out of the box, and what do VoiceOver/TalkBack announce for the canvas? | Juno tests; Quinn verifies |
| 5 | `step` behaviour when the value equals a stop: confirm in a browser test | Juno |
| 6 | Which basemap (Protomaps PMTiles self-hosted vs other open style), and does it need new CSP/connect-src entries? | Juno proposes; security-engineer approves |
| 7 | Does our static host support HTTP Range requests for PMTiles; can the service worker cache 206 responses safely? | Juno with pwa-mobile-engineer and netlify-engineer |
| 8 | How should uncertainty be drawn on the map itself (pattern for high-CV tracts, dot density, separate layer)? | Sable (visual) with statistician (thresholds) |
| 9 | Phone layout: where do five labels fit without truncation? | Wren (IA) and Sable |

## Sources to add (for the evidence librarian)

- MapLibre GL JS documentation and Style Spec (technical docs; retrieved 2026-12-10).
- Protomaps PMTiles docs (concepts; security and privacy).
- A peer-reviewed source on colour-vision-safe scientific colour maps (e.g. Crameri et al. 2020, "The misuse of colour in
  science communication", Nature Communications; **not verified here**: DOI and content to be resolved via Crossref).
- Matplotlib "Choosing Colormaps" (technical doc).
