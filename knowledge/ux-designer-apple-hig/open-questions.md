# Open questions: ux-designer-apple-hig

Last updated 2026-12-10.

| # | Question | Who resolves |
|---|---|---|
| 1 | Do residents read an LST map as "how hot it is at my home" even with the caveat? Needs a small comprehension test | Wren designs the test; owner approves recruiting; Quinn includes assistive-technology users |
| 2 | Are typed addresses stored or logged anywhere (search, analytics, Netlify logs)? | Security-engineer and netlify-engineer; Wren writes the privacy copy |
| 3 | Is "Alerts" a top-level tab, or a card on Map? Depends on how often residents need it vs the risk of implying the map is a warning system | Wren with heat-stress-scientist |
| 4 | Exact plain-language wording for LST, association and uncertainty in resident flows | Remote-sensing-specialist and methodology-auditor (wording); Wren (placement) |
| 5 | Which languages besides English (pilot counties have large Spanish- and Haitian Creole-speaking populations; figures not checked here) | Owner; environmental-justice-researcher for evidence |
| 6 | What do planners need to export (CSV with MOE, GeoJSON, citations) and in what licence terms? | Wren with data-pipeline-engineer |
| 7 | Where do signed-in features live in the IA without destabilising public tabs? | Wren with agent-console-engineer and supabase-auth-engineer |
| 8 | Is sign-in with email magic link plus Google enough to satisfy WCAG 3.3.8 in all paths (including OTP fallback)? | Supabase-auth-engineer; Quinn verifies |

## Sources to add (for the evidence librarian)

- Apple HIG: Tab bars, Searching, Charting data, Accessibility (technical docs, retrieved 2026-12-10).
- W3C "What's New in WCAG 2.2" and the Understanding documents for 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8.
- Peer-reviewed studies on public interpretation of heat maps and of satellite surface temperature (to be searched;
  none in the bibliography now).
- Census language-spoken-at-home tables for the pilot counties (ACS), to ground question 5.
