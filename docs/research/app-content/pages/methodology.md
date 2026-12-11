---
title: Methodology
route: /about/methodology
page_spec: P19 (docs/product/page-specs.md)
status: draft, not published. A human publishes.
author: research-director (Miriam), 2026-12-11
revision: "1, 2026-12-11, after docs/research/audits/release1-content-audit-2026-12-11.md C13 (M1-M3)."
reviewers: methodology-auditor (Ingrid); environmental-epidemiologist (Ruth); statistician (Theo) for section 5
placeholders: "{{release.*}} from the release manifest; thresholds are read from manifest `parameters`, never typed here."
---

# Methodology: how the numbers and statements are made

This page explains how the Observatory turns public data and published research into what you see. The short list of
warnings that appears beside charts is on [Method warnings](/explore/method).

## 1. From source data to a tract value

1. **Fetch.** Scripts download each source and record the exact request, the retrieval time and a checksum of what was
   received (docs/research/data-quality-and-provenance.md, section 1).
2. **Validate.** Missing-value codes (for example the Census Bureau's annotation codes) are turned into "missing", never
   into zero. Units are read from each source and converted only for display (same file, sections 2 and 5).
3. **Derive.** Values are summarised to 2020-vintage census tracts. Fine-resolution images (30 m pixels) are averaged
   over each tract. Coarse grids such as reanalysis are never spread across tracts as if they varied between them (same
   file, sections 3 and 6).
4. **Check.** Automated checks stop the release if a layer lacks units, sources or uncertainty, or uses a label that
   could be read as air temperature when it is not
   (knowledge/data-pipeline-engineer/docs/02-provenance-sidecar-and-manifest.md, section 2).
5. **Release.** The outputs, a manifest of every input and output with checksums, and a quality report become release
   `{{release.version}}`. A person reviews and merges it on GitHub before the site shows it
   (docs/architecture/decisions/ADR-0014-data-release-contract.md). Pipeline commit: `{{release.pipeline_commit_sha}}`;
   manifest checksum: `{{release.manifest_sha256}}`.

## 2. Eight kinds of data, never mixed up

Each number shows one of these eight data types (docs/research/scientific-uncertainty.md, section 1):

| Data type | What it means here |
|---|---|
| Station observation | Measured at a weather station, at one point |
| Satellite retrieval | Estimated from satellite measurements, for example surface temperature from Landsat |
| Reanalysis | A weather model combined with past observations to fill a grid; not a station measurement |
| Forecast | A prediction for the coming days, from the National Weather Service |
| Projection | A model simulation of future climate under a scenario; shown as a range, never as a forecast |
| Model estimate | A value produced by a statistical model, for example CDC PLACES health estimates |
| Survey estimate | From a sample survey, with a margin of error, for example the American Community Survey |
| Official statistic | A figure published by an agency; if the agency has not published its method, we say so |

Separately, every statement about what an intervention does is tagged **Measured** (observed in the field) or
**Modelled** (simulated), with the place where it was measured or modelled (same file, section 2).

## 3. Five labels on every number

Metric, data type, place and scale, time, and uncertainty (docs/research/scientific-uncertainty.md, section 1). A worked
example is on [About](/about). "Not quantified" is an allowed uncertainty label; leaving uncertainty out is not.

## 4. Land surface temperature is not air temperature

- **What the surface layer measures.** Land surface temperature (LST) is the temperature of roofs, roads, soil and leaves,
  estimated from a satellite's thermal sensor [usgs-landsat-c2-st-page]. It is not the temperature of the air you
  breathe, and it is not the heat index or "feels like" temperature.
- **When it is measured.** Only on clear-sky days, and only at the satellite's late-morning pass. Landsat surface
  temperature cannot be produced for night-time passes [usgs-landsat-c2-st-page]. The pass times actually used in this
  release are `{{release.layers.lst.overpass_local_min}}` to `{{release.layers.lst.overpass_local_max}}` local time.
- **How it relates to air temperature here.** In a Miami-Dade study comparing Landsat 8 LST with weather-station air
  temperature over 2013-2022, the two were strongly correlated in winter but not significantly correlated in summer
  [muse2024-miami-lst-sat]. The authors note few weather stations and that clear-sky scenes lean toward drier
  conditions. This is one study in one county; it does not show there is no relationship. It shows that, in this study,
  summer LST did not track summer station air temperature, so the layer cannot stand in for the air temperature people
  feel.
- **How accurate the retrieval is.** Retrieval accuracy for the Landsat method: root-mean-square error about 2.2 to
  2.3 K at non-urban land validation sites (Landsat 5/7); error over urban and humid subtropical surfaces not
  quantified [malakar2018-landsat-lst]. This is a sensor-validation figure, not an interval for any tract
  (docs/research/audits/step10-rulings-2026-12-10.md, ruling 5).
- **Sampling uncertainty for a tract.** Shown as an interval only once the method has passed its check; otherwise the
  card says "Sampling uncertainty not quantified" with the number of clear-sky dates (same ruling).

## 5. Tract summaries, suppression and data states

These thresholds are **Observatory conventions**, not Census Bureau rules; the Census Bureau states there are no
hard-and-fast rules for acceptable reliability [census2020-acs-general-handbook]. Values are read from the release
manifest.

- **Surface temperature.** A pixel needs at least `{{release.parameters.lst_min_clear_obs}}` clear observations in the
  season. A tract with less than `{{release.parameters.tract_valid_pixel_min}}` of its land pixels valid is
  **Suppressed** (docs/architecture/decisions/ADR-0014-data-release-contract.md, item 8).
- **Survey estimates (ACS).** An estimate whose coefficient of variation is above
  `{{release.parameters.acs_cv_suppress}}` is **Suppressed**; one in the band below that is shown as **Use with
  caution** (docs/research/data-quality-and-provenance.md, section 5). Margins of error are published by the Census
  Bureau at the 90% level and are shown beside each value [census2020-acs-general-handbook].
- **Every missing or withheld value is named**, using one of these states: Use with caution, Suppressed, Flagged data,
  No data (docs/product/page-specs.md, section 1.3). Counts of each appear above every map and table.
- **What suppression can hide.** Suppression can remove exactly the small groups most at risk, such as residents of
  mobile homes or older adults living alone. The project is still deciding how to handle this
  (docs/research/audits/red-team.md, item 5; owner decision D8 open). See [Limitations](/about/limitations).

## 6. How uncertainty is shown

- Ranges, not vague words. The uncertainty sits next to the value, not in a footnote
  (docs/research/scientific-uncertainty.md, section 6).
- Survey estimates carry their margin of error; CDC PLACES estimates carry their 95% model-based interval
  [cdc-places-2025-tract].
- Comparisons across tracts that sit next to each other are not independent. An interval that ignores this is too
  narrow, so the site shows only intervals from methods that have passed a check, or the words "uncertainty not
  quantified; descriptive only" (docs/research/audits/red-team.md, item 3).

## 7. No rankings of neighbourhoods

- Tables are in tract-id order by default. One summer of satellite data is not enough to put tracts in order, so the
  surface temperature table cannot be sorted on single-season layers. Where sorting is later allowed, tracts are grouped
  in bands, never given a rank number (docs/research/audits/step10-rulings-2026-12-10.md, ruling 1).
- Health measures, composite indices and "vulnerability" cannot be sorted at all.

## 8. Associations, not causes; areas, not people

- **Association is not cause.** When two tract measures go together (for example surface temperature and income), the
  site calls it an association. It never says one causes or drives the other
  (docs/research/scientific-uncertainty.md, section 2).
- **Areas are not individuals.** A tract value describes the tract as a whole. Using area data to state facts about
  individuals is called the **ecological fallacy**. Bias in area-level comparisons can arise even when the grouping does
  not look like a confounder, and statistical adjustment generally does not remove it [greenland1989-ecological].
  So the site never says what any resident, household or building experiences.
- **Results depend on the areas chosen.** Results can change if tracts are replaced by smaller or larger units (the
  modifiable areal unit problem; docs/research/data-quality-and-provenance.md, section 6).
- **Shared inputs.** CDC PLACES, the Social Vulnerability Index and other indices are partly built from the same
  Census survey, so their correlations are not independent evidence (same section).

## 9. Composite indices

An index such as the Social Vulnerability Index combines many indicators into one score [atsdr2024-svi]. Such indices
depend on which indicators and weights are chosen, and when tested against outcomes, they have explained some outcomes
and not others [conlon2020-hvi-pca-critique] [rufat2019-social-vulnerability-validity]. The site shows exposure,
sensitivity, adaptive capacity and context as separate layers, labels any index "composite index, not a probability of
harm", and builds no single risk score.

## 10. Certainty of evidence

For statements about health effects and interventions, the site shows **"Certainty of evidence"**: high, moderate, low
or very low. One written rule produces every grade (docs/research-governance.md, section 2). It is a GRADE-style rule
written for this project, adapted from the GRADE approach [guyatt2008-grade]; it is not an official GRADE assessment.
Each grade on the site is labelled "GRADE-style, project rule":

- Randomised trials start at **high**.
- All other studies start at **low**. A well-designed quasi-experiment (difference-in-differences, interrupted time
  series with a control, regression discontinuity, synthetic control) may be raised to **moderate**, with the reason
  written down. Other observational studies are raised only for a large effect, a dose-response pattern, or bias that
  would hide an effect.
- Grades go down for risk of bias (assessed with ROBINS-E [higgins2024-robins-e]), inconsistent results, indirectness
  (another climate, another country, or surface temperature standing in for air temperature), imprecision, or
  publication bias.
- **Modelled effects are never above low** as evidence of a real-world outcome.
- **Each grade names its framework.** Some sources use the Navigation Guide, which starts observational studies at
  moderate [woodruff2014-navigation-guide]; their grades are not comparable with ours, and the site says so.
- Every intervention statement also shows whether it is measured or modelled, the place and climate of the evidence,
  and the metric (surface temperature, air temperature, heat index, health outcome or cost).

The grades shown come from the methodology auditor's written audit
(docs/research/audits/intervention-grades-2026-12-10.md). The site displays the audited grade; it does not recompute it.

## 11. When findings disagree

A finding is **contested** when credible sources disagree; when the evidence rests on one study, one city or another
climate; when the author and a reviewer still disagree after one revision; or when the methodology auditor flags a
claim as going further than its evidence and the author disputes that flag (docs/research-governance.md, section 4).
The site then shows both positions side by side, each with its source, its study design and the likely reason for the
difference. It does not blend them into one answer.

## 12. From draft to published

Draft (an agent writes the claim with its source) → in review (citation check, statistician, methodology auditor) →
published (a human publishes) → superseded or retracted. Corrections create a new record that points to the old one;
nothing is silently edited (docs/research-governance.md, section 3). See [Research governance](/about/governance).

## 13. Future climate

Future climate can only be shown honestly as a range across many models and at least two scenarios; at regional scale
over the coming decades, differences between models and natural variability are the main sources of uncertainty
[hawkins2009-uncertainty]. The data source tested so far was queried for one model, its scenario was not confirmed, and it
accepted no dates after 31 December 2050 [openmeteo-climate-api]. Projection ranges are **not yet published** (docs/product/page-specs.md, P04).
