---
title: Limitations
route: /about/limitations
page_spec: P22 (docs/product/page-specs.md)
status: draft, not published. A human publishes.
author: research-director (Miriam), 2026-12-11
revision: "3, 2026-12-11. Rev 3 after docs/research/audits/release1-content-recheck-2026-12-11.md RC14 (item 13 links both NWS pages) and RC15 (item 18, web pages checked by address). Rev 1 after docs/research/audits/release1-content-audit-2026-12-11.md C16 (LI1-LI3). Rev 2 corrects item 22: Release 1 has no place search; tract-ID lookup only, with a link to the Census Bureau address lookup."
depends_on: "[nws-heat-safety] must exist in bibliography.json before release (evidence-librarian; audit A4)."
sources: docs/research/research-gaps.md (Tier 1-3 and "Gaps in this research itself"); docs/research/audits/red-team.md (items 1-10)
reviewers: methodology-auditor (Ingrid); environmental-epidemiologist (Ruth)
note: "Re-check each item at every release: remove an item only when the release closes it, and record that on the Changelog."
---

# Limitations: what this site cannot tell you

As of release `{{release.version}}`. Each item says why it matters and links to where it applies.

## About the maps and numbers

**1. Areas, not people.** Every map value describes a census tract as a whole. It does not tell you about your home,
your household or your health. Drawing conclusions about individuals from area data is the ecological fallacy
[greenland1989-ecological]. Applies to: [Atlas](/atlas), [Explore](/explore).

**2. Surface temperature is not the air you feel.** The heat map shows land surface temperature from a satellite, on
clear late-morning passes only. In a Miami-Dade study, summer surface temperature and station air temperature were not
significantly correlated (few stations; clear-sky scenes lean toward drier days) [muse2024-miami-lst-sat]. Applies to:
[Atlas](/atlas), [Methodology](/about/methodology).

**3. No neighbourhood map of air temperature or heat index.** Almost all local evidence is satellite surface
temperature. No air-temperature or heat-index map at neighbourhood scale exists for this region in the project's
research, so the site cannot show street-level differences in the heat people feel (docs/research/research-gaps.md,
Tier 1, gap 1). Applies to: [Atlas](/atlas).

**4. Nothing about night heat by neighbourhood.** Satellite surface temperature cannot be produced at night
[usgs-landsat-c2-st-page], and night-time heat at neighbourhood scale has not been studied here
(docs/research/research-gaps.md, Tier 2). Hot-night counts from stations are **not yet published**, pending a station
comparison and an agreed definition (docs/product/page-specs.md, P03). Applies to: [Climate: Past](/climate/past).

**5. No health outcomes by tract.** The site has no local data on heat illness or deaths by tract. The CDC PLACES
health layers are model estimates, not counts of patients, and CDC says they should not be used to evaluate programmes
[cdc-places-2025-tract]. Applies to: [Atlas](/atlas), [Explore](/explore).

**6. No local heat-and-health study.** No study in this library measures how heat relates to illness or death in
these three counties. National or global estimates cannot simply be applied here, because the temperature at which
deaths are lowest differs by place. In a study of 384 locations in 13 countries including the USA (1985-2012), it lay
near the 60th percentile of local temperature in tropical areas and the 80th-90th percentile in temperate areas
(interval not in the project record) [gasparrini2015-multicountry] (docs/research/research-gaps.md, Tier 1, gap 2).
Applies to: [Evidence](/evidence).

**7. Missing data that matters for heat risk.** Whether homes have working, affordable air conditioning, and who is
exposed to power outages, are not available by tract (docs/research/research-gaps.md, Tier 2). Vulnerability views
say "Not included: air-conditioning operability, power-outage exposure" (docs/research/audits/red-team.md, item 5).
Applies to: [Atlas](/atlas), [Data sources](/about/data-sources).

**8. Small groups can disappear from the map.** Survey estimates that are too unreliable are suppressed. That rule can
remove exactly the groups at higher heat risk, such as residents of mobile homes or older adults living alone. How
often this happens on real tract data has not yet been tested, and how to handle it is still being decided
(docs/research/audits/red-team.md, item 5; docs/STATUS.md, decision D8). A suppressed tract is shown as
"Suppressed", never as low. Applies to: [Atlas](/atlas), [Methodology](/about/methodology).

**9. Composite indices are not measures of harm.** Indices such as the Social Vulnerability Index depend on the
indicators and weights chosen, and none has been checked against health outcomes in this region
[conlon2020-hvi-pca-critique] [rufat2019-social-vulnerability-validity] (docs/research/research-gaps.md, Tier 1,
gap 4). Applies to: [Atlas](/atlas).

**10. No rankings.** One summer of satellite data is not enough to put tracts in a reliable order, so the site does not
rank neighbourhoods (docs/research/audits/step10-rulings-2026-12-10.md, ruling 1). Applies to:
[Atlas table](/atlas/table).

**11. Associations only, and some comparisons are withheld.** Comparisons across tracts show associations, not causes.
Comparisons whose uncertainty method has not yet passed its check are not offered, and surface temperature is not
plotted against health measures as a health finding (docs/research/audits/red-team.md, item 3). Applies to:
[Explore](/explore).

**12. Future climate is not yet shown.** Projections must be shown as ranges across many models and scenarios; the
source tested so far cannot provide that [openmeteo-climate-api], so the Future page says "Not yet published".
Applies to: [Climate: Future](/climate/future).

## About heat alerts

**13. The alert strip is not a warning service.** It checks NWS alerts only when you open the page or press "Check
again"; it does not update on its own. If the site is down, check the National Weather Service directly. **No alert
does not mean safe.** Heat can harm people before an alert is issued [clement2023-miami-hyperlocal]
[hondula2022-nws-heat-alerts] [nws-mfl2024-heat-criteria]. For what to do in hot weather, see the National Weather
Service's guidance: [Heat Safety Tips and Resources](https://www.weather.gov/safety/heat) [nws-heat-safety] and
[During a Heat Wave](https://www.weather.gov/safety/heat-during) [nws-heat-during] (both open another site).
Applies to: [Climate: Now](/climate), [Home](/).

## About the evidence on what works

**14. No measured local effect for any intervention.** The project's audit of intervention evidence found no measured
air-temperature, heat-index or health-outcome evidence for any intervention in Miami-Dade, Broward or Palm Beach, and
graded no South Florida effect size above low certainty of evidence
(docs/research/audits/intervention-grades-2026-12-10.md, cross-cutting finding 5). Evidence comes from other places and climates, and is often
modelled. Each card shows its certainty of evidence, whether it is measured or modelled, and where. Applies to:
[Adapt](/adapt).

**15. Programme results are not personal advice.** Studies of heat warnings and cooling-centre programmes describe
averages over many people. A weak or "little or no effect" result for a programme does not mean that heeding a warning
or going to a cool place fails to help the person who does it. The only individual-level evidence (people who visited
any cool place compared with people who did not, 6 case-control studies, mostly from the USA and Europe) is very low
certainty, because healthier people are more able to go out [bouchama2007-prognostic]. No study here tests heeding a
warning (docs/research/audits/red-team.md, item 2; the wording rule in
docs/research/warnings-cooling-wording-proposal.md, section 2, is a proposal awaiting the project owner). Applies to:
[Adapt](/adapt).

**16. No evaluation of local programmes.** No published outcome evaluation was found for Miami-Dade's Heat Season, Heat
Action Plan, cooling centres or warnings (docs/research/research-gaps.md, Tier 1, gap 5). Figures on the county's
heat web page are given there without references or methods [miamidade-extreme-heat-page]; if the site shows one, it
is labelled "county estimate; method not published". That label applies to the county page only, not to
peer-reviewed estimates. Applies to:
[Adapt](/adapt), [Evidence](/evidence).

**17. Tree canopy and humidity.** Most "trees cool" figures are surface temperature. In a humid subtropical city, the
benefit to the heat index may be smaller; this has not been tested locally (docs/research/research-gaps.md, Tier 1,
gap 3). Applies to: [Adapt](/adapt).

## About this project's own research

**18. "Verified" means the citation, not the finding.** Every source's details (title, authors, year, DOI) were checked
against scholarly registries, or, for web pages, that the address loads. Whether the summary of its findings is correct is a separate question, checked by review,
not by that script (docs/research/audits/red-team.md, item 7).

**19. Not everything was read in full.** Some official pages could not be reached and were not read in full, including
IPCC report chapters (only abstracts and the summary), the CDC PLACES methodology page and FEMA's National Risk Index
technical documentation. More than 40 sources had no abstract available and are cited only for their topic. The Miami-Dade
Extreme Heat Action Plan was read to page 14 of 40. (docs/research/research-gaps.md, "Gaps in this research itself",
as of 2026-12-10.)

**20. Some grades may change.** Certainty of evidence comes from a written audit. Corrections to that audit are recorded
as dated amendments, and changed grades appear on the [Changelog](/about/changelog)
(docs/research/audits/red-team.md, item 9).

**21. "Only a person publishes" is not yet a technical lock.** See [Research governance](/about/governance), last
section (docs/research/audits/red-team.md, item 6).

**22. No address search.** This release has no address or place search. The Atlas opens a census tract only by its
11-digit tract ID. To find your tract ID from an address, use the
[U.S. Census Bureau's address lookup](https://geocoding.geo.census.gov/geocoder/geographies/address?form) (opens
another site); the Observatory sends nothing to that site. Whether a later release adds address search to this site
is an open decision for the project owner. See [Privacy](/about/privacy) (docs/research/audits/red-team.md, item 10).
Applies to: [Atlas](/atlas).

## What the project could help answer later

Comparing surface temperature, reanalysis and station data by tract; a reproducible heat-and-health study template for
authorised users with health data; testing canopy against heat index locally; letting users change index weights and see
the effect; and comparing counties that use different NWS alert thresholds (docs/research/research-gaps.md, Tier 1).
None of these is in this release.
