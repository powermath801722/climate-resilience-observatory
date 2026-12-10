# Plan: Step 10, Round A synthesis (2026-12-10)

Owner: Kai (orchestrator). Requested by the project owner: collect the six Round A answers, have the methodology auditor
challenge each one independently, have the research director reconcile them into `docs/research/scientific-design-review.md`.
Do not build. The main session runs the repository checks, updates `docs/STATUS.md` and pushes (another review runs in
parallel: `docs/plans/2026-12-10-design-review-round-b.md`).

## Pre-flight facts (Kai, 2026-12-10, before Wave 1)

| Check | Result |
|---|---|
| `python3 -I docs/research/interviews/round-a/climatologist/hot_nights_step10.py data/raw/open-meteo/step10` | exit 0; output byte-identical to `hot_nights_step10_output.txt` (`diff` empty) |
| `python3 -B analysis/round_a/heat_income_gap_synthetic.py` | exit 0; output byte-identical to `heat_income_gap_synthetic_output.txt` (`diff` empty) |
| Scripts use the network? | No: both read only local files (cached Open-Meteo responses; numpy synthetic data) |

These confirm reproducibility only. They say nothing about whether the methods or claims are right; that is the auditor's
and statistician's job.

## Wave plan

| Wave | Task | Owner | Inputs | Output | Reviewers |
|---|---|---|---|---|---|
| 1 | W1-T1 Challenge climatologist answer | Ingrid (methodology-auditor) | `round-a/climatologist.md`, script, output, pre-flight facts | `docs/research/audits/round-a-challenge-2026-12-10-climatologist.md` | Owner (auditor is reviewed by the owner) |
| 1 | W1-T2 Challenge remote-sensing answer | Ingrid | `round-a/remote-sensing-specialist.md` | `...-remote-sensing-specialist.md` | Owner |
| 1 | W1-T3 Challenge environmental-justice answer | Ingrid | `round-a/environmental-justice-researcher.md` | `...-environmental-justice-researcher.md` | Owner |
| 1 | W1-T4 Challenge epidemiologist answer | Ingrid | `round-a/environmental-epidemiologist.md` | `...-environmental-epidemiologist.md` | Owner |
| 1 | W1-T5 Challenge statistician answer | Ingrid | `round-a/statistician.md`, `analysis/round_a/`, pre-flight facts | `...-statistician.md` | Owner |
| 1 | W1-T6 Challenge research director's AC-grade answer | Ingrid | `round-a/research-director-ac-grade.md`, `audits/intervention-grades-2026-12-10.md` | `...-research-director-ac-grade.md` | Owner |
| 2 | W2-T1 Reconcile into the design review | Miriam (research-director) | six answers + six challenges | `docs/research/scientific-design-review.md` | Ingrid, Ruth (roster) |
| 3 | W3-T1 Audit the design review | Ingrid | W2 output, W1 challenges | `docs/research/audits/round-a-design-review-audit-2026-12-10.md` | Owner |
| 3 | W3-T2 Domain review of the design review | Ruth (environmental-epidemiologist) | W2 output | returned to Kai; recorded below | Kai routes |
| 4 | W4 (only if W3 blocks) One revision by Miriam, re-check by the blocking reviewer; still blocked after one revision goes to the owner with both positions | Miriam, then reviewer | W3 findings verbatim | revised review | as W3 |

Why six parallel auditor calls instead of one: each answer gets a challenge written in a context that has not read the other
five answers or their challenges (no anchoring), and they run at once. Cost: no single call sees cross-answer conflicts; the
research director finds those in Wave 2 and the auditor checks them in Wave 3.

Real dependencies: W2 needs all of W1; W3 needs W2; W1 tasks are independent of each other.

## Independence notes (stated, not resolved by Kai)

- W1-T6: the auditor graded AC as Low in `audits/intervention-grades-2026-12-10.md`; the research director's answer agrees.
  The auditor is therefore challenging an argument for her own grade. She is the roster reviewer and was told to declare it.
  The AC grade is an **owner decision**; neither the auditor nor the director accepts it.
- W3-T2: Ruth is the roster domain reviewer of the research director, and she wrote one of the six answers. She is recused
  from judging how her own answer was reconciled; she may flag misrepresentation of her position as an author comment only.

## Hand-off log

| When | From → to | What | Result |
|---|---|---|---|
| W1 start | Kai → Ingrid x6 (one message, parallel) | One brief per answer; T1 and T5 carry the pre-flight rerun facts; T6 carries a conflict declaration | All six files written by 07:04 UTC |
| W1 end | Ingrid → Kai | `docs/research/audits/round-a-challenge-2026-12-10-*.md` | All six: **Revise**. Blocking: climatologist 1, remote sensing 0, EJ 0, epidemiologist 1, statistician 2, AC grade 1 |
| W2 start | Kai → Miriam | Six answers and six challenges (paths), the auditor's blocking findings listed by id, owner rules | `docs/research/scientific-design-review.md` (638 lines) |
| W2 end | Miriam → Kai | Proposes CL-B1, EP-B1, ST-B1 and AC-B1 as resolved, pending auditor acceptance; ST-B2 is open (owner decision D5); 19 owner decisions; 39 disagreements; 23 assumptions; 25 validation items | Kai check: all 57 cited source ids exist in bibliography.json (existence only) |
| W3 start | Kai → Ingrid and Ruth (one message, parallel) | Ingrid: block-by-block acceptance, full audit of DG-15/16/20/33/39, claim rules. Ruth: domain review, recused from her own answer; text only | see below |
| W3-T2 end | Ruth → Kai | Domain review, recorded verbatim in substance below | **Accept with minor changes**; 0 blocking, 1 major, 6 minor |
| W3-T1 end | Ingrid → Kai | `docs/research/audits/round-a-design-review-audit-2026-12-10.md` | pending at time of writing |

## W3-T2 record: Ruth (environmental epidemiologist), domain review of scientific-design-review.md, 2026-12-10

**Scope.** Ruth read the whole document. She checked the CL, RS, EJ, ST and AC content against the answers, the challenges,
the bibliography records and her knowledge folder. She was recused from everything derived only from her own answer:
AM-H1 to H8, DG-23 to DG-29, DG-39, EP-B1, D4, D13a, D18, V16, V17, V19, V20 and AS-18 to AS-20. She did not recompute the
E-values. Her evidence is at record and abstract level only.

**Findings.**
1. **Major. AM-R7, AM-S8, V16, AM-E1/E2.** The review does not carry the one local area-level result linking LST and
   severe heat-related illness [uejio2024-miami-dade-heat-action-plan]. The EJ indicator choice rests on that result.
   The auditor's EJ-m3 (unsupported "matters most" superlatives) and EJ-m4 (omitted Indigenous residents) are not
   carried, although section 1 says the corrections are written in.
   Resolve: add EJ-m3 and EJ-m4 as conditions, and extend the Uejio reading to its outcome definition, unit and LST metric.
   Until then, no "no local LST-health evidence" wording.
2. **Minor. AM-E7, AM-S8.** "Share ACS inputs" and "circular with ACS income" overstate the mechanism. Per
   knowledge/environmental-epidemiologist docs/04 §1, the PLACES inputs are BRFSS individual demographics, county poverty
   share and block populations; tract income is not an input. The rule itself still holds.
   Resolve: name the inputs, via V18a/b.
3. **Minor. AM-R7.** RS §4 line 87 says "6% higher heat-related risk". The source supports only area-level effect
   modification, a ratio of heat effects [schinasi2018-microclimate-meta]. The Wave 1 challenge missed this.
   Resolve: reword before it becomes layer text.
4. **Minor. D1 and AS-22 (health evidence only; no view on the grade).**
   - The size of recall and proxy-reporting bias needs the full text; its presence is already established.
   - "Below 2-fold" applies the threshold to the interval, which is a reading, not what the source says.
   - Indirectness for South Florida (AC contrast, outages) is not stated, and no local AC prevalence figure is verified.
   - Card wording: "look stronger", not "look more protective than it is".
5. **Minor. AS-15.** "Attenuated, not reversed" holds only under classical non-differential error and a monotone
   relation. State these conditions (Theo to check).
6. **Minor. AM-C2, D14c.** The 26.0-27.0 °C hot-night thresholds are climate descriptors with no health anchor; say so.
7. **Minor. DG-22.** Position B is under-stated. Its strongest form is race as a proxy for unmeasured structural
   exposures (AC, housing), which is effect modification that could be tested.

**Author comment (not a review finding).** Section 7 says the CDC PLACES methodology pages were not read in Round A.
Ruth's answer, line 77, says she read the page through another tool on 2026-12-10. She agrees that the bibliography
record is still unverified, so condition AM-H2 stands.

**Verdict:** accept with minor changes. Nothing blocks, but finding 1 should be fixed first.
**Routing Ruth asked for:** Theo on AS-15; Miriam on findings 1 and 4. These need Kai to route them in a revision round;
not yet done.
