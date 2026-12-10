# Open questions: remote-sensing specialist

Last updated 2026-12-10.

1. **What ST_QA cut-off excludes "high-uncertainty" pixels?** The example's 2.0 K is a placeholder. Resolve: remote-sensing
   specialist proposes from the distribution of ST_QA in real scenes; statistician approves.
2. **Minimum clear observations per pixel (proposed n >= 3) and tract suppression (< 50% valid land pixels)?** Resolve:
   statistician; methodology-auditor checks labels.
3. **Include or exclude Tier 2 items?** One in the 2024 sample (LC08, 2024-06-13, 016/042). Resolve: remote-sensing specialist
   after reading the Level-2 Science Product Guide (via a web-enabled agent).
4. **`cdist` buffer distance?** Not set. Resolve: remote-sensing specialist, tested on real scenes in the pipeline.
5. ~~Exact overpass labelling~~ **Closed 2026-12-10**: the claim-rule wording was fixed by the build session; layers use the
   observed late-morning scene times (about 11:43-11:55 EDT in the summer 2024 scenes).
6. **How large is the FP-IT -> GEOS-IT discontinuity (2023/2024)?** Resolve: research question; check USGS known-issues page via a
   web-enabled agent.
7. **Do unsigned blob reads really fail, and what token lifetime applies in production?** Resolve: data-pipeline engineer tests in
   GitHub Actions and records results in api-inventory.md.
8. **Which night/diurnal product (MODIS 1 km night, ECOSTRESS) complements Landsat, and at what version?** Resolve: remote-sensing
   specialist with urban climatologist; product pages need reading by a web-enabled agent.
9. **Which LST-air temperature comparison design** (proposal in methods/02) with ground data from the urban climatologist's campaign? Resolve: joint;
   statistician reviews.

## Sources to add (for the evidence librarian)

- USGS, "Landsat Collection 2 Quality Assessment Bands", https://www.usgs.gov/landsat-missions/landsat-collection-2-quality-assessment-bands
  (read 2026-12-10; QA_PIXEL bit table and ST_QA definition; not in bibliography.json).
- USGS Landsat 8-9 Collection 2 Level 2 Science Product Guide (linked from the USGS pages; not read).
- USGS "Landsat Collection 2 Known Issues" page (linked; not read).
