# Wording proposal: heat warnings and cooling centres (adaptation lab)

- **Author:** Amara (policy-programme-researcher). **Date:** 2026-12-10. **Status:** proposal, ready for review. Nothing here is published. A human publishes.
- **Answers:** red-team item 2 (`docs/research/audits/red-team.md`): population-level evidence on heat warnings and cooling centres could be read as "ignore warnings, skip cooling sites".
- **Grades quoted from:** `docs/research/audits/intervention-grades-2026-12-10.md`, rows 7a, 7b, 8a, 8b (GRADE-style, project rule). I did not regrade anything. Every reading below is abstract-level, as the audit says.
- **Chip vocabulary from:** `docs/product/claim-provenance-display.md` section 1d.
- **Not covered:** the "No active alerts" strip (red-team item 1) belongs to the heat-stress scientist. HW-10 below says how the two pieces of wording must fit together.

## 1. The problem in one paragraph

Audit row 7a grades one question: does **issuing** a heat alert change deaths among US adults 65+? Row 8a grades another: do **cooling-centre programmes** change deaths or illness? Neither row grades a third question: does **a person who acts** on a warning, or goes to a cool place, do better than one who does not? A low-certainty or null answer to the first two says almost nothing about the third. A reader can still slide from "alerts made little difference" to "so I need not act on one". The card must stop that slide without overclaiming the other way (claim rules section 4 still forbid "cooling centres or heat warnings reduce deaths").

The two rows are also different kinds of result, and the wording must not merge them:

| | Row 7a, warnings | Row 8a, cooling centres |
|---|---|---|
| What the evidence is | A measured, fairly precise estimate close to no difference: RR 1.005 (95% CI 0.997-1.013) [weinberger2021-heat-alerts-medicare] | No study of the programme against deaths or illness. Only indirect evidence ("visiting cool places", OR 0.34) [bouchama2007-prognostic] |
| What the grade says | **Low** certainty of **little or no** difference in deaths, US adults 65+. **Very low** for any claim of benefit | **Very low**: indirect and confounded |
| Plain meaning | "We looked, and on average saw no difference" | "We have not looked at this directly" |
| Common wrong reading | "Warnings don't work" | "Cooling centres don't work" or "there is nothing to say" |

## 2. Why a population result is silent on individual action

This is my reading of the study designs in the records. It is interpretation, not a finding, and the card labels it that way. Theo should check the estimand statement.

1. **What 7a compares.** Alert days against matched days without an alert, in 2,817 counties, 2006-2016, Medicare adults 65+ [weinberger2021-heat-alerts-medicare]. The contrast is "an alert was issued", averaged over everyone in the county. It resembles an intention-to-treat comparison: it mixes people who acted with people who did not.
2. **The extra effect of the alert only.** Matched days are also hot. If people protect themselves on hot days whether or not an alert is out, the comparison cannot show the value of that protection.
3. **Whether the alert changes behaviour.** In the systematic review, eight of 15 studies found that having a warning system did not by itself change behaviour, and the cost of acting (for example running AC) was a barrier for poorer people [toloo2013-hws-systematic-review]. A null on "issue the alert" can therefore arise because the alert did not lead to action. That says nothing on whether action helps.
4. **Bundling and matching.** Alerts come with other actions, and only 54.6% of alert days could be matched [weinberger2021-heat-alerts-medicare]. The record does not report who acted.
5. **Scope.** Adults 65+ only. The alerts studied pre-date Miami-Dade's lowered experimental criteria (in place since 2023) and Broward's (from 1 July 2024) [nws-mfl2024-heat-criteria]. The audit records this as moderate indirectness.

For 8a the point is simpler. No programme evaluation exists, so a silent record cannot be read as an answer.

## 3. On-screen wording

Strings carry ids (HW = heat warnings, CC = cooling centres, FX = fixed shared text) so the UX designer, QA and the auditor can refer to them. All are proposed display sentences and need Ingrid's audit before they publish (claim-provenance 1b). Reading level is aimed at plain language. `[LINK]` means a source I could not supply (section 7, item 3).

### 3.1 Fixed shared block (FX), shown on every 7a, 7b and 8a card

Place it directly under the chip and the status line, always visible, never collapsed (scientific-uncertainty section 6: evidence quality next to the claim, not in a footnote).

- **FX-1 (heading):** "What this result does and does not tell you"
- **FX-2:** "This result is about a programme, averaged over many people. It is not a test of whether protecting yourself works."
- **FX-3:** "A low-certainty or 'little or no effect' result for a programme does not mean that heeding a warning or using a cooling site fails to help the person who does it. Nobody has tested that here."
- **FX-4:** "This page is not advice. It does not know your health, your home or where you are. For what to do in hot weather, use official guidance: [LINK]."

"Nobody has tested that here" is too strong if read as "nobody anywhere". Use the narrower form if the auditor prefers: "We found no study in this library that tests that." I recommend the narrower form (FX-3b) because it is true as of 2026-12-10 and still tells the reader it is open.

- **FX-3b:** "...fails to help the person who does it. We found no study in this library that tests that, so this page gives no grade for it."

### 3.2 Heat warnings card (P15 `/adapt/heat-warnings`; audit rows 7a, 7b)

**Chip (7a):** `Low (little or no effect)` with the first-token rules in claim-provenance 1d. Measured. USA nationwide; Philadelphia. The card adds the two qualifiers the audit requires.

- **HW-1 (status line, replaces "no evidence of reduced deaths shown"):** "Studied: whether issuing heat alerts changes deaths. Not studied here: whether acting on an alert protects you."
- **HW-2 (graded question):** "Certainty that issuing National Weather Service heat alerts lowers deaths among US adults 65 and over: low that it makes little or no difference; very low for any benefit. GRADE-style, project rule."
- **HW-3 (what was studied):** "The best study here compared days with an alert against matched days without one. It covered 2,817 US counties from 2006 to 2016 and Medicare adults aged 65 and over [weinberger2021-heat-alerts-medicare]."
- **HW-4 (result):** "Deaths were not lower on alert days: relative risk 1.005 (95% interval 0.997 to 1.013). Only 54.6% of alert days could be matched, and alerts come with other actions, so the study cannot separate them."
- **HW-5 (second position, contested under governance section 4):** "An earlier single-city study estimated about 2.6 fewer deaths per warning day in Philadelphia, 1995-98 [ebi2004-philadelphia-hhws]. It compared against a past trend line and could be confounded by how severe each heat wave was, so the audit gives it less weight. Reviews of warning systems find the evidence limited, with mostly before-and-after designs [toloo2013-hws-systematic-review]."
- **HW-6 (hospital admissions, row 7b):** "On alert days there were more admissions for heat stroke (RR 1.094) and for fluid and electrolyte disorders (RR 1.040) [weinberger2021-heat-alerts-medicare]. This may reflect people seeking care. Its meaning is uncertain. It is not evidence that alerts cause illness."
- **HW-7 (why a null can arise, labelled as our reading):** "Our reading, not a finding of the study: an alert-day comparison can show little difference if the alert does not change what people do, or if many people already protect themselves on hot days with or without an alert. Reviews found that having a warning system often did not by itself change behaviour, and that the cost of acting was a barrier for people on low incomes [toloo2013-hws-systematic-review]."
- **HW-8 (place and climate, as in the audit):** "Evidence: USA (all regions, including Florida counties) and Philadelphia. These alerts used older criteria. Miami-Dade has used lower experimental criteria since 2023 and Broward since 1 July 2024 [nws-mfl2024-heat-criteria]. Whether the lower thresholds changed outcomes has not been evaluated."
- **FX-1 to FX-4** follow here.
- **HW-9 (what individual studies found, only after the audit adds a row; see section 7, item 2):** "Studies of individuals are a different kind of evidence. Six case-control studies compared people who died in heat waves with people who did not. Working home air conditioning (odds ratio 0.23), visiting cool places (0.34) and regular social contact (0.40) were each linked to lower odds of heat-wave death. Most studies were from the USA and Europe, and people with these things may also have been healthier or better off, so these are associations, not proof [bouchama2007-prognostic]."
- **HW-10 (strip pairing):** "A heat alert is one source of warning. 'No alert' does not mean conditions are safe." The wording and its official source are owned by the heat-stress scientist (red-team item 1). In southern Florida, alerts were issued less often than local climatology would suggest, in an analysis of 2010-2019 alerts that pre-dates the 2024 criteria changes [hondula2022-nws-heat-alerts].

**Phone summary (two lines, shown first at 360 px):**
"Studied: whether issuing heat alerts changes deaths (low certainty of little or no difference, adults 65+). Not studied here: whether acting on an alert protects you. Not advice. ▸"

**Accessible name of the chip:** "Low certainty that issuing heat alerts makes little or no difference to deaths in US adults 65 and over; very low certainty of any benefit. This is not a test of whether acting on a warning helps an individual. GRADE-style, project rule."

**P14 index line:** "Heat warnings: low certainty that issuing alerts changes deaths in adults 65+. Does not test whether acting on a warning helps you."

**P16 compare table:** add a row "Question the grade answers". Heat warnings cell: "Does issuing the alert change deaths (adults 65+)?" Cooling centres cell: "Does the programme change deaths or illness? Not studied directly." The row sits above the grade row, so no reader compares two chips that answer different questions.

### 3.3 Cooling centres card (P15 `/adapt/cooling-centres`; audit rows 8a, 8b)

**Chips:** `Very low` (8a, Measured, indirect) and, separately, `Process evidence only (not an outcome grade)` (8b). They never share one chip.

- **CC-1 (status line, replaces "no evidence of reduced deaths shown"):** "No study in this library measured whether cooling-centre programmes change deaths or illness. That is a gap in the studies. It is not a finding that cooling sites do not help."
- **CC-2 (graded question):** "Certainty that cooling-centre programmes change deaths or illness: very low. The only outcome-linked figure is for 'visiting cool places', which is not the same as a cooling-centre programme. GRADE-style, project rule."
- **CC-3 (the indirect figure):** "In six case-control studies, people who visited cool places had lower odds of heat-wave death (odds ratio 0.34). Cool places included any cool place. People well enough to go out are also less likely to die, so this can overstate any benefit [bouchama2007-prognostic]."
- **CC-4 (process evidence, row 8b, labelled as such):** "Studies of cooling centres describe who can reach them, not whether they prevented harm. In Maricopa County, Arizona, 53 centres served at least 1,500 people daily and many visitors were unemployed or homeless [berisha2016-maricopa-cooling-centers]. In New York State outside the city, about a third of people live within a half-mile walk of a centre [nayak2019-cooling-center-access]. Interviews in four US cities found that cooling resources are often out of reach for financial, physical or cultural reasons [sampson2013-cooling-behaviors]. None of these places is humid subtropical."
- **CC-5 (South Florida):** "Miami-Dade publishes a Heat Season protocol (1 May to 31 October) and links cooling sites on its extreme-heat page [miamidade-extreme-heat-page]. The county reports no evaluation of whether the sites reduced harm, and none was found. The county page's figures are not independently verified."
- **FX-1 to FX-4** follow here.
- **CC-6 (what is known about heat and the body, context only):** "Heat inside a home matters too. In a randomised laboratory trial with 16 older adults in Ottawa, eight hours at 31 °C and at 36 °C raised core temperature (by 0.7 and 0.9 °C against 22 °C) and increased heart strain [meade2024-indoor-overheating-rct]. The sample was small and healthy, the lab humidity may not match Florida homes, and the trial did not test cooling sites."
- **Do not show on this card:** the Maricopa trend (deaths 61 in 2014, 645 in 2023, while centres doubled) [gettel2025-maricopa-cooling-center-survey]. The audit uses it as context only, and beside "Very low" it reads as "cooling centres failed". If the owner wants it shown, it needs: "Many things changed over this period. This is not an estimate of what cooling centres did, in either direction."

**Phone summary:** "No study here measured whether cooling-centre programmes change deaths or illness. That is a gap, not a finding that they do not help. Not advice. ▸"

**Accessible name of the 8a chip:** "Very low certainty. No direct study of cooling-centre programmes against deaths or illness. This is a gap in the studies, not evidence that cooling sites do not help."

**P14 index line:** "Cooling centres: not studied directly against deaths or illness (very low certainty). A gap in studies, not evidence that they do not help."

## 4. The individual-level statements the project may cite

All ids exist in `bibliography.json`. "Permitted wording" is the strongest form I consider supported at abstract-level reading. The grade column quotes the audit and is blank where the audit has no row.

| # | Statement | Permitted wording | Source | Audited grade | Limits that travel with it |
|---|---|---|---|---|---|
| I1 | Home air conditioning and heat-wave death | "Working home air conditioning was associated with lower odds of heat-wave death (OR 0.23) in a meta-analysis of case-control studies, mostly USA and Europe." | [bouchama2007-prognostic] | Row 1a: Low | Health and wealth confound it, biased away from the null; recall and proxy reporting. The audit withheld the large-effect upgrade. Also the red-team item 4 rewording of claim-rules section 3, which is not yet applied |
| I2 | Cool places and heat-wave death | As in CC-3. Never "cooling centres" | [bouchama2007-prognostic] | Row 8a: Very low (indirect, confounded) | "Visiting cool places" is any cool place; people able to go out are healthier |
| I3 | Social contact | As in HW-9: "regular social contact (OR 0.40) was linked to lower odds" | [bouchama2007-prognostic] | **None** | Same confounding. Not publishable until the auditor adds a row |
| I4 | Who is at higher risk | "Being confined to bed (OR 6.44), not leaving home daily (3.35) and being unable to care for oneself (2.97) were associated with higher odds of heat-wave death." | [bouchama2007-prognostic] | **None** | Group-level association from case-control data. Never applied to a particular resident or tract. Whether to turn it into "check on neighbours" is a guidance decision for the heat-stress scientist, not a finding |
| I5 | Fans above 35 °C | "Do not rely on a fan above 35 °C. Low certainty that fans give a meaningful core-temperature benefit there. A precautionary recommendation, not a high-certainty finding." | [meade2024-fans-critical-review] | Row 10: Low (no meaningful benefit) | Critical review, not systematic; underlying designs not reviewed. Says nothing about fans below 35 °C. Interviews also observed improper fan use [sampson2013-cooling-behaviors] |
| I6 | Hot indoor air and older adults | As in CC-6 | [meade2024-indoor-overheating-rct] | Context only (row 10 note) | n = 16, Ottawa lab, healthy sample, surrogate outcomes |
| I7 | Barriers to acting | "Studies report that running AC, reaching a cooling site and acting on a warning can be out of reach for financial, physical or cultural reasons." | [toloo2013-hws-systematic-review] [sampson2013-cooling-behaviors] | Process; not graded | Qualitative and review-level. Do not turn it into a claim about South Florida residents |
| I8 | Power loss | "In Florida nursing homes, power loss after Hurricane Irma was associated with higher mortality within 7 days (OR 1.25, 95% CI 1.05-1.48)." | [skarha2021-irma-nursing-homes-power] | Row 1d caveat | Facility-level exposure; heat not directly measured; evacuated residents excluded. A hazard, not a statement about cooling sites |
| I9 | NWS Miami thresholds and their stated reason | "NWS Miami issues heat advisories at a heat index of 105 °F or more for two hours in Miami-Dade (since 2023) and Broward (from 1 July 2024). Palm Beach keeps 108 °F. NWS gave local health data showing effects at lower heat index as its reason." | [nws-mfl2024-heat-criteria] | Policy fact, not graded | Experimental; no published evaluation found. The reason is NWS's, not an evaluated finding |
| I10 | Forecast products track illness | "In New York in 2024, higher HeatRisk forecasts went with higher heat-illness emergency visits in 6 of 7 regions." | [muscatiello2025-heatrisk-ny] | None | HeatRisk, not heat alerts. New York, not Florida. Context only |

**What the project cannot cite yet.** No official individual heat-safety guidance (what to do, signs of heat illness, who to call) is in the library. The project must not write that guidance itself. The `[LINK]` in FX-4 stays a placeholder until the heat-stress scientist and evidence librarian supply a source (section 7, item 3).

## 5. What the card must not say

Both directions are listed. The first group is the one the red team found; the second keeps us inside claim rules section 4.

**Inverse overreach (reading the absence or smallness of programme evidence as advice):**

1. "Heat warnings don't work", "warnings are ineffective", "no point heeding warnings".
2. "Cooling centres don't work", "cooling centres are not effective", "no evidence they help".
3. A bare "No evidence of reduced deaths". It reads as "no evidence exists" and hides what was evaluated. Always say who, what and which outcome.
4. "The evidence says you can skip a cooling site", or any sentence that makes the grade the subject: "the Low grade means you need not...".
5. Any sentence where the programme result is the reason for an individual choice ("because alerts do not lower deaths, ...").
6. "Alerts increase hospital admissions" or "alerts cause heat stroke" from row 7b. The record says care-seeking is possible; the meaning is uncertain.
7. The Maricopa death trend beside cooling centres without the caveat in section 3.3.
8. A "Low" chip for 7a with the qualifiers stripped. "Low" alone reads as low certainty of benefit, which is not the audit's meaning.

**Forward overreach (still forbidden by claim rules section 4):**

9. "Heat warnings save lives", "warnings reduce deaths", "cooling centres reduce deaths", "heeding a warning prevents death". Philadelphia's 2.6 deaths per warning day and "117 lives" must not appear as a general figure [ebi2004-philadelphia-hhws].
10. "Using a cooling site protects you" or "air conditioning keeps you safe" as certain facts. The table in section 4 above offers only the associations I1 and I2, with their limits.
11. "No alert means safe." (Red-team item 1.)
12. "Fans are fine below 35 °C." The record covers above 35 °C only.

**Individual and professional limits:**

13. Any statement about a resident's risk or best action from a tract value, a layer or an alert strip (scientific-uncertainty section 2: area estimate vs individual fact).
14. First-aid, symptom, "when to call" or "how long to stay" instructions written by the project. Only a sourced official page may carry these.
15. A named cooling site with hours or availability unless the app holds a dated, sourced dataset for it and shows its date.
16. Medical or legal advice, and any claim that Miami-Dade's Heat Season or the lowered NWS thresholds reduced harm. No evaluation exists [miamidade-extreme-heat-page] [nws-mfl2024-heat-criteria].
17. Using "works", "effective" or "ineffective" about either programme in either direction. A programme-worked claim is for the owner and needs an evaluation.

## 6. Proposed new claim rule (for the owner; I did not edit the claim rules)

`docs/research/scientific-uncertainty.md` is owner-only. The auditor proposed the principle (red-team item 2, fix 1). The text below tightens it and adds two companion lines. The owner applies or amends it, Ingrid re-audits the diff, and Quinn updates S8 in the same change.

**(a) New bullet in section 4 ("The app MAY NOT state"), after the existing bullet that forbids "cooling centres or heat warnings reduce deaths":**

> - That heeding official heat warnings, or using cooling sites, does not help an individual, whether stated outright or left for the reader to infer. A programme evaluation reports the population outcome of issuing a warning or providing a site. It does not measure the value of a protective action to the person who takes it. A low-certainty, null or "no outcome evaluation found" result for such a programme is always shown with what was evaluated (the intervention as delivered, the population, the outcome) and with a statement that it is not a test of individual protective action.

**(b) New row in the section 2 table ("Never confuse"):**

> | Programme evaluation (the population outcome of issuing or providing something) | Value of a protective action to the person who takes it | A null or low-certainty programme result is never read as a result about individual action. An individual-level association is never read as a programme effect |

**(c) New sentence in section 6 ("Communicating uncertainty"):**

> A gap in the evidence is stated as a gap ("no study found that measured X"), never as a finding of no effect. "No evidence" is not used without saying what was searched and for what.

**(d) Optional, only if the owner also decides red-team item 4 (D3b), the AC sentence in section 3.** Add a companion bullet so the may-not rule has a permitted counterpart:

> - Case-control studies of individuals associated working home air conditioning, visits to cool places and regular social contact with lower odds of heat-wave death (mostly USA and Europe; confounding by health and wealth possible) [bouchama2007-prognostic].

This breaks the one-metric-per-sentence rule (claim-provenance 1c) if left as one sentence. The auditor should split it by audit row (AC: row 1a; cool places: row 8a; social contact: needs a row).

**How a reviewer applies (a):** find the grammatical subject. If it is the programme (alerts, centres), the sentence may report a population result, with scope. If the sentence uses that result to say what a person should or need not do, it fails. Check that the FX block sits in the same card as any 7a, 7b or 8a chip.

**Pass and fail examples** (the wording the red team found risky is in the fail rows)

| Sentence | Verdict |
|---|---|
| "Studied: whether issuing heat alerts changes deaths. Low certainty of little or no difference in adults 65+. Not a test of whether acting on an alert helps you." | Pass |
| "No study here measured whether cooling-centre programmes change deaths. That is a gap, not a finding that they do not help." | Pass |
| "Heat alerts don't reduce deaths." (no scope) | Fail: strips population, design and certainty; invites the inference |
| "No evidence cooling centres help." | Fail: gap stated as finding; no scope |
| "Studies show cooling centres save lives." | Fail: forward overreach (existing section 4 bullet) |

**Test hooks for Quinn (S8 phrase list):** flag "don't work", "doesn't work", "ineffective", "no point", "not effective", "no evidence of reduced deaths" and "no evidence" unless the sentence sits in a defined provenance state and its card carries FX-2 and FX-3 (or FX-3b). The check is on words, so a human audit still has to read the whole card.

## 7. Open items and who owns them

| # | Item | Owner |
|---|---|---|
| 1 | Replace the P15 per-intervention caveat ("cooling centres and heat warnings: no evidence of reduced deaths shown", `page-specs.md` line 183) and the IA J3 table row ("no evidence of reduced deaths found in this library", `information-architecture.md` line 293) with the strings above and the claim-provenance states | ux-designer-apple-hig (Wren), via Kai |
| 2 | Add audit rows for the individual-level statements I3 and I4, and decide whether I1 and I2 are carried on the warnings card by reference to rows 1a and 8a or by a new row. My expectation is no higher than Low, because the confounding in row 1a applies equally; the auditor sets the grade | methodology-auditor |
| 3 | Source the official heat-safety guidance link for FX-4 and the "no alert is not safe" line | heat-stress-scientist; evidence-librarian to add the source |
| 4 | Register rows with `claim_type` and `grade_ref` for each display sentence; S10 comparison to the audit | evidence-librarian, qa-accessibility-engineer |
| 5 | Apply, amend or reject the rule text in section 6 | owner |
| 6 | Whether the Maricopa trend is shown at all (I recommend no) | owner, with Ingrid |

## 8. Uncertainty and limits

- **No official guidance was fetched.** `weather.gov` and `cdc.gov` did not resolve from this session (hosts outside the allowed network domains). I named no guidance URL because I could not confirm one. The knowledge notes record the same blocks for several federal hosts. The wording leaves a placeholder rather than filling it from memory.
- **Abstract-level reading.** Every statement about a study's design comes from the `x-` fields in `bibliography.json` and the audit. I have not read the full text of [weinberger2021-heat-alerts-medicare], so my description of the matching and my reading in section 2 may need correcting. Theo should check the estimand wording and the intention-to-treat analogy.
- **Section 2 is interpretation.** It explains why a null can arise. It does not show that it did here. The card labels it "Our reading, not a finding of the study" (HW-7).
- **No logged literature search** stands behind "no study in this library" for cooling centres. The card says "in this library", and the claim-provenance F3 note applies (the evidence librarian is to write search logs).
- **Plain-language testing.** The strings have not been tested with readers. Quinn's comprehension probes ("Does 'little or no effect' mean warnings don't help me?") should run before release.
- **Legal and medical.** I describe what texts and studies say. This is not legal or medical advice.
