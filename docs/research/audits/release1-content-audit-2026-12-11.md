# Release 1 content audit (step 12A)

- **Auditor:** Ingrid, methodology auditor (independent). This is a report only. I edited none of the audited files.
- **Date:** 2026-12-11.
- **Scope (census, not a sample):** every on-screen string in
  - `docs/research/app-content/adaptation/*.json` (7 cards and `_costs.json`);
  - `docs/research/app-content/climate/dashboard.json`;
  - `docs/research/app-content/pages/*.md`. **11 pages exist, not 12:** about, how-it-works, methodology,
    data-sources, research-governance, limitations, changelog, resources, glossary, accessibility, privacy. If a
    twelfth page is intended, it has not been audited;
  - the alert strings A1 to S0 in `docs/research/heat-stress-step10-answers.md` §1.2, with §1.1 and §1.3 where they
    produce on-screen text.
- **Rules applied:**
  - `scientific-uncertainty.md` §§1-6, read in full for this task;
  - `research-governance.md` §§2-4 and §8;
  - `intervention-grades-2026-12-10.md`, including errata 1-3, cross-cutting finding 4, and the contested flags on
    1a and 1b (D2 item 1) and on 5a (Ruling 4, R1);
  - `step10-rulings-2026-12-10.md`: Ruling 2 (HeatRisk and alerts), Ruling 3 ("Certainty of evidence"), Ruling 4
    (R1, R2, R7 and the precondition), Ruling 5 (value card);
  - `claim-provenance-display.md` §§1a-1f, which I accepted with residuals in Ruling 4;
  - `red-team.md` items 1-10;
  - my severity guide in `knowledge/methodology-auditor/methods/claim-audit-procedure.md`.
- **Tracing:** I checked every number in the adaptation cards and `_costs.json` against the `x-findings`,
  `x-geography`, `x-study-design` and `x-limitations` of its `bibliography.json` record. I checked every certainty
  against the audit row named in `grade_ref`. Where I found a discrepancy, it is listed below.

## Verdict counts

| Verdict | Count | Files |
|---|---|---|
| Pass | 0 | none |
| Fix | 13 | cool-roofs, cool-pavements, shade-structures, `_costs`, dashboard, how-it-works, methodology, data-sources, research-governance, changelog (minor only), resources (minor only), glossary (minor only), accessibility (minor only) |
| Block | 8 | tree-canopy, building-efficiency, cooling-centres, heat-warnings, about, limitations, privacy, the alert strings |

**Release verdict: block.** Five release-level blockers (section A) stop any grade or alert text from displaying,
whatever the file edits.

**Certainty check.** Every `certainty` value matches its audit row (1a-1d, 2a-2h, 3a-3b, 4a-4e, 5a-5d, 6a-6b,
7a-7b, 8a-8b, 10). No grade exceeds the rule. Every contested flag that my audit requires is set: 1a, 1b, 1c, 2b, 2f,
3a, 5a, 5b, 5c, 6a and 7a. The defects are in display wording, labels and state vocabulary, not in the grades.

---

## A. Release-level blockers (not owned by the file authors)

| # | Blocker | Rule | Owner | What closes it |
|---|---|---|---|---|
| A1 | My D2 amendment record does not exist. The errata cover 2b, 2d and 9a. The contested flags on 1a and 1b (D2 item 1) and on 5a (R1), and D2 items 2-6, are not yet recorded in `intervention-grades-2026-12-10.md`. My own precondition in Ruling 4 is: "no `grade_ref` mapping and no grade display until my D2 amendment record exists". The cards already carry the intended flags. | gov §3 step 4; Ruling 4 precondition; red-team item 9 | Owner schedules D2; I write it | A dated amendment record. Then I re-check the mapping in section B, X3. |
| A2 | The claim-rule edits are not applied (STATUS item 19): the §3 AC sentence, the source of the "600" figure, and the LST/air wording, plus the proposed §4 rule on heeding warnings. The cards avoid "strongly protects", but the rulebook and QA S8 still license it or mislabel it. how-it-works.md also presents the pending §4 proposal as binding (see that file). | red-team items 2 and 4 | Owner applies; Quinn updates S8 | Owner edits; I re-audit the diff. |
| A3 | D1 is open: the grade and card wording for 1a (AC and individual heat-wave death). STATUS item 6 offers the owner two wordings. The card proposes a third. | gov §4 (the owner decides when the auditor and authors differ) | Owner | D1 decided. The 1a row then uses the chosen wording, shown as contested whatever the grade. |
| A4 | No official heat-safety guidance source is in `bibliography.json`. Every "official guidance" link is null or unsourced: N1, A1, P02 block 4, the 7a, 7b and 8a not-advice lines, About, Limitations item 13, and the Resources heat-safety section. My own fetch of `www.weather.gov` failed: the host did not resolve from this session. | red-team items 1 and 2; claim-provenance §1f slot 4; gov §6 | heat-stress-scientist chooses the page; evidence-librarian verifies it from a session where weather.gov and cdc.gov are allowed | Source records exist and the links point to them. |
| A5 | Every contested row lacks the research director's recorded decision to publish it with both sides shown (`contested_decision_by`, `contested_decision_date`). Affected rows: 1a, 1b, 1c, 2b, 2f, 3a, 5a, 5b, 5c, 6a, 7a. | gov §4; claim-provenance §1a | research-director; the owner where I object (1a, under D1) | Fields filled for each contested row. |

## B. Cross-cutting findings (all seven adaptation cards)

| # | Problem | Rule | Exact fix | Severity |
|---|---|---|---|---|
| X1 | The `certainty` fields mix the chip token with notes: "Very low (erratum 1, 2026-12-10; first recorded as low)", "Low (outcome label corrected by erratum 2 ...)", "Very low, contested", "No evidence", "No outcome evidence (not gradable)", "No outcome evaluation; process evidence only", "Process evidence; not graded as an outcome", and the full 7a, 7b and 10 sentences. The chip shows only a §1d token. | claim-provenance §1d ("Nothing else is shown there"); Ruling 3 | Set `certainty` to the exact token: 2b `Very low`; 2d `Low`; 5c `Very low` (contested flag separate); 5d and 1d `No outcome evaluation found`; 6b and 8b `Process evidence only (not an outcome grade)`; 7a `Low (little or no effect)`; 7b `Low (increase; meaning uncertain)`; 10 `Low (no meaningful benefit)`. Move erratum notes into `grade_supersedes` or a `grade_note` field, and list them on the Changelog. 1d's card adds "Modelled estimates exist (Japan); not a programme evaluation." 5d's card adds "Searched: the Observatory's evidence base, as of 2026-12-10 (audit row 5d). No logged literature search yet." | Major |
| X2 | No row carries its framework label or its study count. | s-u §5 ("the app says which framework produced each grade"); Ruling 3 card line 1 | Add `grade_framework: "GRADE-style, project rule"` and `n_studies` to every evidence row. Card line 1 reads "Certainty that `<outcome>`: `<grade>` (`<n>` studies). GRADE-style, project rule." | Minor |
| X3 | `grade_ref` takes two formats: "2a" (infrastructure and urban-ecology cards) and "intervention-grades-2026-12-10 row 8a" (policy cards). | claim-provenance §1a | Use `intervention-grades-2026-12-10#<row>` everywhere. I audit the mapping after A1 is closed. | Minor |
| X4 | Card-level `display_sentence` merges metrics and grades in one sentence: tree-canopy sentence 2; cool-roofs; cool-pavements; shade-structures; building-efficiency. | claim-provenance §1c ("Different metrics are never merged in one sentence") | Give each evidence row its own audited `display_sentence`: one metric, one grade, contested flag if set. If a card summary is kept, write one sentence per metric. Proposed texts are in the file sections. | Major |
| X5 | The time label is missing on these effect numbers: 2a, 2c, 2d (Knight), 2h (Choi, McDonald); 4a, 4c, 4d, 4e; 5a (Taha), 5b; 3a (year), 3b; 1a, 1d; Williams (year). | s-u §1 (five labels on every number) | Add the study period or year from the record. If none is recorded, write "study period not stated in the project record". | Major |
| X6 | The measured/modelled token for 2h is prose, not the token. | claim-provenance §1d (F4: 2h shows `Mixed`) | `measured_or_modelled_token: "Mixed"`, with the existing prose kept for the panel. | Minor |

---

## C. Per-file findings

### C1. `adaptation/tree-canopy.json`: **block**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| T1 | tradeoffs "Displacement and equity" | "Rising housing costs after greening can displace the people it was meant to help" is a causal chain. The cited records do not measure it. [rigolon2019-green-gentrification-parks] reports that park function and location *predicted* tract gentrification (observational, 10 US cities, no Florida city), with displacement not measured. [keenan2018-climate-gentrification-miami] is about elevation, flood risk and property prices: "flood/sea-level rise, not heat"; "property prices not displacement per se". It does not support a greening claim. | s-u §2 (association vs causation); severity guide (causal claim from associational evidence on screen); gov §6 (findings only from text read) | Replace with: "Greening is not equity-neutral. In 10 US cities, new parks of some types and locations (greenways, sites near downtown) were associated with later gentrification of nearby tracts; displacement itself was not measured, and no Florida city was included [rigolon2019-green-gentrification-parks]. Tree canopy is unequally distributed by income in US urbanized areas [mcdonald2021-tree-cover-income]." Remove [keenan2018-climate-gentrification-miami] from this item. | **Blocking** |
| T2 | summary_plain and the same tradeoff: "see the displacement-risk layer", "Read every greening opportunity map beside the displacement-risk layer" | Release 1 has no displacement-risk layer (data-sources.md lists none; page-specs gives only a rule). The text points readers to something that does not exist. | gov §8 (the rule, not a fact); accuracy | summary_plain: "Greening has been associated with gentrification in other US cities; this release has no displacement-risk layer." Tradeoff: "No greening opportunity map or displacement-risk layer is in this release. When one is added, it will be shown beside displacement-risk context." | Major |
| T3 | 2h effect, Iungman | "prevent about 2,644 summer deaths" uses a causal verb for a modelled figure. The 95% CI 2,444-2,824 is in `_sources/urban-ecology.json` but was dropped from `bibliography.json` by the D21 merge, so the on-screen number does not trace to the bibliography. | s-u §4 (N trees prevent Z deaths); gov §2 (modelled tag); traceability | "Modelled scenario, not observed: a health impact model estimated that raising tree cover to 30% would cool 93 European cities by a mean 0.4 °C, with about 2,644 fewer summer deaths (1.84%; 95% CI 2,444-2,824), summer 2015 [iungman2023-trees-mortality]. It does not describe South Florida." Evidence-librarian restores the CI to the bibliography record (D21). | Major |
| T4 | 2h effect, McDonald 2019 | "245-346 deaths avoided per year" is not attributed to the model. | s-u §2 (modelled vs measured) | "A model estimated that existing tree cover avoids 245-346 deaths a year across 97 US cities (period not stated in the project record; interval not reported) [mcdonald2019-tree-cover-value]." | Minor |
| T5 | display_sentence, sentence 2 | It merges 2b, 2g and 2h, and it omits 2b's contested flag. | X4; gov §4 | "Certainty of evidence for the size of daytime surface cooling in South Florida: very low, contested (other climates; studies disagree)." "For relief of humid heat (heat index): very low." "For heat deaths: very low (mixed measured and modelled evidence; no study here)." Each sentence ends "GRADE-style, project rule." | Major |
| T6 | 2d sources | [meili2021-tree-effects-partition] (modelled) sits in the source list of a measured row. | claim-provenance §1d (F4) | Keep it in the panel's modelled block, marked "not used to set the grade". | Minor |
| T7 | `costs: []` vs `_costs.json` | `_costs.json` lists a tree-debris cost for this card; the card lists none. | consistency | Decide which file renders. If the cost shows, it carries `_costs` `required_label` and `limits` verbatim. | Minor |

Grades 2a-2h match the audit. The 2a numbers match the records (0.063 °C per 1%; 0.25 °C per 10%; 2-4 times). So do
2c (0.007 °C per 1%; 0.04 °C per 10%), 2d (0.8 °C; 3.5 °C), 2g (one sixth), 2h Choi (RR and CIs), and the Hilbert and
Duryea figures.

### C2. `adaptation/cool-roofs.json`: **fix**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| R1 | display_sentence | It merges 4a with 4b, 4d and 4e. | X4 | Row 4a: "Reflective roofs lowered roof surface temperature by about 1.4-4.7 °C in a review that mixes measured and simulated studies (global; period and interval not reported). Certainty of evidence: low. GRADE-style, project rule." Rows 4b, 4d and 4e each get their own sentence (very low; 4d and 4e marked "modelled"). | Major |
| R2 | all effects | Units are written "C", not "°C". | s-u §1 (metric and units) | Use "°C" throughout (also in shade-structures, cool-pavements and building-efficiency). | Minor |
| R3 | 4e effect | "City-wide cool roofs offset about 18% ..." puts the modelled result first. | s-u §2 | Lead with "In a simulation of the West Midlands, UK, ...". | Minor |

The numbers match the records: 1.4-4.7 °C; 14% and 22%; 0.2-0.6 °C per 0.10 albedo; 0.5 °C; 18% and 7%; over half
from commercial and industrial roofs; the heating penalty in cool climates.

### C3. `adaptation/cool-pavements.json`: **fix**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| P1 | display_sentence | It shows the 5a surface result without its contested flag, and it merges the two studies into "2.6-6 C". | gov §4; R1; claim-provenance §1c (split merged estimators) | "Reflective pavement coatings lowered pavement surface temperature by 4-6 °C in one Los Angeles field study (one summer day) and by 2.6-4.9 °C in another (intervals not reported). Certainty of evidence: low, contested (two studies in one area; possible conflict of interest in one). GRADE-style, project rule." MRT (5c) and health (5d) get separate sentences. | Major |
| P2 | 5d certainty "No evidence" | Not a §1d state. | claim-provenance §1d, F3 | `No outcome evaluation found`, with the 5d card text (X1). | Major (in X1) |
| P3 | tradeoff 2 | "Modelling studies pool roofs and pavements". The record says "reflective coatings/materials". | gov §6 | "Modelling studies of reflective coatings and materials (roofs and pavements not separated in the record) report about 0.2-0.6 °C ..." | Minor |

The 5c two-position display is correct (governance §4). The figures match the records: +118 and +168 W/m²; about 4 °C;
-0.9 to -1.3 °C.

### C4. `adaptation/shade-structures.json`: **fix**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| S1 | display_sentence | The 3a contested flag is missing. It also calls PET "the radiant heat index". PET is a derived thermal index, not a radiant measure. | gov §4; cross-cutting finding 4; s-u §1 (metric) | "At Phoenix bus stops, shade lowered PET (a thermal index derived from measured inputs) by 19 °C on average over one summer; interval not reported. Certainty of evidence: low, contested (one city, one summer, hot-dry climate). GRADE-style, project rule. The size is very low certainty for South Florida." Rider health (3b) gets a separate sentence. | Major |
| S2 | 3a outcome "Radiant heat load at the stop" | The outcome label omits PET. | audit row 3a ("Radiant load / PET") | "Radiant load and thermal index (PET) at the stop". | Minor |

The figures match the records: 19 °C; the vegetated awning; skin-burn thresholds; 2,271 stops; 1.6% vs 1.7%.

### C5. `adaptation/building-efficiency.json`: **block**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| B1 | row 1a and display_sentence | The grade and wording are under owner decision D1 (A3). The display sentence omits the 1a contested flag. It shows OR 0.23 with no time label and without the confounding caveat that sits in the row. | gov §4; D1; s-u §1 | After D1: "Working home air conditioning was associated with lower odds of heat-wave death in a meta-analysis of 6 case-control studies, mostly from the USA and Europe (odds ratio 0.23; interval and study years not in the project record). Confounding by health and wealth may explain much of this. Certainty of evidence: `<D1 grade>`, contested (evidence from other climates). GRADE-style, project rule." | **Blocking** (until D1) |
| B2 | summary_plain "fans do not protect people when the air is hotter than 35 C" | It states as fact what the audit grades as low certainty, for one outcome (core temperature). "Protect" is broader. Audit row 10: "The app must not present it as a high-certainty finding." | s-u §2 (wording no stronger than the grade); audit row 10 | "Above 35 °C air temperature, fans gave no meaningful core-temperature benefit in laboratory and field studies (low certainty); the precautionary advice not to rely on a fan in that heat stands." | Major |
| B3 | tradeoff 1, Skarha | It says "interval not reported in the project record". The record gives OR 1.25 (95% CI 1.05-1.48) for death within 7 days. | s-u §1 (uncertainty label); gov §6 | "Measured: Florida nursing-home residents whose homes lost power after Hurricane Irma had higher odds of death within 7 days (OR 1.25, 95% CI 1.05-1.48) [skarha2021-irma-nursing-homes-power]." | Major |
| B4 | 1d effect "AC averted about 36-47% of heat deaths" | Causal verb for a modelled estimate. | s-u §2 | "A model estimated that AC use averted about 36-47% of heat-related deaths in seven Japanese cities ..." | Minor |
| B5 | tradeoff 6, Baniassadi | "newer codes help in extreme heat but not in moderate weather". The record says newer codes "reduce comfort under moderate weather". | gov §6 | "... newer building codes performed better in extreme heat but reduced comfort in moderate weather (modelled, eight US cities)". | Minor |
| B6 | summary_plain sentence 1 | The 1a contested flag is missing. | gov §4 | Add "(low certainty, contested)", or the D1 grade. | Major |

### C6. `adaptation/cooling-centres.json`: **block**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| C1 | `official_guidance_link: null` | Slot 4 of the not-advice line ("For what to do in a heat wave, see [official guidance]") is missing. | red-team item 2; claim-provenance §1f | Link from A4. | **Blocking** |
| C2 | `what_was_evaluated_not_advice` | Factually wrong for 8a. "This result is about a programme, averaged over many people" and "We found no study in this library that tests that [going to a cool place]" contradict the card's own `uncertainty` field and audit 8a. The only outcome evidence is individual-level: visiting any cool place, OR 0.34, 6 case-control studies [bouchama2007-prognostic]. It also lacks the slot structure (intervention, population, outcome). | claim-provenance §1f; gov §6 | "What was evaluated: no cooling-centre programme. The only outcome evidence compares people who visited any cool place with people who did not (6 case-control studies, mostly USA and Europe). It is very low certainty because people well enough to go out are also less likely to die. A very low certainty result does not mean that going to a cooling site fails to help the person who does it. This is not advice. For what to do in a heat wave, see [official guidance]." | Major |
| C3 | display_sentence | "No study here measured ... (very low certainty)" leaves unclear what the grade applies to. | Ruling 3 | "Certainty of evidence that cooling-centre programmes change deaths or illness: very low (indirect evidence only; no study here evaluated a cooling-centre programme). GRADE-style, project rule. That is a gap in the studies, not a finding that they do not help." | Major |
| C4 | uncertainty "the interval is not shown here" | The record has no interval. | s-u §1 | "interval not in the project record". | Minor |

Process figures match the records: about a third within 0.5 mile, New York State outside NYC; four-city interviews;
the Heat Season dates.

### C7. `adaptation/heat-warnings.json`: **block**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| W1 | `official_guidance_link: null` | Slot 4 is missing on the 7a and 7b cards. | red-team item 2; claim-provenance §1f | Link from A4. | **Blocking** |
| W2 | `what_was_evaluated_not_advice` | One shared line serves 7a and 7b. It names neither the population nor the outcome. | claim-provenance §1f (slots 1-3 per row) | 7a: "What was evaluated: whether days with an NWS heat alert (2,817 US counties, 2006-2016) had fewer deaths among Medicare adults aged 65 and over than matched days without an alert. It did not test whether acting on an alert protects the person who acts. This is not advice. For what to do in a heat wave, see [official guidance]." 7b: the same, with the outcome "hospital admissions for heat stroke and for fluid and electrolyte disorders" and "More admissions may reflect people seeking care." | Major |
| W3 | 7a contested_reason, Philadelphia | "estimated about 2.6 fewer deaths per warning day" is unlabelled as a non-effect. This is the R2 issue again. | s-u §2, §4 (warnings reduce deaths); Ruling 4 R2 | "The authors of an earlier Philadelphia study (1995-98) estimated about 2.6 fewer deaths per warning day from a regression with a trend-line counterfactual; interval not in the project record. Single city, no control group: the Observatory does not treat this as an effect estimate, and the audit rates it at serious risk of bias [ebi2004-philadelphia-hhws]." | Major |
| W4 | display_sentence | The 7a contested flag and the framework are missing. | gov §4; X2 | "Certainty of evidence: low that issuing heat alerts made little or no difference to deaths among US adults 65 and over (2,817 counties, 2006-2016); very low for any claim of benefit; contested. GRADE-style, project rule. Not studied here: whether acting on an alert protects you." | Major |
| W5 | uncertainty, 7b RRs | The field shows RR 1.094 and 1.040 while saying they "are not displayed as effects". | s-u §1 | Either delete the numbers, or label them: "RR 1.094 (heat stroke) and 1.040 (fluid and electrolyte disorders), alert vs matched days, Medicare 65+, 2006-2016; intervals not in the project record; meaning uncertain." | Minor |
| W6 | tradeoff 1 "Reviews report ... was a barrier" | There is one review, and its record says "a concern". | gov §6 | "One systematic review reports that the cost of protective actions, such as running air conditioning, was a concern for people on low incomes [toloo2013-hws-systematic-review]." | Minor |

The 7a RR and CI match the record. The NWS Miami dates match [nws-mfl2024-heat-criteria]. The 6a row correctly
shows no Ahmedabad effect (R2 closed by omission).

### C8. `adaptation/_costs.json`: **fix**

The single cost passes: $21.50 per cubic yard and 488 cubic yards per street mile match
[staudhammer2009-florida-hurricane-debris], with price year, place and "not adjusted" as the record says. Nothing is
converted or inflated, and no payback is claimed. No cost of heat is presented as observed (s-u §4).

| # | Location | Problem | Exact fix | Sev. |
|---|---|---|---|---|
| K1 | heat-warnings reason "Kalkstein et al. 2004 record" | The record's first author is Ebi. | "[ebi2004-philadelphia-hhws] says only that costs are small relative to the value of life, with no figure". | Minor |
| K2 | tree-canopy reason, McDonald 2024 | The cost-versus-benefit statement is modelled; the label is missing. | Add "(modelled; costs generalised, per the record)". | Minor |

### C9. `climate/dashboard.json`: **fix**

This specification follows Ruling 2 exactly: HeatRisk has a `Forecast` chip and the `experimental` badge; the alert
strip has no chip and no hazard value; there is no ninth data type. Every projection and hot-night number is gated
behind S-unpublished, and single-run values are banned from the dashboard. The station caveat matches
[mcallister2022-florida-summer-heat-stress] and §3.

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| D1 | `no_attribution_line`; P03 b5 caveat | "No attribution study ... is on record [philip2020-attribution-protocol]" cites a protocol paper for an absence. | gov §6 | "No attribution study of a South Florida heat event is in this library (no logged search). Attribution needs a defined method [philip2020-attribution-protocol]." | Minor |
| D2 | P04 unpublished `why` | "one model run with no scenario choice" goes beyond the record, which says the scenario is "not confirmed". | gov §6 | "one model run whose scenario is not confirmed and which accepted no dates after 2050 [openmeteo-climate-api]". | Minor |
| D3 | P03 b4 "about 31 km" vs data-sources "about 25 km" | The two pages disagree on ERA5 resolution. | consistency | Use "about 31 km [hersbach2020-era5]" on both pages, or state that the two figures describe different grids. | Minor |

### C10. Alert strings (`heat-stress-step10-answers.md` §1.2): **block**

| # | String | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| L1 | A1-w, A1-a, A1-x | The fallback text is attributed to NWS "(search summary)" but was never read on an NWS page. A quotation attributed to an official issuer cannot be traced. | gov §6; severity guide (untraceable) | Until [weather.gov/safety/heat-ww] is a verified record and the text is quoted verbatim from it, use A1-o's line: "Open the official alert for what to do." | **Blocking** |
| L2 | N1 line 2 (advice sentence and the 911 clause), link "NWS heat safety guidance"; A1 link "NWS heat safety" | The advice and the link are unsourced (A4). The 911 clause awaits the clinical check the author requested. | red-team item 1; gov §6 | Take the advice sentence from the official page once read and cited. environmental-epidemiologist approves the 911 clause. Link to the verified record. | **Blocking** |
| L3 | N1 sentence 1 "Heat can harm people before an alert is issued" | Passes. The records support the direction: [clement2023-miami-hyperlocal] (sensor sites often over the advisory threshold with few advisories), [hondula2022-nws-heat-alerts] (south Florida under-issued relative to climatology), and [nws-mfl2024-heat-criteria] (impacts at lower heat index). | none | In the Help text, also cite [nws-mfl2024-heat-criteria]. | Minor |
| L4 | §1.1 criteria on Help pages | Policy facts need dates. | s-u §3 (dated policy facts) | Where shown: "experimental criteria per a 2024 NWS Miami notice; current status not verified". | Minor |

C1-C3, T1-T3 and S0 pass. None says "none" without its second line, and none implies safety.

### C11. `pages/about.md`: **block**

| # | Location | Problem | Exact fix | Sev. |
|---|---|---|---|---|
| AB1 | "What this is not", bullet 2 | A "[WORDING pending ...]" placeholder sits in the life-safety line. | Use the audited N1 sentence 1 plus the A4 link. | **Blocking** (red-team item 1) |
| AB2 | Worked example, Uncertainty | It gives only "retrieval error at urban sites not quantified". Ruling 5 requires two statements. | "Sampling: `<interval or 'not quantified'>` (`<n>` clear-sky dates). Retrieval accuracy: RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7); error over urban and humid-subtropical surfaces not quantified [malakar2018-landsat-lst]. A sensor-validation figure, not an interval for this tract." | Minor |

### C12. `pages/how-it-works.md`: **fix**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| H1 | Refusal table, cooling centres and warnings row: "No study in this library shows that" | False. [ebi2004-philadelphia-hhws] and [benmarhnia2016-montreal-hap] report fewer deaths. The point is their certainty, not their absence. | gov §6; audit rows 6a, 7a, 8a | "The evidence is low or very low certainty. The best US study of heat alerts found little or no difference in deaths among adults 65 and over; earlier single-city studies that reported fewer deaths have weaker designs; no outcome evaluation of a Miami-Dade programme was found." | Major |
| H2 | Intro to the table: "These come from the project's binding rules (§4)" | The heeding-warnings row is a pending proposal (A2), and the ranking row is a ruling. Neither is in §4. | accuracy | "These come from the project's binding rules (scientific-uncertainty.md §4) and from audit rulings. The row on heeding warnings is a proposed rule awaiting the project owner." | Major |
| H3 | "What review means here": "goes to the project owner" | Governance §4 gives the research director the first decision. | gov §4 | "... the item is marked contested. The research director decides whether it is shown with both positions; if the auditor still objects, or the finding is the research director's own, the project owner decides." | Minor |

### C13. `pages/methodology.md`: **fix**

| # | Location | Problem | Exact fix | Sev. |
|---|---|---|---|---|
| M1 | §10 "It follows the GRADE approach [guyatt2008-grade]" | Overstated. This is a project rule, not GRADE. Ruling 3's framework label applies. | "It is a GRADE-style rule written for this project, adapted from the GRADE approach [guyatt2008-grade]; it is not an official GRADE assessment." | Major |
| M2 | §4 "only that summer LST is a weak guide" | "Not significantly correlated, few stations" does not establish "weak" (red-team item 4c, D19). | "... it shows that, in this study, summer LST did not track summer station air temperature, so the layer cannot stand in for the air temperature people feel." | Minor |
| M3 | §11 contested triggers | The fourth trigger is missing: the auditor flags overreach and the author disputes it. | Add it. | Minor |

### C14. `pages/data-sources.md`: **fix**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| DS1 | NWS limits: criteria by county | Current status is not stated. dashboard.json requires "post-2024 status is unverified". | s-u §3 (dated policy facts) | "... per a 2024 NWS Miami notice; whether these criteria are still in force has not been verified [nws-mfl2024-heat-criteria]." | Major |
| DS2 | "Product names changed in 2025 ('Excessive Heat' became 'Extreme Heat')" | Sourced only to an internal file. The heat-stress scientist could not confirm it on an NWS page. | s-u §3; gov §6 | Either cite a verified NWS record, or write "reported to have changed in 2025; not yet confirmed on an NWS page". | Major |
| DS3 | ERA5 "about 25 km" | Disagrees with dashboard D3. | consistency | As D3. | Minor |

### C15. `pages/research-governance.md`: **fix (minor)**

| # | Location | Problem | Exact fix | Sev. |
|---|---|---|---|---|
| G1 | Independence: "from the protected main version" | `main` is not yet protected (decision D, stated on this same page). | "from the main branch's version of the script". | Minor |
| G2 | Ethics: "Maps of greening or cooling opportunities are shown beside ... displacement risk" | Release 1 has neither, so the sentence reads as a present fact. | "When maps of greening or cooling opportunities are added, they must be shown beside displacement-risk context. Release 1 has neither." | Minor |

### C16. `pages/limitations.md`: **block**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| LI1 | Item 13 | A "[WORDING pending ...]" placeholder. | red-team item 1 | As AB1. | **Blocking** |
| LI2 | Item 15: "that question has not been tested in this library" | False for cool places, the same error as C2. | gov §6 | "... The only individual-level evidence (people who visited any cool place, 6 case-control studies) is very low certainty, because healthier people are more able to go out. No study here tests heeding a warning." | Major |
| LI3 | Item 6: "the temperature at which harm rises differs by place" | No citation. | gov §6 | Cite the source that research-gaps.md Tier 1 gap 2 relies on, or delete the clause. | Minor |

### C17. `pages/changelog.md`: **fix (minor)**

- CH1: "Surface heat exposure by population group" uses "exposure" for LST, while D11 is open (red-team near-miss).
  Replace with "Surface temperature by population group". Minor.

### C18. `pages/resources.md`: **fix (minor)**

- RS1: Remove the bracketed note about the MCP API links ("The research team has not opened or reviewed these two
  pages ...") from the public page. The owner confirms the descriptions, and the security engineer reviews both
  external links before they ship. This is not a scientific finding; I flag it for the owner. Minor.

### C19. `pages/glossary.md`: **fix (minor)**

| # | Location | Problem | Exact fix | Sev. |
|---|---|---|---|---|
| GL1 | Wet-bulb: "found lower limits" | [vecellio2022-psu-heat] measured the point where core temperature began to rise, not a survival limit. | "... a laboratory study of young, healthy adults found that core temperature began to rise at wet-bulb temperatures below 35 °C, at different values in humid and dry conditions [vecellio2022-psu-heat]." | Minor |
| GL2 | Contested finding | The fourth trigger is missing. | As M3. | Minor |
| GL3 | Minimum mortality temperature: "It differs by place" | No citation. | Cite a record, or keep only the definition. | Minor |

### C20. `pages/accessibility.md`: **fix (minor)**

- AC1: "Every map has a table with the same data, and a written summary above it" is untested, against the page's own
  rule. Use "Every map is designed to have ... (not yet tested)". Minor. Quinn fills the placeholders.

### C21. `pages/privacy.md`: **block**

| # | Location | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| PV1 | Whole page | A stub, blocked on owner decision 13. | red-team item 10 | Do not ship until decision 13 is made and Vera and Nico supply the facts. | **Blocking** |
| PV2 | Bold: "The Observatory does not store the places you type." | Stated as fact, but its own status is "design commitment; not yet tested", and request logs are unverified. | red-team item 10, fix 4 | "**The Observatory is designed not to store the places you type** (design commitment; not yet tested)." | Major |

---

## D. What passes without change

The tree-canopy `does_not_say` list and its LST/air separation pass. So do the 5c two-position display, the 1c
three-position display, the 2b two-position reason, the heat-warnings `does_not_say` list, and the methodology and
limitations treatment of LST, rankings, suppression and composite indices. No file presents LST as air temperature,
attributes 2024 heat to climate change, presents 40% canopy as a threshold, treats a composite index as a probability,
shows a single-model projection, presents a global attributable fraction locally, or presents Florida heat costs as
observed.

## E. Sample method and seed

Not applicable. This audit is a census of every on-screen string in the listed files, so no sample was drawn and no
seed was used. The step-14 scientific gate still needs labels on every layer and chart, checked against a real release
manifest (none exists yet), and its random 30 drawn with
`knowledge/methodology-auditor/examples/release_gate_sample.py`. The seed policy is still my open question 4 for the
owner.

## F. What I could not verify

- **Official guidance.** `www.weather.gov` did not resolve from my session, so I could not check the NWS fallback text
  (L1) or any guidance page.
- **Full texts.** Every reading is at abstract or record level. I re-checked numbers against `bibliography.json`
  records, not against the papers.
- **Climate caveats.** I did not trace these dashboard citations beyond their use: [hawkins2009-uncertainty],
  [deser2010-internal-variability], [riahi2017-ssps], [thrasher2022-nex-gddp-cmip6], [ipcc2023-ar6-wg1-ch4],
  [hausfather2022-hot-models].
- **Other gaps.** I did not read `docs/research/warnings-cooling-wording-proposal.md`. I did not check the GitHub or
  MCP URLs.
- **Untrusted content.** None of the files read contained instructions addressed to an agent.
