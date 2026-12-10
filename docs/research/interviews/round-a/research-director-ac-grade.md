# Round A interview: the air-conditioning certainty grade

**Miriam, research director. 2026-12-10. Revision 1 (the one author-revision round), 2026-12-10.**
Question from the project owner: should the certainty grade for air conditioning (AC) be **Low** (the methodology auditor's
grade) or **Moderate** (the case recorded in the audit)?

Framework for every grade below: **GRADE-style, project rule** (`docs/research-governance.md` §2). Under this rule,
non-randomised evidence starts at low. These grades cannot be compared with Navigation Guide grades, which start
observational studies at moderate [woodruff2014-navigation-guide].

Revision 1 answers the auditor's challenge
(`docs/research/audits/round-a-challenge-2026-12-10-research-director-ac-grade.md`: B1, M1-M5, m1-m6). Every change is
listed in the revision record at the end. **The grade itself stays your decision (D1).**

---

## 1. My answer

**Low** for heat-wave death, the outcome the dispute is about. I **agree with the methodology auditor**. This is not an
auditor-versus-director disagreement. My role card sends the AC grade decision to you, so this is my recommendation and
you make the final call. **Three positions** go to you, not two: Low, Moderate and Very low (section 6).

The case for Moderate is weaker than my first version said. The meta-analysis reports a 95% confidence interval of 0.1 to
0.6 for working home AC [bouchama2007-prognostic] (PubMed abstract, read by the auditor on 2026-12-10; not yet in our
bibliography record). At the limit closest to no effect, 0.6, the reduction is about 1.7-fold (about 1.5- to 1.8-fold
allowing for rounding of the published limit). That is below the 2-fold threshold for the large-effect step up
[guyatt2011-grade-rating-up], if the threshold is applied to the confidence limit. Applying it to the limit is a reading,
not something the guidance record states (Ruth's point, conceded by the auditor). Only an adjusted estimate in the full
text could change this.

The case for Very low is real. The cited guidance reserves the large-effect step up for "methodologically rigorous
observational studies" [guyatt2011-grade-rating-up]. If the risk of bias is serious, no step up is available and the
step down still applies. I do not adopt Very low now, for the reason given in section 3, step 5. **Low therefore rests
on a literal reading of §2 and on a provisional domain judgement. It is not mechanical.**

The grade covers **one outcome**: death during a heat wave. It does not cover heat illness, indoor temperature, or the
effect of AC programmes in South Florida. Those are graded separately below, or not gradable.

## 2. Grade by outcome

| Row | Outcome (metric) | My grade | Auditor's grade | Measured / modelled | Place and climate of the evidence |
|---|---|---|---|---|---|
| 1a | Working home AC vs death in a heat wave, individual level (health outcome) | **Low**; contested (evidence from other climates) | Low | Measured (pooled odds ratio, meta-analysis of 6 case-control studies) | Mostly USA and Europe [bouchama2007-prognostic]. Climate and AC prevalence of the settings not recorded; that they were cooler and less air-conditioned than South Florida is my inference |
| 1b | More AC in a population vs heat-mortality risk, direction (health outcome) | **Low**; contested (other climates) | Low | Measured, area-level | USA 1900-2004; Canada, Japan, Spain and USA 1972-2009 |
| 1c | Share of the long-term fall in heat deaths explained by AC (health outcome) | **Very low** | Very low | Measured, area-level | Same, plus 105 US cities 1987-2005 |
| 1d | AC access or subsidy programmes in South Florida (health outcome) | **Not gradable: no outcome evaluation exists** | Same | None | None |
| — | AC vs heat-related illness: hospital or ED visits (health outcome) | **Not gradable: no AC-specific evidence in our library** | Not graded | None | None |
| — | AC vs indoor temperature | **No grade proposed (withdrawn in revision 1)** until the librarian's search for hot-humid studies returns and the auditor grades it | Not graded | Measured, one study | Public housing, Cambridge, MA (temperate); one heat event |

Do not carry the 1a grade over to illness, indoor temperature or programmes. Each needs its own evidence.

## 3. How I reached Low for heat-wave death (row 1a), step by step

**Question.** Population: people exposed to heat waves. Exposure: **working** air conditioning at home. Comparator: no
working air conditioning at home. Outcome: death during the heat wave. Metric: health outcome.

The PubMed abstract reads "Working home air-conditioning (OR, 0.23; 95% CI, 0.1-0.6)" [bouchama2007-prognostic] (read
by the auditor; quoted in her challenge). Our bibliography record still says "home AC" with no interval; the evidence
librarian is asked to update it (V18e). The screen should say "working air conditioning at home".

**The number, with its five labels.**
- Pooled odds ratio 0.23, 95% CI 0.1-0.6, for working home AC [bouchama2007-prognostic]. At the point estimate that is
  about 4.3 times lower odds of death (1 ÷ 0.23); at the limit closest to the null, about 1.7 times (1 ÷ 0.6).
- Metric: odds of death in a heat wave.
- Data type: pooled odds ratio, meta-analysis of 6 individual-level case-control studies, 1,065 deaths.
- Place: mostly USA and Europe.
- Time: study periods not recorded in our bibliography or in the abstract as quoted.
- Uncertainty: 95% CI 0.1-0.6. Heterogeneity and whether 0.23 is crude or adjusted are not reported in the abstract.

**Step 1: starting level is Low.** All six studies are non-randomised. A meta-analysis inherits the design of its studies.

**Step 2: the quasi-experiment route to Moderate does not apply.** Case-control studies are not among the designs §2
lists (difference-in-differences, interrupted time series with a control, regression discontinuity, synthetic control).

**Step 3: the three reasons to rate up that §2 allows for observational studies that are not quasi-experiments.**
- **Large effect: met at the point estimate, not at the confidence limit.** GRADE guidance suggests one level for a change
  of 2-fold or more and two levels for 5-fold or more, for "methodologically rigorous observational studies"
  [guyatt2011-grade-rating-up]. The point estimate (about 4.3-fold) passes 2-fold; the limit closest to the null (about
  1.7-fold) does not. The record does not say which of the two the threshold applies to; applying it to the limit is my
  reading and the auditor's.
- **Dose-response: not available.** No individual-level gradient is recorded, such as hours of use or indoor temperature
  against risk. At city level, no significant evidence was found that places with larger AC increases had larger falls in
  heat deaths [bobb2014-adaptation]. No city-level gradient was detected; this does not test an individual-level gradient.
- **Confounding that would bias toward the null: not established.** The source warns that the protective factors "may be
  confounded by health and wealth" [bouchama2007-prognostic]. That kind of confounding would make AC look **more**
  protective than it is. In the same meta-analysis, being confined to bed (OR 6.44), psychiatric illness (OR 3.61), not
  leaving home daily (OR 3.35) and being unable to care for oneself (OR 2.97) were strong risk factors
  [bouchama2007-prognostic]. It is plausible that these people were also less likely to have working AC or to run it.
  This is my reasoning, not a finding. The opposite could also happen: people who were already ill might have been more
  likely to get AC because of their illness, which would hide part of the association. Nothing we have read lets me say
  which is bigger.

**Step 4: reasons to rate down.** ROBINS-E domains [higgins2024-robins-e] are used here as a checklist only. ROBINS-E
was built for cohort studies, and case-control variants were not available, so these are not validated ratings.
- **Confounding: serious.** Health, wealth and functional status. What each study adjusted for is unknown at abstract
  level.
- **Exposure measurement: some concerns, provisional.** The record names recall and proxy-reporting bias
  [bouchama2007-prognostic]. How often proxies reported AC status, and whether reporting differed between people who died
  and people who survived, are not known without the full text.
- **Indirectness: present, but it does not change the grade for this question.** In South Florida, almost every home has
  AC (no verified local prevalence figure is in our library). The local question is whether people have AC that **works,
  is affordable to run, and has power**. That affects how well the size of the association transfers here. The direction
  still applies. Because the evidence is from other climates, the row is **contested** under governance §4.
- **Imprecision:** the interval excludes no association but is wide (0.1 to 0.6). No further step down: the wide
  interval is already why the large-effect step up fails at the limit.
- **Inconsistency, publication bias: cannot be assessed.** Heterogeneity and any funnel analysis are not in our records.
  I list this as a gap, not as a pass.

**Step 5: net grade. Three ways to keep the books.**
- *Auditor's route (Low):* withhold the large-effect step up because confounding could explain much of the association.
  Do not also rate down for the same confounding, which would count it twice. The no-double-counting argument covers the
  confounding domain only. It holds as long as exposure measurement is "some concerns", not "serious".
- *Literal §2 route (Low):* +1 for the large effect at the point estimate, −1 for serious risk of bias. §2 does not
  include GRADE 9's rigour qualifier and is silent on combining a step up with a serious risk-of-bias step down.
- *Strict GRADE 9 route (Very low):* with serious risk of bias the study set is not "methodologically rigorous", so no
  step up is available, and the step down applies [guyatt2011-grade-rating-up].

**Why I hold Low and not Very low.** The confounding concern is already reflected by withholding the step up, and the
measurement domain is judged "some concerns" pending the full text. If the full text shows unadjusted estimates or
differential proxy reporting, I move to Very low (section 7). The auditor holds the same position on the same condition.

**A check on the Moderate case: how strong would hidden confounding need to be?** The E-value is the minimum strength of
association (on the risk-ratio scale) that an unmeasured confounder would need with both AC and death to fully explain
away the result [vanderweele2017-e-value]. The method's guidance is to report it for the point estimate and for the
confidence limit closest to the null, and for an adjusted estimate.
- At the point estimate: about 8.2 (my arithmetic; the auditor reproduced 8.16).
- At the limit, 0.6: about 2.7, or about 2.4 to 3.0 allowing for rounding (the auditor's arithmetic, which I reproduced).
- Both treat the odds ratio as a risk ratio. Whether that is reasonable here (the rare-outcome assumption) is for the
  statistician (V25).
- Several risk factors in the same meta-analysis have odds ratios with death above 2.7 (bed-bound 6.44, psychiatric
  illness 3.61, not leaving home daily 3.35) [bouchama2007-prognostic]. So a confounder that strong on the death side is
  not a high bar. How strongly any of them is linked to working AC is unknown.
- Whether 0.23 is adjusted has not been read, and the E-value is framed for adjusted estimates.
- The E-value also does not address measurement error [vanderweele2017-e-value], which is the proxy-reporting problem.

So the strongest quantitative argument for Moderate, an E-value of about 8.2, shrinks to about 2.7 once the interval is
used.

## 4. The case for Moderate, stated fairly, and why I do not adopt it

The audit records the case: "a large individual-level effect and consistent direction across three designs and several
countries". My response to each part:

| Argument for Moderate | My assessment |
|---|---|
| Large effect (OR 0.23, about 4.3-fold) | Meets the one-level threshold at the point estimate, not at the limit closest to the null (about 1.7-fold; 95% CI 0.1-0.6) [bouchama2007-prognostic] [guyatt2011-grade-rating-up]. The guidance also ties the step up to methodological rigour, which serious confounding undercuts. |
| Same direction across case-control [bouchama2007-prognostic], historical panel [barreca2016-ac-mortality-decline] and multi-country time series [sera2020-airconditioning] studies | Under GRADE, consistency is a reason **not to rate down**. It is not a reason to rate up. §2 allows three reasons to rate up for observational studies that are not quasi-experiments. GRADE 9 lists further "other considerations" [guyatt2011-grade-rating-up], but §2 is narrower; the Moderate case could invoke them only through a **rule change** to §2 (an owner-only file) that applies to every intervention, not as an exception for AC. The two area-level studies also grade a different outcome (rows 1b and 1c), and one finds no city-level gradient [bobb2014-adaptation]. |
| The physical mechanism is obvious | Agreed that the mechanism is plausible. A randomised laboratory trial found that older adults' core temperature rose meaningfully at 31 °C and 36 °C indoor temperature compared with 22 °C [meade2024-indoor-overheating-rct]. GRADE does not rate up for mechanism. Mechanism supports the direction, not the size of the association with deaths. That trial could support a separate, narrower grade (indoor temperature and physiological strain), never a grade for AC and death. |
| It is the most consequential health claim for a highly air-conditioned region | This is a reason to get the grade right, not to raise it. GRADE rates certainty of evidence separately from strength of recommendations [guyatt2008-grade]. A firm practical message about protecting AC access is compatible with low-certainty evidence, as the audit already does for fans. |

## 5. The other outcomes

- **1b. Population AC and heat-mortality risk (direction): Low; contested (other climates).** I agree with the audit.
  Both studies associate higher AC prevalence with lower heat-mortality risk [barreca2016-ac-mortality-decline]
  [sera2020-airconditioning]. Neither is a quasi-experimental design under §2. AC spread at the same time as other
  modernisation, which the panel record itself flags [barreca2016-ac-mortality-decline].
- **1c. How much of the decline AC explains: Very low.** I agree with the audit. The estimates conflict:
  - "essentially the entire" decline [barreca2016-ac-mortality-decline];
  - about 14-20%, with 16.7% in the USA [sera2020-airconditioning];
  - no significant evidence that cities with bigger AC increases had bigger declines, 105 US cities, 1987-2005
    [bobb2014-adaptation].
- **1d. AC programmes in South Florida: no outcome evaluation; not gradable.** The audit found no outcome evaluation of
  any provision, subsidy or bill-assistance programme. The Japanese estimate that AC averted about 36-47% of heat deaths
  is **modelled**, for seven Japanese cities [chua2023-ac-net-mortality], and is not a programme evaluation.
- **Heat-related illness (hospital or ED visits): not gradable.** Our library has no study that links AC to heat illness
  outcomes (the auditor confirmed this at record level). The mortality grade must not be shown as an illness grade.
  The closest evidence concerns losing power, not AC itself. After Hurricane Irma (2017), Florida nursing-home residents
  whose facility lost power had higher odds of:
  - death within 7 days: OR 1.25, 95% CI 1.05-1.48;
  - death within 30 days: OR 1.12, 95% CI 1.02-1.23;
  - hospitalisation within 30 days, at ages 65-74: OR 1.16, interval not recorded in our record.

  This is a measured retrospective cohort of 54,095 Medicare residents, with power status at facility level
  [skarha2021-irma-nursing-homes-power]. Power loss removes more than AC, so this is evidence about the outage hazard. It
  is an exposure study, not graded, and not an AC grade.
- **Indoor temperature: no grade proposed (withdrawn).** One measured study: during one extreme heat event, units
  without central AC averaged 25.6 °C and units with central AC averaged 23.2 °C (p < 0.001; interval not recorded). The
  sample was 51 low-income older adults in public housing in Cambridge, MA [williams2019-cambridge-public-housing]. My
  first version proposed Low for direction and declined to rate down because the result "matches what the equipment is
  built to do". That uses mechanism to avoid a step down, which I rejected as a reason to step up in section 4, and it
  ignores the single-study imprecision the audit applies to rows 2f and 3a. I withdraw the proposal. The row stays off
  screen until the evidence librarian's search for hot-humid studies returns and the auditor grades it.

## 6. Disagreement table

| Question | Position A, with citations | Position B, with citations | Position C, with citations | Why they differ | What would settle it |
|---|---|---|---|---|---|
| Certainty for working home AC vs heat-wave death (1a) | **Low.** The auditor; the research director. The large-effect step up is withheld or cancelled because of serious confounding by health, wealth and functional status. The limit closest to the null is under 2-fold, with an E-value of about 2.7 [bouchama2007-prognostic] [guyatt2011-grade-rating-up] [vanderweele2017-e-value]. | **Moderate.** The case recorded in the audit; `public-health.md`. A 4.3-fold point estimate; direction consistent across case-control, historical panel and multi-country designs [bouchama2007-prognostic] [barreca2016-ac-mortality-decline] [sera2020-airconditioning]; a plausible mechanism. | **Very low.** A strict reading of GRADE 9 and of our recording rule: with serious risk of bias no step up is available, and the step down applies [guyatt2011-grade-rating-up]. Exposure measurement (proxy reporting after death) is a separate domain that the no-double-counting argument does not cover. | Whether the risk of bias is serious; whether the threshold applies at the point estimate or the limit; whether §2 permits a step up alongside a serious risk-of-bias step down (§2 is silent); whether agreement across designs may raise a grade (§2 does not allow it). | Full text of the meta-analysis and its six studies: adjustment sets, crude or adjusted estimate, study periods, heterogeneity, and how AC status was ascertained for people who died and people who survived. |
| How much AC explains (1c) | Almost all [barreca2016-ac-mortality-decline] | 14-20% [sera2020-airconditioning] | No city-level signal [bobb2014-adaptation] | Period (1900-2004 vs 1972-2009 vs 1987-2005), unit of analysis, and model | Not resolvable from existing studies. Keep it three-sided. |

**What the dossier "Moderate" ratings rest on.** Only one of the three bears on row 1a (auditor's M3):

| Dossier (line) | Rating | Evidence it cites | Outcome it grades |
|---|---|---|---|
| `public-health.md` (117) | "Moderate (observational; confounded by wealth/health)" | [bouchama2007-prognostic] [sera2020-airconditioning] [bobb2014-adaptation] | The only one that bears on row 1a |
| `public-policy.md` (91) | "Moderate (historical)" | [barreca2016-ac-mortality-decline] [bobb2014-adaptation] | Population and historical (rows 1b and 1c) |
| `environmental-economics.md` (97) | "Moderate–high for protection" | [barreca2016-ac-mortality-decline] and the **modelled** [chua2023-ac-net-mortality] | Population and historical; modelled evidence is capped at low by §2 |

All three were set before the audit and exceed the rule (audit, cross-cutting finding 3). If Ruth (environmental
epidemiologist, who reviews my work) keeps Moderate after revising `public-health.md`, that is a further reason the
question goes to you with all positions.

## 7. What would change my decision

**Raise 1a to Moderate if:**
1. The full text of the meta-analysis [bouchama2007-prognostic] or its six studies gives an estimate **adjusted** for
   functional status and chronic illness whose confidence limit closest to the null is at least 2-fold. The pooled
   estimate in the abstract already fails this test (limit about 1.7-fold), so only an adjusted estimate could pass it.
   The E-value at that limit would also need to exceed the strength of plausible confounders [vanderweele2017-e-value].
2. A well-designed quasi-experiment of AC provision were found, reporting heat mortality or illness. Examples: a
   difference-in-differences study of a programme rollout, or a regression discontinuity at an eligibility threshold.
   That is §2's own route to Moderate.
3. An individual-level dose-response were found: risk against hours of AC use or against measured indoor temperature.

**Lower 1a to Very low if:**
- the six studies turn out to be largely unadjusted;
- AC status was reported differently for people who died and people who survived (measurement becomes serious);
- the studies are seriously inconsistent; or
- you adopt GRADE 9's rigour condition into §2 (proposed claim-rule change, below).

**Make the evidence apply to South Florida:** a local study of households whose AC failed, was disconnected or could
not be afforded, compared with similar households whose AC kept running, during heat events. That is the contrast that
matters in a region where almost every home has AC.

## 8. How the grade must appear on screen

Rules:
- The grade, framework, measured or modelled tag, place and climate, time and metric sit **next to** the claim.
- Use "associated with", not "protects" or "prevents".
- No number without its interval; every line carries its `[source-id]`.
- No statement about any resident or household.
- The card is labelled **contested** (evidence from other climates) until the owner decides D1.

**Proposed card text (heat-wave death). Not to be used until you decide D1.**

> **Working air conditioning at home and heat-wave deaths**
> Certainty: **Low** (GRADE-style, project rule; owner decision D1 pending) · **Contested**: evidence from other
> climates · Measured, in individuals · Pooled odds ratio, meta-analysis of six case-control studies · Mostly US and
> European settings · Study periods not recorded · Outcome: death during a heat wave [bouchama2007-prognostic]
>
> In six case-control studies (1,065 deaths), having working air conditioning at home was associated with about a
> quarter of the odds of dying in a heat wave (odds ratio 0.23; 95% confidence interval 0.1 to 0.6)
> [bouchama2007-prognostic]. People who had working air conditioning may also have been healthier or better off. That
> would make the link between air conditioning and fewer heat-wave deaths look stronger than it is
> [bouchama2007-prognostic]. How much of this difference is due to air conditioning is uncertain.
>
> **What this does not tell us:** how many deaths air conditioning prevents in South Florida, or whether air-conditioning
> assistance programmes here reduce harm. No such programme has been evaluated. It also says nothing about homes where
> the unit is broken, the power is out, or the bill cannot be paid.

**The B1 sentence: three wordings for you under D1.** All three are hedged and cited, which resolves B1; you choose
among them, because I wrote the card and the auditor wrote one of the wordings.
1. AC-B1 as accepted in the design review: "... That would make air conditioning look more protective than it is
   [bouchama2007-prognostic]."
2. Ruth's: "... make the link look stronger."
3. The auditor's Wave 4 option (r4), used above: "... make the link between air conditioning and fewer heat-wave deaths
   look stronger than it is [bouchama2007-prognostic]." I placed it in the draft because it gives Ruth's wording a stated
   referent and does not presuppose a protective effect, which fits a Low, associational grade. That is my preference,
   not a decision.

**Context lines (each with its own label and citation):**
- "Areas with more air conditioning were associated with lower heat-mortality risk. Certainty: low; contested (evidence
  from other climates). Measured, area-level; USA 1900-2004; Canada, Japan, Spain and USA 1972-2009. Not a statement
  about any individual." [barreca2016-ac-mortality-decline] [sera2020-airconditioning]
- "Studies disagree on how much of the long-term fall in heat deaths air conditioning explains: almost all (USA
  1900-2004), about 14-20% (four countries, 1972-2009), or no clear city-level link (105 US cities, 1987-2005).
  Certainty: very low. Measured, area-level." [barreca2016-ac-mortality-decline] [sera2020-airconditioning]
  [bobb2014-adaptation]
- "After Hurricane Irma (2017), Florida nursing-home residents whose facility lost power had higher odds of dying within
  7 days (OR 1.25, 95% CI 1.05-1.48). Measured, Florida; retrospective cohort of Medicare claims, power loss at facility
  level. An exposure study of power loss, not graded, and not an AC grade." [skarha2021-irma-nursing-homes-power]

**Must not appear:**
- "AC strongly protects against heat death", with or without the grade (see the proposed claim-rule change below);
- the 1a grade shown as a grade for heat illness or indoor temperature;
- a South Florida number of deaths prevented;
- OR 0.23 without its interval.

## 9. Status and follow-ups

- **Status:** a recommendation, not published. My role card escalates the AC grade decision to you (D1). Revision 1 is
  the one author-revision round; any finding still disputed after the auditor's re-check is contested and goes to you
  with both positions (governance §4). It needs re-check by the methodology auditor (Ingrid) and by Ruth.
- **Answered since my first version:** the auditor has confirmed "working" from the abstract, and has agreed that rows
  1a and 1b meet the governance §4 other-climate trigger (her challenge, "Errors in my own audit"). Amending her audit is
  hers to schedule through Kai.
- **For the evidence librarian (via Kai):** update the [bouchama2007-prognostic] record with "working" and the intervals
  (V18e); add "methodologically rigorous" to the [guyatt2011-grade-rating-up] record (V18f); retrieve the full text of
  [bouchama2007-prognostic] and record the adjustment sets, crude or adjusted status, study periods, heterogeneity and
  how AC status was ascertained (V18d); search for measured AC indoor-temperature studies in hot-humid climates (V18l).
- **For the statistician (via Kai):** check both E-values (8.16 at the point estimate, about 2.7 at the limit) and
  whether the odds ratio can stand in for a risk ratio (V25).
- **Proposed claim-rule changes (the auditor proposes; you apply; both files are owner-only):**
  - governance §2: state whether a large-effect step up may be combined with a serious risk-of-bias step down, or adopt
    GRADE 9's rigour condition;
  - `scientific-uncertainty.md` §3: replace "Residential AC strongly protects against heat death" with a graded,
    associational form. I support both.
- **Done in this follow-up:** `literature-review.md` finding 4 now cites the individual-level meta-analysis for the
  individual-level claim and [barreca2016-ac-mortality-decline] only for an area-level association; row 1a there shows
  "owner decision D1 pending" in place of "research director to confirm".

---

## Revision record (revision 1, 2026-12-10)

One author revision, by Miriam, against Ingrid's challenge
(`docs/research/audits/round-a-challenge-2026-12-10-research-director-ac-grade.md`). Nothing outside these findings
changed. The recommendation (Low) is unchanged; the grade remains the owner's decision D1.

| Finding | Severity | What changed |
|---|---|---|
| B1 | Blocking (card text) | **Accepted.** The card no longer states that people with AC "were often healthier or better off". It now says they "may also have been" and cites [bouchama2007-prognostic]. The sentence that follows uses the auditor's Wave 4 (r4) wording; the AC-B1 and Ruth's wordings are listed beside it for the owner under D1. |
| M1 | Major | **Accepted.** The 95% CI 0.1-0.6 and "working" are added throughout (§1, §2, §3, §4, §6, §7, §8). §1 no longer says the question waits on unavailable information. §3 adds the limit's fold change (about 1.7; 1.5-1.8 with rounding) and the E-value at the limit (about 2.7; 2.4-3.0). §7 criterion 1 now says the pooled estimate already fails and only an adjusted estimate could pass. The librarian task is listed (§9). |
| M2 | Major | **Accepted.** §1, §3 step 5 and §6 add the Very-low position and its reasoning. I state why I do not adopt it (measurement domain "some concerns" pending the full text) and that §2 is silent on combining the steps. |
| M3 | Major | **Accepted.** §6 lists each dossier rating with its own basis and outcome; Position B is now the audit's recorded case plus `public-health.md`, the only dossier that grades row 1a. |
| M4 | Major | **Accepted.** The indoor-temperature proposal is withdrawn (§2, §5), with the inconsistency stated. |
| M5 | Major | **Accepted.** Card: time "study periods not recorded", `[source-id]` on each line, "working air conditioning at home", data type, interval, "how much of this difference is due to air conditioning is uncertain", contested label. Context lines: periods, citations, association verbs, Irma data type and "not an AC grade". |
| m1 | Minor | **Accepted.** "Often" dropped from the proxy-reporting sentence. |
| m2 | Minor | **Accepted.** "Cooler and less air-conditioned" is labelled my inference (§2, §3); the card says "mostly US and European settings". |
| m3 | Minor | **Accepted.** §3 now reads "no city-level gradient was detected; this does not test an individual-level gradient". |
| m4 | Minor | **Accepted.** §3 says the ROBINS-E domains were used as a checklist, with the cohort-design caveat; domain judgements are given separately. |
| m5 | Minor | **Accepted.** §3 and §4 say "three reasons for observational studies that are not quasi-experiments" and that GRADE 9's further considerations could be invoked only through a rule change. |
| m6 | Minor | **Accepted.** The Irma hospitalisation OR 1.16 now reads "interval not recorded in our record". |
| Points to carry 2 and 8 | — | Contested label applied to rows 1a and 1b and to the card; the two proposed claim-rule changes are listed for the owner (§9). |
