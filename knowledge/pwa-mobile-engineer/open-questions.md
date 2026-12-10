# Open questions: pwa-mobile-engineer

Last updated 2026-12-10.

| # | Question | Who resolves |
|---|---|---|
| 1 | How large is a release bundle, and should it be precached or saved only on user request ("Save this area for offline")? | Data-pipeline-engineer measures; Wren decides the flow |
| 2 | Can PMTiles Range (206) responses be cached safely, or should offline use GeoJSON only? | Pip with geospatial-viz-engineer |
| 3 | iOS storage eviction for home-screen web apps: how long does an offline release survive? | Pip (device test) |
| 4 | Does the CSP (deployment-architecture.md section 4) need `worker-src` entries for the SW and MapLibre worker? | Security-engineer with netlify-engineer |
| 5 | Should alerts be offered at all offline, even as "last known" with age? Current rule says no | Heat-stress-scientist and Wren |
| 6 | Real-device test matrix (which iPhone/iOS, which Android/Chrome/Firefox) and who owns the devices | Qa-accessibility-engineer; owner |
| 7 | App `id` value: set once, never change; confirm before first public deploy | Pip proposes; software-architect approves |

## Sources to add (for the evidence librarian)

- MDN "Making PWAs installable" and "Caching" (technical docs, retrieved 2026-12-10).
- web.dev "Add a web app manifest" and "Learn PWA: Installation".
- An Apple/WebKit primary source on home-screen web apps and storage (not found or read in this pass).
