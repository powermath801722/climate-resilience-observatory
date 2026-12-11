---
title: About the Observatory
route: /about
page_spec: P17 (docs/product/page-specs.md)
status: draft, not published. A human publishes.
author: research-director (Miriam), 2026-12-11
revision: "3, 2026-12-11. Rev 3 after docs/research/audits/release1-content-recheck-2026-12-11.md RC14 (links both nws-heat-safety and nws-heat-during). Rev 1 after docs/research/audits/release1-content-audit-2026-12-11.md C11 (AB1, AB2). Rev 2 after docs/product/reviews/release1-flow-review-2026-12-11.md F-05 (removed 'keeps the page you were on') and B-05 (no '(default: ...)' text); contact set to the GitHub issues URL site-wide."
build_rule: "If `release.layers.lst.uncertainty` is absent, the build renders the plain words 'not quantified'."
reviewers: methodology-auditor (Ingrid); environmental-epidemiologist (Ruth)
placeholders: "{{release.*}} values are filled from the release manifest at build time (see data-sources.md header). `n_clear_sky_dates` is a proposed sidecar field name; the data-pipeline-engineer confirms it."
depends_on: "[nws-heat-safety] must exist in bibliography.json before release (evidence-librarian; audit A4)."
---

# About the Observatory

## What this is

The Climate Resilience and Urban Heat Intelligence Observatory is a research platform about heat in Miami-Dade, Broward
and Palm Beach counties, Florida. It brings public data and published research together to ask three questions
(CLAUDE.md):

- How do climate, the built environment and social inequality shape who is exposed to heat?
- What does that mean for health risk, and what can and cannot be said about it from the data we have?
- What is known, and how certain is it, about ways to reduce heat harm?

Every number shows where it came from, and every research statement links to its sources. When the evidence is weak or
divided, the page says so.

## What this is not

- **Not a warning system.** The Climate page shows official National Weather Service (NWS) heat alerts when you open it
  or press "Check again". It does not update by itself (docs/product/page-specs.md, section 1.2.1). For current alerts,
  go to the NWS.
- **No alert does not mean safe.** Heat can harm people before an alert is issued [clement2023-miami-hyperlocal]
  [hondula2022-nws-heat-alerts] [nws-mfl2024-heat-criteria]. For what to do in hot weather, see the National Weather
  Service's guidance: [Heat Safety Tips and Resources](https://www.weather.gov/safety/heat) [nws-heat-safety] and
  [During a Heat Wave](https://www.weather.gov/safety/heat-during) [nws-heat-during] (both open another site).
- **Not personal or medical advice.** The site does not know your health, your home or where you are.
- **Not a measure of your street or your home.** Maps describe census tracts, small statistical areas defined by the US
  Census Bureau. A tract value is not a fact about any person or household in it (docs/research/scientific-uncertainty.md, section 4).

## The pilot region

Release `{{release.version}}` covers the census tracts of Miami-Dade, Broward and Palm Beach counties, using the
`{{release.geography_vintage}}` tract boundaries. The platform is built so that other regions can be added later.

## How to read this site: five labels on every number

Every number on this site carries five labels, shown next to it, not hidden in a footnote
(docs/research/scientific-uncertainty.md, sections 1 and 6):

| Label | What it tells you |
|---|---|
| Metric | What was measured: for example air temperature, land surface temperature, heat index, a count or a rate |
| Data type | How it was obtained: station observation, satellite retrieval, reanalysis, forecast, projection, model estimate, survey estimate or official statistic |
| Place and scale | Where, and over what area: a weather station, a grid cell, a census tract or a county; and whether it is weighted by population |
| Time | When: the date or period, the time of day, and the time zone |
| Uncertainty | How sure: an interval, a margin of error, model spread, retrieval error, or "not quantified" |

**Worked example (the surface temperature layer).** A tract value on the Atlas reads like this:

- Metric: land surface temperature (the temperature of roofs, roads and leaves seen from space; not the air you feel).
- Data type: satellite retrieval (Landsat 8/9, Collection 2 Level-2) [usgs2020-landsat89-c2l2].
- Place and scale: mean over one census tract; not population-weighted.
- Time: clear-sky scenes, `{{release.layers.lst.temporal_coverage}}`; late-morning overpass, observed between
  `{{release.layers.lst.overpass_local_min}}` and `{{release.layers.lst.overpass_local_max}}` local time.
- Uncertainty, in two parts:
  - Sampling: `{{release.layers.lst.uncertainty}}`, from
    `{{release.layers.lst.n_clear_sky_dates}}` clear-sky dates.
  - Retrieval accuracy: root-mean-square error about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7); error
    over urban and humid subtropical surfaces not quantified [malakar2018-landsat-lst]. This is a sensor-validation
    figure, not an interval for this tract. See [Methodology](/about/methodology), section 4.

If one of the five labels is missing from a number, that is an error. Please report it.

## Who runs it and how it is checked

- The Observatory is run by its project owner, a person. Research and page text are drafted by a team of AI agents,
  each with a defined specialty, and checked by other agents that did not write them (docs/expert-roster.md).
- **Agents draft; a human publishes.** No agent can publish anything (docs/research-governance.md, section 3). Release 1
  contains no text or numbers generated live by an agent. See [How it works](/about/how-it-works).
- Rules for grading evidence, handling disagreement and signing off a release are on
  [Research governance](/about/governance).

## Contact and reporting a problem

- To report a problem or ask a question, use
  [the project's GitHub issues page](https://github.com/powermath801722/climate-resilience-observatory/issues) (opens
  another site), and say which page you were on. Posting there needs a free GitHub account, and issues are public, so
  please do not include personal information.
- The code and research files are public: [GitHub repository](https://github.com/powermath801722/climate-resilience-observatory)
  (opens another site).

## Other pages about how this site works

[How it works](/about/how-it-works) · [Methodology](/about/methodology) · [Data sources](/about/data-sources) ·
[Research governance](/about/governance) · [Limitations](/about/limitations) · [Changelog](/about/changelog) ·
[Resources](/about/resources) · [Glossary](/about/glossary) · [Accessibility](/about/accessibility) ·
[Privacy](/about/privacy)
