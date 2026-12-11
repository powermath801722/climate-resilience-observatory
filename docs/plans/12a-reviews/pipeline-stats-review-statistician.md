# 12A pipeline statistics review, by the statistician, 2026-12-11

Saved verbatim by the main session (acting as orchestrator) from the reviewer's returned text.

**Theo: Step 12A statistical review of the pipeline.** Verdict: **changes required**. Tests: 84 passed, 1 skipped.

Already correct: the 1.645 conversion, the sum and proportion MOE formulas (with the ratio fallback), missing values kept null and flagged with no interpolation, crude and age-adjusted PLACES kept apart, and LST tracts under 50% valid carrying no lst_* rows.

**Blocking**
1. The LST "Use with caution" state (50 to under 75% valid) is missing from landsat_lst.py.
2. The qa.py rank gate only blocks a single summer. It should block rankings from fewer than 4 summers. The word list also misses "band", "quintile" and "tercile".
3. In acs.py, a zero estimate (CV undefined) and an estimate whose MOE is a sentinel both come out Normal (probed).

**Major**
4. check_geoid_sets and layer_flags are never called by cli.py.
5. The CV and pixel thresholds are not written into the manifest.
6. qa_report has no counts per data state and no closed reason list.

**Minor**
7. The QA sentinel check skips four ACS codes and never checks moe or the CI fields.
8. PLACES rows are not checked for a missing CI or for ci_low ≤ value ≤ ci_high.
9. layers.py "overlapping MOEs" goes against DG-18.
10. A zero denominator is labelled missing_upstream.
11. min_clear_obs is owned by Priya, not me.

Fixed °C breaks are not in the pipeline, so I could not check them.

**Needs review by:** Ingrid. **Files changed:** none.
