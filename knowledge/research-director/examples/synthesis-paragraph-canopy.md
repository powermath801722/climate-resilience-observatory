# Example synthesis paragraph (illustrative): does tree canopy cool South Florida, and on which metric?

Status: illustrative model output for `literature-review.md`. Grades come from
`docs/research/audits/intervention-grades-2026-12-10.md` (rows 2a-2g), framework "GRADE-style, project rule". Every number
carries metric, data type, place and scale, time, and uncertainty; where a source record gives no period or interval, the
paragraph says so rather than inventing one.

---

**Canopy and heat: clearest on surfaces, weak in the air, untested in humid heat here.**
Across three multi-city analyses (overlap of city samples not checked), more tree cover goes with lower daytime land
surface temperature (LST): in 293 European cities, tree-covered pixels were 0-4 K cooler than continuous urban fabric in
Southern Europe and 8-12 K cooler in Central Europe (metric: LST; data type: satellite retrieval; scale: urban
land-cover classes; period and interval: not recorded in our source record) [schwaab2021-urban-trees-lst]; across 510
cities the mean daytime gradient was about 0.063 °C of LST per 1% tree cover (cross-sectional regression; period and
interval not recorded) [yang2022-global-tree-cooling-efficiency]; across 229 cities, 10% more tree cover was associated
with 0.25 °C lower daytime LST (machine-learning attribution; period and interval not recorded)
[yu2025-tree-cooling-229-cities]. Certainty that more canopy is associated with lower daytime LST is **moderate** (audit
2a; measured; Europe and global), but certainty about how many degrees of LST a given canopy gain would mean in South
Florida is **very low** (audit 2b, erratum 1), because the studies disagree on whether humid or dry cities cool more per
unit canopy (table below) and tropical cities are under-represented. Air temperature is a different question: in one
temperate city, daytime air temperature was lower where canopy was higher (a non-linear association), most above about
40% cover at 60-90 m (metric: air temperature, sensor height not recorded; data type: bicycle traverses; place: Madison, Wisconsin; one summer; interval not recorded), while at night
canopy effects were limited and impervious surface drove warming [ziter2019-canopy-impervious]; certainty is **low** for
daytime air cooling (audit 2d) and **very low** for night-time air cooling (audit 2e) and for any 40% threshold (audit
2f). For heat index, the metric that combines temperature and humidity, the only multi-city evidence comes from about
600 European clusters in the 2019 heatwave, where vegetation's association with heat index was about one sixth of its
association with surface temperature (crowdsourced stations; interval not recorded) [chakraborty2022-urban-humidity];
certainty for humid subtropical cities is **very low** (audit 2g). Locally, summer LST in Miami-Dade was not
significantly correlated with station air temperature over 2013-2022 (Landsat 8 retrievals at the late-morning overpass
vs weather stations) [muse2024-miami-lst-sat], so surface-cooling results cannot stand in for the heat residents feel.
All of this is association across places; none of it is a measured effect of planting trees in the three pilot counties,
and none of it describes any resident's exposure.

| Question | Position A | Position B | Likely reason | What would settle it here |
|---|---|---|---|---|
| Do trees cool more (per unit canopy, LST) in dry or humid cities? | Higher cooling efficiency in hot, dry cities (vapour pressure deficit) [yang2022-global-tree-cooling-efficiency] | Highest daytime cooling efficiency in humid regions [yu2025-tree-cooling-229-cities] | Different city samples, models (regression vs machine learning) and climate classes; both LST | Paired canopy, LST, air temperature and heat index by tract and season in the three counties (gap 1 and 3) |

---

Why this passes the claim rules (author's check): LST is always named and never called air temperature; "associated"
and "goes with" are used, never "reduces" or "causes"; each grade states measured or modelled, place and framework; the
humid-vs-dry disagreement is shown as two positions without a winner; no tree-planting scenario is stated (MAY NOT §4);
the 40% figure is not presented as a threshold for South Florida; the closing sentence blocks individual inference.
Remaining gap the auditor should check: intervals and periods are "not recorded" because only abstracts were read.

Corrected 2026-12-10 (auditor's report-template re-check, residual R3): 2b changed from low to very low (audit erratum 1);
"2 m" removed from the Ziter metric, whose record gives no sensor height (audit erratum 2); "fell non-linearly with
canopy" reworded as an association. Nothing else changed.
