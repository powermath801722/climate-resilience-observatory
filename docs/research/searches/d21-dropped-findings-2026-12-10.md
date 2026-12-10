# D21: division records discarded by scripts/build_bibliography.py (2026-12-10)

Prepared by the evidence librarian. Script not changed (owner-only).

## Method and limits

- Read `scripts/build_bibliography.py`. Files are read in sorted order (`atmospheric-science` first,
  `urban-ecology` last). The first record seen for a DOI (or, without a DOI, an id) survives. For every later record the
  script only appends its id to `x-aliases` and its division to `x-division`, then discards the record. Every field of
  the later record is lost, not only `x-findings`: also `x-limitations`, `x-study-design`, `x-geography`,
  `x-evidence-class`, `x-verified`, `x-retrieved`, and any `x-audit-note`.
- The affected set is every `bibliography.json` record whose `x-division` is a list. Source: `x-division` and
  `x-aliases` read from `docs/research/bibliography.json` on 2026-12-10. The first division in each list is the
  survivor (lists are in file order); later ones are the dropped divisions.
- Text comparison: I compared the dropped and surviving `x-findings` for only four records (column "Text check").
  The rest are marked "not compared". I did not diff all 61; a script diff is the reliable way (owner or CI).
- I did not check whether any dossier or claim row quotes a dropped sentence.
- Count: 61 records, 31 of them with `x-aliases`.

## Compared (4)

| Record | Result |
|---|---|
| `uejio2024-miami-dade-heat-action-plan` | Differs materially. Survivor (environmental-economics) has the 7.8% (603 deaths) figure and "recommendations included resilience hubs..." and no mention of the Chief Heat Officer. Dropped public-policy and south-florida-case-study text has "co-authored by Miami-Dade's Chief Heat Officer", "298 community members engaged", "plan completed in under two years", and an `x-limitations` "co-authored by the implementing official (not independent evaluation)". Infrastructure record not compared. Item V18n note added to the three division records on 2026-12-10 |
| `barreca2016-ac-mortality-decline` | Dropped public-policy findings are a shorter subset; survivor adds the consumer-surplus estimate. Nothing lost from findings; other fields not compared |
| `schinasi2018-microclimate-meta` | `x-findings` identical in both. V18m note added to both records on 2026-12-10 |
| `alonzo2025-trees-cooling-review` | `x-findings` identical in both |

## All affected records (survivor division, then dropped divisions)

| Record id | Survivor division | Findings dropped from | Aliases recorded | Text check |
|---|---|---|---|---|
| alonzo2025-trees-cooling-review | remote-sensing-gis | urban-climatology | none | identical |
| anguelovski2019-green-climate-gentrification | environmental-justice | urban-ecology | none | not compared |
| barreca2016-ac-mortality-decline | environmental-economics | public-policy | none | subset |
| benmarhnia2016-montreal-hap | environmental-economics | public-policy, research-methodology | benmarhnia2016-montreal-hap-did, benmarhnia2016-heat-action-plan-did | not compared |
| benz2021-surface-heat-race-class | environmental-justice | remote-sensing-gis | benz2021-heat-disparities | not compared |
| bhaskaran2013-timeseries | public-health | statistical-methods | bhaskaran2013-time-series-regression | not compared |
| bobb2014-adaptation | public-health | public-policy | bobb2014-heat-mortality-adaptation | not compared |
| bowler2010-greening-sr | urban-climatology | urban-ecology | bowler2010-urban-greening-cooling | not compared |
| chakraborty2019-lower-income-heat | environmental-justice | remote-sensing-gis | chakraborty2019-income-uhi | not compared |
| chakraborty2022-urban-humidity | atmospheric-science | remote-sensing-gis, urban-climatology, urban-ecology | chakraborty2022-urban-humidity-heat-stress | not compared |
| clement2023-miami-hyperlocal | atmospheric-science | climate-science | none | not compared |
| crs2026-osha-heat | public-policy | south-florida-case-study | none | not compared |
| davenport2026-climate-gentrification-gwr | environmental-justice | south-florida-case-study | none | not compared |
| dosa2020-irma | risk-and-resilience | south-florida-case-study | dosa2020-irma-nursing-homes | not compared |
| eia-recs | environmental-economics | infrastructure | none | not compared |
| ennis2024-florida-autumn-heat-stress | atmospheric-science | climate-science | none | not compared |
| flsenate2024-hb433 | public-policy | south-florida-case-study | none | not compared |
| fotheringham1991-maup | remote-sensing-gis | research-methodology | fotheringham1991-maup-multivariate | not compared |
| gasparrini2010-dlnm | public-health | statistical-methods | none | not compared |
| grant2022-conversation-climate-gentrification | environmental-justice | south-florida-case-study | none | not compared |
| greenland1989-ecological | public-health | research-methodology | greenland1989-ecological-bias | not compared |
| gunawardena2017-green-bluespace | urban-climatology | urban-ecology | gunawardena2017-green-blue-uhi | not compared |
| harduarmorano2016-florida-hri | atmospheric-science | public-health, south-florida-case-study | harduarmorano2016-florida, harduarmorano2016-florida-hri-burden | not compared |
| hess2018-ahmedabad-hap | environmental-economics | public-policy | none | not compared |
| hoffman2020-redlining-heat | environmental-justice | remote-sensing-gis, urban-climatology | none | not compared |
| hsu2021-suhi-disparities | environmental-justice | remote-sensing-gis | hsu2021-suhi-exposure | not compared |
| ipcc2023-ar6-wg1-ch11 | climate-science | risk-and-resilience | ipcc2023-wg1-ch11 | not compared |
| ipcc2023-ar6-wg2-ch6-cities | environmental-economics | infrastructure | none | not compared |
| issa2018-irma | risk-and-resilience | south-florida-case-study | issa2018-irma-deaths | not compared |
| iungman2023-trees-mortality | urban-climatology | urban-ecology | iungman2023-tree-cover-hia-europe | not compared |
| jay2021-lancet-cooling-strategies | environmental-economics | infrastructure | none | not compared |
| keenan2018-climate-gentrification-miami | environmental-justice | south-florida-case-study, urban-ecology | none | not compared |
| kwan2012-ugcop | remote-sensing-gis | research-methodology | none | not compared |
| locke2021-redlining-canopy | environmental-justice | urban-ecology | locke2021-redlining-tree-canopy | not compared |
| mac2021-florida-agricultural-workers | environmental-economics | public-policy, south-florida-case-study | mac2021-florida-agworkers-core-temp | not compared |
| macintyre2019-cool-roofs-mortality | infrastructure | public-policy | none | not compared |
| mcallister2022-florida-summer-heat-stress | atmospheric-science | climate-science, public-health, south-florida-case-study | mcallister2022-florida, mcallister2022-florida-heat-stress-trends | not compared |
| mcdonald2019-tree-cover-value | environmental-economics | urban-ecology | mcdonald2019-value-us-tree-cover-heat | not compared |
| mcdonald2021-tree-cover-income | environmental-justice | urban-ecology | mcdonald2021-tree-cover-income-disparity | not compared |
| miamidade-cho-page | public-policy | south-florida-case-study | none | not compared |
| miamidade-extreme-heat-page | public-policy | south-florida-case-study | none | not compared |
| miamidade2022-extreme-heat-action-plan | public-policy | south-florida-case-study | none | not compared |
| muse2024-miami-lst-sat | remote-sensing-gis | urban-climatology | none | not compared |
| nws-mfl2024-heat-criteria | public-policy | south-florida-case-study | none | not compared |
| raymond2020-humid-heat-emergence | atmospheric-science | climate-science, risk-and-resilience | raymond2020-humidheat | not compared |
| reid2009-heat-vulnerability-mapping | environmental-justice | risk-and-resilience, south-florida-case-study | reid2009-hvi | not compared |
| rudner2025-florida-agworkers-heat | public-policy | south-florida-case-study | none | not compared |
| rufat2019-social-vulnerability-validity | environmental-justice | risk-and-resilience | rufat2019-validity | not compared |
| schinasi2018-microclimate-meta | remote-sensing-gis | urban-climatology | none | identical |
| schwaab2021-urban-trees-lst | remote-sensing-gis | urban-ecology | schwaab2021-urban-trees-lst-europe | not compared |
| skarha2021-irma-nursing-homes-power | infrastructure | public-policy, risk-and-resilience, south-florida-case-study | skarha2021-irma-power-outage-nh, skarha2021-poweroutage | not compared |
| stone2023-blackouts-mortality | infrastructure | risk-and-resilience | stone2023-blackouts | not compared |
| szantoi2012-miami-tree-cover | environmental-justice | south-florida-case-study | none | not compared |
| tate2012-svi-uncertainty | environmental-justice | risk-and-resilience | tate2012-sovi | not compared |
| taylor2022-climate-gentrification-risk-rent | environmental-justice | south-florida-case-study | none | not compared |
| thomas2020-day-night-heatwaves | atmospheric-science | climate-science | none | not compared |
| thompson2026-wbgt-southeast | atmospheric-science | climate-science | none | not compared |
| toloo2013-hws-systematic-review | public-policy | risk-and-resilience | toloo2013-warning | not compared |
| uejio2024-miami-dade-heat-action-plan | environmental-economics | infrastructure, public-policy, south-florida-case-study | uejio2024-miami-heat-action-plan | differs |
| venter2021-crowdsourced-cuhi | remote-sensing-gis | urban-climatology | none | not compared |
| ziter2019-canopy-impervious | remote-sensing-gis | urban-climatology, urban-ecology | ziter2019-canopy-threshold | not compared |

## Notes for the owner

- The survivor is decided by file name order, not by which record is richest or most careful. Records whose alias ids
  were claimed in the dropped division's claim file still resolve, because claim source ids are remapped.
- Option (a) is done by this list. Choosing between (b) merge-with-longest-findings and (c) fail on divergent
  `x-findings` belongs to the owner; the librarian can reconcile the divergent records in the `_sources/` files once
  a script diff identifies them.

## Appendix: full comparison run by the main session (2026-12-10)

Script: grouped all `docs/research/_sources/*.json` records by DOI (else id) and compared `x-findings` text exactly.
Groups with more than one division record: 61. Identical findings: 21. Differing findings: 40.

| First record id | Division files with differing x-findings |
|---|---|
| `anguelovski2019-green-climate-gentrification` | environmental-justice.json, urban-ecology.json |
| `barreca2016-ac-mortality-decline` | environmental-economics.json, public-policy.json |
| `benmarhnia2016-montreal-hap` | environmental-economics.json, public-policy.json, research-methodology.json |
| `benz2021-surface-heat-race-class` | environmental-justice.json, remote-sensing-gis.json |
| `bhaskaran2013-timeseries` | public-health.json, statistical-methods.json |
| `bobb2014-adaptation` | public-health.json, public-policy.json |
| `bowler2010-greening-sr` | urban-climatology.json, urban-ecology.json |
| `chakraborty2019-lower-income-heat` | environmental-justice.json, remote-sensing-gis.json |
| `chakraborty2022-urban-humidity` | atmospheric-science.json, remote-sensing-gis.json, urban-climatology.json, urban-ecology.json |
| `dosa2020-irma` | risk-and-resilience.json, south-florida-case-study.json |
| `fotheringham1991-maup` | remote-sensing-gis.json, research-methodology.json |
| `gasparrini2010-dlnm` | public-health.json, statistical-methods.json |
| `greenland1989-ecological` | public-health.json, research-methodology.json |
| `gunawardena2017-green-bluespace` | urban-climatology.json, urban-ecology.json |
| `harduarmorano2016-florida-hri` | atmospheric-science.json, public-health.json, south-florida-case-study.json |
| `hess2018-ahmedabad-hap` | environmental-economics.json, public-policy.json |
| `hoffman2020-redlining-heat` | environmental-justice.json, remote-sensing-gis.json, urban-climatology.json |
| `hsu2021-suhi-disparities` | environmental-justice.json, remote-sensing-gis.json |
| `ipcc2023-ar6-wg1-ch11` | climate-science.json, risk-and-resilience.json |
| `ipcc2023-ar6-wg2-ch6-cities` | environmental-economics.json, infrastructure.json |
| `issa2018-irma` | risk-and-resilience.json, south-florida-case-study.json |
| `iungman2023-trees-mortality` | urban-climatology.json, urban-ecology.json |
| `keenan2018-climate-gentrification-miami` | environmental-justice.json, south-florida-case-study.json, urban-ecology.json |
| `kwan2012-ugcop` | remote-sensing-gis.json, research-methodology.json |
| `locke2021-redlining-canopy` | environmental-justice.json, urban-ecology.json |
| `mac2021-florida-agricultural-workers` | environmental-economics.json, public-policy.json, south-florida-case-study.json |
| `macintyre2019-cool-roofs-mortality` | infrastructure.json, public-policy.json |
| `mcallister2022-florida-summer-heat-stress` | atmospheric-science.json, climate-science.json, public-health.json, south-florida-case-study.json |
| `mcdonald2019-tree-cover-value` | environmental-economics.json, urban-ecology.json |
| `mcdonald2021-tree-cover-income` | environmental-justice.json, urban-ecology.json |
| `raymond2020-humid-heat-emergence` | atmospheric-science.json, climate-science.json, risk-and-resilience.json |
| `reid2009-heat-vulnerability-mapping` | environmental-justice.json, risk-and-resilience.json, south-florida-case-study.json |
| `rufat2019-social-vulnerability-validity` | environmental-justice.json, risk-and-resilience.json |
| `schwaab2021-urban-trees-lst` | remote-sensing-gis.json, urban-ecology.json |
| `skarha2021-irma-nursing-homes-power` | infrastructure.json, public-policy.json, risk-and-resilience.json, south-florida-case-study.json |
| `stone2023-blackouts-mortality` | infrastructure.json, risk-and-resilience.json |
| `tate2012-svi-uncertainty` | environmental-justice.json, risk-and-resilience.json |
| `toloo2013-hws-systematic-review` | public-policy.json, risk-and-resilience.json |
| `uejio2024-miami-dade-heat-action-plan` | environmental-economics.json, infrastructure.json, public-policy.json, south-florida-case-study.json |
| `ziter2019-canopy-impervious` | remote-sensing-gis.json, urban-climatology.json, urban-ecology.json |
