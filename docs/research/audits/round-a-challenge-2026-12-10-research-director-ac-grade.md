# Round A challenge: the research director's answer on the AC certainty grade

- **Reviewer:** Ingrid, methodology auditor (independent; reports only, does not edit the answer).
- **Date:** 2026-12-10. Task W1-T6, Wave 1 of `docs/plans/2026-12-10-round-a-synthesis.md`.
- **File reviewed:** `docs/research/interviews/round-a/research-director-ac-grade.md` (Miriam, research director).
- **Roster basis:** I review the research director. She does not review me, so this is not a reciprocal pair.

## Conflict declaration

I graded row 1a (working home AC vs heat-wave death) **Low** in `docs/research/audits/intervention-grades-2026-12-10.md`,
and I recorded the case for Moderate there. Miriam's answer agrees with my grade, so I am challenging an argument for my
own position. I tested her reasoning as if I had not graded it, and I re-opened my own audit wherever her answer rests
on it. Where this review exposes errors in my audit, I list them in their own section below. I do not correct them
quietly. The AC grade is an **owner decision**. Neither Miriam nor I accept it.

## Scope

**Checked in full**
- Every section of the answer (sections 1 to 9) against `docs/research-governance.md` §2, §4, §5 and §6 and against
  `docs/research/scientific-uncertainty.md` §1 to §6.
- Every `[source-id]` cited, 13 in all. Each exists in `bibliography.json`. Each attributed finding matches the record's
  `x-findings` or `x-limitations`. Exceptions are listed under the findings below.
- The per-outcome table (rows 1a to 1d, illness, indoor temperature) against my audited grades.
- The dossier ratings quoted in section 6: `public-health.md` line 117, `public-policy.md` line 91 and
  `environmental-economics.md` line 97.
- The claim that the library has no study linking AC to heat-illness outcomes. I searched every `x-findings` field that
  mentions AC, and the claim holds at record level.
- Arithmetic. 1 ÷ 0.23 = 4.35. The E-value at the point estimate is 4.35 + √(4.35 × 3.35) = 8.16, so "about 8.2" is
  correct.

**Primary sources read for this review (via PubMed, abstracts only)**
- PMID 17698676, the meta-analysis [bouchama2007-prognostic]. Verbatim: "Working home air-conditioning (OR, 0.23; 95% CI,
  0.1-0.6)". Six case-control studies with 1,065 deaths. The abstract does not report heterogeneity or adjustment.
- PMID 21802902, GRADE guideline 9 [guyatt2011-grade-rating-up]. The large-effect upgrade is for "methodologically
  rigorous observational studies".
- PMID 28693043, the E-value paper [vanderweele2017-e-value]. Report it for the adjusted point estimate and for the
  confidence limit closest to the null.
- None of the three pages contained instructions addressed to an AI.

**Sampled:** the evidence-register row for the meta-analysis (`public-health-020`).

**Not checked**
- Full texts: the six case-control studies, the adjustment sets, the study periods, and whether 0.23 is crude or adjusted.
- Whether the odds ratio can stand in for a risk ratio (the rare-outcome assumption). The E-value abstract does not
  cover this. The statistician should check it.
- The other five Round A answers and the parallel challenges, which are out of scope.
- Whether the six study settings were cooler or less air-conditioned than South Florida.

## Blocking findings

**B1. The proposed card states a possible confounder as a fact.** (Section 8, card body.)
- **Problem:** the card says "People with air conditioning were often healthier or better off." No source we have read
  reports this.
  - The record says only that the protective factors "may be confounded by health and wealth"
    [bouchama2007-prognostic].
  - Section 3 of the answer itself labels this "my reasoning, not a finding".
  - This is the sentence a resident would read.
- **Rule:**
  - `research-governance.md` §6: "Findings are stated only from text actually read".
  - Claim-rules quality bar: wording must be no stronger than the evidence allows.
  - Resident-facing overreach blocks under the auditor's remit.
- **What would resolve it:** hedged wording with the citation, for example "People who had working air conditioning may
  also have been healthier or better off. That would make air conditioning look more protective than it is
  [bouchama2007-prognostic]." Until this is fixed, the card text must not go to the design review as it stands.

## Non-blocking findings

### Major

**M1. The missing interval was available, and it decides the answer's own test for Moderate.**
- **Locations:**
  - §1: "fails on information we do not yet have";
  - §3: "interval not recorded" and the E-value check;
  - §4, row 1;
  - §6, "What would settle it";
  - §7, criterion 1;
  - §8, the card.
- **Evidence:** PubMed 17698676 reports OR 0.23 (95% CI 0.1 to 0.6) for **working** home AC.
  - The limit closest to the null, 0.6, is about a 1.7-fold reduction. Allowing for rounding of the published limit,
    the range is about 1.5- to 1.8-fold. In every case it is below the 2-fold threshold
    [guyatt2011-grade-rating-up].
  - Criterion 1 in §7 asks for "at least 2-fold at the confidence limit closest to the null". The pooled estimate
    therefore already fails it. Only an adjusted estimate in the full text could change that.
  - The E-value at that limit is about 2.7: 1.67 + √(1.67 × 0.67). Allowing for rounding, the range is about 2.4 to 3.0.
    This is my arithmetic, and the statistician should check it.
  - Several risk factors measured in the same meta-analysis have odds ratios with death above that level:
    - bed-bound: 6.44;
    - psychiatric illness: 3.61;
    - not leaving home daily: 3.35;
    - unable to care for oneself: 2.97.
  - So a confounder that strong on the death side is not a high bar. How strongly any of them is linked to AC is unknown.
  - The E-value paper also frames the value for an **adjusted** estimate [vanderweele2017-e-value]. Whether 0.23 is
    adjusted has not been read.
- **Effect:** the strongest quantitative argument for Moderate (an E-value of about 8.2) shrinks to about 2.7 once the
  confidence limit is used. The owner is currently told that the question waits on unavailable information. That is no
  longer accurate.
- **What would resolve it:**
  - Add the interval and the "working" wording throughout.
  - Restate §1, §4, §6 and §7 on this basis.
  - Ask the evidence librarian (via Kai) to update the record's `x-findings`, which currently says "home AC" with no
    intervals.
  - The register row `public-health-020` already says "working home AC".

**M2. A third position, Very low, is missing, and the bookkeeping that excludes it is not traceable.**
- **Locations:** §1, "the two steps cancel"; §3, Step 5; §6.
- **Problem:** the answer offers only two routes, and both reach Low.
  - **The "explicit route" (+1 for the large effect, −1 for serious risk of bias).** This is not how the cited guidance
    frames the upgrade. GRADE 9 reserves the large-effect upgrade for "methodologically rigorous observational studies"
    [guyatt2011-grade-rating-up]. If the risk of bias is serious, the upgrade is unavailable and the rate-down still
    applies. That gives **Very low**.
  - **The "auditor's route" (withhold the upgrade, do not rate down).** This was mine. Its no-double-counting argument
    covers the confounding domain only. Exposure measurement is a separate domain: AC status was reported by proxies
    after the death, possibly differently for the people who died and the people who survived. The withheld upgrade does
    not use that domain up.
  - Our own recording method feeds the overall risk-of-bias judgement into the rate-down step (`knowledge/
    methodology-auditor/docs/robins-e-domains.md`, "How we record it").
  - §2 does not include GRADE 9's rigour qualifier. Read literally, §2 permits +1 and −1, which nets to Low. So Low is
    defensible, but only on a literal reading of §2 or a provisional judgement. It is not mechanical.
- **What would resolve it:**
  - Add a Very-low position to §6, with its reasoning.
  - State why it is not adopted. One defensible reason: the measurement domain is "some concerns", not "serious",
    pending the full text.
  - Note that §2 is silent on combining a rate-up with a serious risk-of-bias rate-down (see the owner decisions below).

**M3. The case for Moderate in §6 mixes outcomes and misstates what the dossiers relied on.**
- **Location:** §6, Position B: "These ratings rely on the large effect and on the same direction across [three
  studies]".
- **Evidence:** what each dossier actually rests on.

  | Dossier (line) | Rating | Evidence it cites | Outcome it grades |
  |---|---|---|---|
  | `public-health.md` (117) | "Moderate (observational; confounded by wealth/health)" | [bouchama2007-prognostic] [sera2020-airconditioning] [bobb2014-adaptation] | The only one that bears on row 1a |
  | `public-policy.md` (91) | "Moderate (historical)" | [barreca2016-ac-mortality-decline] [bobb2014-adaptation] | Population and historical (rows 1b and 1c) |
  | `environmental-economics.md` (97) | "Moderate–high for protection" | [barreca2016-ac-mortality-decline] and the **modelled** [chua2023-ac-net-mortality] | Population and historical; modelled evidence is capped at low by §2 |

  Two of the three grade a different outcome, which §2 of the answer itself warns against. One leans in part on modelled
  evidence.
- **Why it matters:** the owner reads three dossier "Moderate" ratings as support for Moderate on 1a. In fact only one
  addresses 1a.
- **What would resolve it:** in §6, list each dossier rating with its own basis and outcome. Keep the audit's recorded
  case as the statement of Position B.

**M4. The indoor-temperature proposal (§2 table, §5) reasons inconsistently with §4 and with the audit's practice.**
- **Inconsistency with §4:** §4 rejects mechanism as a reason to rate 1a up ("GRADE does not rate up for mechanism"). §5
  then uses mechanism ("matches what the equipment is built to do") to avoid rating down a single study.
- **Why the study would normally be rated down:** it is n = 51, one event and one city, compares central AC with no
  central AC, and reports a p-value without an interval [williams2019-cambridge-public-housing].
- **Audit practice:** the audit rates single-study rows down for imprecision (rows 2f and 3a). §4 also marks single-city,
  other-climate evidence as contested.
- **Status:** the row is correctly labelled unaudited and kept off screen. I do not grade it here. As reasoned, "Low
  (direction)" is not consistent with how other rows were graded.
- **What would resolve it:** re-reason the row, or withdraw the proposal until the evidence librarian's search for
  hot-humid studies returns. Then submit it for audit.

**M5. The proposed card lacks required labels** (claim rules §1; governance §2 and §4; `scientific-uncertainty.md` §6).
- **Heat-wave death card:**
  - It has no time label. Study periods must be retrieved, or shown as "not recorded".
  - No line carries a `[source-id]`.
  - The exposure should read "working air conditioning at home".
  - The data type should say "pooled odds ratio, meta-analysis of six case-control studies".
  - The interval placeholder can now be filled: 0.1 to 0.6.
  - "The true size of the benefit" contradicts the answer's own verb rule. Prefer "how much of this difference is due to
    air conditioning is uncertain".
- **Context line 1:**
  - It needs periods (1900-2004; 1972-2009) and citations.
  - "Have had lower heat-death risk over time" should read "were associated with lower heat-mortality risk".
- **Context line 2:** it needs periods and citations.
- **Context line 3 (Irma):** it needs three things:
  - the data type: retrospective cohort, Medicare claims, power loss at facility level;
  - the citation;
  - a note that it is an exposure study, not graded, and not an AC grade.
- **Contested label:** missing. See point 2 under "Points to carry".

### Minor

- **m1. Unsupported quantifier (§3).** The answer says AC status "was often reported by proxies". The record says only
  "recall/proxy-reporting bias"; "often" has not been read. Drop "often", or verify it from the full text.
- **m2. Unread setting description (§2 row 1a; card).** "Cities; cooler and less air-conditioned than South Florida" goes
  beyond the record, which says "Mostly USA and Europe". Label it as inference or verify it. The same defect is in my
  audit: "temperate cities".
- **m3. Absence of significance read as absence of a gradient (§3, dose-response).** [bobb2014-adaptation] found "no
  significant evidence", which is not a demonstrated absence of a gradient. It is also city-level, so it cannot test an
  individual-level gradient. Suggested wording: "no city-level gradient was detected; this does not test an
  individual-level gradient".
- **m4. ROBINS-E presented as a validated rating (§3).** "ROBINS-E: serious" reads as a validated assessment.
  ROBINS-E was built for cohort studies, and variants for case-control designs were not available
  [higgins2024-robins-e] (`robins-e-domains.md`). Say the domains were used as a checklist. The same defect is in my
  audit.
- **m5. Incomplete statement of the rate-up rule (§4).** "§2 allows only three reasons to rate up" omits the
  quasi-experiment route. Suggested wording: "three reasons for observational studies that are not quasi-experiments".
  §2 is also narrower than GRADE 9, which lists further "other considerations" such as indirect evidence
  [guyatt2011-grade-rating-up]. A fair statement of the Moderate case should say that it could invoke those only through
  a rule change.
- **m6. Number without an uncertainty label (§5).** The Irma hospitalisation figure, OR 1.16, has no interval and no "not
  quantified" label (claim rules §1). The record has no interval.

### Confirmed sound

- The starting level, the inapplicability of the quasi-experiment route, and the large-effect threshold arithmetic.
- The Navigation Guide caveat.
- Rows 1a to 1d match my audited grades exactly.
- "Not gradable" for heat illness, verified at record level.
- [chua2023-ac-net-mortality] tagged modelled.
- The steelman of the Moderate case is more complete than the one-sentence version recorded in my audit. It adds the
  mechanism argument and the consequence argument and answers both correctly. GRADE separates certainty from
  recommendation strength [guyatt2008-grade].
- The answer discloses its own uncertainties honestly, including the "working" question, the unchecked E-value formula
  and the unaudited indoor row.

## Is the case for Moderate stronger than either of us allowed?

No. On re-examination it is **weaker** for row 1a:
- At the confidence limit, the reduction is under 2-fold and the E-value is about 2.7 (M1).
- The cited guidance ties the large-effect upgrade to methodological rigour (M2).

The only place a higher grade may legitimately live is a different, narrower outcome. A randomised crossover trial found
that older adults' core temperature rose meaningfully at 31 °C and 36 °C indoor temperature compared with 22 °C
[meade2024-indoor-overheating-rct]. Randomised evidence starts high under §2. The outcomes would be lower indoor
temperature against physiological strain, with downgrades for surrogate outcomes, a small sample and laboratory
conditions. That is not a grade for AC against death, and it must be graded separately.

## Errors in my own audit exposed by this review

I disclose these for the owner, who reviews my work. I cannot amend my audit in this task, and Kai should schedule the
amendment.
1. Rows 1a and 1b rest on other climates, so they meet the contested trigger in governance §4. Cross-cutting finding 4
   omitted them. Miriam's §9 is right.
2. The "double penalising" argument for 1a covers confounding only, not exposure measurement (M2).
3. My audit wrote that GRADE's large-effect guidance applies "only when plausible confounding cannot explain the effect".
   At the time the bibliography record did not support that wording. The abstract, now read, says "methodologically
   rigorous observational studies", which is close in substance but not the same.
4. "Temperate cities" (m2) and "ROBINS-E: serious" without the design caveat (m4).

## Points the research director must carry into the design review

1. **Owner decision: the certainty grade for row 1a (working home AC vs heat-wave death).** Three positions should go
   to the owner, not two.

   | Position | Who holds it | Reasoning |
   |---|---|---|
   | **Low** | Miriam; the auditor | The large effect is cancelled or withheld because of serious confounding by health, wealth and functional status. The confidence limit closest to the null is under 2-fold, with an E-value of about 2.7 [bouchama2007-prognostic] [guyatt2011-grade-rating-up] [vanderweele2017-e-value]. |
   | **Moderate** | The case recorded in the audit; `public-health.md` | A 4.3-fold point estimate. Direction consistent across case-control, historical panel and multi-country designs [bouchama2007-prognostic] [barreca2016-ac-mortality-decline] [sera2020-airconditioning]. A plausible mechanism. |
   | **Very low** | Strict reading of GRADE 9 and of our recording rule | With serious risk of bias, no upgrade is available, and the rate-down applies [guyatt2011-grade-rating-up]. |

   What would settle it: the full text of the meta-analysis and its six studies (adjustment, crude or adjusted, study
   periods, heterogeneity, and how AC status was ascertained for people who died and people who survived).
2. **Contested status.** Rows 1a and 1b are contested under governance §4 (different climate). The card must show
   "contested" with the positions above.
3. **Card text.** Fix B1 before the card is used. Apply the M5 labels.
4. **Scope of the 1a grade.** It is not shown for heat illness, indoor temperature or South Florida programmes. Rows 1c
   and 1d stay as audited.
5. **The indoor-temperature row** stays off screen until it is re-reasoned and audited (M4).
6. **Evidence librarian tasks (via Kai):**
   - update the [bouchama2007-prognostic] record: add "working" and the intervals;
   - add "methodologically rigorous" to the [guyatt2011-grade-rating-up] record;
   - retrieve the full text of [bouchama2007-prognostic];
   - search for measured indoor-temperature studies of AC in hot-humid climates.
7. **Statistician (via Kai):** check both E-values (8.16 at the point estimate, about 2.7 at the limit) and whether the
   OR can stand in for a risk ratio.
8. **Proposed claim-rule changes (auditor proposes; owner applies):**
   - **§2:** state whether a large-effect rate-up may be combined with a serious risk-of-bias rate-down, or align it with
     GRADE 9's rigour condition.
   - **`scientific-uncertainty.md` §3:** it permits "Residential AC strongly protects against heat death". That wording
     is stronger than a Low grade and association language allow. Revise it to a graded, associational form.

## Verdict

**Revise.** The recommendation of Low is sound and traceable, but the answer:
- leaves out an interval that is available in the abstract and settles its own test for Moderate;
- omits the Very-low reading;
- mixes outcomes in its Moderate position;
- has a card that states a possible confounder as a fact (blocking for the card text).

**My grade position:** I still hold Low for 1a. That is firmer against Moderate than in my audit, because the
confidence limit is about 1.7-fold and the E-value at that limit is about 2.7. It is narrower against Very low, because
my no-double-counting argument does not cover exposure measurement. If the full text shows unadjusted estimates or
differential proxy reporting, I would move to Very low.

## Sources relied on

bouchama2007-prognostic; guyatt2008-grade; guyatt2011-grade-rating-up; vanderweele2017-e-value; higgins2024-robins-e;
woodruff2014-navigation-guide; barreca2016-ac-mortality-decline; sera2020-airconditioning; bobb2014-adaptation;
chua2023-ac-net-mortality; skarha2021-irma-nursing-homes-power; williams2019-cambridge-public-housing;
meade2024-indoor-overheating-rct. Every id exists in `bibliography.json`. No new sources were added. I read three
abstracts on PubMed (PMIDs 17698676, 21802902 and 28693043) on 2026-12-10.
