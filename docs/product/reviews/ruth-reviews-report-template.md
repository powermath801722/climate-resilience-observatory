# Round C domain review of the report template, by Ruth (environmental-epidemiologist), 2026-12-10

Saved verbatim by the main session (acting as orchestrator) from the reviewer's returned text.

# Domain review (public health and epidemiology): `docs/research/report-template-and-flow.md`

**Reviewer:** Ruth, environmental epidemiologist, for Miriam. Round C, 2026-12-10.
**Read:** the full flow and template, `scientific-uncertainty.md`, and my knowledge files (`limitations.md`, `docs/05-health-data-governance.md`, `methods/02-places-display-protocol.md`, README).
**Not read:** `public-health.md` and `research-governance.md` §§5, 7, 8 in this pass. I rely on the skill texts and my knowledge files for what they say. Nothing here is a finding, and I cite no new sources.

## Verdict

**Revise. Do not adopt this as the standard for health reports until B1 and B2 are fixed.** The generic flow is sound, and I would not block it for non-health reports. Both blocking items are additions, not redesigns. As written, the template can hold LST and canopy claims well. It has no place to record what makes a heat-health result citable: design, lag, confounders, MMT and the outcome definition. It also has no path for health data that cannot enter a public release.

## What works for a public-health reader

- The `not-yet-known` answer type, with the logged search in Appendix A, suits our situation. No tri-county exposure-response study exists (Tier 1 gap 2), so many local heat-health questions should end there.
- The "Transfer to the pilot region" block is the right instinct. It needs health content (see M1).
- Read level is recorded per source, and "findings not reviewed" is allowed.
- Reports are pinned to a version, bibliography commit and data release, with a changelog.
- Measured and modelled results are kept apart, and the grade framework is named.
- The reframing log (asked about residents, answered about tracts) and the `area_level_only: true` front-matter flag are good.
- S9 requires my signature on top of the auditor's if the director wrote the synthesis.
- P6 audits all health claims in full.

## Findings

### B1 (blocking for health reports): no health module. The template cannot carry the quantities that make an RR or AF citable

**Evidence.**
- §3 matrix columns are exposure, outcome and metric, design, place, result, read level and risk of bias.
- §6 columns are the five labels only.
- The heat-health skill requires more. The design is time-series or case-crossover. Exposure and lag are modelled together with a DLNM cross-basis, with lag length and df justified. MMT is local, not imported. Air pollution and holidays are adjusted for. AF/AN carry intervals and a forward or backward definition. These are model-based counterfactuals, not certified deaths.
- None of these has a field.
- §4 Methods and S6 mention "spatial dependence", which is the wrong dependence for a daily-count design. Temporal autocorrelation, overdispersion, seasonality and trend control are not mentioned.
- The illustrative rows (E1-E3, C1-C2) are all canopy/LST. No example shows an RR.

**Why it matters.** A reader cannot tell "RR 1.0x per 1 °C" (which exposure metric? which lag? relative to which reference?) from a different parameterisation. Cells defaulting to "interval not recorded" would let a health RR through without an interval.

**Fix.** Add a conditional "Health outcome module" to §§3, 4 and 6. It applies whenever the outcome metric is a health outcome.
- **Matrix columns:**
  - outcome definition (ICD-10-CM list or syndromic definition, ED / admission / death, all-cause or cause-specific);
  - population and age strata;
  - exposure metric and data type (station, reanalysis or HI/WBGT; never LST) and its spatial support (one county series?);
  - design (time-series, case-crossover, other);
  - RR scale (per what increment, or percentile vs MMT);
  - lag window and df choices;
  - confounders adjusted (seasonality, trend, ozone, PM2.5, holidays);
  - pooled or single-site, with heterogeneity if pooled;
  - indirectness to humid, highly air-conditioned South Florida.
- **Results rows for AF/AN:** forward or backward definition, counterfactual (MMT, local or not), interval, and the fixed tag "model-based counterfactual, not certified heat deaths".
- **Rule:** no health RR or AF is shown without an interval. If only the abstract was read and it lacks a CI, read the full text or report direction only.
- **Pre-specification:** S2 freezes lag window, df, reference temperature and a sensitivity panel (lag length, df, pollutant adjustment, age strata) before any run. S6 checks residual autocorrelation and overdispersion and reports sensitivity beside the headline.
- **Illustrative health row:** add one pooled multi-country row, taken only from `public-health.md` (for example [gasparrini2015-multicountry] for locally adapted MMT). I am not quoting numbers from memory here. The row must be marked ILLUSTRATIVE and must not appear as a Miami-Dade figure.

### B2 (blocking for any report using outcome data): the flow has no route for health data under a DUA, and it conflicts with the public-repo rule

**Evidence.**
- S5 says only data "from a merged, current release" may be used. If data are missing, it routes the request to a pipeline change. Ad-hoc data are barred.
- The front matter pins `data_release` and `data_release_manifest_sha256`.
- S6 runs heavy computation "in the pipeline (GitHub Actions)".
- Appendix B and §4 Reproducibility require regeneration of every number, with input hashes.
- My governance rule (`health-data-governance` skill; `docs/05` §3): raw health extracts stay out of the public repo (ADR-0009), Postgres, `knowledge/` and fixtures. They are processed only where the DUA permits. Only derived aggregates are published.
- The sign-off map has no steward or DUA check. The skill requires a steward check where the DUA asks for it, then the auditor and security-engineer (security gate §7).

**Why it matters.** As written, the natural path for a health report is "needs outcome data, so make it a pipeline data release". That would put aggregate outcome counts in a public manifest and public CI logs. Reproducibility language also assumes the data are public.

**Fix.**
- **New S5b "Restricted data (DUA)."** It is triggered when the outcome is not public model output. It shows the DUA reference, permitted uses, geography and time resolution, storage and retention, and the suppression rule with its source. It states that analysis runs only where the DUA permits (not in public Actions, not in a Supabase job), and that no extract is in the repo.
- **New front-matter fields:** `health_data_class: none | public-model-output | aggregate-under-DUA`, `dua_reference` (no confidential terms), `suppression_rule_source`, `steward_review: n/a | pending | done`.
- **Reproducibility variant:** code public and pinned; data not public; a documented run on SYNTHETIC data with fixed seed; a rerun record by the statistician on the real data, with output hash only.
- **Add a gate:** steward check (where the DUA requires), then auditor, then security-engineer, before S9 is possible. Add it to the sign-off map.
- **Add a stop rule:** if no DUA exists, the report is evidence-only with answer type `not-yet-known`. It does not become a pipeline request.
- **Policy fixes:** the local-analysis route is gated by DUA and steward review. P7 ("Researcher note" lighter route) must not apply to health claims. Health claims keep the full audit (consistent with P6).

### M1 (major): ecological-fallacy and may-not guards are generic. Health-specific traps are not named

**Evidence.**
- §8 standard limitation 1 ("Area-level only") is good but generic.
- S1's refusal list names "rank neighbourhoods by health risk" and "how many deaths would N trees prevent".
- Missing, from my failure-mode list: "how many heat deaths or ED visits in tract X" (tract-level health prediction, which I refuse); PLACES prevalence multiplied by temperature or RR; hotter-LST tract implying higher heat mortality; global or MCC attributable fractions shown as Miami-Dade; between-city AC or green-space modifiers read as a tract intervention effect; a lower RR per degree in the humid subtropics read as lower absolute burden; the unverified CDC Heat & Health Tracker (`cdc-heat-health-tracker`) quoted.
- §8 "What this report does not say" is free text and depends on the author to list these.

**Fix.**
- Add these to the S1 screen, to the S7 lint (phrase list), and as mandatory "does not say" lines for any health report.
- Add a lint rule: a health outcome paired with an LST source in the same claim is flagged, since LST is never exposure for health. This is the exposure-versus-risk blur in `scientific-uncertainty.md` §2.
- Add a standard limitation for "Transfer": relative-risk heterogeneity, humid climate and AC prevalence, with the absolute-burden caveat.

### M2 (major): PLACES and SVI handling is absent from flow and template

**Evidence.** Neither PLACES nor SVI appears. The flow has only generic "About this data" cards and the status flag list. My `methods/02-places-display-protocol.md` has five rules, and none is carried here.

**Why it matters.** Without them a report could render PLACES as an outcome, show a change between releases as a trend, or rank tracts. PLACES is MRP-modelled and composition-driven. It shares ACS inputs with SVI, so any PLACES-vs-SVI or PLACES-vs-ACS regression is partly circular. CDC cautions against programme and policy evaluation with it.

**Fix.**
- **S5:** for `cwsq-ngmh`, require a badge "model-based, vulnerability context only" (status flag `model-based`). Require release year, BRFSS year, crude vs age-adjusted, and the 95% CI beside the value. Add the note "tract values largely reflect population composition".
- **S4/S6 checks:**
  - PLACES is not graded as outcome evidence (it is context).
  - No cross-release change shown as a trend.
  - No overall ranking or composite.
  - Tracts are called different only if CIs separate, and with composition noted.
  - Shared-input circularity is stated whenever PLACES and SVI/ACS are modelled together.
- **S12:** a newer PLACES or ACS release must never feed a changelog line "prevalence rose or fell". Re-runs must not compare PLACES across vintages.
- **§9:** add a claim type, "context layer (modelled; not outcome)".
- **SVI or any composite:** never a probability of harm. Components shown separately (exposure, vulnerability and risk stay distinct).

### M3 (major): small-cell suppression conflicts with the "no blank cells" rule and has no complementary-suppression check

**Evidence.**
- §6 says "No blank cells: write 'not quantified' or 'not recorded'".
- A suppressed cell is not "not quantified". It must read "suppressed (rule: [DUA or steward], source)".
- No S10 check covers complementary suppression across totals, margins, other tables, exports and version diffs.
- Exports are Markdown, CSV claims and the S10 diff against the previous version. Any of them could show the unsuppressed value.
- This repo sets no suppression number, and the template must not invent one. P6 and the sign-off map do not require the steward's rule to be cited.

**Fix.**
- Add a "suppressed" token and a table-level "suppression rule applied" line.
- Add a pre-publication check on every table and export for complementary suppression.
- Prefer model outputs (curves, RR with CI) over raw small counts for display.
- Fine geography, fine time and subgroup together are a flagged risk at S7.
- **Diff and export check:** the S10 diff and the claims CSV must be generated from the suppressed layer only.

### M4 (major): S12 "retracted: still readable with a banner" and "nothing edited silently" cannot handle a privacy breach

**Evidence.** Retraction keeps the text readable. Immutable snapshots plus the changelog rule imply that a disclosive cell would stay public in a prior version.

**Fix.** Add an urgent-withdrawal path for suspected disclosure or DUA breach. The content is removed or redacted from public view immediately. A record in `audit_log` states the reason without restating the cell. Security-engineer and the steward are notified. Re-issue is a new version with the cell suppressed. Tell the owner, who decides how the snapshot rule applies, because it overrides the immutable-snapshot rule.

### M5 (major): grading and claim types do not fit attributable burden or pooled studies

**Evidence.**
- The §9 claim types are association, descriptive, projection, intervention effect, causal.
- An AF/AN is a model-based counterfactual, neither an observation nor a projection.
- "Overall certainty: no lower-than-lowest claim" is fine.
- The heat-health skill asks for indirectness (other climate, other country) to be graded.
- Observational time-series starts low under the project rule. Large pooled estimates are not upgraded for size.

**Fix.**
- Add the claim type "attributable burden (model-based counterfactual)", never above low as evidence of a real-world count.
- Add an explicit indirectness reason row for non-Florida evidence.
- Add a "pooled or single-site" flag.
- I will supply the wording and the first graded health claims for the auditor, since an audited health grade file does not yet exist.

### m1 (minor): plain-language answer slots

For health reports add: a required sentence "This describes populations, not your individual risk"; relative vs absolute risk; and the rule "no verb stronger than the body" is already there (S7).

### m2 (minor): S8 domain peer

For health reports, name the roles: Ruth drafts or reviews, Theo reviews every number and the DLNM, Leila peers on the exposure metric, Ingrid audits all claims in full (P6). I cannot be the domain peer on a report I drafted. Route the peer role to Leila and let the statistician cover the design.

### m3 (minor): S6 "Heavy computation in GitHub Actions"

Fine for public-data analyses. Say explicitly it does not apply to DUA data (see B2).

### m4 (minor): the `published_by_role` / P5 names-vs-roles choice

No domain objection. Note that the DUA may restrict naming the data steward or institution in public. Add "DUA terms may limit how the data source is credited" to P5.

### m5 (minor): "How to cite" block

Add a line for health reports: "Outcome data: aggregate counts supplied under a data-use agreement; not publicly available" so a reader knows they cannot reproduce the numbers themselves.

## Disagreements and what would change my mind

- **P7(b) for health claims.** I disagree. Even with a "not reviewed" badge, a health claim from a human note would reach the public with no auditor or statistician. I would accept it only for non-health, non-causal content.
- **S6 location of compute.** I disagree for DUA data (B2). I would change my mind if the DUA explicitly permits a specified environment and the security-engineer approves it.
- **Date and release language ("data release YYYY.MM.N").** No objection for public data. I do not think the same release object can hold DUA aggregates.

## Uncertainty and limits

- I did not verify the PRISMA, CSL or BibTeX items the director already flags as unread. I did not read the audit file `intervention-grades-2026-12-10.md` that the illustrative rows reference.
- I did not check the DUA, steward or suppression terms for Florida (none held; steward names, forms and rules unverified in `open-questions.md`).
- I did not re-verify any CDC page in this pass. I rely on my 2026-12-10 knowledge notes.
- The suggested field list is my design recommendation, not a verified standard. The statistician should confirm the lag, df and sensitivity-panel items before they are frozen.

**Files changed:** none (review text only).

**Needs review by:** Theo (statistician, B1 fields and S6 checks), Ingrid (methodology auditor, B1/M1/M2/M5 wording), Vera (security-engineer, B2/M3/M4), Leila (heat-stress-scientist, exposure-metric fields). All routed by Kai.

**Decisions for the owner:**
1. Whether health-outcome analyses are allowed to run outside public CI (B2).
2. Whether a disclosure incident may override the immutable-snapshot rule (M4).
3. Whether P7(b) excludes health claims (my recommendation: yes).

## Re-check after the research director's revision (Ruth, 2026-12-10, saved verbatim by the main session)


**Verdict: block cleared.** B1, B2 and M1-M5 are met. Minor residuals remain, none blocking. I re-read the whole revised file, the revision record and my review. I spot-checked row H1 against `public-health.md` and `bibliography.json`.

**B1, cleared.** Health module present in S2, S4, S6, §3, §4, §6 and §9, with all my matrix columns. The no-interval rule appears in S4, S7, §3 and §6. S6 now matches dependence to the design (temporal autocorrelation, overdispersion, seasonality). I accept the different handling of the illustrative row. H1 shows the MMT percentile range and withholds the heat AF. The MMT range (60th to 80th-90th percentile), 384 locations and 21-day lag match `public-health.md`. The "74.2 million" and "13 countries" figures are in the bibliography record, but I did not check them against the record's exact wording.

**B2, cleared.** S5b, the four front-matter fields, the restricted reproducibility variant, the steward, auditor and security-engineer gate, the stop rule, S6 compute carve-out, P7 exclusion and P12 are all in.

**M1-M5, cleared.** Health screen, lint (including LST paired with a health outcome), "does not say" lines, §8 limitation 8, PLACES/SVI rules, the suppressed token with complementary-suppression check, urgent withdrawal (P11), and the two new claim types all landed.

**m1-m5, cleared.**

**Residuals (non-blocking):**
1. M2: "tracts differ only if CIs separate, with composition noted" is carried only by reference to my protocol. Please restate it as one line in S5 or §8.
2. Theo has not yet confirmed the health-module field list. Leila has not checked the exposure-metric fields.
3. C4 and C5 are ungraded. I owe the first graded health claims for Ingrid.
4. The `docs/product/` copy is stale and needs re-copying.
5. P11 and P12 await the owner.
6. I did not re-verify the "74.2 million" and "13 countries" wording in the record.

Files changed: none.
