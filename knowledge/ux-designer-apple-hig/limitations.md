# Limitations: ux-designer-apple-hig

Last updated 2026-12-10.

## Evidence

- **No user research exists** for the Observatory. Audience needs and journeys are derived from the roster, the claim
  rules and the data limits, not observed behaviour.
- Usability literature in `bibliography.json` is limited to uncertainty communication ([vanderbles2019-uncertainty],
  [vanderbles2020-trust]; UK samples, not heat- or map-specific). No source on map literacy, LST misreading or heat-risk
  communication to residents was found in the bibliography during this pass.
- Apple HIG is native-app guidance (tab bars, searching, charting, accessibility pages fetched 2026-12-10); the Searching
  page was read as a summary only.
- WCAG 2.2: only the "What's New in WCAG 2.2" page was read; detailed Understanding documents for each new criterion were not.

## Data

- What the app can say to a resident is narrow: LST is surface temperature at a late-morning clear-sky overpass, not
  air temperature; in Miami-Dade summer they were not significantly related [muse2024-miami-lst-sat]. There is no
  street-level air-temperature layer and no health outcome data (dataset-inventory.md).
- Alerts history is 7 days at NWS; the app cannot show past alert frequency unless the Observatory logs alerts.

## Tools

- Wren has no shell; examples here are illustrative documents, not code.
- Journeys cannot be validated with assistive technology until a prototype exists.
