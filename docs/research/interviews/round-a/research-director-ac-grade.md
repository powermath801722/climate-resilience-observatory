# Round A interview: the air-conditioning certainty grade

**Miriam, research director. 2026-12-10.**
Question from the project owner: should the certainty grade for air conditioning (AC) be **Low** (the methodology auditor's
grade) or **Moderate** (the case recorded in the audit)?

Framework for every grade below: **GRADE-style, project rule** (`docs/research-governance.md` §2). Under this rule,
non-randomised evidence starts at low. These grades cannot be compared with Navigation Guide grades, which start
observational studies at moderate [woodruff2014-navigation-guide].

---

## 1. My answer

**Low** for heat-wave death, the outcome the dispute is about. I **agree with the methodology auditor**. This is not an
auditor-versus-director disagreement. My role card still sends the AC grade decision to you, so this is my
recommendation and you make the final call.

The case for Moderate is not unreasonable. It fails on information we do not yet have, not on principle. One level of
rating up for the large effect is arithmetically available. Granting it also requires judging that health and wealth
confounding is **not** a serious risk of bias, and nothing we have read supports that judgement. If we grant the step up
and record the risk of bias honestly, the two steps cancel and the grade is still Low.

The grade covers **one outcome**: death during a heat wave. It does not cover heat illness, indoor temperature, or the
effect of AC programmes in South Florida. Those are graded separately below, or not gradable.

## 2. Grade by outcome

| Row | Outcome (metric) | My grade | Auditor's grade | Measured / modelled | Place and climate of the evidence |
|---|---|---|---|---|---|
| 1a | Home AC vs death in a heat wave, individual level (health outcome) | **Low** | Low | Measured (meta-analysis of 6 case-control studies) | Mostly US and European cities; cooler and less air-conditioned than South Florida |
| 1b | More AC in a population vs heat-mortality risk, direction (health outcome) | **Low** | Low | Measured, area-level | USA 1900-2004; Canada, Japan, Spain and USA 1972-2009 |
| 1c | Share of the long-term fall in heat deaths explained by AC (health outcome) | **Very low** | Very low | Measured, area-level | Same, plus 105 US cities 1987-2005 |
| 1d | AC access or subsidy programmes in South Florida (health outcome) | **Not gradable: no outcome evaluation exists** | Same | None | None |
| — | AC vs heat-related illness: hospital or ED visits (health outcome) | **Not gradable: no AC-specific evidence in our library** | Not graded | None | None |
| — | AC vs indoor temperature | **Proposed: Low (direction); Very low (South Florida size). Not yet audited.** | Not graded | Measured, one study | Public housing, Cambridge, MA (temperate); one heat event |

Do not carry the 1a grade over to illness, indoor temperature or programmes. Each needs its own evidence.

## 3. How I reached Low for heat-wave death (row 1a), step by step

**Question.** Population: people exposed to heat waves. Exposure: air conditioning at home. Comparator: no air
conditioning at home. Outcome: death during the heat wave. Metric: health outcome.

The bibliography records the exposure as "home AC" [bouchama2007-prognostic]. The audit row says "working home AC".
I have not confirmed from the paper that the six studies defined *working* AC, so the screen should say "air
conditioning at home" until someone checks.

**The number, with its five labels.**
- Pooled odds ratio of 0.23 for home AC [bouchama2007-prognostic]. That is about 4.3 times lower odds of death
  (1 ÷ 0.23).
- Metric: odds of death in a heat wave.
- Data type: pooled estimate from a meta-analysis of 6 individual-level case-control studies, 1,065 deaths.
- Place: mostly USA and Europe.
- Time: periods of the included heat waves are not recorded in our bibliography.
- Uncertainty: the 95% confidence interval is **not recorded in our bibliography** and was not verified for this answer.

**Step 1: starting level is Low.** All six studies are non-randomised. A meta-analysis inherits the design of its studies.

**Step 2: the quasi-experiment route to Moderate does not apply.** Case-control studies are not among the designs §2
lists (difference-in-differences, interrupted time series with a control, regression discontinuity, synthetic control).

**Step 3: the three possible reasons to rate up.**
- **Large effect: available in principle, at most one level.** GRADE guidance suggests one level for a change of 2-fold
  or more and two levels for 5-fold or more [guyatt2011-grade-rating-up]. A 4.3-fold change can earn one level, so the
  ceiling of the Moderate case is Moderate.
- **Dose-response: not available.** No individual-level gradient is recorded, such as hours of use or indoor temperature
  against risk. At city level, places with larger increases in AC did not show significantly larger falls in heat
  deaths [bobb2014-adaptation]. That is a null result for a gradient.
- **Confounding that would bias toward the null: not established.** The source itself warns that the protective factors
  "may be confounded by health and wealth" [bouchama2007-prognostic]. That kind of confounding makes AC look **more**
  protective than it is. In the same meta-analysis, being confined to bed (OR 6.44), being unable to care for oneself
  (OR 2.97) and not leaving home daily (OR 3.35) were strong risk factors [bouchama2007-prognostic]. It is plausible that
  these people were also less likely to have AC or to run it. This is my reasoning, not a finding.
  The opposite could also happen: people who were already ill might have been more likely to get AC because of their
  illness, which would hide part of the benefit. Nothing we have read lets me say which effect is bigger.

**Step 4: reasons to rate down.**
- **Risk of bias (ROBINS-E [higgins2024-robins-e]): serious.**
  - Confounding by health, wealth and functional status. What each study adjusted for is unknown at abstract level.
  - Exposure measurement. AC status was often reported by proxies after the death, so it could be recorded differently
    for the people who died and the people who survived [bouchama2007-prognostic].
- **Indirectness: present, but it does not change the grade for this question.** The studies come from places with less
  AC and cooler climates. In South Florida, almost every home has AC. The real local question is whether people have
  AC that **works, is affordable to run, and has power**. That affects how well the size of the effect transfers here.
  The direction still applies.
- **Inconsistency, imprecision, publication bias: cannot be assessed.** Heterogeneity, the confidence interval and any
  funnel analysis are not in our records. I list this as a gap, not as a pass.

**Step 5: net grade.** There are two honest ways to keep the books, and both land on Low:
- *Auditor's route:* withhold the large-effect step up because confounding could explain much of the effect. Do not also
  rate down for the same confounding, because that would count it twice.
- *Explicit route:* +1 for the large effect, −1 for serious risk of bias.

**Moderate needs +1 and no rate-down.** That means judging that the risk of bias is not serious, and the evidence we have
read does not support that judgement.

**A check on the Moderate case: how strong would hidden confounding need to be?** The E-value is the minimum strength of
association (on the risk-ratio scale) that an unmeasured confounder would need with both AC and death to fully explain
away the result [vanderweele2017-e-value].
- My arithmetic: treating the odds ratio as a risk ratio (reasonable because heat-wave death is rare), the E-value for the
  point estimate is about 8.2. The formula was applied by me and not re-read from the paper; the statistician should
  check it.
- A confounder that strong is a high bar. That is the best argument for Moderate.
- But the method's own guidance is to compute the E-value at the **confidence limit closest to the null**
  [vanderweele2017-e-value], and we do not have the interval.
- The E-value also does not address measurement error [vanderweele2017-e-value], which is the proxy-reporting problem
  here.
- So the check is suggestive but incomplete. It is the first thing I would finish (section 7).

## 4. The case for Moderate, stated fairly, and why I do not adopt it now

The audit records the case: "a large individual-level effect and consistent direction across three designs and several
countries". My response to each part:

| Argument for Moderate | My assessment |
|---|---|
| Large effect (OR 0.23, about 4.3-fold) | Real, and it meets the one-level threshold [guyatt2011-grade-rating-up]. It is cancelled by a serious risk of bias that we cannot rule out from abstracts (section 3). |
| Same direction across case-control [bouchama2007-prognostic], historical panel [barreca2016-ac-mortality-decline] and multi-country time series [sera2020-airconditioning] studies | Under GRADE, consistency is a reason **not to rate down**. It is not a reason to rate up. §2 allows only three reasons to rate up. Agreement across designs with different biases is a respectable scientific argument, but adopting it would be a **rule change** to §2 (an owner-only file) that applies to every intervention. It should not be an exception made for AC. The area-level designs have serious biases of their own, and one finds no city-level gradient [bobb2014-adaptation]. |
| The physical mechanism is obvious | Agreed that the mechanism is plausible. A randomised laboratory trial found that older adults' core temperature rose meaningfully at 31 °C and 36 °C indoor temperature compared with 22 °C [meade2024-indoor-overheating-rct]. GRADE does not rate up for mechanism, though. Mechanism supports the direction, not the size of the effect on deaths. |
| It is the most consequential health claim for a highly air-conditioned region | This is a reason to get the grade right, not to raise it. GRADE rates certainty of evidence separately from strength of recommendations [guyatt2008-grade]. A firm practical message about protecting AC access is compatible with low-certainty evidence, as the audit already does for fans. |

## 5. The other outcomes

- **1b. Population AC and heat-mortality risk (direction): Low.** I agree with the audit. Both studies link higher AC
  prevalence with lower heat-mortality risk [barreca2016-ac-mortality-decline] [sera2020-airconditioning]. Neither is a
  quasi-experimental design under §2. AC spread at the same time as other modernisation, which the panel record itself
  flags [barreca2016-ac-mortality-decline].
- **1c. How much of the decline AC explains: Very low.** I agree with the audit. The estimates conflict:
  - "essentially the entire" decline [barreca2016-ac-mortality-decline];
  - about 14-20%, with 16.7% in the USA [sera2020-airconditioning];
  - no significant link between bigger AC increases and bigger declines across 105 US cities, 1987-2005
    [bobb2014-adaptation].
- **1d. AC programmes in South Florida: no outcome evaluation; not gradable.** The audit found no outcome evaluation of
  any provision, subsidy or bill-assistance programme. The Japanese estimate that AC averted about 36-47% of heat deaths
  is **modelled**, for seven Japanese cities [chua2023-ac-net-mortality], and is not a programme evaluation.
- **Heat-related illness (hospital or ED visits): not gradable.** Our library has no study that links AC to heat illness
  outcomes. The mortality grade must not be shown as an illness grade.
  The closest evidence concerns losing power, not AC itself. After Hurricane Irma (2017), Florida nursing-home residents
  whose facility lost power had higher odds of:
  - death within 7 days: OR 1.25, 95% CI 1.05-1.48;
  - death within 30 days: OR 1.12, 95% CI 1.02-1.23;
  - hospitalisation within 30 days, at ages 65-74: OR 1.16.

  This is a measured retrospective cohort of 54,095 Medicare residents [skarha2021-irma-nursing-homes-power]. Power loss
  removes more than AC, so this is evidence about the outage hazard, not a grade for AC.
- **Indoor temperature: proposed Low for direction, Very low for South Florida size. My proposal; not audited.**
  - One measured study: during one extreme heat event, units without central AC averaged 25.6 °C and units with central
    AC averaged 23.2 °C (p < 0.001; interval not recorded). The sample was 51 low-income older adults in public housing
    in Cambridge, MA [williams2019-cambridge-public-housing].
  - Start Low. No rate-up: there is no gradient, and the large-effect rule is defined on risk ratios, not temperature
    differences.
  - I do not rate down the direction, because it matches what the equipment is built to do. That is reasoning, not
    evidence.
  - For size in South Florida, rate down for indirectness: temperate city, one event, central versus non-central AC.
  - The methodology auditor must grade this row before it appears anywhere. I cannot sign off my own grade.

## 6. Disagreement table

| Question | Position A, with citations | Position B, with citations | Why they differ | What would settle it |
|---|---|---|---|---|
| Certainty for home AC vs heat-wave death (1a) | **Low.** Methodology auditor; concurred by the research director. Large-effect step up withheld because confounding by health and wealth could produce much of OR 0.23 [bouchama2007-prognostic] [guyatt2011-grade-rating-up]. | **Moderate.** Case recorded in the audit. Dossiers rated it higher before the audit: `public-health.md` "Moderate", `public-policy.md` "Moderate (historical)", `environmental-economics.md` "Moderate–high". These ratings rely on the large effect and on the same direction across [bouchama2007-prognostic] [barreca2016-ac-mortality-decline] [sera2020-airconditioning]. | Whether the risk of bias is judged serious, and whether agreement across designs may raise a grade. The project rule does not allow the second. | Full text of the meta-analysis and its six studies: what they adjusted for, the confidence interval, and the E-value at the confidence limit. |
| How much AC explains (1c) | Almost all [barreca2016-ac-mortality-decline] | 14-20% [sera2020-airconditioning]; no city-level signal [bobb2014-adaptation] | Period (1900-2004 vs 1972-2009 vs 1987-2005), unit of analysis, and model | Not resolvable from existing studies. Keep it two-sided. |

The Position B dossier grades were set before the audit and exceed the rule (audit, cross-cutting finding 3). If the
environmental epidemiologist (Ruth, who reviews my work) keeps Moderate after revising `public-health.md`, this becomes
contested under governance §4 and goes to you with both positions.

## 7. What would change my decision

**Raise 1a to Moderate if:**
1. The full text of the meta-analysis [bouchama2007-prognostic] and its six studies shows a protective effect of at least
   2-fold at the confidence limit closest to the null, after adjusting for functional status and chronic illness. The
   E-value at that limit would also need to exceed the strength of plausible confounders [vanderweele2017-e-value].
   Then I would grant the large-effect step up without a serious risk-of-bias rating.
2. A well-designed quasi-experiment of AC provision were found, reporting heat mortality or illness. Examples: a
   difference-in-differences study of a programme rollout, or a regression discontinuity at an eligibility threshold.
   That is §2's own route to Moderate.
3. An individual-level dose-response were found: risk against hours of AC use or against measured indoor temperature.

**Lower 1a to Very low if:**
- the six studies turn out to be largely unadjusted;
- AC status was reported differently for people who died and people who survived;
- the confidence interval is wide enough to include little or no effect; or
- the studies are seriously inconsistent.

**Make the evidence apply to South Florida:** a local study of households whose AC failed, was disconnected or could
not be afforded, compared with similar households whose AC kept running, during heat events. That is the contrast that
matters in a region where almost every home has AC.

## 8. How the grade must appear on screen

Rules:
- The grade, framework, measured or modelled tag, place and climate, and metric sit **next to** the claim.
- Use "associated with", not "protects" or "prevents".
- No number without its interval.
- No statement about any resident or household.

**Proposed card text (heat-wave death):**

> **Air conditioning at home and heat-wave deaths**
> Certainty: **Low** (GRADE-style, project rule) · Measured, in individuals · Mostly US and European cities, cooler and
> less air-conditioned than South Florida · Outcome: death during a heat wave
>
> In six earlier studies (1,065 deaths), people who had air conditioning at home had about a quarter of the odds of dying
> in a heat wave compared with people who did not (odds ratio 0.23; *interval to be added before release*). People with
> air conditioning were often healthier or better off. That could make air conditioning look more protective than it
> is, so the true size of the benefit is uncertain.
>
> **What this does not tell us:** how many deaths air conditioning prevents in South Florida, or whether air-conditioning
> assistance programmes here reduce harm. No such programme has been evaluated. It also says nothing about homes where
> the unit is broken, the power is out, or the bill cannot be paid.

**Context lines (each with its own label):**
- "Areas with more air conditioning have had lower heat-death risk over time. Certainty: low. Measured, area-level; USA,
  Canada, Japan, Spain."
- "Studies disagree on how much of the long-term fall in heat deaths air conditioning explains: almost all, about 14-20%,
  or no clear city-level link. Certainty: very low."
- "After Hurricane Irma (2017), Florida nursing-home residents whose facility lost power had higher odds of dying within
  7 days (OR 1.25, 95% CI 1.05-1.48). Measured, Florida."

**Must not appear:**
- "AC strongly protects against heat death" without the grade and "associated with";
- the 1a grade shown as a grade for heat illness or indoor temperature;
- a South Florida number of deaths prevented;
- OR 0.23 without its interval.

## 9. Status and follow-ups

- **Status:** a recommendation, not published. My role card escalates the AC grade decision to you. It needs review by
  the methodology auditor (Ingrid) and by Ruth (environmental epidemiologist), as for any synthesis I write.
- **For the auditor (via Kai):** row 1a says "working" home AC, but the bibliography record says "home AC". Under a strict
  reading of governance §4, row 1a rests on other climates and might be marked contested; the audit did not list it.
  Both are the auditor's calls.
- **For the evidence librarian (via Kai):** retrieve the full text of [bouchama2007-prognostic] and record the confidence
  interval, heterogeneity, adjustment sets and study periods. Add measured AC indoor-temperature studies from hot-humid
  climates.
- **For me, after your decision:**
  - Update `literature-review.md` row 1a, removing "research director to confirm".
  - Fix finding 4. It cites [barreca2016-ac-mortality-decline], an area-level panel, for an individual-level "strongly
    protective" claim.
