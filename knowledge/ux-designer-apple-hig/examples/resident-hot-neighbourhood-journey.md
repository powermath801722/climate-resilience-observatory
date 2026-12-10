# Journey map: "Why does my neighbourhood look hot on the map?" (ILLUSTRATIVE)

Status: **illustrative** model output for Wren. No real tract values appear; where a number would appear it is written
as `<value>`. Wording of scientific statements is a placeholder for the owning scientists (remote-sensing-specialist for
LST) and must pass the methodology auditor. Claim rules: `docs/research/scientific-uncertainty.md`.

## Persona and question

- **Who:** a Miami-Dade resident, on a phone, not a scientist; may use VoiceOver or large text; may be outdoors.
- **Trigger:** a friend shares the app; the resident sees their area in the darkest colour.
- **Question in their words:** "Why does my neighbourhood look so hot? Is it dangerous to live here?"
- **What the app can honestly answer:** what the layer measures (surface temperature of roofs, roads and trees on
  clear late-morning satellite passes), how this tract compares with others, what land features are associated with
  hotter surfaces, how uncertain it is, and where to get today's official heat information.
- **What it cannot answer:** how hot the air is at their home, their personal risk, or whether anything caused the
  difference (scientific-uncertainty.md sections 2 and 4).

## Stages

| # | Stage | User does / thinks | Screen and content | Claim-rule and accessibility guardrails |
|---|---|---|---|---|
| 1 | Arrive | Opens shared link; "Is this about my street?" | Map tab, layer title visible without scrolling: **"Land surface temperature (LST): how hot surfaces get on clear summer mornings"**; one-line caveat "Surface, not air temperature" | Metric named as LST, never "heat" alone. Title is real text, not inside the map canvas. |
| 2 | Find place | Types an address | Search field at top (HIG: prominent, single place to search). Result: "Showing the census tract that contains this address" | Never "your home". Say whether the address is stored (decision pending, open question 2). Search result announced to screen readers. |
| 3 | See colour | "Mine is the darkest. That's bad?" | Tract outlined (not only recoloured). Legend card: class range "`<value>` °C or above", data type "Satellite retrieval (Landsat 8/9)", period, tract count | No alarm styling on a measurement. Legend reads the same without colour vision (text ranges). |
| 4 | Ask why | Taps "Why does this area look hot?" | Detail sheet, plain language: (a) what LST is; (b) this tract's value `<value>` °C with uncertainty and n clear scenes; (c) rank shown only if intervals do not overlap; (d) "Across US cities, hotter surfaces are associated with more built-up land and less vegetation" [benz2021-surface-heat-race-class]; (e) this tract's impervious and canopy share **if** those layers exist in the release | Association, not cause: no "because of", "due to", "driven by". Sheet must not hide the focused element (WCAG 2.2 SC 2.4.11). |
| 5 | Ask "is it dangerous?" | "Should I worry?" | Clearly separated box: "This map does not measure the air temperature you feel or your personal risk. In Miami-Dade, summer surface temperature was not significantly related to air temperature in one study [muse2024-miami-lst-sat]. For today's heat, see official NWS alerts." Link to Alerts (live) | Separates LST from exposure and from risk (risk = hazard x exposure x vulnerability). No individual statement. |
| 6 | Check today | Opens Alerts | NWS alerts for the forecast zone with issuing office and expiry; if none: "No active NWS heat alerts for zone FLZ173 as of `<time>`" | If the feed was not reached: "Alerts unavailable", never "No alerts" (absence of data is not an all-clear). |
| 7 | Check trust | "Where does this come from?" | "Sources and caveats" link: source and release version, method summary, known limits (cloud gaps, overpass time, 30 m pixels averaged to tracts), date built | Five labels all reachable in two taps from the map. |
| 8 | Use without the map | Screen-reader user or WebGL failure | "Table" button: tracts with value ± uncertainty, sortable; the resident's tract pinned at top with a text summary | Map never the only path (ADR-0003). Targets ≥ 24x24 CSS px; we use 44. |
| 9 | Leave or share | Shares a link | Share link encodes layer, release and tract, not the typed address | Privacy; consistent help location (SC 3.2.6). |

## Emotional curve and responses

| Moment | Likely feeling | Design response |
|---|---|---|
| Stage 3 | alarm | calm palette, no warning icons, immediate "what this shows" line |
| Stage 5 | worry or dismissal | concrete next step (alerts, official resources) without implying personal risk |
| Stage 7 | doubt | plain sources and dates; uncertainty shown as numbers (numeric ranges cost little trust [vanderbles2020-trust]) |

## Failure modes this journey prevents

- Reading LST as "the temperature at my house" (stages 1, 4, 5).
- Inferring personal risk from a tract value (stages 2, 5).
- Treating "no alerts shown" as safe when the feed failed (stage 6).
- Losing access when the map cannot render or cannot be seen (stage 8).

## Review

Needs: remote-sensing-specialist (LST wording), methodology-auditor (claim rules), Quinn (accessibility), Sable (visual).
Not yet tested with residents (open-questions.md).
