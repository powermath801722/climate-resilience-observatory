# Claim provenance on every page: revised design (Round C revision plus step 10 follow-up), by Margo (evidence-librarian), 2026-12-10

Replaces the whole of `docs/product/claim-provenance-display.md`. The main session saves it verbatim. It answers Ingrid's review `docs/research/audits/round-c-claim-provenance-review-2026-12-10.md` (12 major findings F1-F4, F6-F12, F15-F16; 5 minor findings F5, F13, F14, F17; Q1-Q4; O1-O3) and her re-review `docs/research/audits/step10-rulings-2026-12-10.md`: item 4 (residuals R1-R7), ruling 3 (wording "Certainty of evidence"), and red-team item 7 (the "Verified" label, sent by the coordinator).

Register rows, audit rows and bibliography fields are quoted exactly from `evidence-register.csv`, `intervention-grades-2026-12-10.md` and `bibliography.json`. Where a line is mine, it says "proposed". Nothing was run: I have no shell and ran no script. Verification statuses are from `citation-audit.md`, run of 2026-12-10 05:05 UTC.

---

## 0. Findings from the files that shape the design (updated)

1. **The register has no audited grades yet.**
   - Columns: `claim_id, division, claim, source_id, location, evidence_class, confidence, grade, grade_framework, grade_reason`. Every row I read has `grade = not graded`.
   - Audited grades exist only in `docs/research/audits/intervention-grades-2026-12-10.md`. That audit grades **a question for a body of evidence** (one row per intervention-outcome-metric). It does not grade a register sentence or a single study.
   - Consequence 1: the UI never shows `confidence` as a grade. `confidence` is the dossier author's rating (Montreal HAP: `confidence = moderate`; audited grade: Low).
   - Consequence 2: a grade attaches to a claim only through `grade_ref`, a pointer to an audit row (section 1a). Ingrid audits each pointer before any grade displays.
2. **Place, climate, metric and measured/modelled are not register columns.** They come from the audit row and from the bibliography fields `x-geography`, `x-study-design` and `x-evidence-class`. Climate is not a field anywhere. I propose `x-climate`, filled only from a cited classification and matching the audit where the audit names a climate (D2).
3. **Verification status is composed from three signals:** `x-verified` in `bibliography.json`, `status` and `flags` in `citation-audit.json`, and an erratum or correction flag (for example `erratum (Crossref)` on `choi2022-greenness-heat-mortality` and on `rojasrueda2019-greenspace-mortality-meta`). The verification **date** is the run timestamp of `citation-audit.json`, not `x-retrieved` (section 3). **A verification status says only that the citation metadata matched a registry. It never says the finding is true** (section 3, red-team item 7).
4. **Chip and card wording** comes from the five labels in `scientific-uncertainty.md` §1 and the §6 rule "Show evidence quality next to the claim, not in a footnote." The on-screen name of the grade is "Certainty of evidence" (section 1e).
5. **No search log exists.** `docs/research/searches/` does not exist. Every "no evidence" statement in the audit comes from the dossiers and bibliography records, not from a logged literature search. The design says so on screen (section 1).
6. **The text on screen is not the register's `claim` field.** It is an audited display sentence (section 1b).

---

## 1. Data the display needs, and one grade vocabulary

### 1a. Fields (a schema proposal, decision O1)

| Field | What it is | Who sets it |
|---|---|---|
| `claim_type` | One of `intervention`, `exposure-effect`, `association`, `descriptive`, `method`, `policy-fact`. **No default.** | Authoring scientist; the auditor checks it at audit |
| `metric` | The governance §2 **outcome metric**, exactly one per on-screen sentence: surface temperature, air temperature, heat index, thermal index (MRT, PET), physiological, health outcome, cost, process. The panel's five-label "Metric" (section 2, Level 3, item 2) uses the different `scientific-uncertainty.md` §1 vocabulary; the two are never merged (R5) | Authoring scientist |
| `grade_ref` | Pointer to the audit row, for example `intervention-grades-2026-12-10#6a`. The mapping from register row to audit row is an interpretive judgement. Ingrid audits the mapping before any grade displays | Librarian proposes, auditor audits |
| `grade`, `grade_framework`, `grade_reason`, `grade_date`, `grade_supersedes` | Copied from the audit row. A changed grade is a new value pointing to the old `grade_ref`; never overwritten (governance §3) | Librarian copies; the audit is the source |
| `display_sentence`, `display_sentence_audit_date` | The only claim text shown to the public (section 1b) | Authors propose, auditor audits |
| `contested_reason`, `contested_decision_by`, `contested_decision_date` | Section 2, Level 3 | Authors and research director or owner |
| `evaluated_line`, `evaluated_line_audit_date` | The fixed "what was evaluated; this is not advice" line, required on the 7a, 7b and 8a cards (section 1f) | Policy-programme-researcher writes; auditor audits |
| `aliases` | Other claim ids that resolve to this canonical claim | Librarian |

### 1b. Display sentence (F16)

- The public text is the audited `display_sentence`, never the raw `claim` field. The raw field is an author's draft reading of an abstract. At a Low, conditional grade in one city, a flat "reduced" is stronger than the grade supports (claim-rules quality bar).
- Duplicate rows resolve to one canonical claim with the other ids as `aliases`. Example: `public-policy-015` is canonical; `environmental-economics-024` is its alias (proposed; the authors confirm).
- Authors propose the wording, for example "In one Montreal evaluation, a heat action plan was followed by lower hot-day mortality" (Ingrid's example). Ingrid audits it.
- A claim with no audited display sentence is not publishable. In the reviewer preview it shows the raw `claim` in italics, marked "Draft wording, not audited".

### 1c. Rule: one metric per sentence (F2)

- Every sentence on screen carries exactly one metric and one grade_ref. Different metrics are never merged in one sentence or one chip.
- A register row that mixes metrics is **preview-only** until the authoring scientist splits it (section 6, Example B).
- While it is preview-only, its chip shows the **lowest** grade among its audit rows plus the contested flag if any row is contested. Its card lists each metric with its own grade.
- A row that merges two estimators in one range is split the same way (for example `infrastructure-006`: "-0.2 C (real-time) and -1.2 C (difference-of-difference)").

### 1d. The chip's first token is always one of these. Nothing else is shown there.

| State | Chip text | Meaning and source |
|---|---|---|
| Graded | `High`, `Moderate`, `Low`, `Very low` | The audited grade, GRADE-style, project rule §2, shown as "Certainty of evidence" (section 1e). The UI **displays** the audited grade and never re-applies or tightens the rule. If the build wants a guard (for example "High on a non-randomised design"), it raises a validation warning to the auditor and never changes the grade |
| Direction-explicit: 7a | `Low (little or no effect)` | Audit 7a: "**Low** certainty of **little or no** mortality reduction in US adults 65+; **very low** for any benefit claim". The card always adds both qualifiers: the population ("US adults 65+") and "Very low certainty for any claim of benefit". The chip never stands alone as "Low". The card also carries the evaluated-not-advice line (section 1f) |
| Direction-explicit: 7b | `Low (increase; meaning uncertain)` | Audit 7b: "**Low** (increase; meaning uncertain)". The card carries the evaluated-not-advice line (section 1f) |
| Direction-explicit: 10 | `Low (no meaningful benefit)` | Audit 10: "**Low** certainty that fans give **no meaningful** core-temperature benefit above 35 °C". The card carries "above 35 °C" and "critical review; underlying designs not reviewed" |
| Cooling centres: 8a | `Very low` | Audit 8a: "**Very low**"; "Measured, indirect ("visiting cool places")". The card carries the evaluated-not-advice line (section 1f) |
| No outcome evaluation found | `No outcome evaluation found` | Audit 5d ("No evidence"; "no evidence found"), audit 1d ("No outcome evidence (not gradable)"). See the notes below this table |
| Process evidence only | `Process evidence only (not an outcome grade)` | Audit 6b ("No outcome evaluation; process evidence only") and 8b ("Process evidence; not graded as an outcome") |
| Not graded: out of scope | `Not graded (descriptive)` | `claim_type` is `descriptive`, `method` or `policy-fact`. A grade would be a category error |
| Not graded: pending | `Grade pending audit` | `claim_type` is missing, or is `intervention`, `exposure-effect` or `association` with no audited `grade_ref`. Amber. **Reviewer preview only** (below) |
| Grade suspended | `Grade suspended: source under review` | A published claim whose audit row rests on a source that failed verification (section 3) |

**Notes on the "No outcome evaluation found" and "Process evidence only" states (F3)**
- The wording is "No outcome evaluation found", not "No evidence found". "No evidence found" reads to the public as "no evidence exists", and no logged search stands behind it.
- Card text: "Searched: the Observatory's evidence base, as of 2026-12-10 (audit row 5d). No logged literature search yet."
- The card links to the audit row, not to a search log. When I write a search log under `docs/research/searches/` (layout in `knowledge/evidence-librarian/methods/02-search-log-prisma.md`), the link changes to the log.
- Row 1d has modelled support: [chua2023-ac-net-mortality], Japan, capped at low. Its card adds: "Modelled estimates exist (Japan); not a programme evaluation."
- Row 6b has process evidence ([uejio2024-miami-dade-heat-action-plan]). Row 8b is process evidence too. Both show "Process evidence only", never "No outcome evaluation found" alone.
- Row 5d has nothing at all.

**Rules for the states**
- **"No outcome evaluation found" and "Not graded" are different states** with different glyphs (empty-set glyph versus dashed ring) and never share a colour. "Process evidence only" has its own third glyph.
- **Where `Grade pending audit` appears (Q1, answered by Ingrid).**
  - Nowhere on a public page. A claim without a passed audit is not published (governance §3 step 3, §7).
  - It exists only in the preview for the `reviewer` and `super_admin` roles, with a "Draft, not published" marker.
  - The only public case is a claim that was **published** and then had its grade suspended. It shows the under-review notice (section 3), not the amber chip.
- **Fail closed (F6).** A missing `claim_type` renders as `Grade pending audit`. There is no `division` or `evidence_class` heuristic. The author sets `claim_type`; the auditor checks it. `urban-ecology-015` shows why: division urban-ecology, class primary, yet it is a health effect-modification claim that maps to audit row 2h.
- **Grade colour is never the only signal.** The word and a 4-segment meter carry it. Grades use one neutral hue ramp, not red/green.
- **Framework label (F17, D5).**
  - The chip's accessible name includes "GRADE-style, project rule". The card shows it visibly. ROBINS-E is never named as the framework: it is a risk-of-bias tool, not a grading framework.
  - A grade from another framework (for example the Navigation Guide [woodruff2014-navigation-guide]) never appears in the chip or badge. It appears only in the panel as "the source's own rating, not comparable".
- **Measured / modelled token (F4).**
  - Values: `Measured`, `Modelled`, `Mixed`.
  - `Mixed` is defined as "contains modelled evidence". It is rendered with the modelled outline and followed by the modelled place.
  - Where the audit uses modelled values only as support (audit 2d: "Measured (traverses, meta-analysis); modelled values used only as support"), the chip says `Measured`. The panel's modelled block says "not used to set the grade".
  - Audit 4a ("Mixed (narrative review of measured and simulated studies)") shows `Mixed`.
  - Audit 2h ("Measured ecological effect modification + **modelled** HIA") shows `Mixed`.

### 1e. On-screen name of the grade: "Certainty of evidence" (ruling 3)

- **The label is "Certainty of evidence".** The badge (visual-direction 6.4) reads "Certainty of evidence: `<grade>`". The card's line 1 keeps the form "Certainty that `<graded question>`: `<grade>` (`<n>` studies). GRADE-style, project rule."
- **Why:** governance §2 names the scale "Certainty (GRADE-style)". "Evidence grade: Low" can be read as a low effect or a low mark for one study. The audit warns against that reading (cross-cutting finding 3).
- **Never on screen as a grade label:** "Evidence grade", "Quality", "Strength" or "Confidence". `confidence` is the register's author-fidelity field and never displays.
- **Bare "Certainty: Low" is not used.** It can be read as doubt about a number. The words "of evidence", or "that `<question>`", are always present, visibly or in the chip's accessible name.
- **Narrow chip.** On a phone the visible chip may show only the grade word (for example `Low`). Its accessible name then reads "Certainty of evidence: Low, GRADE-style, project rule", and the card opens with line 1.
- **Hand-offs this requires (not mine to edit):** visual-direction 6.4 (Sable): the framework line reads "GRADE-style, project rule", not "GRADE-style, ROBINS-E"; "Navigation Guide" never in the badge; "Not graded" replaced by the state vocabulary of section 1d; "Can never display above Low" becomes "the badge displays the audited grade, and any mismatch raises a validation warning to the auditor". page-specs C4(c) (Wren): "Evidence grade" becomes "Certainty of evidence".

### 1f. The "what was evaluated; this is not advice" line on the 7a, 7b and 8a cards (R7, red-team item 2)

Without this line, a direction-explicit chip such as `Low (little or no effect)` can be read as "warnings don't help". The grade is for **issuing warnings** (or running cooling centres) as a programme, not for following protective advice.

- **Where.** Directly after card line 1 on the 7a, 7b and 8a cards. It is also in the panel (Level 3, section 1) and in the claim-level export (section 5). It is never collapsed and never dropped at any screen width.
- **Fixed structure (proposed).** The line has four slots, filled from the audit row:
  1. the intervention as delivered;
  2. the population;
  3. the outcome;
  4. the fixed closing sentence from red-team item 2: "This is not advice. For what to do in a heat wave, see [official guidance]".
- **Who writes what.** The policy-programme-researcher writes the wording of slots 1-3 for each row and I do not. The heat-stress-scientist sources the official guidance link in slot 4. Ingrid audits the wording. Until it is audited, the 7a, 7b and 8a cards are preview-only (`Grade pending audit` rule), because a published chip without the line is the failure the red-team item describes.
- **Build check.** A card for audit row 7a, 7b or 8a with an empty `evaluated_line` fails validation.
- **Dependency.** The red-team item 2 claim-rule proposal for `scientific-uncertainty.md` §4 ("That heeding official heat warnings or using cooling sites does not help an individual. Programme evaluations describe population outcomes of the programme, not the value of protective actions.") is pending with the owner. This line does not replace it.
- **Row 8b** (process evidence) is not named in R7. I have not added the line to it; Ingrid can say whether she wants it there.

---

## 2. Four levels of detail

Each level contains the previous one. Order within each level is fixed. Fields are named as `source: field`.

### Level 1: inline chip (one line, after the display sentence)

Example (wide screen): `[Low · Measured · Montreal; Ahmedabad · Contested ▸]` (visible label "Certainty of evidence: Low" where space allows; section 1e)

Parts, in **priority order**:
1. **Grade** (or the direction-explicit, no-outcome, process or pending state), from the audit row via `grade_ref`.
2. **Measured / Modelled / Mixed.** A modelled or mixed token always carries its modelled place with it.
3. **Contested flag**, if governance §4 applies.
4. **Status** (`Corrected`, `Unverified`, `Link unchecked`, `Link failed`, or the suspended state). Verified, `url_ok` and `mismatch_reviewed` show nothing, so a missing badge is the normal state.
5. **Place** (every place in the graded audit row, shortened).

**Truncation (F7, R3).** The chip drops parts from the bottom of this list. Place goes first. For measured evidence, place is dropped before anything else. Status shrinks to a dot; it is dropped after place and before contested. Contested is therefore never dropped before status or place. Examples:
- Measured, 360 px: `[Low · Measured · Contested · ●]`
- Modelled, 360 px: `[Very low · Modelled: 93 European cities · Contested · ●]`
- Mixed (audit row 2h), 360 px: `[Very low · Mixed: 93 European cities; 97 US cities · ●]`

The QA engineer tests this order at 320 and 360 px. Tapping opens the card.

### Level 2: hover or tap card (about 10 lines)

1. **Line 1: the graded question and its grade.** "Certainty that <audit-row question>: <grade> (<n studies>). GRADE-style, project rule." Example: "Certainty that heat action plans reduce heat-related mortality: Low (2 studies)." The question comes from the audit row's "Intervention - Outcome (metric)".
1a. **For audit rows 7a, 7b and 8a: the evaluated-not-advice line (section 1f), immediately after line 1.**
2. **If the sentence is about something other than the graded question, the card says so.** Example: "This sentence measures city greenness (EVI proxy), not tree canopy. The graded question is tree canopy and heat-related mortality."
3. **Metric** (one), and **Measured / Modelled / Mixed**, with the data type (for example "satellite retrieval", "case-control meta-analysis"). A modelled or mixed row names the modelled place.
4. **Place and climate of the evidence, every place in the audit row,** quoted as the audit writes them (for example "Montreal (humid continental) and Ahmedabad (hot semi-arid)"). The indirectness note for South Florida appears here when the audit records one. Where the audit gives no climate, the card says "Climate: not in our record" until `x-climate` is filled.
5. **Contested line, if set:** the reason code (section 2, Level 3) and its one-line reason.
6. **Sources, up to 3:** `Author Year · journal`, the `x-evidence-class` icon, a verification dot (section 3; its accessible name is "Citation metadata verified; finding not checked" in the normal state). Each source is marked for this claim as "this sentence", "same audit row" or "context only".
7. **Reading depth:** "Provisional: abstract-level reading".
8. `Open full evidence ▸` and `Cite ▸`.

The card never shows `confidence`.

### Level 3: full panel (side sheet on desktop, bottom sheet on phone)

Sections in this order:

1. **Claim and grade**
   - Display sentence and its audit date.
   - The graded question, the certainty of evidence, the framework, and `grade_reason` quoted from the audit row as written (start level, each rate-up, each rate-down). The audit report link and `grade_ref`.
   - "Grade changed on <date> from <old> (<link>)" when `grade_supersedes` is set.
   - For direction-explicit states, both qualifiers (7a population and "very low for any benefit claim"), and for 7a, 7b and 8a the evaluated-not-advice line.
2. **The five labels** (scientific-uncertainty §1): metric, data type, place and scale, time, uncertainty. Text for a missing label (F12):
   - `Not in our record (abstract-level read)` when we hold only the abstract. The source may still state it.
   - `Not stated in source (full text checked <date>)` only after a full-text check.
   - The panel first fills each label from the bibliography record (`x-findings`, `x-geography`, `x-study-design`, `x-limitations`).
3. **Contested block** (when set). Four reason codes, matching governance §4:

   | Code | Governance §4 trigger | Columns shown |
   |---|---|---|
   | C1 | "two or more credible sources reach different conclusions on the same question" | One column per position, each with its citation, design, limitation |
   | C2 | "the owning scientist and a reviewer disagree after one revision" | One column per position, labelled with the position holder's role and the evidence they cite |
   | C3 | "the evidence rests on a single study, a single city, or a different climate" | Either the two-position variant, or the **one-sided variant** below |
   | C4 | "the methodology auditor flags overreach that the author disputes" | As C2 |

   - **One-sided variant (C3), F11.** "One study / one city. No second study found in our evidence base (as of <audit date>). Why it is contested: <reason>." It never invents an opposing source. A second study in the same direction is shown as "Second study, same direction, <design>", never as an "other position".
   - **Likely reason for the difference.** Labelled "Likely reason (interpretation by <division>, audited <date>)". The authoring scientist of the owning division writes it, a domain peer challenges it, and Ingrid audits it (Q2). If the positions come from two divisions, the research director reconciles the wording. If Ingrid still objects, or the line is in the research director's own synthesis, the owner decides (§4). Without the line, the claim does not publish; the preview shows "Missing: likely-reason line".
   - **Decision record.** "Published with both positions shown: decided by <research director | owner> on <date>" from `contested_decision_by` and `contested_decision_date`.
   - The block is not collapsed behind a link.
4. **Sources, one card each**, best evidence first (systematic review or meta-analysis, then primary, then official report):
   - Citation line from CSL fields (`author`, `issued`, `title`, `container-title`, `DOI`).
   - `x-evidence-class`, `x-study-design`, `x-geography`, `x-climate` once it exists.
   - `x-findings`, `x-limitations`, and the register `location` (for example "abstract").
   - Verification line (section 3) and `x-audit-note` if present.
   - Role for this claim: "this sentence", "same audit row", "context only", or "not relied on" (the audit lists "context only" and "Cited but explicitly not relied on" sources).
5. **Modelled block**, when the audit row contains modelled evidence. Outlined, never sharing the measured chip. Each figure carries its metric, place, time and uncertainty, or "not in our record". It always ends: "Not a South Florida estimate" where the place is elsewhere.
6. **What would change this grade.** Quoted from the audit's "What would change these grades", both paths (raise and lower) where the row has them.
7. **Reading depth.** "Provisional: abstract-level reading. ROBINS-E judgements are provisional" wherever the audit says every reading was abstract-level.
8. **Export** (section 5) and `Report a problem with this citation`.

### Level 4: evidence-library record (one page per source id, `/evidence/<id>`)

1. title, authors, year, venue;
2. `DOI` and `URL`;
3. `x-evidence-class`, `x-study-design`, `x-geography`, `x-climate` (proposed);
4. `x-findings`, `x-limitations`;
5. `x-division` (list), `x-aliases` (ids that resolve here), `x-retrieved`;
6. verification history: `x-verified`, audit `status` with run timestamp, flags with dates, `x-audit-note`. Each line is worded as a check of **citation metadata** (section 3), and the page carries the fixed line "Citation metadata verified means the title, authors, year and identifier matched a registry record. It does not mean the findings below were checked.";
7. "Claims that cite this source": every register row, each with its `grade_ref`, its audited certainty of evidence, and a mark "relied on", "context only" or "not relied on";
8. where it was found: "No search log yet" until a log exists under `docs/research/searches/`, then a link;
9. Export.

---

## 3. Verification status on screen (F8, F9, red-team item 7)

The status comes from `citation-audit.json` plus `x-verified`.

**What "verified" means on screen (red-team item 7).**
- Audit status `verified` means only that the citation metadata (title, authors, year, identifier) matched the registry. Whether a source says what a claim says is a separate check (`knowledge/evidence-librarian/methods/01-acting-on-citation-audit.md`, section 4).
- **No on-screen label says only "Verified", "Checked" or "Verified source", and no standalone tick is used.** Every normal-state label is the metadata label below. This covers the card dot's accessible name, the panel's source line, the Level 4 page and the claim export.
- A heading such as "Search 401 verified sources" (P27, Wren's file) must be reworded, for example "Search 401 sources (citation metadata verified)". That is a hand-off to Wren; I cannot edit page-specs.
- The label changes only for a claim that has been read and audited. Even then the card carries "Provisional: abstract-level reading" (Level 2, line 7) and the grade shows separately; the metadata line is never replaced by a claim-level "verified".
- Why this matters: `verify_citations.py --strict` checks DOI, title, year and first author only, so a well-formed false `x-findings` entry on a real DOI would still pass. A tick beside it would be read as "the finding is true".

**Dates (F8).** The card and panel show the verification date as the run timestamp of `citation-audit.json` (current run: 2026-12-10 05:05 UTC). `x-retrieved` is shown separately as "Metadata retrieved <date>". The two are never merged.

**Worst relevant status wins for the badge (Q3), under four conditions:**
1. Verification status never changes a grade. It controls publication and can suspend a grade. The UI never recalculates a grade.
2. "Relevant" means relied on by the claim or by the claim's audit row, joined through `grade_ref`. Until the machine-readable row-to-source table exists (O2), every source a claim cites counts as relied on (fail closed). Sources the audit marks "context only" or "not relied on" (for example [ito2018-equitable-ac-nyc], context only) show their status on their own card only.
3. Order from worst to best (below).
4. Suspension spreads through the audit row (below).

| Order | Status | Signal | Chip | Card and panel | Effect |
|---|---|---|---|---|---|
| 1 | **Retracted** | audit `retracted` or OpenAlex `is_retracted` | `Grade suspended: source under review` | One treatment, see "Retraction and hard-fail treatment" below | Claim returns to `in_review`; nothing citing it publishes |
| 2 | **Unverified** | `x-verified: unverified` | `Unverified` (amber, hatched) | "No registry record was matched. Metadata is as supplied." `x-findings` hidden if it reads "findings not reviewed" | Cannot publish (research-pipeline rule). Hard failure under `--strict` |
| 2 | **not_found** | audit `not_found` | `Unverified` | "The DOI resolved on neither Crossref nor OpenAlex in the run of <timestamp>." | Hard failure; treated like Unverified. Librarian corrects the DOI from the publisher page or removes the source and its claims |
| 2 | **mismatch** | audit `mismatch` | `Unverified` | "Our record and the registry record differ; under correction." | Hard failure; treated like Unverified. Librarian fixes our record from the registry response, never the registry side |
| 2 | **no_identifier** | audit `no_identifier` | `Unverified` | "No DOI or URL on record." | Hard failure; treated like Unverified. Librarian adds a DOI or URL |
| 2 | **check_error** | audit `check_error` | `Unverified` | "The check itself failed in the run of <timestamp>." | Hard failure; treated like Unverified. Re-run, then triage |
| 3 | **Corrected, effect not reviewed** | flag `erratum` or `correction` with no recorded effect | `Corrected` (amber) | "A correction notice exists (Crossref). Effect on this finding: not yet reviewed." Numbers from this source are preview-only | Holds the claim at `in_review` (source-verification: "Every correction flag has been read and its effect on our claims stated") |
| 4 | **url_failed** | audit `url_failed` | Neutral dot | "Link failed on <run date>. No DOI, so the source cannot be confirmed now." | Warning under `--strict`. Librarian fixes or replaces the URL. Release gate below |
| 5 | **url_unreachable** | audit `url_unreachable` | Neutral dot | "Link unchecked: not reachable from the audit network in the run of <timestamp>." Never shown as verified | Warning under `--strict`, re-checked in CI. 29 sources are in this state in the current run, many of them county and agency reports behind local figures. Release gate below |
| 6 | **Corrected, effect reviewed: none** | flag plus a recorded note "no effect on the cited finding" | Nothing | The note, dated, in the panel | Normal |
| 6 | **Mismatch reviewed** | audit `mismatch_reviewed` | Nothing | `x-audit-note` shown verbatim, dated (metadata only, for example `usgs2020-landsat89-c2l2`) | Normal |
| 6 | **Page loaded, no DOI** (audit `url_ok`, `x-verified: url`) | audit `url_ok` | Nothing | "Page loaded, no DOI (finding not checked)." Run date shown | Normal |
| 6 | **Citation metadata verified** | audit `verified`, no unread flags | Nothing | "Citation metadata verified (finding not checked): matched <Crossref or OpenAlex, as in `x-verified`> in the CI run of <timestamp>. Metadata retrieved <x-retrieved>." No tick glyph | Normal |

A correction recorded as **affecting** the finding is not a badge state. The author revises the claim, which creates a new record (§3), and Ingrid re-audits it. Until then the claim shows the under-review treatment (proposed).

**Release-gate rule (Ingrid's to apply).** Every source a high-stakes claim relies on must be `verified`, `url_ok` or `mismatch_reviewed` in the CI run of the release commit. `url_failed`, `url_unreachable` and the hard-fail statuses therefore block a high-stakes claim until fixed or re-checked. Those three passing statuses are metadata statuses; passing them does not mean the findings were checked.

### Retraction and hard-fail treatment (one coherent treatment, F9)

- **A claim already published.**
  - The claim text stays, greyed. No grade is shown. The notice reads: "Under review: a source this claim relies on was retracted on <date>." For a hard-fail status the notice reads "Under review: a source this claim relies on failed verification on <run date>."
  - The state returns to `in_review`. The chip reads `Grade suspended: source under review`. This is not `Grade pending audit`: the grade was audited and its basis has failed.
  - A Crossref retraction notice "triggers automatic review" (§3). Whether the claim ends up retracted, superseded or kept on its other sources is the result of that review. The authoring scientist proposes withdraw, supersede or keep; the auditor audits; a dispute goes per §4 (R4). The UI never writes "withdrawn" before the review.
  - After review the notice becomes "Withdrawn on <date>" or "Superseded by <link>". The page stays (no silent edits, §3).
  - The source card shows the retraction notice (date, notice link). `x-findings` is collapsed behind "Show what the source claimed".
- **Suspension spreads through `grade_ref`.** A grade rests on every source its audit row relied on. If a source relied on by an audit row fails, **every claim mapped to that row** is suspended, including claims that cite only other sources. Example: if [yang2022-global-tree-cooling-efficiency] were retracted, row 2a's Moderate relies on its dose-response gradient, so every claim mapped to 2a is suspended, including one that cites only [schwaab2021-urban-trees-lst]. Until O2 exists, I list the affected claims by searching the audit's per-row reasoning, and if the row cannot be identified, every claim sharing that `grade_ref` is suspended.
- **A claim that never published** (draft or preview) shows `Grade pending audit` and cannot move to `in_review`.
- **Mock only.** I found no retracted source in the library. This treatment is a design state and cannot be shown with a real row.

**Other rules**
- Only the librarian fixes records (never sources). The UI never offers readers a way to change a status.
- A "relevant" source that is `Retracted` is flagged on its own card even where the claim is not suspended (context-only case).

---

## 4. Where each requested attribute appears

| Attribute | Chip | Card | Panel | Library record |
|---|---|---|---|---|
| Certainty of evidence | yes (audited, via `grade_ref`) | yes, with the graded question and framework | yes, with reason | per claim |
| Measured / modelled / mixed | yes (modelled place with it) | yes, with data type | yes | `x-study-design` |
| Place | yes (all places; first to drop) | yes, with climate | yes, with five labels | `x-geography` |
| Metric | no | yes | yes (label 1) | n/a |
| Contested | yes (kept on phone) | yes, with code | both positions or one-sided variant, decision record | cross-link |
| Evaluated, not advice (7a, 7b, 8a) | no | yes (line after line 1) | yes | n/a |
| Verification | only non-normal | dot (metadata only) | line per source, run timestamp, "finding not checked" | full history |

---

## 5. Citation export

- **Per claim and per source.** The panel and library record offer `Cite`, then `BibTeX`, `CSL-JSON`, `RIS`, and `Copy formatted citation`.
- **CSL-JSON** is the native form. Export emits the standard CSL fields only (`id`, `type`, `title`, `author`, `issued`, `container-title`, `DOI`, `URL`). The `x-` fields go under a single `note` field as plain text ("Study design: ...; Place: ...") so Zotero keeps them. Raw `x-` keys are under `Advanced: include Observatory fields`.
- **BibTeX** is generated from the CSL record, never from a second store:
  - `@article` for `article-journal`, `@techreport` for `report`, `@misc` for `webpage` and `dataset`.
  - Key = `id`; aliases go in `keywords`; `doi`, `url`, `urldate` (from `x-retrieved`).
  - Non-ASCII authors (for example Urban, Aleš; Åström; Íñiguez) are encoded as LaTeX or the file declares UTF-8. Untested; needs a test.
- **Status travels with the export, in the `note` field.** Changing the title field alters the citation, so the title is never edited (Ingrid's constraint on D4).
  - `Corrected`: note adds "Correction notice exists: see DOI".
  - `Retracted`, `Unverified`, and the other hard-fail statuses: export is disabled by default with a visible reason. "Export anyway" adds `RETRACTED` or `UNVERIFIED` to `note`.
  - `url_failed` and `url_unreachable`: note adds "Link unchecked as of <run timestamp>".
  - A normal-state export never adds the word "verified" alone; if the note mentions verification it reads "Citation metadata verified (finding not checked)".
- **Claim-level export (`Cite this claim`) carries the same block as card line 1 (F15).** It is a plain-text block for pasting into a report:
  - the audited display sentence;
  - the graded question, "Certainty of evidence", the grade, framework ("GRADE-style, project rule"), `grade_ref` and grade date;
  - for audit rows 7a, 7b and 8a, the evaluated-not-advice line (section 1f);
  - Measured / Modelled / Mixed, with the modelled place;
  - place and climate of the evidence (all places in the audit row), and the metric;
  - contested, with the reason code (C1-C4);
  - "Provisional: abstract-level reading";
  - the list of sources and any non-normal source status;
  - a stable permalink.
  A pasted export therefore never becomes an intervention claim without the labels §2 requires.
- **Bulk export** from a page or the library: the bibliography of all sources on the page, deduplicated by DOI and alias.
- **Licence:** metadata and short summaries only. No full text (governance §6).

---

## 6. Three worked examples (real rows, quoted exactly)

Certainty of evidence comes from the audit; the register carries "not graded". Display sentences below are **proposed wording awaiting author and auditor sign-off**, not audited text.

### Example A: heat action plans and heat-related mortality (contested, one-sided variant)

- **Register row `public-policy-015`:** claim: "Montreal's heat action plan reduced hot-day mortality, with larger reductions for older people and low-education neighbourhoods." Source `benmarhnia2016-montreal-hap`. `location`: abstract. `evidence_class`: primary. `confidence`: moderate. `grade`: not graded.
- **Duplicate row `environmental-economics-024`:** claim: "Montreal's heat action plan reduced hot-day mortality with larger effects for elderly and low-education neighbourhoods (DiD)." Same source, `confidence`: moderate, `grade`: not graded. It resolves to `public-policy-015` as an alias (proposed). The public sees one audited display sentence, for example (Ingrid's wording, proposed): "In one Montreal evaluation, a heat action plan was followed by lower hot-day mortality." `claim_type`: intervention. `metric`: health outcome.
- **Audit row 6a (quoted):** "Heat action plans | Heat-related mortality (health outcome) | **Low** | Measured (one DiD, one pre/post) | Low | Same (reasons now recorded)". `grade_ref = intervention-grades-2026-12-10#6a`.
- **Chip (wide):** `[Low · Measured · Montreal; Ahmedabad · Contested ▸]`. **Chip (360 px):** `[Low · Measured · Contested ▸]`.
- **Card:**
  - Line 1: "Certainty that heat action plans reduce heat-related mortality: Low (2 studies). GRADE-style, project rule."
  - "This sentence rests on one of the two studies (Montreal). The grade rests on both."
  - Metric: health outcome (heat-related mortality). Measured (one difference-in-differences on death registry data 2000-2007, one pre/post).
  - Place and climate, as the audit writes them: "Montreal (humid continental) and Ahmedabad (hot semi-arid)". Indirectness (audit): "Neither resembles humid subtropical, highly air-conditioned Miami-Dade."
  - Contested (C3): "single cities, and different climates."
  - Sources: Benmarhnia et al. 2016, Environmental Health Perspectives (this sentence); Hess et al. 2018, Journal of Environmental and Public Health (same audit row). Both `x-verified: crossref`, which the card words as "Citation metadata verified (finding not checked)"; status from the run of 2026-12-10 05:05 UTC.
  - "Provisional: abstract-level reading."
- **Panel, grade reason (audit 6a, as written):**
  - Start: low.
  - Rate-up (+1): quasi-experiment. "The Montreal evaluation is a difference-in-differences design on 2000-2007 death registry data [benmarhnia2016-montreal-hap], which is a design §2 names. Recorded reason: DiD on complete registry mortality, with effect heterogeneity in the expected direction (larger among older people and low-education neighbourhoods). The upgrade is conditional: the record notes reliance on parallel trends, and the comparison structure and pre-trend checks have not been read in full text."
  - Imprecision / single study: "Ahmedabad is pre/post with no control city, so no upgrade."
  - Supporting reviews: "both are weak. One reports generally reduced effects but with methodological problems [boeckmann2014-planned-adaptation-sr]. The other finds limited evidence [toloo2013-hws-systematic-review]."
  - Indirectness, serious (-1): "temperate Canada and hot-semi-arid, low-AC India. Neither resembles humid subtropical, highly air-conditioned Miami-Dade. HAPs are also bundles, so components cannot be identified."
  - Final: Low. Measured.
- **Panel, contested block (C3, one-sided variant):**
  - Why it is contested: the evidence rests on single cities in different climates (governance §4, third trigger). It is **not** contested because sources conflict.
  - First study: Benmarhnia 2016. Design (`x-study-design`): "Quasi-experimental difference-in-differences on death registry data 2000-2007". Limitation (`x-limitations`): "Single city; DiD relies on parallel-trends assumption; temperate climate."
  - **Second study, same direction, weaker design:** Hess 2018, Ahmedabad. Design (`x-study-design`): "Pre-post time-series evaluation (DLNM) of heat action plan, 2007-2010 vs 2014-2015". Finding (`x-findings`): "Maximum relative risk of mortality at 47 C fell from 2.34 pre-HAP to 1.25 post-HAP". The RR carries "interval not in our record". The same record continues "estimated ~1,190 (95% CI 162-2,218) average annualised deaths avoided post-HAP". On screen (R2) this is written as:
    - "**The authors estimated** about 1,190 average annualised deaths avoided after the plan (95% CI 162 to 2,218)."
    - Labels on the figure: metric, all-cause mortality (the source title names all-cause mortality); data type, a model estimate (DLNM, a pre/post time-series model); place, Ahmedabad; time, 2014-2015 (post) compared with 2007-2010 (pre); uncertainty, 95% CI 162 to 2,218.
    - Fixed line directly after it: "Pre/post design with no control city: the Observatory does not treat this as an effect estimate."
    - The figure is never used in a display sentence, a chip or an export headline. It stays beside the §4 may-not item "heat warnings reduce deaths" only as an attributed author estimate with the line above.
  - Limitation (`x-limitations`): "Pre-post design without control city; secular trends (incl. AC uptake) may confound; pilot evaluation." Audit 6a adds that `public-policy.md` reports a non-significant post-period IRR for Tmax > 40 °C of 0.95 (0.73-1.22); we did not read it in the source.
  - Opposing position: none shown. The audit names two candidates ([toloo2013-hws-systematic-review], "limited evidence"; [boeckmann2014-planned-adaptation-sr], "methodological problems"), both listed as weak supporting reviews. The policy-programme-researcher decides whether an opposing position exists; if not, this one-sided variant stands. No source is invented.
  - Likely reason line: "Likely reason (interpretation by public-policy, audited <date>)": **missing; the author writes it.**
  - Decision record: `contested_decision_by` and `contested_decision_date` not yet set.
- **What would change this grade (audit):** "Raise: ... Full-text check of the Montreal DiD comparison and pre-trends (6a)." "Lower: a failed parallel-trends check in Montreal (6a → very low)."
- **Trap handled:** both register rows carry `confidence = moderate`. The UI shows Low everywhere; the dossier "Moderate" is never displayed.
- **Aliases:** the library record has `benmarhnia2016-montreal-hap-did` and `benmarhnia2016-heat-action-plan-did`, so old dossier citations resolve to this page.

### Example B: cool pavements (split rows, contested surface temperature and comfort, no outcome evaluation)

- **Register row `infrastructure-005` (quoted):** "Reflective pavement coating lowered surface temperature 4-6 C but raised midday mean radiant temperature ~4 C (measured, Los Angeles)." Source `middel2020-reflective-pavement-mrt`. `confidence`: moderate.
- **Register row `infrastructure-006` (quoted):** "Cool pavements in Pacoima produced mean afternoon air temperature differences of -0.2 to -1.2 C and MRT -0.9 to -1.3 C (measured)." Source `taha2024-pacoima-cool-pavement`. `confidence`: low.
- **Audit rows (quoted):**
  - 5a "Pavement surface temperature (surface temperature) | **Low** | Measured (Los Angeles area)"
  - 5b "Near-surface air temperature (air temperature) | **Very low** | Measured (Los Angeles area)"
  - 5c "Pedestrian MRT / thermal comfort (thermal index) | **Very low, contested** | Measured (Los Angeles area)"
  - 5d "Health outcomes | **No evidence** | None"
- **Row 5a is contested (R1).** The text of audit row 5a, as I read it, carries no contested flag. Cross-cutting finding 4 of the same audit lists "Rows 2b, 2f, 3a, 5a to 5c, 6a and 7a" as contested. Ingrid's re-review rules that two studies in one metro area in another climate meet governance §4's third trigger, so 5a shows `Contested` (C3). She adds 5a to her D2 amendment record so the row text matches finding 4. **Until that record exists, no grade for 5a displays** (her stated precondition).
- **Both rows mix metrics, so both are preview-only (F2).**
  - `infrastructure-005` spans 5a and 5c. Preview chip: `[Very low · Measured · Contested · ●]` (lowest grade, contested because 5a and 5c are). Its card lists: "Surface temperature (5a): Low, contested." and "Mean radiant temperature / thermal comfort (5c): Very low, contested."
  - `infrastructure-006` spans 5b and 5c, and merges two estimators ("-0.2 C (real-time) and -1.2 C (difference-of-difference)"). Same preview chip. Its card lists: "Air temperature (5b): Very low." and "Mean radiant temperature (5c): Very low, contested."
- **Hand-off to the infrastructure-resilience-engineer:** split each row so one sentence carries one metric and one estimator. The structure I propose (the author writes the wording and confirms the figures from the sources):

  | Proposed split | Audit row | Source figure (`x-findings`) |
  |---|---|---|
  | Surface temperature, Middel | 5a | "Coated (reflective) asphalt surface was 4-6 C cooler" |
  | Surface temperature, Taha | 5a | "mean surface temperature -2.6 to -4.9 C" |
  | Air temperature, Middel | 5b | "air temperature reduced ~0.5 C in afternoon" |
  | Air temperature, Taha, real-time | 5b | "-0.2 C (real-time)" |
  | Air temperature, Taha, difference-of-difference | 5b | "-1.2 C (difference-of-difference)" |
  | MRT, Middel | 5c | "mean radiant temperature over reflective pavement was ~4 C higher at midday" |
  | MRT, Taha | 5c | "mean radiant temperature differences -0.9 to -1.3 C" |

- **Chips once split:** `[Low · Measured · Contested · Los Angeles area ▸]` for 5a (R1). `[Very low · Measured · Los Angeles area ▸]` for 5b. `[Very low · Measured · Contested · Los Angeles area ▸]` for 5c. At 360 px the 5a chip is `[Low · Measured · Contested ▸]`. Climate on the card: "Los Angeles area (Mediterranean, dry summer)", as the audit writes it; indirectness to South Florida "modest for surface temperature" (audit 5a).
- **Contested block for 5a (C3, same-direction variant, R1):**
  - Why it is contested: two studies, one metro area, another climate than South Florida (governance §4, third trigger). It is **not** contested because sources conflict on surface temperature.
  - Studies: Middel et al. 2020 ("Coated (reflective) asphalt surface was 4-6 C cooler") and Taha 2024 ("mean surface temperature -2.6 to -4.9 C"), shown as "Second study, same direction". No opposing source is shown or invented.
  - Likely reason line: "interpretation by infrastructure, audited <date>": **missing; the author writes it.** Decision record not yet set.
- **Contested block for 5c (C1, two positions):**
  - Left: Middel et al. 2020. MRT about 4 °C higher at midday. Design: "Field biometeorological observations with mobile platform (MaRTy), hourly transects on one summer day". Limitation: "Single day, two neighbourhoods; measured effects specific to coating albedo and canyon geometry; pedestrian MRT increase is the key trade-off."
  - Right: Taha 2024. MRT 0.9-1.3 °C lower. Design: "Multi-platform field observational study with real-time and difference-of-difference comparisons". Limitation: "Project installed by a pavement-coating manufacturer (GAF) - potential conflict of interest should be checked in full text; single neighbourhood; results conflict in direction for MRT with Middel et al. 2020."
  - Likely reason line: "interpretation by infrastructure, audited <date>": **missing; the author writes it.** I do not write it.
  - Rule echo: scientific-uncertainty §4 forbids "cool pavements improve pedestrian comfort". The panel states "The Observatory does not state this."
  - What would change (audit): "Lower: ... Confirmation of a material conflict of interest in Pacoima (5a)."
- **Health outcomes (5d):** chip `No outcome evaluation found`, empty-set glyph. Card: "Searched: the Observatory's evidence base, as of 2026-12-10 (audit row 5d). No logged literature search yet." Link to the audit row.
- **Library state:** `king2026-phoenix-reflective-pavement` and `wang2021-cool-pavements-review` render as `Findings not reviewed` and are marked "not relied on".

### Example C: greenness, tree canopy and heat-related mortality (corrected source, preview-only numbers)

- **Register row `urban-ecology-015` (quoted):** "Heat-mortality RR was 1.19 in high-greenspace vs 1.46 in low-greenspace cities across 452 locations; authors state causality was not assessed." Source `choi2022-greenness-heat-mortality`. `location`: abstract. `evidence_class`: primary. `confidence`: low. `grade`: not graded. `claim_type` (proposed, author confirms): `exposure-effect`. `metric`: health outcome.
- **Audit row 2h (quoted):** "Tree canopy | Heat-related mortality (health outcome) | **Very low** | Measured ecological effect modification + **modelled** HIA | Not graded | New". `grade_ref = intervention-grades-2026-12-10#2h`. Not contested in the audit (§4 list: 2b, 2f, 3a, 5a to 5c, 6a, 7a).
- **The sentence is not the graded question.** The sentence is about city greenness (`x-limitations`: "EVI proxy"), between cities. The graded question is tree canopy and heat-related mortality. The card says so (section 2, Level 2 line 2). Neither study behind the measured part is an intervention study (audit 2h).
- **Chip (wide):** `[Very low · Mixed: 93 European cities; 97 US cities · Corrected ▸]`. The measured study's place appears on the card ("452 locations in 24 countries", `x-geography`).
- **Verification:**
  - `choi2022-greenness-heat-mortality`: `verified` (citation metadata only), `erratum (Crossref)`. The `x-limitations` note reads "a corrigendum was published (Crossref 10.1016/j.ebiom.2022.104396) - check before quoting numbers". Effect on this finding: **not yet recorded**.
  - `rojasrueda2019-greenspace-mortality-meta`, also relied on by row 2h, carries an erratum too. Effect: **not yet recorded**.
  - Consequence: the chip shows `Corrected`; the claim is held at `in_review`; and the numbers below are **preview-only** until I record both corrections' effects (template: `knowledge/evidence-librarian/examples/correction-flag-review-record.md`). Ingrid holds row 2h until both are recorded.
- **Card:**
  - Line 1 (R6): "Certainty that tree canopy reduces heat-related mortality: Very low (2 measured studies; 2 modelled studies). GRADE-style, project rule." The audit's table row gives no study count. The count is mine, from the audit row 2h reasoning, which names two measured studies ([choi2022-greenness-heat-mortality], [sera2019-urban]) and two modelled ones ([iungman2023-trees-mortality], [mcdonald2019-tree-cover-value]); [rojasrueda2019-greenspace-mortality-meta] is cited as indirect, not counted. **Ingrid confirms or corrects the count.** The audit's own wording for the question is "Tree canopy - Heat-related mortality".
  - "This sentence measures city greenness (EVI proxy), not tree canopy. Between-city comparison, not a planting study."
  - Metric: health outcome. Measured ecological effect modification plus modelled HIA.
  - "Provisional: abstract-level reading."
- **Panel, five labels for the Choi 2022 sentence (from the record):**
  - Metric: heat-mortality relative risk, "99th percentile vs minimum mortality temperature"; exposure modifier: greenness, EVI proxy.
  - Data type: "multi-country time-series (DLNM per city) with meta-regression by greenness tercile". City-level (ecological) effect modification.
  - Place and scale: "452 locations in 24 countries".
  - Time: not in our record (abstract-level read).
  - Uncertainty (`x-findings`): "1.19 (95% CI 1.13-1.25) in high-greenspace cities vs 1.46 (1.31-1.62) in low-greenspace cities; 20% more greenspace associated with 9.02% lower heat-attributable fraction - authors stress causality was not assessed."
  - A statement about between-city association. Nothing here says anything about an individual.
- **Panel, modelled block (outlined, never sharing the measured chip):**
  - [iungman2023-trees-mortality]: "Modelled temperature (metric not in our record), 93 European cities, summer 2015, uncertainty not in our record. Not a South Florida estimate." Scenario in `x-findings`: raising tree cover to 30% "was estimated to cool cities by 0.4 C on average and prevent ~2,644 deaths (1.84%)". `x-limitations`: "Modelled, not observed, cooling and deaths; relies on exposure-response functions and modelled temperatures; European climates."
  - Audit 2h adds a valuation "modelled 245-346 deaths avoided per year across 97 US cities, with value falling as AC spread" [mcdonald2019-tree-cover-value]. Place: 97 US cities, not South Florida.
  - Rule echo: the app may not state "N trees prevent Z deaths" (scientific-uncertainty §4; matches the audit's may-not rule).
- **Correction to my own record:** Ingrid notes the 2h wording "0.4 °C cooling" names no metric. The bibliography record does not give one either, so the display says "metric not in our record" (Ingrid corrects her audit wording).

**Mock only (no real record):** the Retracted and hard-fail treatments in section 3 are design states, not examples.

---

## 7. Summary

The chip carries the audited certainty of evidence (attached to an audit row, not a sentence), measured/modelled/mixed, contested and non-normal status in one line. On a phone it drops place, then status, before contested. The card names the question graded and every place the grade rests on; for heat warnings and cooling centres it also says what was evaluated and that it is not advice. The panel adds the audit reasoning, the four-code contested block with its one-sided variant and decision record, and a modelled block that never shares the measured chip. "Verified" on screen always means citation metadata only. Every verification status has a defined treatment. One under-review treatment spreads suspension through the audit row. Exports keep every label.

## 8. Uncertainty and limits

- I read the register headers, the five rows quoted, the audit rows and reasoning I quote, the review, the step 10 rulings, red-team items 2 and 7, `methods/01-acting-on-citation-audit.md`, governance §2-4 and §7, and the bibliography records for the sources used. I did not read all 14 dossiers or the whole bibliography.
- Nothing was run. Statuses are from `citation-audit.md` (run 2026-12-10 05:05 UTC). The count of 29 `url_unreachable` sources is Ingrid's, from the same run; I did not recount.
- I did not read the audit's row 1d reasoning. The 1d line "Modelled estimates exist (Japan); not a programme evaluation" is from Ingrid's review text; the build checks it against the audit.
- I did not read the corrigenda for `choi2022` or `rojasrueda2019`. Their effects are unrecorded.
- The study count on the Example C card (2 measured; 2 modelled) is my reading of the audit's row 2h reasoning, not a figure the audit states. I did not re-open the Hess 2018 source itself; the R2 labels come from its bibliography record (title, `x-study-design`, `x-findings`).
- I did not see the audit's rows 7a, 7b or 8a reasoning in full, and the wording of the evaluated-not-advice line is not mine: it waits for the policy-programme-researcher, the heat-stress-scientist's guidance link, and Ingrid's audit.
- Display sentences, the split of `infrastructure-005` and `-006`, the canonical choice between `public-policy-015` and `environmental-economics-024`, and every "likely reason" line are proposals or open for the authors; I wrote none of the interpretation.
- The chip's truncation order, the BibTeX type mapping and Unicode handling are untested design. No lay-reader testing, and no screen-reader check of the new accessible names.
- No `x-climate`, `claim_type`, `grade_ref`, `evaluated_line` or retraction field exists yet.

## 9. Open questions

- All four earlier open questions are answered by Ingrid and built in: Q1 (pending is preview-only), Q2 (author writes the likely-reason line, auditor audits), Q3 (worst relevant status wins, with four conditions), Q4 (grades are versioned and dated).
- Q5. Who owns the dated, machine-readable table of audit rows and the sources each relies on? It drives "relied on" and the suspension spread (O2).
- Q6 (new). Does Ingrid want the evaluated-not-advice line on audit row 8b (process evidence on reach and access) as well? R7 names 7a, 7b and 8a only.

## 10. Decisions for the owner (updated)

- **O1.** Register schema: add `grade_ref`, `grade_date`, `grade_supersedes`, `claim_type` (no default; missing renders as pending), `metric` (the §2 outcome metric), `contested_reason` (C1-C4), `contested_decision_by`, `contested_decision_date`, `display_sentence` with its audit date, `evaluated_line` with its audit date, and `aliases`. The same decision covers Ingrid's open question 1 (an operational "high-stakes" field): `claim_type` of `intervention`, `exposure-effect` or `association` marks high-stakes.
- **O2.** Whether Ingrid publishes a machine-readable table of audit rows and the sources each relies on under `docs/research/audits/`. Until it exists, every cited source counts as relied on and suspension spreads by `grade_ref`.
- **O3.** Clarify governance §4 so that, under the third trigger, "both positions" may be one position plus a stated absence of a second, never an invented opposing source. Section 2 (Level 3) already uses the one-sided variant.
- **D1 (revised).** Approve writing the 2026-12-10 audited grades into the register's `grade`, `grade_framework` and `grade_reason` columns, with a `grade_ref` on every row. Ingrid audits the register-row-to-audit-row mapping first, and only after her D2 amendment record exists (2b arithmetic, the 1a and 1b contested flags, 2d, and 5a). The dossier grades in the audit's cross-cutting finding 3 stay excluded. Until then every intervention claim is `Grade pending audit` (preview only).
- **D2.** Approve `x-climate`, filled only from a cited classification and matching the audit where the audit names a climate.
- **D3 (replaced).** The `division` and `evidence_class` heuristic is dropped; `claim_type` (O1) replaces it.
- **D4 (revised).** My recommendation: disable export of `Unverified`, `Retracted` and the hard-fail statuses by default; "export anyway" writes the status into the `note` field, never the title.
- **D5.** Framework label on the chip's accessible name and visibly on the card. Ingrid agrees; the owner confirms.
- **D6.** Note the release-gate rule on `url_failed` and `url_unreachable` (section 3). Ingrid applies it; the owner is told because it can hold local-figure claims behind unreachable county or agency pages.
- **D7 (new).** The red-team item 2 claim-rule proposal for `scientific-uncertainty.md` §4 (heeding warnings or using cooling sites) is pending with the owner. Section 1f depends on it being decided but does not replace it.

### Hand-offs through the orchestrator (not owner decisions)

- infrastructure-resilience-engineer: split `infrastructure-005` and `-006` (Example B); write the 5a and 5c likely-reason lines.
- policy-programme-researcher: decide whether an opposing position exists for audit row 6a; write the likely-reason line and propose the audited display sentence; **write the evaluated-not-advice wording for rows 7a, 7b and 8a** (section 1f).
- heat-stress-scientist: source the official heat-wave guidance link for the closing sentence of that line.
- methodology-auditor (Ingrid): add 5a to the D2 amendment record; audit the evaluated-not-advice wording; confirm the Example C study count; answer Q6.
- ui-designer-apple-liquid-glass (Sable): visual-direction 6.4 fixes listed in section 1e.
- ux-designer-apple-hig (Wren): page-specs C4(c) "Certainty of evidence"; reword the P27 heading "Search 401 verified sources" (section 3).
- evidence-librarian (me): record the effects of the `choi2022` and `rojasrueda2019` corrigenda; write search logs under `docs/research/searches/` for the "no outcome evaluation found" rows (1d, 5d), so the card links can change from the audit row to a log.
- QA engineer: test truncation order at 320 and 360 px; check the new accessible names.

---

## Revision record (finding id → change)

| Finding | Change |
|---|---|
| F1 | Grade attaches through `grade_ref` to an audit row (1a). Card line 1 names the graded question and the study count (2, Level 2). Place lists every place in the row. The card states when the sentence's exposure differs from the graded one. Examples A and C rebuilt. Mapping audited by Ingrid before display (D1) |
| F2 | One metric per sentence (1c). Mixed-metric rows are preview-only, with the lowest grade plus contested on the chip and each metric listed on the card. Split proposed for `infrastructure-005` and `-006`, including the two Taha estimators. Handed to the infrastructure-resilience-engineer |
| F3 | "No outcome evaluation found" with card text "Searched: the Observatory's evidence base, as of 2026-12-10 (audit row 5d). No logged literature search yet." Links to the audit row. New state "Process evidence only (not an outcome grade)" for 6b and 8b. 1d card line on Japan modelled estimates. I will write search logs |
| F4 | Direction-explicit forms for 7a (with population and "very low for any benefit"), 7b and 10. `Mixed` token defined and rendered with the modelled outline and place. "Modelled used only as support" rule for 2d |
| F5 | The "High only for randomised evidence" parenthetical is deleted. Any guard is a validation warning to the auditor and never changes the grade |
| F6 | `claim_type` replaces the heuristic. Missing renders as `Grade pending audit` (fail closed). `urban-ecology-015` named as the reason. Folded into O1 with the high-stakes field |
| F7 | Truncation priority: grade, measured/modelled with modelled place, contested, status, place. Examples at 360 px. QA tests at 320 and 360 px |
| F8 | Full status table: retracted, unverified, not_found, mismatch, no_identifier, check_error, corrected (unreviewed), url_failed, url_unreachable, then the normal states. Unchecked and failed links show a neutral dot and card text, never "Normal". Verification date is the `citation-audit.json` run timestamp, with `x-retrieved` separate. Release-gate rule recorded (D6) |
| F9 | One under-review treatment: text stays, greyed, no grade, state returns to `in_review`, chip `Grade suspended: source under review`. "Withdrawn" or "Superseded" only after the review. Suspension spreads through `grade_ref`. Never shown as `Grade pending audit` once published. Contradictory "removed" wording deleted |
| F10 | Example A: Ahmedabad shown as "Second study, same direction, weaker design" with its caveats (no control city, secular trends including AC uptake, the 0.95 (0.73-1.22) IRR reported in the dossier). RR carries "interval not in our record". The policy-programme-researcher decides whether an opposing position exists. Candidates named |
| F11 | Four reason codes C1-C4 matching §4. One-sided variant for C3 that never invents a source. Position columns labelled by role for C2 and C4. `contested_decision_by` and `contested_decision_date` stored and shown. Folded into O1 and O3 |
| F12 | Two texts: "Not in our record (abstract-level read)" and "Not stated in source (full text checked <date>)". Example C fills CIs, contrast, design and place from the bibliography record. Its numbers are preview-only until both corrigenda are recorded; row 2h held; `rojasrueda2019` added |
| F13 | Example A quotes audit 6a as written: "humid continental" and "hot semi-arid", all rate-down reasons including the single-study imprecision and "HAPs are also bundles", and both raise and lower paths |
| F14 | Example C modelled block: "metric not in our record", 93 European cities, summer 2015, uncertainty not in our record, "Not a South Florida estimate". `mcdonald2019` place added. Ingrid corrects her 2h wording |
| F15 | Claim export carries the card line 1 block: measured/modelled, place and climate, metric, contested with code, `grade_ref`, grade date, framework, "Provisional: abstract-level reading", source status |
| F16 | Public text is an audited `display_sentence`. Duplicate rows resolve to one canonical claim with aliases. Raw `claim` is never public; preview marks it "Draft wording, not audited" |
| F17 | Framework label in the chip's accessible name and visible on the card. Other frameworks only in the panel as "the source's own rating, not comparable" |
| Q1 | Pending state is preview-only (reviewer, super_admin), marked "Draft, not published" |
| Q2 | Author writes the likely-reason line, peer challenges, Ingrid audits; labelled as interpretation on screen |
| Q3 | Worst relevant status wins, with Ingrid's four conditions and order. "Relevant" from `grade_ref` and the audit lists; fail closed until O2 |
| Q4 | `grade_date` and `grade_supersedes` added; panel shows "Grade changed on <date> from <old>" (O1) |
| O1-O3 | Carried into section 10 |
| D1-D5 | D1 revised (mapping audited first), D2 kept, D3 replaced by `claim_type`, D4 revised to the `note` field, D5 confirmed. D6 added |

## Follow-up revision (step 10 re-review, 2026-12-10)

Answers `docs/research/audits/step10-rulings-2026-12-10.md` item 4 (accept with seven residuals: three major R1, R2, R7; four minor R3-R6), ruling 3, and red-team item 7 (sent by the coordinator). Nothing else in the design was changed.

| Item | Severity | Change |
|---|---|---|
| R1 | Major | Example B: the 5a chip now shows `Contested` (C3, same-direction variant), including at 360 px; a 5a contested block was added; the `infrastructure-005` card lists "Surface temperature (5a): Low, contested." The text notes that audit row 5a, as I read it, omits the flag that cross-cutting finding 4 lists, that Ingrid adds 5a to her D2 amendment record, and that no 5a grade displays until it exists. D1 now names 5a among the precondition items |
| R2 | Major | Example A, Hess 2018: the deaths-avoided figure is now "The authors estimated ...", carries its five labels (metric all-cause mortality, model estimate (DLNM), Ahmedabad, 2014-2015 vs 2007-2010, 95% CI 162 to 2,218), and is followed by "Pre/post design with no control city: the Observatory does not treat this as an effect estimate." It is never used in a display sentence, chip or export headline |
| R7 | Major (carried) | New section 1f and card line 1a: a fixed evaluated-not-advice line (intervention as delivered, population, outcome, then "This is not advice. For what to do in a heat wave, see [official guidance]") on the 7a, 7b and 8a cards, panel and claim export. New fields `evaluated_line` and `evaluated_line_audit_date` (O1). A build check fails a 7a, 7b or 8a card without it. The policy-programme-researcher writes the wording; the heat-stress-scientist sources the guidance link; Ingrid audits. I wrote none of the content. Rows 7a, 7b and 8a are preview-only until it is audited. D7 notes the pending §4 rule proposal. Q6 asks whether 8b needs it |
| R3 | Minor | Truncation paragraph now reads "Status shrinks to a dot; it is dropped after place and before contested." The contradictory "last thing dropped" sentence is deleted |
| R4 | Minor | Retraction treatment now reads "The authoring scientist proposes withdraw, supersede or keep; the auditor audits; a dispute goes per §4." "Ingrid decides the consequence" is deleted |
| R5 | Minor | Section 1a `metric` row says it is the governance §2 outcome metric and that the panel's five-label "Metric" uses the `scientific-uncertainty.md` §1 vocabulary; the two are never merged |
| R6 | Minor | Example C card line 1 now has a study count: "(2 measured studies; 2 modelled studies)". The audit table row gives no count; the count is mine from the row 2h reasoning and Ingrid confirms it |
| Ruling 3 | n/a | New section 1e: the on-screen label is "Certainty of evidence"; the card line 1 form is kept; "Evidence grade", "Quality", "Strength" and "Confidence" never appear as grade labels; bare "Certainty: Low" is not used; the narrow chip's accessible name carries the full words. ROBINS-E is never named as the framework. Sable's four visual-direction 6.4 fixes and Wren's page-specs C4(c) change are listed as hand-offs |
| Red-team 7 | n/a | Section 3: no on-screen label says only "Verified" or "Checked", and no standalone tick is used. The normal-state line (formerly "Checked against Crossref in the CI run of <timestamp>") now reads "Citation metadata verified (finding not checked): matched <Crossref or OpenAlex, as in `x-verified`> in the CI run of <timestamp>. Metadata retrieved <x-retrieved>." The `url_ok` line reads "Page loaded, no DOI (finding not checked)." The card dot's accessible name, the Level 4 verification history (with a fixed explanatory line), the export note, the release-gate rule and the Example C verification line were reworded to match. The P27 heading "Search 401 verified sources" is handed to Wren |

**Files changed:** none. I cannot write `docs/product/`; the main session saves this text verbatim to `/home/user/climate-resilience-observatory/docs/product/claim-provenance-display.md`.

**Needs review by:** Ingrid (methodology-auditor), for R1-R7, the "Certainty of evidence" wording and the "Citation metadata verified" wording. The policy-programme-researcher, heat-stress-scientist, infrastructure-resilience-engineer, Sable and Wren need the hand-offs in section 10.

**Decisions for the owner:** O1, O2, O3, D1, D2, D4, D5, D6 and D7, as listed above.
