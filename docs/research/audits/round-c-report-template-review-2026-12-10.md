# Round C review: report template and question-to-report flow

- **Reviewer:** Ingrid, methodology auditor (independent). This is a report only. It does not edit the reviewed file.
- **Date:** 2026-12-10
- **Reviewed item:** `docs/research/report-template-and-flow.md` (author Miriam, research director, dated 2026-12-10, status
  "design draft").
- **Independence:** I wrote no part of this document. I review Miriam, and Miriam does not review me, so this is not a
  reciprocal pair. The ILLUSTRATIVE rows reuse grades from my own audit
  (`docs/research/audits/intervention-grades-2026-12-10.md`). Where a problem starts in my audit, I say so (finding m4).
- **Checked against:** `docs/research-governance.md` §§1-7; `docs/research/scientific-uncertainty.md` §§1-6; audit rows 2a,
  2b, 2d and 2f; the `bibliography.json` records for every source in an ILLUSTRATIVE row; the source example
  `knowledge/research-director/examples/synthesis-paragraph-canopy.md`; `knowledge/research-director/docs/publication-workflow.md`;
  `docs/architecture/data-architecture.md` §§1, 2 and 5; ADR-0014 (line 57); `knowledge/methodology-auditor/docs/robins-e-domains.md`.
- **Method:** I read the full document. I traced every ILLUSTRATIVE row (E1-E3, C1-C2 in §6 and §9, D1, and the transfer
  note) field by field to its bibliography record and audit row. This is a design review, not a release gate, so no random
  sample was drawn and no seed applies.

## Verdict

**Fix (revise).** The design is sound in structure. Confidence and grade are kept apart. Lint is described as not an audit.
Measured and modelled results go in separate matrix rows. Disagreements are shown two-sided with no winner. Published
reports are immutable, pinned snapshots. However, it should not be adopted as the binding template until these are resolved:

- **B1 (blocking):** the claim that agents cannot publish is stated as a technical fact, but the architecture the document
  cites does not enforce it.
- **M1 to M8 (major).** M1 and M3 matter most. In those, the ILLUSTRATIVE rows (which every later report will copy) show a
  grade the matrix beside them does not support, and they merge two claims that carry different grades.

## Findings

| # | Location | Problem | Rule | Fix | Severity |
|---|---|---|---|---|---|
| B1 | §11 fixed statement; §2 sign-off map; §1 "Agents: cannot publish"; S5 | States as fact that "No agent can publish" and that releases reach `main` only by human merge. The cited architecture does not enforce either. | CLAUDE.md (agents never publish; CODEOWNERS unenforced until a ruleset exists); governance §3; claim tracing (an untraceable statement shown on screen) | Separate the rule from its enforcement status; add the enforcement requirements below | **Blocking** |
| M1 | §3 E1-E2, §6 C1, §9 C1 | C1 carries audit 2a's **moderate**. But the matrix omits [yang2022-global-tree-cooling-efficiency], one of the two gradient studies that earned 2a's dose-response rate-up, even though D1 cites it. Risk of bias reads "Not assessed", while 2a recorded "some concerns, not serious". | governance §2 (reason on the item); template's own §3 rule (one row per study) | Add a yang2022 row (E4) feeding C1; set E1/E2 risk of bias to the 2a judgement (provisional, abstract-level); add a rule for reusing audited grades (below) | Major |
| M2 | §9 "Reasons up/down: As recorded in the audit file" | The illustrative grade rows give no reasons. They point to a mutable repo file, which a frozen report cannot pin. | governance §2; scientific-uncertainty §6 (quality next to the claim); evidence-grading skill (reasons on the item) | Write the reasons in the row; pin the audit file by commit hash in front matter (`audit_refs`) | Major |
| M3 | §6 C1 and C2; §9 C2 | C2 merges two claims with different grades: daytime air-temperature direction (2d, low) and the ~40% figure (2f, very low, contested). The 40% figure sits in C2's **Value** cell, in a row headed "Low". C1 puts two different quantities in one value cell. Both break the template's own "one row per number / one row per claim". | scientific-uncertainty §4 (40% not a proven threshold); governance §4; template §6/§9 rules | Split into C2 (direction, low, 2d) and C3 (~40% figure, very low, contested, 2f, Madison only). Split C1 into C1a (per-10% gradient) and C1b (class contrast) | Major |
| M4 | §3 E1 "Daytime **LST**"; §6 C1 Time "Daytime" | The [schwaab2021-urban-trees-lst] record gives no time of day or period. "Daytime" is applied to it without support. | scientific-uncertainty §1 (time label must be traceable); claim-audit procedure step 2 | E1: "LST (time of day and period not recorded in our source record)"; C1b time to match | Major |
| M5 | §6 results table; §2 plain-language instructions | §6 has no measured/modelled column, so the citable row (S11, "cite one claim") can drop the tag. §2 does not require the plain-language answer to name the metric, measured/modelled, or the place of the evidence. That is where LST/air blurring usually happens. | scientific-uncertainty §2 (LST vs air; modelled vs measured); governance §2 | Add a "Measured or modelled (place modelled)" column to §6. Require each plain-language claim to name the metric, the tag and the evidence place, plus the words "area-level" | Major |
| M6 | §3 D1 "Status and who decides"; S8 | D1 says the owner decides only "if the director wrote it". It omits "if the methodology auditor still objects". S8 says only an auditor block cannot be overruled; governance also lets the statistician block. | governance §4; governance §3 lifecycle | D1: "The director decides publication with both sides shown; the owner decides if the director wrote it **or the methodology auditor still objects**." S8: "the auditor or statistician blocks" | Major |
| M7 | §4 P6 option (b) and recommendation; S10 | (b) audits only "high-stakes" claims in full plus the statistician route. Governance §5 sends **every interpretive** claim to the auditor in full; only purely numeric claims use the statistician route. The document never says whether publishing a report (H4) is a release under governance §7, which needs a scientific gate (every high-stakes claim plus 30 random others) and security and quality sign-offs. | governance §5, §7 | P6(b): "every claim that is not purely numeric audited in full; purely numeric claims signed by the statistician, with 20% re-checked by the auditor." Add a sentence to S10 defining how H4 relates to the §7 gates (owner decision) | Major |
| M8 | S6 "Stops when ... or the protocol is amended with a reason" | Lets an analyst amend the protocol after seeing results and keep a confirmatory headline. This defeats the pre-registration purpose of H1/P1. | research-methodology (pre-specified estimands); scientific-uncertainty §2 (no overstatement) | "A result that depends on a choice made after seeing the data stays exploratory. A protocol amendment after results are seen is listed as a deviation and does not make that result confirmatory. Amendments before analysis need H1 re-approval." | Major |
| m1 | S7 lint | Mostly honest (S7 and §5 say lint is not an audit and has not run). But (a) the causal word list misses verbs such as "lowers", "cools", "prevents", "protects", "drives", "leads to" and "fell with", so the template's own C2 wording would pass; (b) a five-label lint can only check structured table cells, not prose; (c) auto-detecting contested triggers is stated as a capability without saying it can only **add** contested status. | scientific-uncertainty §2; governance §4 | Publish the word list and call it a non-exhaustive screen; state that the label lint checks §6/§3 cells only; "auto-detection can set contested, never clear it; a lint pass never changes review status" | Minor |
| m2 | §7; §9 C2 "Contested? Yes (single city)" | No display format for a claim that is contested only because it rests on one study, city or climate. There is no Position B, so it has no §7 row. | governance §4 | Add a §7b "Contested, single-source" table: claim, why contested (trigger), what is missing, what would settle it | Minor |
| m3 | §6 transfer note | Drops the overpass time and the cloud-free bias recorded for [muse2024-miami-lst-sat] (daytime overpass ~11:00-12:00 local; cloud-free scenes biased toward drier conditions). The source example kept "late-morning overpass". | scientific-uncertainty §1 (time); claim-rules failure mode (LST without overpass time) | Add "(Landsat 8, daytime overpass about 11:00-12:00 local; cloud-free scenes)" | Minor |
| m4 | §3 E3 and §6 C2 "2 m air temperature" | The [ziter2019-canopy-impervious] record says "daytime air temperature" (bicycle traverses) and gives no sensor height. "2 m" comes from **my** audit's row 2d heading, not the record. | claim-audit procedure step 2 | Template: "air temperature (sensor height not recorded)". I will issue a dated erratum to audit row 2d; nothing will be edited silently | Minor |
| m5 | §3 E3 and §6 C2 wording | "greatest cooling above about 40% canopy at 60-90 m" reads as a distance. The record says the effect was strongest at **city-block scale (60-90 m)**. "Fell non-linearly with canopy" describes a cross-sectional spatial pattern as a change. | scientific-uncertainty §2 (association wording) | "was lower where canopy was higher (non-linear association), strongest at city-block scale (60-90 m)" | Minor |
| m6 | §6 C1 "not population-weighted"; C2 weighting blank; §3 matrix columns | C1 states weighting that no record gives; C2 leaves the "(weighted?)" field empty. The matrix has no period or scale column, so its numbers lack two of the five labels. | scientific-uncertainty §1 | "weighting not recorded"; add "Period and time of day" and "Scale" columns to §3 | Minor |
| m7 | Front matter `status`; status labels | `ready` and `superseded` are not values of `review_status` in `data-architecture.md` §2. Only `superseded` was routed to Rowan. | data-architecture §2 | Route `ready` too | Minor |
| m8 | Status box; front matter | The sample status box ("contested", "low to very low") is not marked ILLUSTRATIVE. `overall_certainty: mixed` can hide the floor. `data_release` is mandatory, which does not fit evidence-only reports (S5). | template §3 note; §9 "no higher than the lowest-graded claim" | Mark the box ILLUSTRATIVE; replace "mixed" with "range: lowest-highest"; allow `data_release: none (evidence-only)` | Minor |
| m9 | §11 fixed statement | "AI agents drafted and reviewed this report" is false for P7 researcher notes written by humans. | factual accuracy of on-screen text | Vary the statement by route | Minor |
| m10 | S3 "Retraction status is taken from Crossref" | The source-verification procedure also checks OpenAlex `is_retracted`. | source-verification skill step 5 | "Crossref `update-to`/`updated-by` and OpenAlex `is_retracted`" | Minor |
| m11 | §4 P3 recommendation | Accepting commissioner = publisher while the owner is the only `super_admin` puts H1, H3 and H4 in one person. Governance allows this. It is a loss of independence the reader cannot see. | governance §1 (owner has final say); transparency | Record in §10 when one person held more than one human gate. Owner decision | Minor |

## Detail on blocking and major findings

### B1. "Agents never publish" is a rule; the document presents it as an enforced fact

Evidence:
- `data-architecture.md` §5: the server role (secret key) has **all** rights on `sources/claims`, both draft and published.
  Agent jobs run server-side. The §1 principle "only `super_admin` ... can set `published`" is an RLS statement, and the
  secret key bypasses RLS. Nothing in the proposed design stops agent-job code holding that key from writing
  `review_status = 'published'`.
- ADR-0014 line 57: "Until decision D enables a ruleset, the release PR gate is advisory". STATUS.md lists decision D (the
  `main` ruleset) as open. CLAUDE.md: "CODEOWNERS is only enforced once `main` has a ruleset requiring code-owner review."
  So S5's "a release reaches `main` only through a human-merged PR" is not true today. Under P2 (a) or (c), publication as
  a repo merge is a real human gate only once decision D is in place.
- §11 makes "No agent can publish" a fixed statement on every published report. It is a claim about the system that cannot
  currently be verified.

Required before adoption:
1. Reword §11 and the sign-off map as a **rule plus its enforcement status**. Example: "Under the Observatory's rules only a
   human may publish. Enforcement: [link to security review and the pgTAP test]." Until enforcement exists, the status says
   "not yet technically enforced".
2. State the enforcement requirements for Vera (security) and Rowan (architecture) to confirm:
   - the publish transition is possible only through an RPC that checks `is_super_admin()` for a human `auth.uid()`;
   - a trigger rejects `published` writes from the secret-key or agent-job context;
   - a pgTAP test proves that agent-runner credentials cannot publish;
   - for P2 (a) or (c), decision D enabled with code-owner review on the published-reports path.
3. P2 recommendation (c) is acceptable to me only with item 2 in place. The security assessment of the publication path is
   Vera's to make, not mine.

What would change my mind: a design that already blocks secret-key writes to `published`, or a verified ruleset, cited in
the document.

### M1 and M2. Reused grades must arrive with their evidence and their reasons

Audit 2a rates up for dose-response because "both global studies", [yang2022-global-tree-cooling-efficiency] and
[yu2025-tree-cooling-229-cities], "report a consistent per-percent gradient". Schwaab reports class contrasts, not a
gradient (record: "0-4 K lower than continuous urban fabric"). The template's C1 rests only on E1 (Schwaab) and E2 (Yu), so
half of the rate-up's basis is not in the matrix. Yang2022 is cited in D1, which breaks §3's "one row per ... study". The
same applies to C2 and 2d: audit 2d also relies on [knight2021-urban-greening-review] and
[chow2016-tropical-urban-forest-comfort], and neither is in the matrix.

Add to §4 Grading or S4 a **reuse rule**: "An audited grade may be reused only when the claim's outcome, metric, direction or
magnitude, and place match the audit row, and every source the audit row relied on appears in §3. Otherwise the grade is
proposed afresh and audited."

Illustrative reasons for §9:
- C1a: "Start low (cross-sectional). +1 dose-response gradient in two global studies (2a). For South Florida magnitude:
  −1 inconsistency (humid vs dry), −1 indirectness (tropical cities under-represented) (2b)."
- C2: "Start low. +1 gradient. −1 indirectness (temperate) (2d)."
- C3: "Start low. −1 single study. −1 indirectness (2f). Contested."

### M3. The 40% figure must never sit under a "Low" heading

As written, a reader who copies "RPT v1.0, claim C2" (S11) gets the ~40% figure under a row whose grade cell starts with
**Low**. Rule 2f grades that figure very low and contested. MAY NOT §4 forbids presenting it as a proven South Florida
threshold. The template avoids the forbidden wording, but the row structure invites the misreading. Splitting the row
fixes it.

### M5. The plain-language answer and §6 are the parts readers copy

Both must carry the metric, measured/modelled and the place of the evidence. §2's existing rule ("nothing absent from §6, no
stronger verb") is necessary but not sufficient. A sentence can drop "surface" from "surface temperature" without
introducing a new claim or a stronger verb.

### M7. Audit depth

Governance §5 is explicit: "everything interpretive, causal, health, equity or intervention-related goes to the auditor in
full". P6(b) as written would let interpretive claims that are not high-stakes go unaudited, for example LST descriptions
and projection wording. P6 is an owner decision, but option (b) as drafted is not within the rule. The H4-to-§7 question
must be put to the owner as well, because a report published between app releases would otherwise reach the screen
without the scientific, security and quality gates.

## What passes

- **Confidence vs grade:** S4 and §9 state that the claims-CSV `confidence` column is not the certainty grade and is never
  shown. The framework is named in the front matter and in §9.
- **Lint honesty:** S7 says lint passing is not an audit and that the interface says so. §5 says no lint has run. Subject
  to m1.
- **Measured and modelled separation in the matrix:** separate rows, never averaged, no vote-counting. The matrix
  separates them; the citable rows do not yet (M5).
- **Contested display:** §7 is two-sided with design, place, metric, likely reason and "what would settle it". "No winner
  in prose" is stated. Subject to M6 and m2.
- **Human sign-offs:** H1 to H5 are all human. S9 respects the extra sign-off for the director's own syntheses
  (governance §3). S8 states that neither the director nor the orchestrator can overrule an auditor block. P9 requires
  auditor confirmation for patch versions. This is the right guard against verb drift in "wording-only" changes.
- **Immutability:** pinned to the bibliography commit, data release and protocol hash. Corrections create new versions
  with a changelog. A newer data release does not silently update a published report (governance §3, step 4).
- **ILLUSTRATIVE values traced and correct:** Schwaab 0-4 K and 8-12 K, 293 cities, Europe; Yu 0.25 °C per 10%, 229
  cities, four climate zones, machine-learning attribution; Ziter non-linear, ~40%, 60-90 m, Madison, one summer, limited
  effect at night (not shown); D1 positions match the Yang and Yu records; the Muse summer non-significance over
  2013-2022 and "few stations" match the record. Grade values match audit rows 2a (moderate), 2b (low), 2d (low) and 2f
  (very low).
- **Other source uses checked:** the [vanderbles2020-trust] wording matches the record, including the UK and non-heat
  caveat. The ROBINS-E "built for follow-up studies" caveat matches `robins-e-domains.md`. The PRISMA non-compliance
  statement is honest.
- **MAY NOT list:** I found no MAY NOT statement anywhere in the document. Limitation 2 and the "What this report does not
  say" example are well formed.

## Not checked

- Security soundness of the publication path, RLS, the `audit_log` hash chain and P2. These are Vera's and Rowan's; B1
  only records that the claimed guarantee is not supported by the cited design.
- UX wording and visual design (Wren, Sable). Domain science beyond the ILLUSTRATIVE rows (Ruth).
- Full texts of Schwaab, Yu, Ziter and Muse. I traced to the bibliography records only, which are abstract-level.
- The PRISMA 2020 checklist, the CSL and BibTeX specifications, and DOI services (the author also did not read these).
- Whether `verify_citations.py --strict` passes for this file. I have no shell, so it was not run.
- `commissioning-a-research-question.md`, `publication-decision-record.md` and `BUILD-PLAN.md` step 11 were not read in
  full.

---

## Re-check (2026-12-10, revision 1)

- **Reviewer:** Ingrid, methodology auditor. **Scope:** only B1, M1-M8 and m1-m11 above, plus the author's query on
  audit row 2b. Ruth's findings, the new health module (S5b, health rows H1, C4, C5) and the B1 controls themselves
  (Vera, Rowan) were **not** re-checked.
- **Method:** I read revision 1 in full and its revision record. I re-traced every changed ILLUSTRATIVE cell (E1-E7,
  C1a.1, C1a.2, C1b, C2.1, C2.2, C3, the transfer note) against its `bibliography.json` record. I checked each §9 row's
  steps against governance §2. This is not a release gate, so no sample was drawn and no seed applies.

### Verdict: block cleared

B1 is resolved. M1-M8 and m1-m11 are resolved. The residuals below do not block adoption as a design draft. R2 must be
applied before the ILLUSTRATIVE rows are copied into any report.

| # | Result | Evidence in revision 1 |
|---|---|---|
| B1 | Resolved | §0 item 2, §1 Agents row, sign-off map "Enforcement status" column, S5 "advisory", S10 four required controls, §5, §11 by-route statements, front-matter `publish_enforcement`, P2(c) made conditional. No remaining text states "No agent can publish" as fact. |
| M1 | Resolved | E4 (Yang) added and feeds C1a. Risk of bias for E1, E2 and E4 is taken from 2a and marked provisional. Reuse rule is in S4, §3 and §4. C1b no longer borrows 2a's moderate. See R1. |
| M2 | Resolved | Reasons are written in each §9 row. `audit_refs` pins the audit file by commit. |
| M3 | Resolved | C1a, C1a-SF, C1b, C2 and C3 are separate. ~40% sits only in C3: very low, contested, "Not a proven threshold". One quantity per value cell. |
| M4 | Resolved | E1 and C1b say "time of day and period not recorded". |
| M5 | Resolved | §6 has a measured/modelled column. §2 requires metric, tag, evidence place and "area-level". S7 lint flags their absence. |
| M6 | Resolved | D1 and §7b include "or the methodology auditor still objects". S6, S8 and the diagram cover statistician blocks. |
| M7 | Resolved | P6(b) matches governance §5. S8 matches. P10 puts the H4/§7 question to the owner. |
| M8 | Resolved | S2, S6 and §4 Deviations: a result that depends on a choice made after seeing the data stays exploratory. Amendments before analysis need H1 re-approval. |
| m1-m11 | Resolved | Each change is as the revision record states. m3 overpass wording traced to the [muse2024-miami-lst-sat] record (Landsat 8, ~11:00-12:00 local, cloud-free bias). E4 0.063 °C per 1% traced to the [yang2022-global-tree-cooling-efficiency] record. E5 0.8 °C traced to the [knight2021-urban-greening-review] record. |

### Answer to the 2b query

The author is right. The steps in 2b (start low, +1, −1, −1) reach **very low**, not low. No written rule justifies low.
Removing the rate-up gives the same result (low −1 −1 also ends at the floor, very low). I have recorded **erratum 1**
in `intervention-grades-2026-12-10.md` and corrected the grade there to very low. The "2b (low)" line in "What passes"
above is superseded by that erratum. The **2d "2 m" erratum** is also recorded there as **erratum 2**. While checking
every row I found the same kind of error in row 9a (−1 cancelled by a reason the rule does not allow). It is recorded
as **erratum 3**, very low.

### Residuals (non-blocking)

| # | Location | Problem | Fix | Severity |
|---|---|---|---|---|
| R1 | S4 / §3 reuse rule | The rule requires "every source the audit row relied on" in §3. 2a lists [alonzo2025-trees-cooling-review], which is only in the coverage note. 2d cites [krayenhoff2021-cooling-hot-cities-review], which is not in the template. Neither was used for a grade step. | Reword: "every source the audit row used for a grade step", or add the two rows marked "coverage only" and "modelled, not used for grade" | Minor |
| R2 | §9 C1a-SF; revision record | Follows from erratum 1. | C1a-SF: **Very low**, same steps; drop "queried"; status "Audited (erratum 1)"; pin the post-erratum commit in `audit_refs` | Minor (required before copying) |
| R3 | `knowledge/research-director/examples/synthesis-paragraph-canopy.md` lines 20 and 22; `publication-decision-record.md` line 13 | These are the director's copies of "2b low" and of "2 m" for Ziter. | The owner of the files corrects them (errata 1 and 2) | Minor |
| R4 | §9 C1b | The fresh "low" grade is still pending audit. Its steps as written (start low, no steps) do reach low. I have not audited it here. | Audit C1b with the first real report | Note |
| R5 | `docs/product/report-template-and-flow.md` | A search shows this copy already holds revision 1, although the revision record says it was not updated. I did not diff the two copies. After R2 it will be out of date. | Kai re-copies the file after R2 and confirms the two are identical | Note |
