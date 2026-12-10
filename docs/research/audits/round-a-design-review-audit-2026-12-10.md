# Audit: Round A scientific design review (Miriam), 2026-12-10

| Field | Value |
|---|---|
| Auditor | Ingrid, methodology auditor (independent; I report, I do not edit the audited file) |
| Date | 2026-12-10 |
| Task | W3-T1, Wave 3 of `docs/plans/2026-12-10-round-a-synthesis.md` (Step 10, Round A synthesis) |
| Audited file | `docs/research/scientific-design-review.md` (Miriam, research director, 2026-12-10, 638 lines) |
| Rules applied | `docs/research/scientific-uncertainty.md` §1-6 (read in full for this task); `docs/research-governance.md` §2, §4; severity guide in `knowledge/methodology-auditor/methods/claim-audit-procedure.md` |
| Roster basis | I review the research director; she does not review me. Not a reciprocal pair. |
| Conflict declaration | I wrote the six Wave 1 challenges this review reconciles, and I set the AC row 1a grade. I judge whether her resolutions resolve **my** findings. I do not accept or reject the AC grade (D1); that is the owner's. Where this audit finds an error of mine, I say so. |
| Verdict | **Revise** (no blocking findings; six major, ten minor). See the last section. |
| Release-gate sample | Not applicable. This is a design review, not a release, so no random sample of 30 was drawn and no seed applies. |

## 1. Scope

**Checked in full**

- The whole review, sections 0-7, against claim rules §1 (five labels), §2 (never-blur), §4 (MAY NOT) and §6 (both positions shown).
- Each proposed resolution of the five blocking findings (CL-B1, EP-B1, ST-B1, ST-B2, AC-B1). I checked each against the fix I wrote in the Wave 1 challenge and against every row of the review that depends on it.
- The five cross-answer disagreements Miriam found herself (DG-15, DG-16, DG-20, DG-33, DG-39). I checked each quoted position against the answer text (by search of the answer files), against `data-quality-and-provenance.md` §3, §5 and §6, and against the bibliography records.
- D1 (AC grade) and D2 (errors in my grading audit) against my AC challenge and `intervention-grades-2026-12-10.md`.
- Every place labelled "proposed", and every "Agreed" status in section 1 against the matching DG row and D decision.
- Records I read: `uejio2024-miami-dade-heat-action-plan` (merged record, plus the two division source records in `_sources/public-policy.json` and `_sources/south-florida-case-study.json`), `miamidade-extreme-heat-page`, `bouchama2007-prognostic`, `hernan2004-selection-bias`, `hersbach2020-era5`, `conlon2020-hvi-pca-critique`, `reid2009-heat-vulnerability-mapping`. Audited grades for rows 1a-1d and 6b.
- The SYNTHETIC EJ demo output lines quoted in DG-20 (`index_weighting_rank_sensitivity.output.txt` lines 39-47).

**Sampled.** I checked these disagreements against my challenges and, where noted, against records: DG-1, 2, 3, 4, 5, 10, 11, 13, 14, 21, 23, 24, 28, 30, 31, 36, 37 and 38 (18 of the remaining 34). Sections 3 and 4: AS-2, AS-17, AS-22, V2, V16, V18 and V25.

**Not checked**

- DG-6, 7, 8, 9, 12, 17, 18, 19, 22, 25, 26, 27, 29, 32, 34 and 35. I did not compare these against the answer texts. Most restate my own findings.
- The six answers line by line. I searched only for the quotes the audited rows use.
- Source existence. I relied on Kai's check that all 57 ids exist in `bibliography.json`.
- Scripts. I have no shell, so I reran nothing. I did not re-check the identical MRI counts behind CL-B1 for this task; I confirmed them myself in Wave 1.
- Web content. I fetched none, so there was nothing to screen for injected instructions. No file I read contained instructions addressed to an agent.
- Ruth's domain review of the same document. I have not seen it.

## 2. Blocking findings: acceptance of the proposed resolutions

| ID | Miriam's resolution (proposed) | Accept / reject | Reason |
|---|---|---|---|
| **CL-B1** | The "local days" check is not carried (1.7). Model values carry "day boundary not confirmed (timezone parameter had no effect on values; see earlier GMT sample)" (AM-C1). Every model-ERA5 comparison carries the same caveat. The question goes to V2. | **Accept** | This applies fixes 1-3 of my challenge word for word. V2 does the work of fix 4. AM-C2, DG-1 and DG-6 carry the caveat consistently. The resolution covers carrying the check into the **design**. The climatologist's answer file still contains the false check until Cyrus revises it. |
| **EP-B1** | No display rule for "603" is carried. It stays off screen until V16, V17 and a statistician check are done. A working-document label is given. The county page's "~600" keeps "county estimate; method not published". The two figures are never merged. D4 decides the rest. | **Accept** | This matches fixes 1, 2, 3 and 5. The working label traces to the merged record: "on hot humid days 7.8% (603 deaths) of summer deaths per year associated with same/previous-day heat". Its missing items are marked "not yet read", which satisfies §1. Fix 4 (restating that no local study exists) is carried as DG-24 under V16. That is acceptable because the record already shows a time-series analysis. **Condition:** D4 option (b) must be relabelled (finding M3 below). |
| **ST-B1** | No-adjustment justified by the estimand definition only (AM-S3). E4 is a non-interpretable descriptive decomposition (AM-S4). The demo "illustrates under an assumed DGP" (AM-S11). A sorting DGP with a direct income-LST arrow is added (V21). "Pathways, not confounders" is not carried. | **Accept** | This applies fixes 1, 2, 4 and 5. AM-S4 states the mediator-and-proxy reading as I wrote it. Fix 3 (line 124 of the answer) is author revision and is not needed for the design. |
| **ST-B2** | Open, owner decision D5. Option (a) is proposed: E1 on published estimates, ACS error as a misclassification-sensitivity row, components side by side and never combined silently. | **Accept the routing** (this is not a resolution) | D5 states my position correctly: either definition is acceptable if it is explicit. Option (a) matches my resolve option 2, and option (b) matches option 3. **Condition:** AM-S2 must carry D5 (finding M1 below). |
| **AC-B1** | Replace the card sentence with my wording, verbatim. The card is not used until D1 (AM-A3). | **Accept** | The text is identical to my fix. It is hedged and cited [bouchama2007-prognostic]. Accepting it resolves the card **sentence** only. The grade stays D1. The card also still needs all of AC-M5 (finding m8). |

No resolution is rejected, so none goes to the owner as a dispute between the research director and the auditor.

## 3. Blocking findings in this audit

None. Under my severity guide, no statement in the review is a MAY NOT item. None presents LST as air temperature, draws individual inference, makes a causal claim on screen, or carries an untraceable number. Section 5 below records the claim-rule walk.

## 4. Non-blocking findings

### Major

**M1. AM-S2 presents E1 as agreed while its definition is the open blocking finding ST-B2.**
- **Location:** §1.5 AM-S2, "Agreed, conditional on ST-m4, m8, D7".
- **Problem:** ST-B2 fix 1 is to state whether E1 is defined on published estimates or on true income. That is D5, and it is open. My ST challenge said the blocking items must be resolved before "the corresponding parts of the answer enter `scientific-design-review.md` as agreed methods". Sections 0, 1.7, 5 and D5 are correct. The status cell in the row the owner will read for E1 is not.
- **Rule:** severity guide, "duplicate rows that disagree"; governance §4.
- **Resolve:** add "and D5 (ST-B2: whether E1 is defined on published estimates or true income; its headline interval)" to AM-S2's conditions.

**M2. AM-H7 puts the AC row 1a grade into an agreed on-screen guardrail without "contested" and without waiting for D1.**
- **Location:** §1.4 AM-H7, "The AC replacement wording carries its grade line: 'low certainty (GRADE-style, project rule); measured; case-control studies, mostly USA and Europe; outcome: individual heat-wave death'".
- **Problem:**
  - Row 1a meets the governance §4 contested trigger (other climate). D1 says it must display as contested whatever the grade.
  - AM-A3 withholds the heat-wave death card until D1, yet AM-H7 marks the same grade line "Agreed" for screen text.
  - **The defect starts with me:** my EP-N4 fix gave this grade line without "contested". I found the contested error only later, in the AC challenge. Miriam copied my wording faithfully.
- **Rule:** severity guide, "contested status not shown"; claim rules §6; governance §4.
- **Resolve:** add "contested (evidence from other climates)" to the grade line, and make AM-H7 "conditional on EP-N4, N5 and D1". This would become blocking at the release gate if it reached a screen unchanged.

**M3. D4 option (b) would display a high-stakes health number before its methods are read and before statistician review, and does not say so.**
- **Location:** §6 D4(b), "Displayed now with the interim working label from the register".
- **Problem:**
  - EP-B1 fix 5 and governance §1 require the statistician to check the number before display.
  - V16 is the gate on display.
  - D4 records my position against (c) but not against (b).
- **Rule:** governance §1 (the statistician reviews every number); EP-B1.
- **Resolve:** state in D4(b) that it bypasses V16, V17 and the statistician check. Record my position: (a) is the only option consistent with EP-B1, and I would block (b) or (c) at the release gate.

**M4. DG-20 credits the statistician with my reasoning.**
- **Location:** §2.3 DG-20, Position B, "... drop them only in a sensitivity row, because high-CV tracts are not random (ST §7)".
- **Problem:**
  - ST §7 (line 286) gives the purpose of the row as "Influence of edge tracts". It gives no non-randomness argument.
  - "High-CV tracts are not random" is my conjecture in ST-M5 ("There may be good analytic reasons ...").
  - Separately, "Why they differ" asserts that the CV rule is "a rule written for display". That presumes the answer to the question D8 asks the owner. `data-quality-and-provenance.md` §5 places the rule under "Tract summaries" and states no scope.
- **Rule:** governance §4 (both positions stated fairly, with correct sources).
- **Resolve:**
  - Position B: "keep in primary, drop in a sensitivity row (ST §7; stated purpose 'influence of edge tracts')".
  - Add separately: "The auditor notes that exclusion may bias the result if high-CV tracts are not random (ST-M5; untested, V11)".
  - Reword "Why they differ" to: "The rule sits under 'Tract summaries'; whether it governs analysis is not stated (D8)".

**M5. DG-39 and D2 item 5 rest on my own false statement. The "Chief Heat Officer" role is in two project records.**
- **Location:** §2.7 DG-39, Position B ("no project record states her role (EP-N13)"); §6 D2, "A fifth item".
- **Evidence:**
  - `_sources/public-policy.json` and `_sources/south-florida-case-study.json` (record `uejio2024-miami-heat-action-plan`, aliased) both have `x-findings` "... co-authored by Miami-Dade's Chief Heat Officer". The public-policy record also has `x-limitations` "co-authored by the implementing official".
  - The merged `bibliography.json` record `uejio2024-miami-dade-heat-action-plan` has different `x-findings` that do not mention the role.
  - None of the records gives the location the role was read from. Its `x-verified` is "crossref", which covers metadata.
- **Judgement on her fifth error:** correct in part, wrong in direction.
  - Audit row 6b does need amending: it cites the merged record, and the merged record does not carry the phrase.
  - Row 6b is not unsourced. It matches two division records.
  - **The larger error is mine:** EP-N13's "No project record states her role" is false. Ruth's phrase also traces to those division records.
- **Rule:** governance §6 (findings only from text actually read); claim rules §3 (policy facts dated and sourced).
- **Resolve:**
  - Rewrite DG-39 Position B as: "the role is in two division source records but not in the merged record the citation resolves to; no location read is recorded".
  - In D2, keep item 5 as "row 6b cites a record that lacks the phrase".
  - Add **item 6**: "EP-N13 wrongly said no project record states the role".
  - The evidence librarian confirms the role from a location actually read and carries it into the merged record, or both phrases are dropped. See also new decision D21.

**M6. AM-R3 is "Agreed", but DG-10 sends the same question to the owner (D15d).**
- **Location:** §1.2 AM-R3 (static land mask, "Agreed, conditional on RS-M4"); §2.2 DG-10, "Who decides: Owner (D15d)"; §6 D15d, "reconcile the land denominator".
- **Problem:** one row settles the question and another leaves it open. AM-R3 matches the current project rule (data-quality §6, NLCD class 11), so the substance is defensible. The owner still cannot tell whether D15d is live.
- **Rule:** severity guide, "duplicate rows that disagree".
- **Resolve:** make AM-R3 "Agreed under the current project rule; owner may change it under D15d". Alternatively, drop the land denominator from D15d and from DG-10's "Who decides".

### Minor

| # | Location | Problem | Rule | What would resolve it |
|---|---|---|---|---|
| m1 | AS-17 | [hernan2004-selection-bias] is cited for "latent confounders, so no causal reading can be identified". The record covers selection bias (conditioning on a common effect) and distinguishes it **from** confounding. | Governance §6 | Drop the citation and label the sentence as design reasoning, or cite a source on unmeasured confounding. |
| m2 | AS-2 | "About 25-31 km across" is cited to [hersbach2020-era5], whose record says "~31 km". The 25 km figure is derived from the CL answer (line 112). | Governance §6 | Write "~31 km [hersbach2020-era5]", or mark 25 km as derived. |
| m3 | DG-4 (also DG-3) | The hot-night counts omit the threshold, which is part of the metric label (daily minimum ≥ 26.67 °C / 80 °F). | Claim rules §1 | Add the threshold. |
| m4 | DG-13 | Position A quotes "at least 3 per season" as a rule. data-quality §5 says "proposed N ≥ 3 per season". | Governance §4 (fair statement) | Add "proposed". |
| m5 | DG-15 | Position A omits that RS §1 already computes **areas** in EPSG:5070. Only the zonal statistics run on UTM 17N. Otherwise DG-15 is accurate: data-quality §3 line 52 allows UTM for pilot rasters, and §6 line 109 requires equal-area. | Governance §4 | Add "areas in EPSG:5070" to Position A. |
| m6 | DG-16 / D11 | Position A gives no reasoning. Imani's case is the explicit "proxy" qualifier, a card that says "not a statement about any resident", and the owner's own brief ("study unequal heat exposure", EJ answer line 3). The quotes in Position B are accurate (ST line 16; RS line 90). | Governance §4; claim rules §6 | Add Position A's reasoning. |
| m7 | D14d | It states "Ingrid says the 1991-2020 normal is primary" as if this were my dashboard preference. CL-M4 was a consistency finding against the answer's own baseline table. I proposed the three dashboard options and took no position. | Governance §4 | Write "Ingrid: holds no position on the dashboard comparator; CL-M4 required the answer to follow its own table". |
| m8 | AM-A3 | It lists only the heat-wave death card items of AC-M5. It omits the context-line fixes (periods, citations, association verb, Irma data type and "not an AC grade") and the contested label. | Claim rules §1, §6 | Write "all AC-M5 items, including context lines 1-3 and the contested label". |
| m9 | V2 fail criterion | "Model values stay on methods pages" settles D14e against Cyrus's position (a labelled dashboard value) in the fail branch. | Governance §4 | Write "model values keep 'unconfirmed' labels; placement per D14e". |
| m10 | AM-H5 | [conlon2020-hvi-pca-critique] is cited for the effect-modification design rule. The record supports only the motivation: unsupervised HVI was not associated with mortality, while supervised HVI was. | Governance §6 | Cite it for the motivation, and attribute the design to EP §9 and EJ §3. |

**Noted, not a finding.** On DG-14 I concede Miriam's reading. 15:40 UTC is 11:40 EDT, so data-quality §4 is imprecise for summer, not "wrong for EDT" as my RS challenge said. Labels use observed times either way.

## 5. Claim-rule walk (whole document)

| Check | Result |
|---|---|
| Five labels on numbers | Pass with exceptions m2 and m3. Carried correctly: AM-C2 (full labels plus "not for app display"), D1 (all five), the EP-B1 working label, DG-2, DG-31, DG-32 and AS-8. |
| LST is not air temperature | Pass. No row equates them. AM-R6 makes air temperature a comparison, never a validation. |
| No individual inference from area data | Pass. AM-S1 applies ST-M1. AM-E8's template is an area statement. AM-H1 forbids tract risk predictions. |
| Associations are not effects | Pass. No causal verb is used for an observational result. "Effect modification" and "effect size" are technical terms. "Protects" appears only when quoting the §3 rule that D3(b) proposes to change. |
| Projections are ranges | Pass. AM-C5 requires multi-model, multi-scenario ranges. The single-run figure is a labelled methods illustration. |
| SYNTHETIC labelled | Pass. DG-20, DG-31, DG-32, the ST-B2 register row and D8 all carry it. AM-S11 makes the rule binding. |
| Only audited intervention grades | Pass. Rows 1a-1d match `intervention-grades-2026-12-10.md` (Low, Low, Very low, not gradable). The indoor-temperature proposal (DG-37) is labelled unaudited and kept off screen. Dossier "Moderate" ratings appear only as a recorded position in D1. AM-H7 needs "contested" (M2). |
| MAY NOT list (§4) | Pass. The "600" label is kept for the county page figure only, and the Uejio estimate is never given it. |
| Both positions shown (§6, governance §4) | Pass with exceptions M4, M5, m4, m5, m6 and m7. |

## 6. Answers to the brief's questions

1. **Blocking findings:** all four proposed resolutions are accepted, and the ST-B2 routing to D5 is accepted (section 2). Two conditions attach: M1 and M3.
2. **Does the review decide anything I blocked?** No. The 603 display, E1's interval, "pathways", the "local days" check and the card sentence are all withheld or routed. One status cell, AM-S2 (M1), presents a blocked item as agreed.
3. **Disagreements:**
   - DG-15 and DG-33 are fair and correctly sourced (m5 is a small omission).
   - DG-16 is accurate but one-sided in its reasoning (m6).
   - DG-20 misattributes reasoning (M4).
   - DG-39 rests on my error (M5).
   - The sampled rows are fair, apart from m3 and m4.
4. **Claim rules:** section 5.
5. **AC grade:** D1 is stated as the owner's decision. It records my position (Low, firmer against Moderate, narrower against Very low, the 0.1-0.6 interval, the E-value of about 2.7 at the limit, and the move to Very low on unadjusted or differential evidence), her Low (with her +1/-1 route and my dispute of it), the Very-low reading and the recorded case for Moderate. The rebuttal inside the Moderate cell ("would be a rule change") is what I asked for in AC-m5. The labels of the 0.23 figure are complete, and her not having read the abstract is disclosed. **Her fifth error is correct in part:** see M5.
6. **Proposals:** D4(a), D5(a), D7(c), D11(b), AM-C8 (and D14d) and AM-E8 are all marked "proposed" or "my proposal". So are D8 and the D19 rule rewording, which the brief did not list. None is presented as decided.
7. **Building or skipped review:** nothing is built. V-items name roles and pre-registration of thresholds. D17 is routed to Vera for security review. Two places weaken review:
   - D4(b), which bypasses the statistician check (M3);
   - the "Agreed" statuses of section 1, which rest on corrections no author has yet accepted. Under governance §4 an author may still dispute them after one revision, and that round is not scheduled (new decision D20).

## 7. Owner decisions to add or reword

- **D2 (reword):** item 5 becomes "row 6b cites a merged record that lacks the phrase". Add **item 6**: "EP-N13 wrongly said no project record states the role" (M5). Both items belong in your monthly sample of my decisions.
- **D4 (reword):** state that (b) bypasses V16, V17 and the statistician check. Record my position: only (a) is consistent with EP-B1, and I would block (b) or (c) at the release gate (M3).
- **D14d (reword):** I hold no position on the dashboard comparator (m7).
- **New D20, the revision round.** Schedule the one-revision round for all six answers (governance §4) before section 1 is frozen or used to build anything. Until then, every "Agreed, conditional on X" row can still become contested. This decision links to D16.
- **New D21, merged bibliography records.** `build_bibliography.py` merges aliased records and keeps one division's `x-findings`. Findings recorded by other divisions disappear from `bibliography.json`; Uejio 2024 is the example (M5). Both Kai's id check and my record checks read only the merged file. Options:
  - (a) the evidence librarian lists every merged record whose division findings differ, and those findings are reconciled;
  - (b) you change the owner-only script to keep all division findings.

  I propose (a) first. No opposing position is recorded.

## 8. Verdict

**Revise.** No finding blocks. I accept the proposed resolutions of CL-B1, EP-B1, ST-B1 and AC-B1, and the routing of ST-B2 to D5. Six major corrections are needed before you decide from this document, and each is a sentence-level edit: AM-S2 conditional on D5; "contested" and D1 added to AM-H7; the D4(b) bypass stated; the DG-20 attribution corrected; DG-39 and D2 corrected for my EP-N13 error; AM-R3 and D15d reconciled. Re-audit will cover only the changed rows.

**One-line verdict:** Revise; the four proposed blocking resolutions are accepted and ST-B2 is correctly left to the owner, but six sentence-level corrections (AM-S2, AM-H7, D4(b), DG-20, DG-39/D2, AM-R3) must be made before the owner decides from it.

---

**Summary:** The review is faithful to the challenges, keeps every blocked item off the design, and labels its proposals. I accept all four proposed blocking resolutions. Six major fixes remain: inconsistent status cells, a missing contested label, an unstated review bypass in D4(b), one misattribution, and a fifth "error" that rests on a mistake of mine.

**Uncertainty and limits:** I did not rerun scripts, fetch sources or read full texts. I did not compare 16 of the 39 disagreements against the answers. I did not check where the "Chief Heat Officer" role was read in either division record.

**Files changed:** `docs/research/audits/round-a-design-review-audit-2026-12-10.md`

**Needs review by:** the project owner (the auditor's reviewer).

**Decisions for the owner:** section 7 (D2, D4 and D14d reworded; new D20 and D21).

---

## Wave 4 re-check (2026-12-10)

| Field | Value |
|---|---|
| Auditor | Ingrid, methodology auditor |
| Task | Step 10, Round A, Wave 4: re-check of Miriam's one revision of `docs/research/scientific-design-review.md` (725 lines) |
| Scope | **Changed rows only**, as listed in the document's "Revision record" (lines 690-724), plus the rows those changes touch: header, §0, §1 scope, AM-C2, AM-R3, AM-R7, AM-E1, AM-E7, AM-H5, AM-H7, AM-S2, AM-S8, AM-A3, §1.7, §2 note, DG-3, DG-4, DG-10, DG-13, DG-15, DG-16, DG-20, DG-22, DG-39, AS-2, AS-15, AS-17, AS-22, V2, V16, V18m/n, §5 intro and register, D1 notes, D2, D4, D10, D11, D14c, D14d, D15d, D16, D20, D21, §7. Unchanged rows were not re-audited. |
| Rules applied | `scientific-uncertainty.md` §1, §2, §4, §6; `research-governance.md` §2, §4 (re-read: §4 contested triggers include "a single study, a single city, or a different climate") |
| Evidence read | `bibliography.json` records: `uejio2024-miami-dade-heat-action-plan`, `schinasi2018-microclimate-meta`, `bouchama2007-prognostic`, `guyatt2011-grade-rating-up` (`x-findings`), `zhang2014-mrp`, `flanagan2011-svi`, `atsdr2024-svi`. `knowledge/environmental-epidemiologist/docs/04-cdc-places-model-based-estimates.md` §1. EJ answer lines 40, 46 and 49. Ruth's W3-T2 record in `docs/plans/2026-12-10-round-a-synthesis.md` (lines 60-98). |
| Not checked | Scripts (no shell); web sources (none fetched); full texts. Ruth's re-check of her own seven findings is hers, not mine. |
| Release-gate sample | Not applicable (design review, not a release). No sample, no seed. |
| Verdict | **Accept, with residual items for the owner.** No blocking finding. |

### W4-1. My Wave 3 findings

| Finding | Resolved? | Note |
|---|---|---|
| M1 (AM-S2 and D5) | Yes | The condition text matches my fix word for word. |
| M2 (AM-H7) | Yes | "Contested (evidence from other climates)" is added, the grade is tied to D1, and the status is "conditional on EP-N4, N5 and D1". |
| M3 (D4(b)) | Yes | D4(b) and D4(c) both state that they bypass V16, V17 and the statistician check. My position is recorded as I gave it. |
| M4 (DG-20) | Yes | Position B now cites ST §7's stated purpose. The non-randomness argument is attributed to me and marked untested (V11). "Why they differ" now leaves the rule's scope to D8. |
| M5 (DG-39, D2) | Yes | Position B matches my wording. D2 items 5 and 6 are correct. V18n is added. |
| M6 (AM-R3, DG-10, D15d) | Yes | The three rows now agree. |
| m1-m10 | Yes, all ten | Each matches the fix I gave. AS-2 cites [hersbach2020-era5] twice, which is harmless. |
| D2, D4, D14d reworded | Yes | — |
| D20, D21 added | Yes | Both match §7 of my audit. Options and positions are stated fairly, and each records "Opposing position: none recorded". D20 is linked from the header, §0, the §1 scope and D16. |

### W4-2. Ruth's changes, checked against the claim rules

- **R-1, AM-E1 (Uejio row): compliant.**
  - The quote is verbatim from the merged record's `x-findings`.
  - All five labels are present, and the missing items are marked "not yet read".
  - The "and/or" reading is correct, the verb is associational, and LST is named.
  - The governance §4 contested trigger (one study, one county) is applied, and the row says it is never a statement about residents.
  - The V16 extension is correct. The EJ-m3 and EJ-m4 conditions are supported by the EJ answer: lines 40 and 49 contain "matters most", and line 46 omits Indigenous residents.
- **R-2, AM-E7 and AM-S8 (PLACES inputs): compliant, with one omission (residual r3).**
  - The inputs match the knowledge file §1, and tract income is not among them.
  - SVI is described as its two records state.
  - The text says the input list will be cited from a bibliography record only after V18a/b.
- **R-3, AM-R7 (schinasi wording): compliant as a reading.**
  - The source supports reading the figure as a ratio of relative risks (RRR 1.06, 95% CI 1.03-1.09). The record's `x-limitations` reads "area-level effect modification", and the record's own "6% higher risk" wording goes to V18m.
  - All five labels are present.
  - Residuals r1 and r2 apply.
- **R-4, D1 notes and AS-22: compliant.**
  - Each note traces to a record. `bouchama2007-prognostic` lists recall and proxy-reporting bias. `guyatt2011-grade-rating-up` gives the ≥2-fold and ≥5-fold thresholds without saying whether they apply to the point estimate or the interval.
  - **I concede Ruth's point:** applying the threshold to the confidence limit is my reading, not the record's. My D1 cell already says it applies the threshold to the limit, so it needs no change.
- **R-4, card sentence.** Leaving the sentence unchanged and routing both wordings to the owner under D1 is procedurally correct: Miriam wrote the card and I wrote the accepted sentence, so neither of us can choose. See r4.
- **R-5, AS-15: compliant.** The conditions are stated and the question goes to Theo. It is not decided here.
- **R-6, AM-C2 and D14c: compliant.** The rows say explicitly that the thresholds have no health anchor.
- **R-7, DG-22 and D10: compliant.** The strongest form of Position B is attributed to Ruth and marked as not adopted. It is framed as testable, not as a finding.
- **Author comment, §7: compliant.** The PLACES records stay unverified, so AM-H2 is unchanged.

### W4-3. Residual items for the owner

None of these blocks. All four are minor, and none is on a screen yet. They are not disputes with the author; they are new findings in revised text. Miriam's one revision is used up, so each is fixed at the next edit by the file's owner or decided by you.

| # | Location | Problem | Rule | Fix | Severity |
|---|---|---|---|---|---|
| r1 | AM-R7, health line | The rewording is correct, but the line is headed for layer text without a certainty grade or a contested label. The evidence is from mostly high-income countries with heterogeneous metrics, which is a different climate under governance §4. AM-E1 applies the trigger to Uejio, so AM-R7 is inconsistent with it. | Governance §2, §4; claim rules §6; V19 | Add "graded under V19 and labelled contested (evidence from other climates) before it becomes layer text". | Minor; it becomes blocking if it reaches a screen without both |
| r2 | AM-R7 ("the one local area-level result"); also §1.7 | "The one" asserts that no other such study exists. No systematic local search is recorded. This is the same overreach, in the opposite direction, as "none was retrieved" (DG-24). | Governance §6 (findings only from text read) | Write "the local area-level result in our library (no systematic local search recorded)". | Minor |
| r3 | AM-E7 | The input list drops the knowledge file's qualifier "some or all of" (inputs vary by measure). | Governance §6 | Add "some or all of, by measure". | Minor |
| r4 | AC card sentence (AM-A3, D1) | **Conflict declared: I wrote the current sentence.** Neither wording is a §4 MAY NOT item. On the claim rules alone, Ruth's "make the link look stronger" is the more compliant of the two. My "look more protective than it is" presupposes a protective effect, while row 1a is Low and D3(b) moves the permitted AC statement to an associational form. "The link" needs a stated referent. One option for you: "That would make the link between air conditioning and fewer heat-wave deaths look stronger than it is [bouchama2007-prognostic]." | Claim rules §2 (association vs causation); governance §5 (independence) | Owner chooses under D1. | Minor; owner's choice |

### W4-4. Verdict

**Accept, with residual items r1-r4 for the owner.**
- All of M1-M6 and m1-m10 are resolved.
- D2, D4 and D14d are reworded as I asked, and D20 and D21 are added correctly.
- Ruth's changes comply with the claim rules, with three minor residuals (r1-r3).
- The card wording is correctly left to you (r4).
- The document may go to you for decisions. Nothing in it is ready to publish, and the section 1 "Agreed" rows stay open until the revision round for the answers (D20).

**Files changed:** `docs/research/audits/round-a-design-review-audit-2026-12-10.md` (this section appended; the earlier sections are unchanged).
