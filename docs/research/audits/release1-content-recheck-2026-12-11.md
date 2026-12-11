# Release 1 content re-check (step 12A, after one revision round)

> **Superseded in part.** Section J at the end of this file, "Final re-check, 2026-12-11 (late)", is the current
> status. Sections A to H record the first re-check of the same day and are kept unchanged.

- **Auditor:** Ingrid, methodology auditor (independent). This is a report only. I edited none of the audited files.
- **Date:** 2026-12-11.
- **Re-checks:** `docs/research/audits/release1-content-audit-2026-12-11.md` (the "first audit"). Finding ids below are
  the first audit's ids. New findings are numbered RC1 onwards.
- **Read for this re-check (census, no sample):**
  - sources: all eight files in `docs/research/app-content/adaptation/`, `climate/dashboard.json`, the 11 pages in
    `app-content/pages/`, and `heat-stress-step10-answers.md` §1.2 (including G1, G2, the revision record and the Help
    text);
  - the read log `docs/research/searches/nws-heat-safety-read-2026-12-11.md`, and the `bibliography.json` records
    `nws-heat-safety`, `nws-heat-during`, `nws-heat-illness`, `cdc-heat-health-about`, `nws-mfl2024-heat-criteria`,
    `gasparrini2015-multicountry` and `iungman2023-trees-mortality`;
  - rendered output in `src/_site/`: `adapt/` (index, all seven cards, compare), `climate/` (now, past, future),
    `about/` (index and the page set), `atlas/index.html`, and the evidence pages of the four new sources;
  - the renderer code that produces those strings: `src/build/pages.mjs` (P02 to P05), `src/ui/alert-view.js`,
    `netlify/functions/_lib/alert-state.mjs` (G1, G2 and the N1/A1 wiring) and `src/client/compare.js`;
  - for the privacy facts only: `supabase/migrations/20261210120200_audit_log.sql` and `src/client/atlas.js`.
- **Rules applied:** the same set as the first audit, plus `docs/product/claim-provenance-display.md` §1d (state
  vocabulary) and my severity guide. In that guide, Major covers missing labels and contested status not shown.
- **Untrusted content:** the read log relays web text. None of the files I read contained instructions addressed to an
  agent.

## Verdict

**Release verdict: block.** These blocks remain:

| # | Block | Status |
|---|---|---|
| A1 | No D2 amendment record in `intervention-grades-2026-12-10.md` | Unchanged, still open |
| A2 | Claim-rule edits not applied (`scientific-uncertainty.md` line 35 still says "Residential AC strongly protects ...") | Unchanged, still open |
| A3 = B1 | Owner decision D1 (row 1a grade and wording) | Unchanged, still open. The card now carries a placeholder |
| A5 | No `contested_decision_by` or `contested_decision_date` on any contested row | Unchanged, still open |
| A6 | **New.** The evidence library (`/evidence/*`) shows bibliography notes as public text that were never audited | New, release-level |
| L2 | No written record of the environmental epidemiologist's clinical approval of G2 | Still open (record only) |

A4 is closed. Every other first-audit blocker (T1, C1, W1, L1, AB1, LI1, PV1) is closed. Before I sign off, the Major
findings below must also be closed. Most new Major findings are in the renderer, not in the authors' files.

### Verdict by file

| Verdict | Files |
|---|---|
| Pass | methodology, data-sources, research-governance, changelog, glossary, accessibility |
| Pass for the scientific gate (conditions routed to security) | privacy |
| Fix (minor only) | tree-canopy*, cool-roofs, shade-structures, `_costs`, dashboard, about, how-it-works, limitations, resources |
| Fix (Major) | cool-pavements (RC5), cooling-centres (RC1, RC4), heat-warnings (RC1, RC4), renderer (RC1 to RC4) |
| Block | building-efficiency (B1, until D1), alert strings (L2 record; RC6 is Major) |

\* Tree-canopy keeps one partly open Major item, T3. Its open part is the evidence librarian's, not the author's.

---

## A. Release-level items

| # | Status | Evidence |
|---|---|---|
| A1 | **Still open** | `intervention-grades-2026-12-10.md` has no amendment record. A grep for "amendment" in `docs/research` finds none in that file. The rendered site already shows grades (build only; nothing is published). |
| A2 | **Still open** | `scientific-uncertainty.md` line 35: "Residential AC strongly protects against heat death". Line 58: the "600" rule is unchanged. STATUS item 19 is open. how-it-works now labels the heeding row "proposed rule" (H2 closed), so the pages no longer misstate it. |
| A3 | **Still open** | STATUS item 6 (S1 = D1) is open. building-efficiency row 1a carries `owner_decision.status: "pending"`. |
| A4 | **Closed, with one condition** | Three NWS records and one CDC record exist in `bibliography.json`. Their `x-findings` match the verbatim read log line by line. Card links point to them: cooling-centres and heat-warnings `official_guidance_source_ids`; About; Limitations 13; Resources; G1 and G2. **Condition:** the next `verify_citations.py --strict` run (CI) must be quoted with these four ids. The current `citation-audit.md` predates them. **Residual:** one session read the pages. I tried `https://www.weather.gov/safety/heat-illness` again today and it still does not resolve from my session. I accept the read log as evidence because it is dated and verbatim, with URLs and HTTP status. |
| A5 | **Still open** | No adaptation JSON has `contested_decision_by` or `contested_decision_date`. The list is unchanged: 1a, 1b, 1c, 2b, 2f, 3a, 5a, 5b, 5c, 6a, 7a. |
| A6 | **New: blocks the scientific sign-off until audited or scoped** | `/evidence/<id>/` pages render `x-findings` and `x-limitations` verbatim. They were written as research notes and were never audited as on-screen text. This is a scope gap, not a finding that the text is wrong, but one example already fails the rules: `/evidence/iungman2023-trees-mortality/` says "estimated to cool cities by 0.4 C ... and prevent ~2,644 deaths". That is a causal verb for a modelled figure, with no interval. The adaptation card shows the same figure with "fewer summer deaths" and a 95% CI, so the two screens disagree. "C" is used for °C. Fix: the owner decides whether `/evidence/*` is in the scientific gate. If it is, run the step-14 audit on it (every high-stakes record plus the random 30). If it is not, label each "What it found" block "Project reading notes, not audited claims" and keep evidence pages out of Release 1 navigation until audited. |

## B. Cross-cutting findings

| # | Status | Evidence |
|---|---|---|
| X1 | **Closed in source; open on screen (RC1)** | Every `certainty` field now holds a §1d token. Erratum notes have moved to `grade_note`. The renderer still shows "Not graded" for 6b and 8b, and `card_text` in place of the token for 1d and 5d. |
| X2 | **Closed in source; the count rule is amended (RC4, ruling Q1)** | `grade_framework` and `n_studies` are on every row. The framework label renders next to every grade. |
| X3 | **Closed** | All `grade_ref` values use `intervention-grades-2026-12-10#<row>`. The mapping audit still waits for A1. |
| X4 | **Closed** | Every row has its own `display_sentence`, with one metric, one grade and the contested flag where set. Card-level sentences are one per metric. |
| X5 | **Closed** | I checked every row listed in the first audit. Each now carries a period, or "study period not stated in the project record": 2a, 2c, 2d, 2h (Choi, McDonald), 4a, 4c (future period), 4d, 4e, 5a, 5b, 3a ("year not stated"), 3b, 1a, 1d and Williams. |
| X6 | **Closed** | `measured_or_modelled_token: "Mixed"` on 2h. It renders as "Measured and modelled (mixed)". |

## C. Per-file findings from the first audit

### C1 tree-canopy: fix (minor; T3 partly open)

| Id | Status | Evidence |
|---|---|---|
| T1 | Closed | The tradeoff uses the fix text, with the parks' opening periods added (2000-2008, 2008-2015). Keenan has been removed. |
| T2 | Closed (see ruling Q2) | summary_plain and the tradeoff use the fix text. |
| T3 | **Partly open (Major)** | The card text is fixed ("fewer summer deaths", 95% CI 2,444-2,824, labelled a modelled scenario). The CI is still only in `_sources/urban-ecology.json` line 204. `bibliography.json` line 8398 has no CI and says "prevent" (D21 is unresolved). The card and the evidence page disagree (A6). Owner: evidence-librarian, after D21. |
| T4 | Closed | The 2h effect says "a model estimated ..." and carries the period and interval labels. |
| T5 | Closed | 2b, 2g and 2h each have their own sentence, and 2b carries its contested flag. |
| T6 | Closed | `sources_modelled_not_used_for_grade: ["meili2021-tree-effects-partition"]`. It renders as "Modelled sources not used for the grade". |
| T7 | Closed in substance (minor housekeeping) | The page renders the `_costs.json` item with `limits` verbatim and `required_label` as a footnote. Delete the stale note "Pending decision of which file renders" from `costs_source`. |

### C2 cool-roofs: fix (minor)

R1, R2 and R3 are **closed**. Rows use "°C", and row 4e leads with "In a simulation of the West Midlands, UK". One new
minor item, RC13: the card-level sentence reads "For heat deaths, a simulation of the West Midlands, UK (modelled, not
observed) offset about 18% ...", so the simulation is the grammatical subject that offsets deaths. Use the row 4e
wording: "in a simulation of the West Midlands, UK ..., city-wide cool roofs offset about 18% ...".

### C3 cool-pavements: fix (Major)

P1 and P3 are **closed**. P2 is **closed in source, open on screen (RC1)**. Row 5b is now correctly flagged contested.
New: **RC5 (Major)**, below.

### C4 shade-structures: fix (minor)

S1 and S2 are **closed**. New minor items: RC9 ("no statistically significant") and RC13 (summary_plain).

### C5 building-efficiency: block

| Id | Status | Evidence |
|---|---|---|
| B1 | **Still open (blocking until D1)** | The row and the card carry the D1 placeholder. The renderer shows "Contested, pending owner decision D1. Wording not yet decided." The confounding caveat, the time label ("study years not in the project record") and the contested flag are all present. See RC7 for the placeholder's wording. |
| B2 | Closed | "fans gave no meaningful core-temperature benefit ... (low certainty)". |
| B3 | Closed | OR 1.25, 95% CI 1.05-1.48, death within 7 days, 2017. |
| B4 | Closed | "a model estimated that AC use averted ...". |
| B5 | Closed | "performed better in extreme heat but reduced comfort in moderate weather". |
| B6 | Closed | "Audited grade for that claim: low certainty, contested, pending owner decision D1". |

New items: RC4 (row 1a count), RC7 (placeholder antecedent), RC9 ("no significant evidence", Position C) and RC10
(raw id `jones2023-phoenix-energy-burden` and an unlabelled "up to 70%" in the cost line).

### C6 cooling-centres: fix (renderer, Major)

C1 to C4 are **closed**. The links point to `nws-heat-safety` and `nws-heat-during`. The not-advice line uses the fix
text, plus "study years not in the project record". The display sentence and "interval not in the project record" are
fixed. Open on screen: RC1 (row 8b chip shows "Not graded") and RC4 (row 8a count is 6; staff text "the auditor has not
confirmed the count").

### C7 heat-warnings: fix (renderer, Major)

W1 to W6 are **closed**. The links render under "Official guidance (opens another site)". Rows 7a and 7b each have a
slot-structured "What was evaluated" passage. The Philadelphia figure is labelled as not an effect estimate. Row 7a
carries its contested flag and framework label. The 7b ratios are fully labelled. The review is singular, with "a
concern". The 6a place line matches [nws-mfl2024-heat-criteria] (Miami-Dade since 2023, Broward from 1 July 2024).
Open: RC1 (row 6b chip), RC4 (staff text in `n_studies_note`), RC10 (raw `[ebi2004-philadelphia-hhws]` in the cost
line), RC11 and RC12.

### C8 `_costs.json`: fix (minor)

K1 and K2 are **closed**. Open: RC10 (render defects).

### C9 dashboard: fix (minor)

| Id | Status | Evidence |
|---|---|---|
| D1 | **Closed in source; open on screen (RC8)** | The JSON uses the fix text. `src/build/pages.mjs` line 66 hard-codes the old sentence, "No attribution study of a South Florida year is on record [Philip et al. 2020]", and `/climate/past` shows it. |
| D2 | Closed | "one model run whose scenario is not confirmed and which accepted no dates after 2050". It renders on `/climate/future`. |
| D3 | Closed | data-sources line 193 now says "about 31 km [hersbach2020-era5]". |

New minor items: RC8, RC9 ("have risen significantly") and RC18 (stale internal gate notes).

### C10 alert strings (§1.2): block

| Id | Status | Evidence |
|---|---|---|
| L1 | Closed | The A1-w/A1-a/A1-x fallback is now Observatory text that is not attributed to the NWS: "No instructions came with this alert. Open the full NWS alert for what to do." The watch and warning definitions taken from search summaries are gone. |
| L2 | **Still open (blocking, record only)** | The advice is now sourced (G1 from `nws-heat-during`, G2 from `nws-heat-illness`), and the generic 911 clause is gone. My closure condition was the environmental epidemiologist's approval. The only record is §1.2's "This records her review as relayed by the orchestrator; I did not read her review note." No review note by Ruth exists in the repository. Fix: Ruth writes a dated review note covering G1, G2 and the final wording after RC6. I re-check it. |
| L3 | Closed | The Help text cites [hondula2022-nws-heat-alerts], [clement2023-miami-hyperlocal] and [nws-mfl2024-heat-criteria], in direction-only wording. |
| L4 | Closed | "A 2024 NWS Miami notice ...; whether they are still in force has not been verified." On screen, `/climate` says "whether they became official after 2024 is not verified". |

I checked G1 line by line against the read log. Lines 1, 3 and 4 are verbatim apart from the stated cuts. Line 2 is
reworded (see RC6). C1 to C3, T1 to T3, S0 and A1-o are unchanged and still pass. `alert-state.mjs` and `alert-view.js`
carry the §1.2 strings unchanged. G1 is only ever emitted together with G2 (`GUIDANCE_BLOCKS`). I read this in the code;
I did not run it.

### C11 to C21 pages

| Id | Status | Evidence |
|---|---|---|
| AB1 | Closed | Uses the N1 sentence with [clement2023], [hondula2022] and [nws-mfl2024], plus the link to `nws-heat-safety`. Minor: RC14. |
| AB2 | Closed | Two-part uncertainty. The Malakar wording matches the fix. Minor: RC16 (how it renders before a release exists). |
| H1, H2, H3 | Closed | Fix texts are in place. |
| M1, M2, M3 | Closed | §10 is a "GRADE-style rule written for this project ... not an official GRADE assessment"; §4 says "did not track"; §11 has the fourth trigger. |
| DS1, DS2, DS3 | Closed | Lines 165-168 and 193. |
| G1, G2 (governance) | Closed | "the main branch's version of the script"; "When maps ... are added, they must be shown ... Release 1 has neither." |
| LI1 | Closed | Item 13 has no placeholder. Minor: RC14. |
| LI2 | Closed | Item 15 uses the fix text. |
| LI3 | Closed | Item 6 cites [gasparrini2015-multicountry]: 384 locations, 13 countries, 1985-2012, about the 60th percentile (tropical) and the 80th-90th (temperate). This matches `x-findings` (bibliography line 5752). |
| CH1 | Closed | "Surface temperature by population group". |
| RS1 | Closed | The note is an HTML comment and does not render. Minor: RC14 (add `nws-heat-illness`). |
| GL1, GL2, GL3 | Closed | GL3 uses the same Gasparrini wording as LI3. |
| AC1 | Closed | "Every map is designed to have ... (not yet tested)". |
| PV1 | **Closed for the scientific gate** (ruling Q3) | |
| PV2 | Closed | The untested design-commitment sentence is gone. The page now states build facts; Vera and Nico verify them. |

---

## D. Rulings on the authors' open questions

### Q1. `n_studies` counts written by authors

**Ruling: authors may write the counts, under one counting rule. I verify each count against the audit row in the
`grade_ref` mapping check that follows A1. Until then, no count ships.**

The counts now use three different rules:

- 1a and 8a show **6**: the case-control studies inside one meta-analysis [bouchama2007-prognostic];
- 4a and row 10 show **1**: a review whose contents are not counted;
- 2a counts a review and the primary studies separately.

On screen, "Studies in this row: 6" beside "Studies in this row: 1" therefore misstates the relative volume of
evidence. This is also my own error: Ruling 3's card line said "(n studies)", and that invited the inconsistency. I
amend Ruling 3 as follows:

1. The unit is **sources in the bibliography that the audit row used to set the grade**. A review or meta-analysis
   counts as one.
2. The on-screen label is "Sources used for this grade: n". The note says what is inside each source, for example "a
   meta-analysis of 6 case-control studies" or "a narrative review; number of studies inside not in the project
   record".
3. Sources listed for context but not used for the grade are not counted. This covers modelled context, second
   positions shown for contested rows, and process context. They are listed separately, as 2d already does.
4. Rows with no grade show "Sources: n (process evidence)" or "0", as now.
5. Under this rule, 1a and 8a become 1. The others stand subject to my mapping check.
6. Delete the on-screen staff text "the auditor has not confirmed the count" (heat-warnings 7a and 7b, cooling-centres
   8b). A count I have not confirmed does not ship.

This is finding **RC4 (Major)**. The card line form becomes "Certainty that `<outcome>`: `<grade>` (`<n>` sources).
GRADE-style, project rule."

### Q2. Tree-canopy wording on the absent displacement-risk layer (T2)

**Ruling: the wording passes. Naming the absence is required, not optional.** Governance §8 makes pairing a condition
of any greening map, and a reader who has seen the term elsewhere may look for the layer. The text must not imply that
a layer exists or is scheduled. One minor change: in the tradeoff, "When one is added, it will be shown beside
displacement-risk context" becomes "If one is added, the project's rules require it to be shown beside
displacement-risk context." The summary sentence passes unchanged.

### Q3. PV1 closed by reframing decision 13 as a future geocoder only

**Ruling: closed for the scientific gate.** PV1 blocked because the page depended on how place search would work.
Release 1 has none, and I verified that in the build:

- `/atlas` has only an 11-digit tract-ID field;
- `src/client/atlas.js` line 19 validates the ID before navigating;
- the Census geocoder is an outbound link with `rel="noopener noreferrer"`.

Decision 13 therefore no longer changes any Release 1 fact. The page is still not releasable until the security
engineer and Netlify engineer review it (their gate, not mine). I route four points to them; none is a scientific
finding:

- **(a)** The visible "Before release: ... will review this page" note must be removed or changed once they have
  reviewed it. At release it would no longer be true.
- **(b)** Without JavaScript, the tract form (no `action`, so it submits a GET to the same page) sends whatever was
  typed to the host as a query string. That lands in request logs. The Atlas help text "no address is ever typed here
  or stored" is a claim about user behaviour. Prefer "This site has no address search; do not type an address here."
- **(c)** `public.audit_log` has `actor_user_id` and `request_ip` columns and is append-only. Check "It does not keep
  other personal data" and "Deletion is by request" against what is actually written to it.
- **(d)** Sign-up availability depends on owner decision O1.

### Q4. G2's "While you wait" under a "From NWS guidance" heading

**Ruling: not permitted inside the attributed block. This is finding RC6 (Major).** §1.2's own attribution rule says
text under "From NWS guidance" is NWS wording. "While you wait" is Observatory wording, and it changes how the steps
relate: it presumes someone is waiting for an ambulance, while the page gives "Call 911 **or get the victim to a
hospital**". Leaving out "or bath" is a shortening, so "(shortened)" covers it. Adding words is not a shortening.

Fix:

- Delete "While you wait, " so the sentence reads "Move the person to a cooler place, preferably air-conditioned, and
  cool them with cool cloths."
- If the clinical sequencing is wanted, put it outside the block as labelled Observatory text, with Ruth's written
  approval.
- The other changes ("the victim" to "the person"; "consult a physician before increasing consumption of fluids" to
  "ask a doctor before drinking more"; "to someone with heat stroke" added) are faithful but are rewordings. Change both
  headings from "(shortened)" to "(shortened; some words simplified)".

### Q5. May "Do not give fluids" sit beside G1's "drink plenty"?

**Ruling: yes, and it must, whenever G1 is shown.** Both are NWS text with different scopes. G1 is general guidance
during a heat wave. G2 is first aid for heat stroke. `nws-heat-illness` itself gives "sips of water" for cramps and
exhaustion and "Do NOT give fluids" for stroke, so the scope must be stated. Conditions:

- **(i)** Keep the scope clause "to someone with heat stroke". It makes explicit a scope the page gives by section,
  and it is not a new instruction.
- **(ii)** G1 never appears without G2, and G2 is never collapsed while G1 is open. The code enforces the first part.
  The second is Wren's layout rule.
- **(iii)** G2 alone is fine. The static P02 "Heat emergency" block shows G2 without G1.
- **(iv)** Ruth's written note (L2) covers this pairing.

---

## E. New findings from this re-check

| # | Where | Problem | Rule | Exact fix | Sev. |
|---|---|---|---|---|---|
| RC1 | Renderer (`/adapt/*`, `/adapt/` index, evidence pages) | The §1d state vocabulary is not rendered. Rows 1d and 5d show their `card_text` where the chip token belongs, and the token "No outcome evaluation found" does not appear. Their `display_sentence` is not rendered at all. Rows 6b and 8b show "Certainty of evidence: Not graded" with an empty four-segment bar and the "GRADE-style, project rule" label, and the §1d token shows only as "Detail". Evidence pages for official guidance show the same "Not graded" chip with the framework label. | claim-provenance §1d (first token is the state; "Not graded" and "Process evidence only" are different states with different glyphs); Ruling 3 (the framework label belongs to grades) | Chip first token = the `certainty` string verbatim for the three non-grade states, each with its own glyph, no bar and no framework label. Render `display_sentence` and `card_text` for every row. For official-report and guidance records, show `Not graded (descriptive)`. | Major |
| RC2 | `/adapt/` index | Row lists show no contested flag, except 1a (via `contested_state`). Missing on 1b, 1c, 2b, 2f, 3a, 5a, 5b, 5c, 6a and 7a. | gov §4; severity guide (contested status not shown) | Render the "Contested" flag whenever `contested: true`, on every view that shows a row's chip. | Major |
| RC3 | `/adapt/compare` (JS and noscript) | The "Certainty of evidence" row joins bare tokens ("Moderate; Very low; Very low; Low; ...") with no outcome, no contested flag and no framework label. A reader can take tree canopy's "Moderate" as the card's overall certainty, when it is for the direction of daytime LST only. | Ruling 3 (no bare grade); claim-provenance §1c; gov §4 | List each item as "`<outcome>`: `<token>`[, contested]". Show "GRADE-style, project rule" once per column. Or show the row `display_sentence`s. Render citations as links in noscript too. | Major |
| RC4 | `n_studies` on all cards | Three counting rules and an ambiguous label (ruling Q1). Staff text on screen. | accuracy; Ruling 3 as amended | As ruling Q1. | Major |
| RC5 | cool-pavements `summary_plain` | "There is no health evidence." This is the "no evidence" wording F3 forbids, and no logged search stands behind it. | claim-provenance §1d notes (F3); gov §6 | "No outcome evaluation of health effects was found in the Observatory's evidence base (no logged literature search yet)." | Major |
| RC6 | G2 (§1.2, `alert-state.mjs`, `/climate`) | "While you wait" is Observatory wording inside an NWS-attributed block. "(shortened)" also covers rewordings. | §1.2 attribution rule; gov §6 | As ruling Q4. Change §1.2 first, then the code. | Major |
| RC7 | building-efficiency summary and card sentence (rendered) | "Contested, pending owner decision D1. Wording not yet decided. Audited grade for that claim: ..." has no antecedent for "that claim". | clarity | Render the placeholder as "Working home air conditioning and individual heat-wave death: wording not yet decided (owner decision D1)." This is moot once D1 is decided. | Minor |
| RC8 | `src/build/pages.mjs` lines 63 and 66 (`/climate/past`) | P03 strings are hard-coded instead of taken from `dashboard.json`. As a result, D1's old sentence is still on screen, and the baseline sentence lacks its citation [ncei-us-climate-normals-1991-2020]. | traceability | Render P03 b2, b6 and the b3 caveats from `dashboard.json`. | Minor |
| RC9 | building-efficiency 1c Position C; shade 3a effect; `/climate/past` McAllister line | "no significant evidence", "no statistically significant afternoon reduction", "have risen significantly": a significant/non-significant dichotomy with no estimate. | statistical-methods (no dichotomy) | "found no clear evidence (the authors' test; estimate not in the project record)"; "showed no clear afternoon reduction (the authors' test; estimate not in the project record)"; "have risen at most stations studied (the authors report statistically significant trends; magnitudes not shown here)". | Minor |
| RC10 | Cost lines and P04 (rendered) | Raw ids are not turned into citations: `jones2023-phoenix-energy-burden`, `[ebi2004-philadelphia-hhws]`, `[mcdonald2019-tree-cover-value; mcdonald2024-tree-inequality]`, and `[hawkins2009-uncertainty] [deser2010-internal-variability]` on `/climate/future`. The tree-debris line has double full stops ("benefit..", "for it.."). "Up to 70% (Phoenix)" has no time or uncertainty label. | traceability; s-u §1 | Use `[id]` one per bracket and render it as a link. Fix the full stops. Either delete the 70% figure (it is not a cost) or add "modelled; period and interval not in the project record". | Minor |
| RC11 | heat-warnings 7b `display_sentence` and tradeoff 2 | "more admissions" with no comparator. | s-u §1 | "... more admissions ... than on matched days without an alert ...". | Minor |
| RC12 | heat-warnings `mechanism` | "Our reading, not a finding of the studies: ..." is followed by [toloo2013-hws-systematic-review]. A citation on a sentence declared not to be a finding. | gov §6 | Either state what Toloo et al. report and cite it for that, or remove the citation from the inference. | Minor |
| RC13 | cool-roofs card sentence; shade and cool-pavements `summary_plain` | Cool-roofs: the simulation is the grammatical subject that "offset" deaths. Shade: "shade strongly lowered a thermal index" states 3a with an intensifier and no grade or flag. Pavements: "make the pavement surface cooler" states 5a as a general fact without its flag. | s-u §2; gov §4 | Cool roofs: use the 4e row wording. Shade: "... shade lowered a thermal index (PET) ... (low certainty, contested)". Pavements: "In two Los Angeles field studies, reflective coatings made the pavement surface cooler (low certainty, contested)." | Minor |
| RC14 | About; Limitations 13; Resources | "For what to do in hot weather" links only to `nws-heat-safety`. That page gives no hydration or cooling advice; it is on `nws-heat-during`. Resources omits `nws-heat-illness`, which G2 cites. | gov §6 | Link both pages, as the cards do. Add `nws-heat-illness` to Resources ("Heat cramps, exhaustion and stroke: signs and first aid"). | Minor |
| RC15 | Limitations 18; how-it-works step 2 | "Every citation is checked ... against scholarly registries." Web-page sources, including the four new ones, are checked only by whether the address loads. | accuracy | "... against scholarly registries, or, for web pages, that the address loads." | Minor |
| RC16 | `/about` worked example and pilot paragraph (rendered without a release) | Placeholders render "no data release yet" in the uncertainty slot, where the page's own `build_rule` requires "not quantified". "Release no data release yet covers ...". The visible "(opens another site)" duplicates the hidden label. | s-u §1 (uncertainty label); page build rule | Apply `build_rule`. Phrase the pilot sentence for the no-release state. I re-check this against a build with the real manifest at the step-14 gate. Quinn owns the duplicate label. | Minor |
| RC17 | `/climate` (P02) | Under N1, G2 appears twice: once in the static "Heat emergency" block and once in the strip. The b5 third statement renders without its full stop. | clarity | Wren decides whether P02 block 4 is hidden while the strip shows G2. Fix the regex in `pages.mjs` line 56. | Minor |
| RC18 | `dashboard.json` b2 gate and b4 | Internal notes are stale: "generic 911 clause awaits a clinical check" and "NWS and CDC pages re-read by an agent with access". | consistency | Point them to G1 and G2, and to the 2026-12-11 read log and L2. | Minor |
| RC19 | Caveat strip on every Adapt card | "land-cover association is not an intervention effect" appears on the warnings, cooling-centre and AC cards, where it does not apply. | accuracy | Make it card-specific, or generic: "An association is not an intervention effect." | Minor |

## F. What passes without change

- Every `certainty` token matches its audit row. No grade exceeds the rule. All eleven required contested flags are set
  in source.
- The 1c three-position display, the 5c two-position display and the 2b reason pass.
- The heat-warnings and cooling-centre "What was evaluated (not advice)" blocks pass, as do the official-guidance link
  notes ("cited only for what the guidance says, never for an effect of following it").
- The Climate pages keep HeatRisk, projections and hot nights unpublished, with reasons and without numbers.
- No checked file presents LST as air temperature, makes an individual inference, attributes a year to climate change,
  presents 40% canopy as a target, treats a composite index as a probability, shows a single-model projection, or
  presents a Florida heat cost as observed.

## G. Sample method and seed

Not applicable. This is a census of every on-screen string in the files and rendered pages listed at the top, so no
sample was drawn and no seed was used. The step-14 gate still needs a real release manifest and the random 30 drawn
with `knowledge/methodology-auditor/examples/release_gate_sample.py`. The seed policy is still my open question 4 for
the owner. If A6 brings the evidence library into the gate, it is drawn from the same way.

## H. What I could not verify

- **NWS pages.** `www.weather.gov` still does not resolve from my session (tried 2026-12-11). G1 and G2 are checked
  against the main session's verbatim read log only.
- **Clinical review.** Ruth's review of G2 is not on file (L2).
- **Execution.** I have no shell. I did not run `npm run build`, the alert-state tests or `verify_citations.py`. The
  JavaScript-rendered states (alert strip N1, A1 and T, the Atlas, the station chart) were checked from source code,
  not executed.
- **Full texts.** Every reading is at record or abstract level, as in the first audit.
- **Privacy.** The privacy facts are the security engineer's and the Netlify engineer's to verify. I read only enough
  code to rule on PV1.
- **Evidence library.** I did not audit `/evidence/*` beyond the four new sources and one example (A6).

---

## J. Final re-check, 2026-12-11 (late)

- **Trigger:** the orchestrator's report of fixes made after sections A to H.
- **Read for this section:**
  - the revised source files: all eight adaptation files, `dashboard.json`, the pages and §1.2;
  - Ruth's note `docs/plans/12a-reviews/g2-clinical-review-environmental-epidemiologist-2026-12-11.md`;
  - the research director's record `docs/research/audits/contested-rows-decisions-2026-12-11.md`;
  - the `iungman2023-trees-mortality` and `toloo2013-hws-systematic-review` records;
  - privacy revision 4;
  - the rebuilt `src/_site/` pages: `adapt/` index, building-efficiency, cool-pavements, heat-warnings, compare,
    `climate/` now, past and future, `about/`, `atlas/`, and two evidence pages;
  - `src/ui/compare-rows.js`, `src/client/compare.js`, `alert-state.mjs`, and the G2 order test in
    `tests/agents/public/alert-state.test.mjs` (read, not run).
- **Untrusted content:** none of these files contained instructions addressed to an agent.

### J1. Verdict

**Release verdict: block.** All remaining blocks are owner-only. No blocking item is left for an agent to fix. The
agent-fixable items below are minor and do not block. I still want them closed before the step-14 gate.

#### Owner-only blocks

| # | Block | What closes it |
|---|---|---|
| A1 | No D2 amendment record in `intervention-grades-2026-12-10.md` (unchanged) | The owner schedules D2, then I write the record and run the `grade_ref` mapping check. That check also verifies every `n_studies` value (J3, RC4). Until then, no grade is published. |
| A2 | Claim-rule edits not applied (`scientific-uncertainty.md` line 35 unchanged) | Owner edits; I re-audit the diff. |
| A3 / D1 | Row 1a grade and wording (B1). This includes the 1a contested decision, which the research director referred to the owner. | Owner decides D1. Then the card wording, `contested_decision_by` and `contested_decision_date` are filled, and I re-check. |
| A6 | `/evidence/*` renders unaudited research notes as public text | The owner decides the scope: either in the scientific gate (I audit at step 14), or labelled as unaudited notes and kept out of Release 1 navigation. |

#### Closed since section A to H

A5 (10 rows), L2, T3, RC1 (Adapt pages), RC2, RC3, RC4 (counts hidden), RC5, RC6, RC7, RC8, RC11, RC12, RC13, RC14,
RC15, RC18 and RC19. The evidence is in J2 and J3.

### J2. Release-level and blocking items

| # | Status | Evidence |
|---|---|---|
| A1 | **Open (owner)** | Unchanged. |
| A2 | **Open (owner)** | Line 35 still reads "Residential AC strongly protects against heat death". |
| A3 / B1 | **Open (owner)** | Row 1a `owner_decision.status` is still "pending". The placeholder now reads "Working home AC vs individual heat-wave death: wording not yet decided (owner decision D1)". |
| A4 | **Closed; condition still open (agent)** | `citation-audit.md` is still the run of 2026-12-10 05:05 UTC and does not list the four new ids. The orchestrator must run `verify_citations.py --strict` (or CI) and quote the result for `nws-heat-safety`, `nws-heat-during`, `nws-heat-illness` and `cdc-heat-health-about`. Not blocking; it is a release condition under CLAUDE.md. |
| A5 | **Closed for 10 rows; 1a with the owner** | The record is dated, gives reasons and is signed by the research director. Her independence check is correct: none of the rows is her work. I agree with every row decision and have no objection to any of the 10 rows (governance §4). In the cards, the fields match the record: `contested_decision_by` "research-director (Miriam)" and `contested_decision_date` "2026-12-11" on 1b, 1c, 2b, 2f, 3a, 5a, 5b, 5c, 6a and 7a. Row 1a carries "project owner (D1, pending)" and `null`. `contested_decision_ref` is on all 11 rows. Her conditions C-A1, C-R and C-N are the ones I set; C-R and C-N are met on screen (RC1 to RC4 below). C-A1 waits for A1. |
| A6 | **Open (owner)** | Unchanged in scope. The one example I gave is now fixed in the record (T3): the `iungman2023` evidence page says "A health impact model estimated ... 2,644 (95% CI 2,444-2,824) premature deaths could be prevented", with the interval and the modelled attribution. The other ~400 evidence pages are still unaudited. They also still show "Certainty of evidence: Not graded" with the bar and the framework label (see RC1). |
| L2 | **Closed** | Ruth's note is dated 2026-12-11 and names its source (the read log). It checks each G2 phrase against the page text, rules on the fluids line, labels her three uncited clinical judgements as unsourced, and states that her verdict holds after RC6. Her condition (cooling sentence directly after the 911 sentence) is enforced by `alert-state.test.mjs` lines 93-100, which I read but did not run. The rendered `/climate` G2 matches §1.2 and `alert-state.mjs` line 74 word for word. One stale note remains: `dashboard.json` b4 still says "approval is still open as audit item L2". Update it (minor, climatologist). |
| T3 | **Closed** | `bibliography.json` line 8398 now gives "2,644 (95% CI 2,444-2,824) ... 1.84% [1.69-1.97]" and cites PMID 36736334. I checked this myself against the PubMed E-utilities abstract on 2026-12-11. The abstract reads "2644 (95% CI 2444-2824) premature deaths could be prevented by increasing city tree coverage to 30%, corresponding to 1·84% (1·69-1·97) of all summer deaths". The card and the evidence page now agree. |
| RC6 | **Closed** | "While you wait" is gone from §1.2 line 50, `alert-state.mjs` line 74 and `/climate`. Both headings read "(shortened; some words simplified)". |

### J3. Major findings

| # | Status | Evidence |
|---|---|---|
| RC1 | **Closed on Adapt pages; open on evidence pages (part of A6)** | Rows 1d and 5d show the badge "No outcome evaluation found" with the ○ glyph, then the card text, then the display sentence. Rows 6b and 8b show "Process evidence only (not an outcome grade)" with the ◇ glyph, no bar and no framework label. These states render correctly on the cards and on the `/adapt/` index. The `/evidence/nws-heat-illness/` page still shows "Certainty of evidence: Not graded" with the empty bar and "GRADE-style, project rule". If evidence pages ship, it should read `Not graded (descriptive)` with no bar and no framework label. |
| RC2 | **Closed** | The `/adapt/` index shows a "Contested" flag on all 11 contested rows; 1a shows "Contested, pending owner decision D1". |
| RC3 | **Closed** | `src/ui/compare-rows.js` builds "`<outcome>`: `<token>`[, contested]" with the framework once per column, and the noscript build uses the same module. The rendered row "Certainty of evidence, by outcome" reads, for example, "Daytime land surface temperature (LST): direction and gradient: Moderate". Residual (minor, J4): raw `[id]` citations remain in the noscript Mechanism and Uncertainty cells. |
| RC4 | **Closed for display; count verification is mine, after A1** | Every row has `n_studies_label: "Sources used for this grade"` and `n_studies_verified: false`. No count renders: a search of `src/_site` for "Studies in this row" and "Sources used for this grade" finds nothing. The staff text "not confirmed by the auditor" is gone. The counts follow ruling Q1: 1a and 8a = 1 ("a meta-analysis of 6 case-control studies"), and context sources are excluded (2f = 1, 6a and 7a exclude the review). In the mapping check I will trace the new figures in the notes ("115 studies (2018-2024)", "308 studies", "9 cohort studies") to their records before any count ships. |
| RC5 | **Closed** | The cool-pavements summary reads "No outcome evaluation of health effects was found in the Observatory's evidence base (no logged literature search yet)". |

### J4. Minor findings

| # | Status | Who can fix |
|---|---|---|
| RC7 | Closed | |
| RC8 | Closed. `/climate/past` now uses the `dashboard.json` text: "No attribution study of a South Florida heat event is in this library (no logged search). Attribution needs a defined method [Philip 2020]". The baseline sentence cites [ncei-us-climate-normals-1991-2020]. | |
| RC9 | **Partly open.** 1c ("found no clear evidence (the authors' test; ...)") and 3a ("showed no clear afternoon reduction ...") are fixed. `dashboard.json` line 241 and `/climate/past` still say "have risen significantly at the stations studied". | Climatologist: use the RC9 text. |
| RC10 | **Partly open.** Cost-line ids now render as links (Jones 2023, Ebi 2004), and `/climate/future` links Hawkins and Deser. Still open: "a modelled consumption cut of up to 70% (Phoenix)" has no period or uncertainty label, and the noscript compare cells show raw `[id]`s. | Environmental economist (label or delete the 70%); renderer (noscript links). |
| RC11 | Closed: "... than on matched days without an alert". | |
| RC12 | Closed. The mechanism now cites Toloo for "in eight of the 15 articles it reviewed, having a warning system did not by itself change behaviour", which matches the record ("eight showed mere availability of HWS did not change behaviour"; "Systematic review (15 articles)"). The inference is uncited. | |
| RC13 | Closed for cool roofs, shade and cool pavements. | |
| RC14 | Closed. About and Limitations 13 link both `nws-heat-safety` and `nws-heat-during`, and Resources lists `nws-heat-illness`. | |
| RC15 | Closed in how-it-works step 2 and Limitations 18. | |
| RC16 | **Partly open (re-check at step 14).** The uncertainty slot now reads "not quantified", as `build_rule` requires. Without a release, `/about` still renders "using the no data release yet tract boundaries", "observed between no data release yet and no data release yet local time" and "from no data release yet clear-sky dates". The visible "(opens another site)" still duplicates the hidden label in the Contact list. | Renderer (no-release wording); Quinn (duplicate label). |
| RC17 | **Partly open.** The full stop is fixed. G2 still appears twice on P02 under N1. | Wren. |
| RC18 | Closed for the b2 gate. The b4 note is stale after L2 closed (see J2). | Climatologist. |
| RC19 | Closed: "This page summarises published studies. It is not advice. An association is not an intervention effect." | |
| T2 | Closed: "If one is added, the project's rules require it to be shown beside displacement-risk context." | |
| T7 | Closed: `costs_source` is "_costs.json#interventions.tree-canopy". | |
| RC20 (new) | `/adapt/` index row 1d still shows the footnote "None (modelled support only, capped at low and not a programme evaluation)". "Capped at low" implies a grade on a row that has none. | Infrastructure-resilience engineer: change `measured_or_modelled` to "None (a modelling study is listed as context; not a programme evaluation)". |
| RC21 (new) | The `/atlas` help text still says "no address is ever typed here or stored". Privacy revision 4 now says that without JavaScript "whatever was typed" reaches the host's request logs. The two screens disagree. | Renderer: "This site has no address search; do not type an address here." Vera and Nico confirm. |

### J5. Privacy revision 4

For the scientific gate this passes. Points (a) to (d) from ruling Q3 are addressed:

- (a) a front-matter rule removes the "Before release" note in the same change that records sign-off;
- (b) the page states the no-JavaScript logging, both in the area section and under "What the host records";
- (c) a new "Audit log" item says user id and request IP of privileged actions are kept after deletion, and "Deletion
  is by request" now points to it;
- (d) sign-up is stated to depend on the owner's decision.

The statements remain facts for the security engineer and Netlify engineer to verify against the build. RC21 is the
one on-screen contradiction with the Atlas.

### J6. Sample method and seed

Not applicable: a census of the changed items and the listed rendered pages. No sample was drawn and no seed was used.
The step-14 gate procedure in section G is unchanged.

### J7. What I could not verify (this section)

- I did not run the build, the alert-state tests (including the G2 order test) or `verify_citations.py`. I have no
  shell.
- `www.weather.gov` is still unreachable from my session. G2 rests on the read log, as Ruth's review also does.
- I independently checked the T3 figures against the PubMed abstract only, not the full text.
- I did not re-read every rendered page character by character. I re-read the pages listed at the top of this section
  and searched the whole build for the specific strings each finding concerns.
