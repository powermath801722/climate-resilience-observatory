# Round C review: claim provenance display (evidence librarian)

- **Reviewer:** Ingrid, methodology auditor (independent). This is a report only. I did not edit the reviewed file.
- **Date:** 2026-12-10
- **Reviewed item:** `docs/product/claim-provenance-display.md`, written by Margo (evidence librarian), Round C. It
  covers the chip, card, panel and library-record design, the grade vocabulary, verification-status treatments, export
  rules, three worked examples, and open questions Q1-Q4 and D1-D5.
- **Independence:** I am the roster reviewer for the evidence librarian. Margo does not review my work, so this is not
  a reciprocal pair. One conflict to declare: the design draws on my own audit,
  `docs/research/audits/intervention-grades-2026-12-10.md`. Where my audit is part of a problem, I say so (findings
  12 and 14). I do not grade my own audit here.
- **Rules applied:** `docs/research-governance.md` §§2-4 and §7; `docs/research/scientific-uncertainty.md` §§1-6; the
  source-verification skill; `scripts/verify_citations.py` (read only, not run). Severity follows
  `knowledge/methodology-auditor/methods/claim-audit-procedure.md`.

## Verdict: **fix** (revise before the design goes to engineering)

There are no blocking findings. The design never shows the register's `confidence` as a grade. The five register rows
are quoted exactly, and nothing it would display is on the may-not list. There are **eleven major findings**:

- The grade is attached to the wrong unit (a sentence or study rather than an audit row).
- "No evidence found" links to a search log that does not exist.
- Two states fail open: the descriptive-versus-pending heuristic, and unchecked or unreachable links shown as normal.
- The phone layout truncates the contested flag.
- The contested block does not yet match governance §4.

Each has a concrete fix. None needs a change to governance, except the §4 clarification in decision O3.

## What I checked

| Check | Result |
|---|---|
| Register rows `public-policy-015`, `environmental-economics-024`, `infrastructure-005`, `infrastructure-006`, `urban-ecology-015` against `evidence-register.csv` | All five are quoted exactly. Each has `grade = not graded`, as the design says. |
| Audit rows 2h, 5a-5d and 6a against my audit | Grades and measured/modelled tags are correct. Omissions and one misreading are listed below (findings 10 and 13). |
| `x-study-design`, `x-limitations` and `x-aliases` quoted for `middel2020-reflective-pavement-mrt`, `taha2024-pacoima-cool-pavement` and `benmarhnia2016-montreal-hap` | Exact. Both aliases exist. |
| `choi2022-greenness-heat-mortality` status in `citation-audit.md` | `verified`, `erratum (Crossref)`, as the design says. `rojasrueda2019-greenspace-mortality-meta`, the other row 2h source, also carries an erratum. The design does not mention it. |
| `[ito2018-equitable-ac-nyc]` as context only | Correct (audit row 1a). |
| "Confidence is never shown as a grade" | Correct. It matches audit cross-cutting finding 3. |
| Search logs behind "No evidence found" | `docs/research/searches/` does not exist (Glob returned no files). |
| Strict-mode statuses | `verify_citations.py` line 224 treats `not_found`, `mismatch`, `retracted`, `no_identifier` and `check_error` as hard failures. `url_failed` and `url_unreachable` only warn. |

## Findings

### 1. The grade is attached to a sentence, but it belongs to an audit row (major)

- **Location:** §6, Examples A and C; §2, Level 1 item 1 ("Grade (register `grade`, from audit)").
- **Problem:** my audit grades **a question for a body of evidence**, such as "heat action plans → heat-related
  mortality" (row 6a). It does not grade a register sentence or a single study. The design puts the row grade on a
  single-study sentence and shows only that study's place:
  - In Example A, `[Low · Measured · Montreal · Contested]` sits on a sentence about Montreal. The Low grade comes from
    Montreal **and** Ahmedabad. The audit records the place as "Montreal (humid continental) and Ahmedabad (hot
    semi-arid)".
  - In Example C, the Very low grade is row 2h, "Tree canopy → heat-related mortality". The sentence it sits on is about
    city **greenness** (an EVI proxy, per `x-limitations`), which is not tree canopy.
  - This is the same error the audit warns about in cross-cutting finding 3: "Montreal 'moderate' is a per-study
    strength rating, not the certainty of the body of evidence." The chip would lead readers to read "Low" as the
    Montreal study's rating.
- **Rule:** governance §2: "every intervention claim carries grade, … place and climate **of the evidence**, and
  metric".
- **Fix:**
  - Each register row carries a reference to its audit row, for example
    `grade_ref = intervention-grades-2026-12-10#6a`.
  - Line 1 of the card names the graded question: "Certainty that heat action plans reduce heat-related mortality:
    Low (2 studies)".
  - Place lists every place in the row.
  - When the sentence's exposure differs from the row's (greenness vs canopy), the card says so.
  - The mapping from register rows to audit rows is interpretive. I audit it before any grade is displayed (see D1).

### 2. Register sentences mix metrics, so the rule "different metrics are never merged" cannot be applied (major)

- **Location:** Example B.
- **Problem:**
  - `infrastructure-005` reports surface temperature (row 5a, Low) and MRT (row 5c, Very low, contested) in one
    sentence.
  - `infrastructure-006` reports air temperature (5b, Very low) and MRT (5c) in one sentence.
  - The design says the surface and comfort sentences "get separate chips", but these register rows give it no separate
    sentences to put them on.
  - `infrastructure-006` also merges two different estimators into one range: "-0.2 to -1.2 C". In `x-findings` these
    are "-0.2 C (real-time) and -1.2 C (difference-of-difference)".
- **Rule:** governance §2 (each claim carries one metric); scientific-uncertainty §1 (five labels per number).
- **Fix:**
  - The design states that any sentence on screen carries exactly one metric.
  - The authoring scientist (infrastructure-resilience-engineer) splits both rows.
  - Until they are split, a mixed-metric row is preview-only. Its chip shows the **lowest** grade among its rows plus
    the contested flag, and its card lists each metric with its own grade.

### 3. "No evidence found" overstates and links to an artefact that does not exist (major)

- **Location:** §1, "No outcome evidence" row; Example B, 5d.
- **Problem:**
  - There is no search log. `docs/research/searches/` does not exist. My "no evidence" findings come from the dossiers
    and bibliography records, not from a logged literature search. A link to "the search log" points at nothing, so the
    statement cannot be traced.
  - The design applies one state to three different rows:
    - **1d** has modelled support ([chua2023-ac-net-mortality], Japan, capped at low).
    - **6b** has process evidence ([uejio2024-miami-dade-heat-action-plan]).
    - Only **5d** has nothing at all.
  - "No evidence found" also reads to the public as "no evidence exists".
- **Rule:** governance §6 (findings only from text read); claim-audit severity guide ("cannot be traced").
- **Fix:**
  - Chip text: `No outcome evaluation found`.
  - Card text: "Searched: the Observatory's evidence base, as of 2026-12-10 (audit row 5d). No logged literature search
    yet."
  - Link to the audit row until a search log exists under the librarian's `docs/research/searches/` layout.
  - Add a separate state, `Process evidence only (not an outcome grade)`, for 6b and 8b.
  - For 1d, add a card line: "Modelled estimates exist (Japan); not a programme evaluation."

### 4. Grade vocabulary is missing states that the audit uses (major)

- **Location:** §1 table.
- **Problem:**
  - "Direction-explicit" cites only row 7a. Rows 7b ("Low (increase; meaning uncertain)") and 10 ("Low certainty that
    fans give no meaningful core-temperature benefit") also need it.
  - Row 7a has two parts, and the chip `Low (little or no effect)` drops both qualifiers:
    - it applies to "US adults 65+";
    - it is "**very low** for any benefit claim".
    - Without them, a reader can take "Low" as a low benefit.
  - The measured/modelled token has only two values. The audit also uses:
    - "Mixed" (4a);
    - "Measured ecological effect modification + modelled HIA" (2h);
    - "Measured; modelled values used only as support" (2d).
- **Rule:** governance §2 (measured or modelled, with place); scientific-uncertainty §2 (modelled vs measured
  intervention effect).
- **Fix:**
  - Add direction-explicit forms for 7b and 10.
  - The 7a card shows the population and the "very low for any benefit" clause.
  - Add a `Mixed` token, defined as "contains modelled evidence". It is rendered with the modelled outline and the
    modelled place.
  - Where modelled evidence is only "support", the chip says Measured and the panel's modelled block says "not used to
    set the grade".

### 5. "High only for randomised evidence" puts a grading rule in the UI (minor)

- **Location:** §1 table, row 1.
- **Problem:** §2 says randomised evidence *starts* at high and can be rated down. It does not say only randomised
  evidence can end at high. The UI should display the audited grade, not re-apply or tighten the rule.
- **Fix:** delete the parenthetical. If the build wants a guard, it raises a validation warning to the auditor and never
  silently changes the grade.

### 6. The rule choosing "Grade pending audit" or "Not graded (descriptive)" fails open (major)

- **Location:** §1, "Rule for the register"; D3.
- **Problem:**
  - Neither `division` nor `evidence_class` says whether a sentence is an effect claim. `urban-ecology-015` is
    division urban-ecology, class primary, yet it is a health effect-modification claim that maps to row 2h.
  - A heuristic that can label an effect claim "descriptive" lets it skip grading and skip the release gate's full
    high-stakes audit.
- **Rule:** governance §7 ("every high-stakes on-screen claim"); evidence-grading skill ("every effect and intervention
  claim").
- **Fix:**
  - Use an explicit `claim_type` column: `intervention | exposure-effect | association | descriptive | method |
    policy-fact`.
  - The author sets it. I check it at audit.
  - If it is missing, the claim renders as `Grade pending audit` (fail closed).
  - This also answers my open question 1 (an operational "high-stakes" field). I propose that the owner treats both as
    one schema decision.

### 7. Phone truncation hides the contested flag and the modelled place (major)

- **Location:** §2, Level 1, last paragraph.
- **Problem:**
  - At 360 px the chip keeps the grade, measured/modelled and the status dot, and drops place and contested. This
    contradicts the design's own rules: "dropped only from the right" (status is to the right of contested), and
    "Modelled is … always followed by the place".
  - Governance §4 says contested findings are "shown". Hiding the flag behind a tap on phones, where most residents will
    read, fails that rule.
- **Rule:** governance §4; scientific-uncertainty §2 (modelled tag with place) and §6 (evidence quality next to the
  claim). Severity guide: "contested status not shown" is major.
- **Fix:** truncation priority is grade, then measured/modelled (plus place if modelled), then contested, then status,
  then place. For measured evidence, place is dropped first. The QA engineer tests the order at 320 and 360 px.

### 8. The verification table treats unchecked links as normal and omits statuses that fail the checker (major)

- **Location:** §3 table.
- **Problem:**
  - **`url_unreachable`** shows "Nothing" on the chip and has a "Normal" effect. The source-verification skill lists
    "Treating `url_unreachable` as verified" as a failure mode. **29 sources** are in this state in the current run
    (`citation-audit.md`, 2026-12-10 05:05 UTC), many of them county and agency reports behind local figures.
  - **`url_failed`**: the source has no DOI and its URL returns an HTTP error, so it cannot be confirmed now. The skill
    says "fix or replace". The design's "Normal" effect does not do that.
  - **Missing statuses:** `mismatch`, `not_found`, `no_identifier` and `check_error` are absent. All are hard failures
    under `--strict` (script line 224), so a claim citing them cannot pass `in_review`.
  - **Wrong date:** "Verified against Crossref, 2026-12-10 (`x-retrieved`)" uses the metadata retrieval date as the
    verification date.
- **Rule:** source-verification skill (statuses, failure modes); governance §3 (`in_review` requires the citation check
  to pass) and §7 (claims traced to sources).
- **Fix:**
  - Add rows for the four hard-fail statuses, treated like Unverified.
  - `url_unreachable` and `url_failed` show "Link unchecked" or "Link failed on <date>" on the card and panel, plus a
    neutral dot on the chip.
  - Release-gate rule (mine to apply): every source a high-stakes claim relies on must be `verified`, `url_ok` or
    `mismatch_reviewed` in the CI run of the release commit.
  - The verification date comes from the `citation-audit.json` run timestamp.

### 9. Retraction and unverified treatment: contradictory wording, a judgement made too early, and no spread to the audit row (major)

- **Location:** §3, Retracted and Unverified rows.
- **Problem:**
  - **Contradiction:** the Retracted row says "The claim sentence is removed from the page" and then "The reader sees
    the claim text greyed and struck".
  - **Judgement made too early:** "This claim is withdrawn pending review" decides the outcome before the review. §3
    says a retraction notice "triggers automatic review". Whether the claim is retracted, superseded or kept on its
    other sources is the result of that review.
  - **No propagation:** a grade rests on every source its audit row relied on. If, for example,
    [yang2022-global-tree-cooling-efficiency] were retracted, row 2a's Moderate (which relies on its dose-response
    gradient) is unsafe on **every** claim mapped to 2a, including claims that cite only [schwaab2021-urban-trees-lst].
    The design suspends only claims that cite the source directly.
  - **Wrong label:** a grade whose source fails verification is shown as `Grade pending audit`. The grade was audited;
    its basis has failed.
- **Rule:** governance §3 (lifecycle; no silent edits; retraction triggers review).
- **Fix:**
  - One treatment for published claims: the claim text stays, greyed, with the notice "Under review: a source this
    claim relies on was retracted on <date>". No grade is shown. The claim's state returns to `in_review`.
  - After the review, it becomes "Withdrawn on <date>" or "Superseded by <link>".
  - Suspension spreads through `grade_ref` to every claim mapped to the affected audit row.
  - Label: `Grade suspended: source under review`.

### 10. Example A's contested block puts a source on the wrong side and drops its caveats (major)

- **Location:** Example A, Panel details, "Other position".
- **Problem:**
  - Ahmedabad [hess2018-ahmedabad-hap] reports a reduction, the same direction as Montreal. It is a weaker second study
    on the same side, not an "other position".
  - Row 6a is contested because it rests on single cities in different climates (§4, third trigger), not because
    sources conflict.
  - The figure "max RR at 47 °C from 2.34 to 1.25" is shown without the caveats the audit and `x-limitations` attach to
    it:
    - no control city;
    - secular trends, including AC uptake, may confound;
    - `public-policy.md` reports a non-significant post-period IRR of 0.95 (0.73-1.22) for Tmax > 40 °C.
  - The RR has no uncertainty label. The record gives none, so the label must say so.
- **Rule:** governance §4 (each position with its design and the likely reason for the difference); scientific-
  uncertainty §1 (uncertainty label).
- **Fix:**
  - Show Ahmedabad as "Second study, same direction, weaker design", with its caveats.
  - The RR carries "interval not in our record".
  - The authoring scientist (policy-programme-researcher) decides whether an opposing position exists. The audit names
    two candidates: [toloo2013-hws-systematic-review] ("limited evidence") and
    [boeckmann2014-planned-adaptation-sr] ("methodological problems").
  - If there is none, use the one-sided variant in finding 11.

### 11. The contested block covers only part of governance §4 (major)

- **Location:** §2, Level 2 item 4 and Level 3 item 3.
- **Problem:**
  - The card's reason codes ("single city / different climate / conflicting results") cover only the first and third
    triggers in §4. Two triggers are missing:
    - "owning scientist and a reviewer disagree after one revision";
    - "the methodology auditor flags overreach that the author disputes".
  - The two-column block assumes two sources. Under the third trigger there may be only one study. Under triggers 2 and
    4 the positions belong to agents, each with its evidence.
  - §4 makes publication of a contested finding a decision (the research director, or the owner if I object or the
    finding is the director's own). The record has no field for who decided and when.
- **Rule:** governance §4.
- **Fix:**
  - Use four reason codes matching §4.
  - Add a one-sided variant: "One study / one city. No second study found. Why it is contested: …". It must never
    invent an opposing source.
  - For triggers 2 and 4, label each column with its position holder's role and evidence.
  - Store `contested_decision_by` and `contested_decision_date` on the claim and show them in the panel.

### 12. "Not stated in source" is false where we only read the abstract (major)

- **Location:** §2, Level 3 item 2; Example C.
- **Problem:**
  - Every reading in my audit was at abstract level. When a label is missing from our record, the source may still
    state it.
  - Example C shows this. The `x-findings` for `choi2022-greenness-heat-mortality` already gives:
    - RR 1.19 (95% CI 1.13-1.25) vs 1.46 (1.31-1.62);
    - the contrast (99th percentile vs minimum mortality temperature);
    - the EVI proxy (in `x-limitations`).
  - The register sentence and the design's card drop all three.
  - `x-geography` exists ("452 locations in 24 countries"). The design says it was not read.
  - `x-limitations` says the corrigendum must be checked "before quoting numbers".
- **Rule:** scientific-uncertainty §1 (five labels, including uncertainty); governance §6 (findings only from text
  read).
- **Fix:**
  - Two distinct texts: "Not in our record (abstract-level read)", and "Not stated in source (full text checked
    <date>)".
  - Example C takes its intervals, contrast and place from the bibliography record.
  - Its numbers stay preview-only until the librarian records the corrigendum's effect.
- **Note on my own audit:** row 2h relied on two sources with unreviewed correction notices,
  `choi2022-greenness-heat-mortality` and `rojasrueda2019-greenspace-mortality-meta`. Under the rule in finding 15,
  row 2h is held until both are recorded. I accept that.

### 13. Example A misquotes or shortens the audit (minor)

- **Location:** Example A, Card and Panel details.
- **Problem:**
  - Climate is shown as "temperate"; the audit says "humid continental".
  - The reasons for rating down leave out the Ahmedabad single-study imprecision and the fact that HAPs are bundles.
  - "What would change this grade" gives only the lowering path. The audit also lists a full-text check of Montreal's
    comparison and pre-trends.
- **Fix:** quote the audit row as written. Fill climate under D2 from a cited classification only.

### 14. Example C's modelled block lacks a metric and a local-scenario label (minor)

- **Location:** Example C, Panel.
- **Problem:**
  - "0.4 °C cooling" names no metric. [iungman2023-trees-mortality] `x-findings` does not say whether it is air or
    surface temperature. My audit row 2h also omits it; that is my error.
  - Time ("summer 2015") and uncertainty are missing.
  - Scientific-uncertainty §4 forbids "N trees … prevent Z deaths" unless it is a labelled local scenario. A European
    figure next to a South Florida page needs "Not a South Florida estimate".
- **Fix:** "Modelled temperature (metric not in our record), 93 European cities, summer 2015, uncertainty not in our
  record. Not a South Florida estimate." I will correct the 2h wording in my next audit revision.

### 15. Claim-level export drops required labels (major)

- **Location:** §5, "Claim-level export".
- **Problem:** the export carries the claim text, grade, framework, date and sources. It drops measured/modelled, place
  and climate, metric, the contested flag and the abstract-level caveat. A pasted export then becomes an intervention
  claim without the labels §2 requires.
- **Rule:** governance §2; scientific-uncertainty §6.
- **Fix:** add measured/modelled, place and climate, metric, contested (with reason code), `grade_ref` and "Provisional:
  abstract-level reading". This is the same block as card line 1.

### 16. On-screen text comes from draft register sentences, and duplicate rows are worded differently (major)

- **Location:** Example A.
- **Problem:**
  - `public-policy-015` ("reduced hot-day mortality, with larger reductions …") and `environmental-economics-024`
    ("reduced hot-day mortality with larger effects … (DiD)") are duplicate claims, each with its own wording.
  - The register sentence is an author's draft reading of the abstract. With a Low, conditional grade in one city,
    "reduced" stated flatly is stronger than the grade supports. The claim-rules quality bar says wording must be "no
    stronger than the study design and grade allow".
- **Rule:** claim-rules quality bar; severity guide ("duplicate rows that disagree"). This is also my open question 2.
- **Fix:**
  - The display takes its text from an audited display sentence, not the raw `claim` field.
  - Duplicates resolve to one canonical claim, with the other ids as aliases.
  - The authors propose the wording (for example, "In one Montreal evaluation, a heat action plan was followed by lower
    hot-day mortality"), and I audit it.

### 17. The framework label on the chip (minor; answers D5)

- **Location:** §1 bullet 4; D5.
- **Problem:** §2 and scientific-uncertainty §5 say each grade states its framework. The chip does not.
- **Fix:**
  - The chip's accessible name includes "GRADE-style, project rule".
  - The card shows it visibly, as designed.
  - A grade from another framework (for example the Navigation Guide) never appears in the chip. It is shown only in
    the panel as "the source's own rating, not comparable".

## Confirmed as correct

- "No evidence found" and "Not graded" are kept as different states, with different glyphs and colours. Keep this; only
  the wording and backing change (finding 3).
- The UI never shows `confidence` as a grade. The `environmental-economics-024` trap is handled correctly.
- A correction whose effect has not been reviewed holds the claim at `in_review`. This matches the source-verification
  quality bar: "Every correction flag has been read and its effect on our claims stated."
- No silent edits: superseded and retracted claims keep their pages (governance §3).
- The Example B contested block quotes both studies' design and limitation text exactly, and the authoring scientist
  writes the "likely reason" line.
- Example C says plainly that the Retracted state is a mock, with no real record behind it.

## Answers to the librarian's open questions

**Q1. Where do `Grade pending audit` rows appear on a public page?**
Nowhere. A claim without a passed audit is not published (governance §3, step 3; §7). There is nothing to hide,
because it never reaches the public page.

- The amber state exists only in the preview for the `reviewer` and `super_admin` roles, with a "Draft, not
  published" marker.
- The only public case is a claim that was **published** and then had its grade suspended (finding 9). It cannot
  disappear silently (§3), so it shows the under-review notice, not the amber chip.

**Q2. Who writes the "likely reason for the difference" line?**
I agree with Margo.

- The authoring scientist of the owning division writes it, and the domain peer challenges it.
- I audit it. I do not write it, because governance §1 says the auditor cannot rewrite the work it audits.
- If the two positions come from different divisions, the research director reconciles the wording (§1).
- If I still object, or the line is in the research director's own synthesis, the owner decides (§4).
- On screen, the line is labelled as interpretation: "Likely reason (interpretation by <division>, audited <date>)".

**Q3. Does the worst relevant status win for multi-source claims?**
Yes for the badge, with four conditions:

1. **Verification status never changes a grade.** It controls publication, and it can suspend a grade. The UI never
   recalculates a grade.
2. **"Relevant" comes from data, not inference.** It means relied on by the claim or by the claim's audit row. It comes
   from the audit's per-row source lists, joined through `grade_ref`. My audit gives these in prose; I will provide a
   machine-readable row-to-source table under `docs/research/audits/` if the owner wants one (see O2). Until it
   exists, every source a claim cites counts as relied on (fail closed). Sources the audit marks "context only" or
   "not relied on" show their status on their own card only.
3. **Order from worst to best:**
   - retracted;
   - unverified, not_found, mismatch, no_identifier, check_error;
   - correction with effect not reviewed;
   - url_failed;
   - url_unreachable;
   - correction reviewed and recorded as "no effect on the cited finding", mismatch_reviewed, url_ok, verified.

   A correction recorded as **affecting** the finding is not a badge state. The author revises the claim, which creates
   a new record (§3), and I re-audit it.
4. **Suspension spreads through the audit row** (finding 9), not only through the claim's own citations.

**Q4. Do grades need a version and date?**
Yes.

- Fields: `grade`, `grade_framework`, `grade_reason`, `grade_ref` (audit file and row), `grade_date`, and
  `grade_supersedes` (the previous `grade_ref`).
- A changed grade is a new value that points to the old one. It is never overwritten (§3, "nothing is silently
  edited").
- The panel shows "Grade changed on <date> from <old> (<link>)".
- The register schema is owner-only, so this is decision O1.

## Comments on the librarian's decisions for the owner

- **D1:** I support it, with one condition. Mapping register rows to audit rows (`grade_ref`) is an interpretive
  judgement. Whoever enters it, I audit the mapping before any grade displays. Exclude the dossier grades listed in
  audit cross-cutting finding 3, as proposed.
- **D2:** I support `x-climate`, filled only from a cited classification. Where the audit names a climate, it must
  match the audit.
- **D3:** Replace the heuristic with an explicit `claim_type` (finding 6).
- **D4:** This is outside my remit to decide. My only constraint: an exported Retracted or Unverified record must carry
  the status in a field that survives the export. Changing the title field alters the citation; the `note` field is
  safer.
- **D5:** Yes, through the chip's accessible name plus visible text on the card (finding 17).

## Findings table

| # | Claim or location | Problem | Rule | Fix (short) | Severity |
|---|---|---|---|---|---|
| 1 | Examples A, C; Level 1 grade | Row grade on a single-study or other-exposure sentence; place shows one study only | gov §2 | `grade_ref`; card names the graded question; all places | Major |
| 2 | infrastructure-005/006 | One sentence spans two metrics and rows | gov §2; s-u §1 | Split rows; preview-only until split | Major |
| 3 | "No evidence found" (1d, 5d, 6b) | Links to a log that does not exist; merges three different states | gov §6 | "No outcome evaluation found", link to audit row; add a process-evidence state | Major |
| 4 | §1 vocabulary | Direction-explicit only for 7a; 7a qualifiers dropped; no Mixed token | gov §2; s-u §2 | Add the states | Major |
| 5 | §1 "High only for randomised" | UI applies a rule that is not in §2 | gov §2 | Delete; validation warning only | Minor |
| 6 | D3 heuristic | Effect claims can render as descriptive (fails open) | gov §7 | `claim_type`; fail closed | Major |
| 7 | Phone chip | Contested and modelled place truncated | gov §4; s-u §2, §6 | Re-order truncation priority | Major |
| 8 | §3 status table | url_unreachable or url_failed shown as normal; hard-fail statuses missing; wrong date | source-verification; gov §3, §7 | Add statuses; release-gate rule; run timestamp | Major |
| 9 | Retracted and Unverified | Contradictory wording; "withdrawn" before review; no spread to the row | gov §3 | One under-review treatment; spread through `grade_ref` | Major |
| 10 | Example A contested block | Ahmedabad shown as the opposite side; caveats and uncertainty label missing | gov §4; s-u §1 | Same-direction second study with caveats; author decides the other side | Major |
| 11 | Contested block | 2 of 4 triggers missing; assumes two sources; decision not recorded | gov §4 | Four codes; one-sided variant; decision fields | Major |
| 12 | "Not stated in source"; Example C | False for abstract-level reads; CIs, contrast and place omitted | s-u §1; gov §6 | Two distinct texts; use `x-findings` | Major |
| 13 | Example A | Climate, rate-down reasons and raise path shortened | audit 6a | Quote the audit row | Minor |
| 14 | Example C modelled block | No metric, time, uncertainty or "not South Florida" label | s-u §1, §4 | Add labels | Minor |
| 15 | Claim export | Required labels dropped | gov §2 | Export the card line-1 block | Major |
| 16 | Example A text | Draft register wording shown; duplicate rows disagree | claim-rules quality bar | Audited display sentence; one canonical claim | Major |
| 17 | Chip framework | Framework label not on the chip | gov §2; s-u §5 | Accessible name; card text | Minor |

**Release-gate sampling:** not applicable. This is a design review, not a release audit, so no sample was drawn and no
seed was used.

## What I did not check

- I did not run `verify_citations.py`; I have no shell. Statuses come from `citation-audit.md` as of
  2026-12-10 05:05 UTC.
- I did not read the full text of any cited study, and I did not read the corrigendum notices for `choi2022` or
  `rojasrueda2019`.
- I did not review export formats (BibTeX and CSL mapping), Unicode handling, colours or WCAG contrast. These belong to
  the engineering and QA reviewers.
- I did not check any register rows beyond the five quoted, or any of the other audit rows not used in the examples.
- I did not test lay-reader understanding of the grade states.

## Decisions for the owner raised by this review

- **O1.** Register schema: add `grade_ref`, `grade_date`, `grade_supersedes`, `claim_type`, `contested_reason`,
  `contested_decision_by`, `contested_decision_date`, and a display-sentence field (findings 1, 6, 9, 11, 16; Q4).
- **O2.** Whether I publish a machine-readable table of audit rows and the sources each relies on under
  `docs/research/audits/`, as the source of `grade_ref` and "relied on" (Q3).
- **O3.** Clarify in governance §4 that, under the third trigger (single study, single city, different climate),
  "both positions" may be one position plus a stated absence of a second, never an invented opposing source
  (finding 11).
