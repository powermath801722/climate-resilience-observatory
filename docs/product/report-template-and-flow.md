<!-- Copy of docs/research/report-template-and-flow.md (research director, after the step-10 follow-up), saved by the main session. The research copy is canonical. -->
# From question to citable report: the research flow and the report template

| Field | Value |
|---|---|
| Author | Miriam, research director |
| Date | 2026-12-10 |
| Task | Step 10, Round C (product and research-experience review). Destination: `docs/product/` (copied by the main session). |
| Status | **Design draft, revision 1. Nothing is built.** Not a finding; nothing here is ready to publish. |
| Revision | Revision 1, 2026-12-10: the one revision round after the methodology audit (`docs/research/audits/round-c-report-template-review-2026-12-10.md`) and the domain review (`docs/product/reviews/ruth-reviews-report-template.md`). Every finding and what changed is in the **Revision record** at the end. Residual fixes after both re-checks (Ingrid R1-R4, Ruth M2), 2026-12-10, are listed at the end of that record. |
| Binding rules applied | `docs/research-governance.md` §§1-8; `docs/research/scientific-uncertainty.md` §§1-6; `docs/research/data-quality-and-provenance.md` §§1, 4-6; Ruth's health-data governance note (`knowledge/environmental-epidemiologist/docs/05-health-data-governance.md`) and PLACES display protocol (`methods/02-places-display-protocol.md`) |
| Draft inputs (not accepted) | `docs/research/scientific-design-review.md` (Round A); ADR-0014 and ADR-0019 (proposed); `docs/architecture/data-architecture.md` (proposed) |
| Build-plan items served | 12A item 5 (evidence library), item 6 (transparency pages); 12B item 3 (research jobs: evidence matrix, side-by-side disagreements, Markdown export), item 5 (workspace, BibTeX/CSL-JSON export, submit to reviewer) |
| Reviewers | Ingrid (methodology auditor); Ruth (environmental epidemiologist, my named domain reviewer). UX flow also for Wren and Sable; publish/roles steps, the publish-enforcement controls (B1) and the restricted-data route for Vera (security) and Rowan (architecture). Health-module fields for Theo (statistician) and Leila (heat-stress scientist, exposure metric). Routed by Kai. |

---

## 0. Summary

1. **One chain, twelve stages.** Every report follows the same chain: question, scope, sources, evidence matrix, data, analysis, draft, independent review, ready mark, human publication, citation, maintenance. Each stage shows the user what was checked and by whom.
2. **Five human sign-off points** (H1 protocol, my proposal; H2 merge of new sources and data releases; H3 owner on contested findings; H4 publication; H5 corrections), plus a **data-steward check** for reports that use restricted health data (S5b). Agents draft, check and mark "ready". **Under the Observatory's rules, agents never publish** (governance §3). **That rule is not yet technically enforced.** In the proposed design the server's secret key can write `published` rows (data-architecture §5), and the `main` ruleset that would make a pull-request merge a real human gate is still open (decision D, `docs/STATUS.md`). S10 lists the controls needed before the rule can be shown to readers as enforced.
3. **A published report is an immutable snapshot**, pinned to a report version, a bibliography commit, an audit-file commit, a data release (or "none, evidence-only") and a protocol hash. Corrections create a new version that points to the old one; nothing is silently edited (governance §3, step 4). The one proposed exception is an urgent withdrawal for suspected disclosure of restricted data (S12; owner decision P11).
4. **Four answer types, all publishable:** what the evidence shows (with grade); the evidence conflicts (contested, shown two-sided); **we do not know yet** (insufficient evidence, with the logged search that shows it); and the question cannot be answered from area data (reframed, with the reason).
5. **"Job done" is not "published".** The 12B job state `done`/`succeeded` means a draft exists. The interface must never show a finished job as a finding.
6. **Health reports carry more.** When the outcome is a health outcome, a conditional health module adds the fields that make a relative risk or attributable fraction citable (design, outcome definition, lag, reference temperature, confounders, interval). If the outcome data are held under a data-use agreement (DUA), a restricted-data route (S5b) keeps them out of public releases, public CI and the database.

---

## 1. Who uses the flow

| User | Can | Cannot |
|---|---|---|
| Reader (signed out) | Read published reports and the evidence library; export a report's citation and references | See drafts (RLS hides `draft` rows, data-architecture §5) |
| Researcher (human, workspace) | Save sources, notes, questions; export BibTeX and CSL-JSON; draft a report with this template; submit to a reviewer (12B item 5) | Start agent jobs (12B: super_admin only); publish; approve own submission |
| Commissioner (`super_admin`) | Type a question that starts a research job; approve the protocol (H1, proposed) | Skip the review chain |
| Human reviewer / publisher | Publish a report marked ready (H4); approve corrections (H5) | Publish own submission |
| Agents | Scope, search, extract, grade, analyse, draft, review, audit; Miriam marks ready | By rule: publish anything, review themselves, review an agent that reviews them. **Enforcement of "cannot publish" is pending** (S10). |
| Data steward (human, outside the Observatory; health reports under a DUA only) | Check that use, storage, geography, time resolution and suppression meet the DUA (S5b) | Be replaced by an agent; be named publicly where the DUA forbids it (P5) |
| Owner | Decide contested findings the director wrote and any remaining methodology-auditor objection (H3); monthly sample of auditor decisions | |

**Inconsistency to resolve (decision P3).** Governance §3 says "reviewer or super_admin" publishes. BUILD-PLAN step 11 defines `user`, `researcher`, `reviewer`, `super_admin`. `data-architecture.md` §3 defines `super_admin`, `editor`, `viewer`.

**One person, several gates.** While the owner is the only `super_admin`, the same person may hold H1 (commission), H3 (contested decision) and H4 (publish). Governance allows this (governance §1: the owner has the final say), but the reader cannot see it. Every report therefore records in §10 when one person held more than one human gate (decision P13).

---

## 2. The flow, stage by stage

```
S1 Ask ─► S2 Scope + protocol ─[H1]─► S3 Sources ─► S4 Evidence matrix ─► S5 Data ─[H2: merged release]─►
            (health outcome data under a DUA: S5b Restricted data ─[steward check]─► analysis only where the DUA permits)
S6 Analysis ─► S7 Draft ─► S8 Independent review ─[H3 if contested]─►
            (restricted data: steward ─► auditor ─► security engineer)
S9 Ready mark ─► S10 Publish [H4] ─► S11 Cite and export ─► S12 Maintain (correct / supersede / retract / urgent withdrawal) [H5]
          ▲                          │
          └──── revise (one round) ◄─┘   blocked by the methodology auditor or the statistician
```

For each stage: what the user **sees**, what is **checked** (and by whom: script, agent, human), the **sign-off**, when it **moves on**, and when it **stops or returns**.

### S1. Ask
- **Sees:** a question box with four required prompts, each with a default the user can accept or change: **metric** (air temperature, land surface temperature (LST), heat index, WBGT, health outcome, cost), **place and scale** (tract, county, point), **period**, and whether the question asks for **association** or for **what it would take to say something causal**.
- **Checked (automatic screen, then the director agent):**
  - Questions about a named resident, household or building are reframed to area level (scientific-uncertainty §2, §4; [greenland1989-ecological]).
  - Causal wording ("does X cause", "how much does X reduce") is flagged and offered back as "is X associated with Y, and what design could test an effect?"
  - Requests for forbidden outputs (§4 list), such as "rank neighbourhoods by health risk" or "how many deaths would N trees prevent", are refused or reframed with the reason shown.
  - **Health-specific screen** (from Ruth's failure-mode list; each is refused or reframed with the reason shown):
    - "how many heat deaths or ED visits in tract X" (tract-level health prediction);
    - CDC PLACES prevalence multiplied by temperature or by a relative risk to get tract deaths;
    - a hotter-LST tract read as higher heat mortality (LST is never the exposure for a health claim);
    - global or Multi-Country Multi-City (MCC) attributable fractions shown as Miami-Dade figures;
    - between-city air-conditioning or green-space modifiers read as the effect of an intervention in a tract;
    - a lower relative risk per degree in the humid subtropics read as a lower absolute burden;
    - figures from the CDC Heat & Health Tracker [cdc-heat-health-tracker], which is not verified here and from which no figures may be shown (Ruth's governance note §1).
- **Sign-off:** none. **Moves on when:** metric, scale and period are named. **Stops when:** the question is out of scope; the user sees why and which rule applies.

### S2. Scope and protocol
- **Sees:** a one-page scope note written before any search (`knowledge/research-director/methods/commissioning-a-research-question.md`). It contains:
  - the question in PECO/PICO form;
  - the charter link and the gap it serves;
  - the owners and the reviewers;
  - the search protocol (APIs, query strings, date window, eligibility, grey literature);
  - for analyses, the estimands and sensitivity panel, both pre-specified (as in design-review AM-S2, AM-S9);
  - **for health-outcome analyses** (health module): the outcome definition (ICD-10-CM code list or syndromic definition; ED visit, admission or death; all-cause or cause-specific), the exposure metric and its spatial support, the design (time series or case-crossover), the lag window, the degrees of freedom of the cross-basis and of the seasonality and trend terms, the reference temperature (a local minimum mortality temperature (MMT), not an imported one), the confounders, and a sensitivity panel covering lag length, degrees of freedom, pollutant adjustment and age strata. Theo (statistician) confirms these items before they are frozen; this list is Ruth's design recommendation, not a verified standard;
  - **health data class:** none, public model output, or aggregate under a DUA (S5b);
  - the stop rule;
  - the **evidence-synthesis label**, "narrative" or "PRISMA 2020-style" [page2021-prisma2020].
- **Checked:** Kai checks that every role is filled. The protocol is frozen with a timestamp and content hash. Later deviations are listed in the report's Methods section with reasons.
- **Amendments.** An amendment made **before** any analysis is run needs H1 re-approval and a new protocol hash. An amendment made **after** results are seen is listed as a deviation; it does **not** make the affected result confirmatory (see S6).
- **Sign-off:** **H1 (proposed): the commissioner approves the protocol** before searching. This is the pre-registration analogue; it links to owner decision D16 in the design review.
- **Stops when:** no owner exists. The note names the gap and proposes an owner for the project owner.

### S3. Find and verify sources
- **Sees:**
  - the search log (API, exact query, filters, date run, hit count);
  - deduplication and screening counts, with a reason for each exclusion;
  - PRISMA-style flow counts, if the review is PRISMA-style;
  - the source list, each source showing its **read level**: full text, abstract, or "findings not reviewed".
- **Checked:**
  - **Pre-check inside the job (ADR-0019, proposed):** every `[source-id]` exists in the sources mirror, and every new DOI resolves via Crossref or OpenAlex.
  - The **authoritative** check is `scripts/verify_citations.py` in CI on the pull request. The interface says a passed pre-check does not mean CI will pass.
  - Retraction status is taken from Crossref (`update-to` / `updated-by`) and OpenAlex (`is_retracted`), as in the source-verification procedure.
  - Each fetched document is stored with its hash and an injection scan and is marked untrusted (`fetched_documents`, data-architecture §3). Instructions inside fetched text are reported, never followed (governance §6).
  - Findings come only from text that was actually read.
- **Sign-off:** **H2.** New sources enter `bibliography.json` only via a PR with passing CI, merged by a human (CLAUDE.md; ADR-0001).
- **Stops when:** the search finds nothing relevant. By the stop rule, "no measured study found after the logged search" is a reportable result, not a reason to widen the question silently.

### S4. Extract and build the evidence matrix
- **Sees:** the evidence matrix (template §3): one row per (intervention or exposure, outcome, metric, study). Measured and modelled results are in separate rows.
- **Checked:**
  - **Metric guard:** LST, air temperature, heat index and health outcomes are never pooled or averaged.
  - Each row records design, place and climate, and a risk-of-bias judgement. ROBINS-E is used for exposure studies [higgins2024-robins-e], with the caveat that it was built for follow-up studies.
  - Grades come from `docs/research/audits/` where an audited grade exists **and the reuse rule is met**. Otherwise the author proposes one under the project rule (governance §2; [guyatt2008-grade] [guyatt2011-grade-rating-up]), with a written reason for each step up or down.
  - **Reuse rule for audited grades.** An audited grade may be reused only when the claim's outcome, metric, direction or magnitude, and place all match the audit row, **and** every source the audit row used for a grade step appears in the §3 matrix. Sources the row cites only for coverage or as modelled support not used for the grade go in the §3 coverage note, labelled as such (auditor re-check R1). The audit file is pinned by commit (`audit_refs` in the front matter), and the reasons for each step are copied into the §9 row, not left as a pointer. Otherwise the grade is proposed afresh and audited.
  - Each grade states its framework, because the Navigation Guide starts observational studies at moderate [woodruff2014-navigation-guide].
  - The claims-CSV `confidence` column is **not** the certainty grade and is never shown as one.
  - **Health module columns** (§3) are filled whenever the outcome is a health outcome. A health relative risk (RR) or attributable fraction (AF) with no interval in the text read is not shown as a number: read the full text, or report direction only.
  - **Context layers are not outcome evidence.** CDC PLACES [cdc-places-2025-tract] is model-based prevalence (status flag `model-based`). It is never graded as evidence of a health outcome, and it shares American Community Survey (ACS) inputs with the Social Vulnerability Index (SVI), so any PLACES-vs-SVI or PLACES-vs-ACS model is partly circular and must say so.
- **Sign-off:** none yet. Proposed grades are marked "draft, pending audit".

### S5. Select data (versions and provenance)
- **Sees:** an "About this data" card per dataset showing every provenance field in data-quality §1, including:
  - `source_version`, `retrieved_at`, `geography_vintage`, `temporal_coverage`;
  - `processing_steps` with the commit hash;
  - `uncertainty`, `missing_data`, `status_flags`, licence;
  - the **data release** (`YYYY.MM.N`) and its manifest SHA-256 (ADR-0014, proposed).
- **Checked:**
  - Only data from a merged, current release may be used; no ad-hoc data.
  - Temporal mismatches are flagged (for example, more than 3 years between LST and ACS; data-quality §4).
  - Tract vintages match.
  - Coarse grids (ERA5, CMIP6) are never shown as variation between tracts.
  - ACS margins of error are carried [census2020-acs-general-handbook].
  - Missing data stays missing.
  - Frozen archives (EJScreen, CEJST) are badged `archived-unofficial`.
  - **CDC PLACES (`cwsq-ngmh`)** follows Ruth's display protocol: badge "model-based, vulnerability context only" (status flag `model-based`); release year, BRFSS year, crude or age-adjusted, and the 95% CI beside every value; the note "tract values largely reflect population composition". No change between releases is shown as a trend, and no tract ranking or composite is built from PLACES measures. **Two tracts are described as different on a PLACES measure only if their 95% CIs do not overlap, and the population-composition note is shown with the comparison** (Ruth's protocol; her re-check residual M2). Overlapping intervals are not described as "no difference".
  - **SVI or any composite index** is never shown as a probability of harm. Its components are shown separately so that exposure, vulnerability and risk stay distinct (scientific-uncertainty §2).
- **Sign-off:** H2 happened upstream. **By rule**, a release reaches `main` only through a human-merged PR (ADR-0014, proposed). **Enforcement status: advisory.** ADR-0014 states the release PR gate is advisory until decision D (the `main` ruleset) is enabled. A report cannot change data.
- **Stops when:** the needed data are not in any release. The report becomes evidence-only (`data_release: none`) and says so, or the request goes to the data-pipeline engineer as a pipeline change. **Exception: health outcome data never become a pipeline request.** They go to S5b.

### S5b. Restricted data (DUA): health outcome data only
- **Triggered when:** the outcome data are not public model output, for example ED visits, admissions or deaths from a state agency or a syndromic surveillance programme. The Observatory holds no health outcome data today (Ruth's governance note).
- **Sees:** a restricted-data card with:
  - the DUA reference (identifier only; no confidential terms);
  - the permitted uses;
  - the permitted geography and time resolution;
  - where the data are stored and processed, and the retention period;
  - the small-cell suppression rule and its source (the DUA or the steward). **This repo sets no suppression number, and the template must not invent one.**
  - the fixed line: "Analysis runs only where the DUA permits: not in public GitHub Actions, not in a Supabase job. No extract is in the repository."
- **Checked:**
  - Raw extracts never enter the public repository (ADR-0009), Postgres, `knowledge/` or test fixtures (Ruth's governance note §3).
  - Only derived outputs leave the permitted environment: model outputs (curves, RR with CI, AF/AN with CI) and suppressed aggregates.
  - DUA aggregates are **not** a data release (`YYYY.MM.N`). They never appear in a public manifest or a public CI log.
  - Reproducibility uses the restricted variant (§4, Appendix B).
- **Sign-off:** the **data steward** where the DUA requires it; then, before S9, the methodology auditor (all health claims in full) and the security engineer (storage, access, disclosure; governance §7 security gate).
- **Stops when:** no DUA exists. The report is evidence-only with answer type `not-yet-known` for the local question. It does **not** become a pipeline request.
- **Not covered by the lighter route.** A human "Researcher note" (P7) may not carry health claims.

### S6. Analyse
- **Sees:**
  - the pre-specified estimands from S2;
  - every row of the sensitivity panel, including rows that disagree with the headline;
  - the code commit and parameters;
  - a reproducibility badge: "rerun on DATE, outputs match hashes" or "not rerun".
- **Checked:**
  - The statistician reviews every number, model and map aggregation (governance §1).
  - **Dependence matched to the design.** For area (tract) analyses: spatial autocorrelation is handled. For daily-count designs (time series, case-crossover): temporal autocorrelation in the residuals, overdispersion, and control of seasonality and long-term trend are checked and reported. The cross-basis of a distributed lag non-linear model (DLNM) [gasparrini2010-dlnm] states its lag length and degrees of freedom with a reason.
  - Cluster maps are FDR-adjusted and labelled exploratory [benjamini1995-fdr].
  - MAUP sensitivity is reported where it matters [fotheringham1991-maup].
  - Every pre-specified sensitivity row is shown beside the headline, including health-module rows (lag length, degrees of freedom, pollutant adjustment, age strata).
  - Synthetic demonstrations carry SYNTHETIC on every number (design review AM-S11).
  - **Where computation runs.** For public data, heavy computation runs in the pipeline (GitHub Actions), not in a 60-second function (12B item 3; ADR-0002), and a new analysis means a pipeline change proposal merged by a human. **This does not apply to DUA data** (S5b): those analyses run only in the environment the DUA permits and the security engineer approves. Whether any health-outcome analysis may run outside public CI is owner decision P12.
- **Sign-off:** statistician (agent). Purely numeric claims may be signed by the statistician alone, with the auditor re-checking 20% (governance §5).
- **Stops or returns when:**
  - the statistician blocks (governance §3); the work returns for its one revision round;
  - the result depends on a choice made after seeing the data. **That result stays exploratory.** A protocol amendment made after results are seen is listed as a deviation and does not make the result confirmatory. Amendments before analysis need H1 re-approval (S2).

### S7. Draft: results, caveats, disagreements, plain-language answer
- **Sees:** the draft in the template below, with a "Draft, not reviewed" banner.
- **Checked (automatic lint, then the authors):**
  - **Lint flags.** The lint is a **non-exhaustive screen**, and its word lists are published with it.
    - A number missing any of its five labels. This check reads the structured cells of §3, §6 and §9 only; it cannot check numbers in prose.
    - "temperature" next to an LST source without "surface".
    - Causal or change verbs on observational claims. Starting list: "reduces", "causes", "effect of", "lowers", "cools", "prevents", "protects", "drives", "leads to", "fell with", "rose with", "impact of".
    - Phrases from the MAY NOT list (scientific-uncertainty §4), plus the health-specific phrases in the S1 health screen.
    - A health outcome and an LST source in the same claim (LST is never the exposure for a health claim; the exposure-versus-risk blur in scientific-uncertainty §2).
    - A health RR or AF with no interval.
    - A plain-language answer with a stronger verb than the body, or one that drops the metric, the measured/modelled tag, the evidence place or "area-level" (§2 of the template).
    - **Disclosure risk:** fine geography, fine time and a subgroup together in one table (Ruth's governance note §4). Flagged for the steward and security engineer.
  - **Contested triggers are auto-detected:** a single study, single city or other climate; or `claim_links` marks a claim as `contradicts`. **Auto-detection can set contested status, never clear it.**
  - Lint passing is **not** an audit, and the interface says so. A lint pass never changes review status.
- **Sign-off:** none. The plain-language answer is written **last** (scientific-writing skill, step 6).

### S8. Independent review
- **Sees:** a review panel per claim:
  - the citation check (CI);
  - the statistician;
  - the domain peer;
  - the methodology auditor;
  - each reviewer's name (agent), date, and findings with severity;
  - the revision round (one round before a dispute becomes contested).
- **Checked:**
  - The auditor checks every claim against the claim rules. Every claim that is not purely numeric is audited in full; purely numeric claims may follow the statistician route, with the auditor re-checking 20% (governance §5; P6).
  - Contested findings are shown with both positions (governance §4).
  - If the author disputes an overreach flag, the claim becomes contested.
- **Health reports: named roles** (from Ruth's review). Ruth drafts or reviews the health content; Theo (statistician) reviews every number and the DLNM; Leila (heat-stress scientist) is the peer on the exposure metric; Ingrid audits all claims in full. **Ruth cannot be the domain peer on a report she drafted.** In that case the peer role goes to Leila and the statistician covers the design. Restricted-data reports add the steward and the security engineer (S5b).
- **Sign-off:** auditor, statistician and domain peer (agents). **H3: the owner decides** when the auditor still objects, or when the contested finding is mine (governance §4).
- **Stops when:** the methodology auditor or the statistician blocks (governance §3). Neither the director nor the orchestrator can overrule an auditor block.

### S9. Ready mark
- **Sees:** status "Ready for publication (internal)" and my publication decision record (form: `knowledge/research-director/examples/publication-decision-record.md`). The record lists the claim ids traced, grades used, contested elements, sign-offs present, and what is unverified.
- **Checked:** my checklist (`publication-workflow.md`):
  - the audit report exists, and every blocking finding is resolved or escalated;
  - every number has five labels;
  - every disagreement is shown as a two-sided row, and every single-source contested claim has a §7b row;
  - nothing from the MAY NOT list appears;
  - for restricted-data reports: the steward check (where the DUA requires it), the auditor and the security engineer have all signed, and every table and export has passed the complementary-suppression check (S10).
- **Sign-off:** Miriam marks ready. If I wrote the synthesis, I may mark it ready only after the auditor **and** Ruth have signed (governance §3). If I wrote a health synthesis that Ruth co-drafted, the domain sign-off goes to Leila (S8).

### S10. Publish (human only)
- **Sees (publisher):** the full report, the decision record, the review panel, and a diff against the previous version.
- **Sees (readers, afterwards):** the report with version, date, permalink and, if adopted, a DOI.
- **Checked:**
  - The publisher is a human with the publishing role and is not the submitter (BUILD-PLAN step 11).
  - The snapshot is frozen: report text, claims, and the reference list as CSL-JSON, pinned to the bibliography commit, the audit-file commits and the data release, with a content hash.
  - **Suppression (restricted-data reports).** Every table and every export (Markdown, claims CSV, BibTeX and CSL-JSON records, and the publisher's diff against the previous version) is checked for complementary suppression across totals, margins, other tables and other time aggregations. The diff and the claims CSV are generated from the suppressed layer only. Model outputs (curves, RR with CI) are preferred over raw small counts for display.
  - The action is written to `audit_log` (hash-chained).
- **Sign-off:** **H4. A human publishes.** Where the canonical copy lives is decision P2.
- **"Only a human publishes" is a rule; its enforcement does not exist yet.** In the proposed design the server role (secret key) has all rights on draft and published `sources`/`claims` rows (data-architecture §5), and agent jobs run server-side, so nothing stops agent-job code from writing `review_status = 'published'`. Publication as a repository merge (P2 options a and c) is a real human gate only once decision D enables a `main` ruleset with code-owner review. **Required controls**, now designed by Rowan in `docs/architecture/decisions/ADR-0020-publish-enforcement.md` (proposed; Vera's security sign-off is binding and pending); I state the requirement only:
  1. the publish transition is possible only through an RPC that checks `is_super_admin()` (or the publishing role from P3) for a human `auth.uid()`;
  2. a trigger rejects any write of `published` from the secret-key or agent-job context;
  3. a pgTAP test proves that agent-runner credentials cannot publish;
  4. for P2 option (a) or (c), decision D enabled, with code-owner review on the published-reports path.
  Until all four are in place and cited here, every on-screen statement about publication says "not yet technically enforced" (§11).
- **H4 and the release gates.** Governance §7 requires three written sign-offs (scientific, security, quality) before a release ships. This document does not decide whether publishing a report between app releases counts as a release. If it does not, a report could reach the screen without those gates. **Owner decision P10.**

### S11. Cite and export
- **Sees:**
  - a "Cite this report" box (template §12) with a copy button;
  - export of the report as **Markdown** (12B item 3);
  - export of the report citation and the full reference list as **BibTeX** and **CSL-JSON** (12B item 5);
  - an offline copy marked with its version and date.
- **Checked:**
  - Every export carries version, date, permalink or DOI, data release (or "none, evidence-only") and status.
  - Exports of superseded versions carry "superseded by vX.Y".
  - Exports of restricted-data reports carry the outcome-data line from §12 and are generated from the suppressed layer only.

### S12. Maintain: correct, supersede, retract
- **Sees:** a changelog on every report. Banners appear when:
  - a newer version exists;
  - a cited source is retracted (a Crossref notice triggers review; governance §3);
  - the report was built on an older data release.
- **Checked:**
  - A newer data release does **not** update a published report; the report stays pinned. A re-run is a new commission and produces a new version.
  - A newer PLACES or ACS release never produces a changelog line such as "prevalence rose" or "prevalence fell", and re-runs do not compare PLACES values across vintages (Ruth's PLACES protocol rule 3).
- **Sign-off:** **H5. A human approves** each new version or retraction after the same review chain. The depth of that review scales with the change (decision P9).
- **Urgent withdrawal (proposed; suspected disclosure or DUA breach only).** Ordinary retraction keeps the text readable, and the immutable-snapshot rule keeps old versions public. Neither can handle a disclosive cell. Proposed path:
  1. the affected content is removed or redacted from public view at once, in every version and export;
  2. an `audit_log` entry records the reason **without restating the cell**;
  3. the security engineer and the data steward are notified;
  4. re-issue is a new version with the cell suppressed, through the full chain;
  5. the owner is told and decides how this overrides the immutable-snapshot rule (decision P11).
  The status shown is "Withdrawn pending review"; the reason given publicly is "possible disclosure of restricted data", with no further detail.

### Sign-off map

The last column separates the **rule** from its **enforcement status**. "Rule only" means nothing technical yet stops an agent from doing it.

| Point | Who | Signs | May an agent do it (rule)? | Enforcement status |
|---|---|---|---|---|
| H1 (proposed) | Commissioner (`super_admin`) | Protocol frozen before search | No | Not designed (P1) |
| H2 | Human PR merger | New sources (CI `verify_citations.py`); data releases (ADR-0014) | No | Advisory until decision D enables the `main` ruleset (ADR-0014; CLAUDE.md: CODEOWNERS unenforced until then) |
| Data steward (restricted data only) | Human steward named in the DUA | Use, storage, resolution and suppression meet the DUA | No | Outside the Observatory; recorded in §10 |
| Agent gates | Librarian (by script), statistician, domain peer, auditor; security engineer for restricted data; Miriam's ready mark | Citations, numbers, science, claim rules, storage and disclosure, readiness | Yes; these are their roles. None of them publishes. | Agents' write paths and web policy are limited by `.claude/hooks/agent_guard.py`; that the right agent signed is recorded in §10, not technically enforced |
| H3 | Owner | Contested findings the director wrote; remaining auditor objections | No | Rule only |
| H4 | Human publisher (not the submitter) | Publication of a version | No | **Rule only; not yet technically enforced.** Required controls in S10; designed in ADR-0020 (proposed; Vera's sign-off pending) |
| H5 | Human publisher | Corrections, supersession, retraction, urgent withdrawal | No | Same as H4 |

### Status labels the user sees

| Label | Meaning | Visible to |
|---|---|---|
| Draft | Written, not reviewed | Author, super_admin |
| In review | Checks running; reviewers named | Author, super_admin, reviewers |
| Revise | Blocked or returned | Same |
| Contested | Both sides shown; waiting for director or owner | Same; if published, the report says "contested" |
| Ready (internal) | Audit passed; Miriam marked ready; waiting for a human | super_admin, publisher |
| Published vX.Y | Published by a human; immutable | Everyone |
| Superseded by vX.Y | Replaced; still readable with a banner | Everyone |
| Retracted | Withdrawn, with the reason; still readable with a banner | Everyone |
| Withdrawn pending review | Urgent withdrawal for possible disclosure of restricted data; content removed from view (S12, P11) | Everyone sees the banner and the generic reason only |
| Researcher note: not reviewed by the Observatory | Human workspace output that did not pass S8-S9 (decision P7). May not carry health, causal or intervention-effect claims. | Per owner decision |

`ready`, `superseded` and `withdrawn` are now values of `review_status`, with their transitions, in `docs/architecture/data-architecture.md` §2a (architect, 2026-12-10). Publish enforcement is designed in `docs/architecture/decisions/ADR-0020-publish-enforcement.md` (status: proposed; Vera's security sign-off binding).

---

## 3. Citable report template

Every section is mandatory. Write "Not applicable, because ..." rather than deleting a section. Text in *italics* is an instruction. Rows marked **ILLUSTRATIVE** are copied from `knowledge/research-director/examples/synthesis-paragraph-canopy.md`, audit rows 2a, 2b, 2d and 2f, and (for the health module) `docs/research/public-health.md` and the bibliography record it cites. They show the format and are **not** a published finding. Every illustrative cell was traced to a `bibliography.json` record or an audit row; where the record is silent, the cell says "not recorded".

**Health module.** Sections marked **[Health module]** are mandatory whenever an outcome metric is a health outcome, and "Not applicable" otherwise.

```yaml
---
report_id: RPT-YYYY-NNN            # stable across versions
version: X.Y.Z                     # rule in decision P9
status: draft | in_review | ready | published | superseded | retracted | withdrawn   # states and transitions: data-architecture.md §2a
title: ""
question_as_asked: ""
route: observatory-report | researcher-note   # P7; researcher notes carry no health, causal or intervention-effect claims
published_on: YYYY-MM-DD           # empty until a human publishes
published_by_role: reviewer | super_admin   # names vs roles: decision P5
human_gates_held_by_one_person: [] # e.g. [H1, H3, H4]; empty if none (P13)
permalink: https://<site>/reports/RPT-YYYY-NNN/vX.Y.Z
doi: ""                            # decision P4
supersedes: ""                     # previous version, if any
data_release: YYYY.MM.N | none     # "none" for evidence-only reports (S5)
data_release_manifest_sha256: ""   # empty when data_release is none
bibliography_commit: <git sha>     # pins every [source-id]
audit_refs:                        # pins every reused grade (S4 reuse rule)
  - file: docs/research/audits/<file>.md
    commit: <git sha>
    rows: []
protocol_sha256: ""                # frozen scope note (S2)
review_type: narrative | PRISMA-2020-style
answer_type: evidence-shows | contested | not-yet-known | reframed
overall_certainty: "<lowest>-<highest>"   # a range, e.g. "very low-moderate"; the answer is no higher than the lowest claim it depends on (§9)
grading_framework: "GRADE-style, project rule"
area_level_only: true
health_data_class: none | public-model-output | aggregate-under-DUA   # [Health module]
dua_reference: ""                  # identifier only; no confidential terms
suppression_rule_source: ""        # "DUA section ..." or "steward, dated ..."; never a number invented here
steward_review: n/a | pending | done
publish_enforcement: not-yet-enforced | enforced (<link to security review and pgTAP test>)   # S10
licence: ""                        # decision P8
produced_with:                     # AI provenance (data-architecture §2)
  - agent: <id>@<prompt_version>
    model_id: <exact model id>
    role: author | reviewer | auditor
---
```

### Status box (top of every view and export)
> **ILLUSTRATIVE.** **Status:** Published v1.0 on YYYY-MM-DD by a human reviewer. **Answer type:** contested. **Certainty:** very low to moderate, varying by claim; the answer is no stronger than its weakest claim (see §9). **Data release:** YYYY.MM.N. **Scope:** area-level (tracts). Nothing here describes any resident, household or building.

### 1. Question
- **As asked:** *the user's words, unchanged.*
- **As scoped:** *PECO/PICO: population or place; exposure or intervention; comparator; outcome with the **metric** named (LST, air temperature, heat index, WBGT, health outcome, cost); scale; period.*
- **Reframing log:** *what changed and which rule required it, for example "asked about residents; answered about tracts (scientific-uncertainty §4)".*
- **Out of scope:** *what this report does not attempt.*
- **Charter link and gap:** *the research-charter sub-question and the `research-gaps.md` item.*

### 2. Plain-language answer
*Write this last. At most 150 words. Short sentences; define any jargon. Put the grade in words next to the claim ("low-certainty evidence"), not in a footnote (scientific-uncertainty §6). Use numeric ranges, not vague words: in UK experiments, verbal uncertainty reduced trust more than numeric ranges [vanderbles2020-trust] (UK samples, non-heat topics). State the main caveat. Include nothing that is absent from §6, and no verb stronger than the body uses.*

*Each claim sentence must also name, in plain words: (1) the **metric** ("surface temperature measured by satellite", never just "temperature", for LST); (2) whether the result is **measured or modelled**; (3) **where the evidence comes from** (for example "European cities", "one US city"); and (4) that it is **area-level**. A sentence can drop "surface" without adding a claim or a stronger verb, so the rule "nothing absent from §6" is not enough on its own.*
- **Answer type:** *evidence shows (with grade) / evidence conflicts (both sides in §7) / we do not know yet (Appendix A shows the search) / cannot be answered from area data (reframed in §1).*
- **The answer:**
- **How sure we are:** *the grade in words, plus a one-line reason.*
- **What would change this answer:** *the specific study, dataset or analysis that would move the grade or reverse the answer.*
- **[Health module] Required lines:**
  - *"This describes populations, not your individual risk."*
  - *Relative and absolute risk kept apart: say which one a number is. A higher relative risk per degree does not mean more deaths where fewer people are exposed, and a lower relative risk does not mean a lower burden.*
  - *An attributable number is "a model-based estimate, not a count of certified heat deaths".*

### 3. Evidence matrix
*One row per (intervention or exposure, outcome, metric, study). Measured and modelled results go in separate rows and are never averaged. No vote-counting. Record read level honestly. Every source an audited grade used for a grade step must have a row here (S4 reuse rule); sources cited only for coverage or as unused modelled support go in the coverage note. Risk of bias taken from an audit row is marked "provisional, abstract-level" until a full text is read.*

| Row | Exposure or intervention | Outcome and **metric** | Source | Design | Place and climate | Scale | Period and time of day | Measured or modelled | Result as reported (interval) | Read level | Risk of bias (tool) | Feeds claim |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| E1 (ILLUSTRATIVE) | Tree cover (land-cover class) | **LST** (time of day and period not recorded in our source record) | [schwaab2021-urban-trees-lst] | Cross-sectional satellite LST and land cover | 293 European cities | Land-cover class within cities | Not recorded | Measured (satellite retrieval) | Tree areas 0-4 K (Southern Europe) and 8-12 K (Central Europe) below continuous urban fabric; interval not recorded | Abstract | Some concerns, not serious: cross-sectional confounding (audit 2a; provisional, abstract-level) | C1b |
| E2 (ILLUSTRATIVE) | Tree cover (%) | Daytime **LST** | [yu2025-tree-cooling-229-cities] | Multi-city satellite analysis, machine-learning attribution | 229 cities, four climate zones | City | Daytime; period not recorded | Measured; associational attribution | 0.25 °C lower daytime LST per 10% more tree cover; interval not recorded | Abstract | Some concerns, not serious (audit 2a; provisional, abstract-level) | C1a |
| E4 (ILLUSTRATIVE) | Tree cover (%) | Daytime **LST** | [yang2022-global-tree-cooling-efficiency] | Multi-city satellite regression of LST on tree cover, elevation and night lights | 510 cities worldwide | City-level aggregates | Daytime; period not recorded | Measured (satellite retrieval) | About 0.063 °C lower daytime LST per 1% tree cover; bivariate regressions overestimated the efficiency; interval not recorded | Abstract | Some concerns, not serious: multivariable efficiency stays positive (audit 2a; provisional, abstract-level) | C1a; D1 |
| E3 (ILLUSTRATIVE) | Canopy cover (%) | Daytime **air temperature** (sensor height not recorded) | [ziter2019-canopy-impervious] | Bicycle traverses, every 5 m, 10 transects | Madison, Wisconsin; temperate | City-block scale (60-90 m) strongest | One summer; daytime (night effects limited) | Measured | Lower where canopy was higher (non-linear association); greatest cooling above about 40% canopy; strongest at city-block scale (60-90 m); interval not recorded | Abstract | Not assessed; record notes mobile sampling confounds time and space unless detrended | C2, C3 |
| E5 (ILLUSTRATIVE) | Trees (urban greening) | **Air temperature** under trees | [knight2021-urban-greening-review] | Updated systematic review with meta-analysis, 308 studies | Global, mainly Europe and temperate | Site | Not recorded; treed areas can be warmer at night | Measured (pooled field studies) | On average 0.8 °C cooler under trees; interval not recorded | Abstract | Not assessed | C2 |
| E6 (ILLUSTRATIVE) | Urban forest canopy characteristics | Measured microclimate and perceived comfort | [chow2016-tropical-urban-forest-comfort] | Field measurements at 4 sites plus 1,573 visitor surveys, two monsoon seasons | Singapore; humid tropical | One park | Two monsoon seasons | Measured | Significant measured differences between sites; no canopy-air quantity in our record | Abstract | Not assessed | C2 (direction and indirectness only) |
| E7 (ILLUSTRATIVE) | Tree evapotranspiration, shading and roughness switched on and off | **2 m air temperature** (modelled) | [meili2021-tree-effects-partition] | Mechanistic urban ecohydrological model experiments, idealised canyon | Phoenix, Singapore, Melbourne, Zurich (simulated) | Street canyon | Summer; diurnal | **Modelled** | A non-transpiring tree can raise 2 m air temperature by up to 1.6-2.1 °C in some hours; stomatal closure under high vapour-pressure deficit limits cooling; no interval | Abstract | Not applicable (model) | C2 (reason for the indirectness downgrade only; not effect evidence, as in audit 2d) |

**Coverage note:** *what is under-represented (for example tropical and humid cities), and whether any study is from the three pilot counties.* ILLUSTRATIVE: no row is from the three pilot counties; tropical cities are under-represented in the LST studies [alonzo2025-trees-cooling-review] (as recorded in audit 2a; **coverage only**, not used for a grade step). Audit 2d also cites a modelled range of about 0.3 °C air-temperature cooling per 0.10 canopy [krayenhoff2021-cooling-hot-cities-review] (**modelled, not used for the grade**).

#### [Health module] Matrix columns for health-outcome rows
*One row per (exposure, health outcome, study). Exposure is station, reanalysis, heat index or WBGT; **never LST**. No RR or AF without an interval: if the text read has none, read the full text or record direction only. A pooled multi-country estimate is never shown as a Miami-Dade figure.*

| Row | Outcome definition (ICD-10-CM list or syndromic; ED / admission / death; all-cause or cause-specific) | Population and age strata | Exposure metric, data type and spatial support | Design | RR scale (per increment, or percentile vs MMT) | Lag window and df | Confounders adjusted | Pooled or single-site (heterogeneity) | Place, period | Result as reported (interval) | Read level | Indirectness to humid, highly air-conditioned South Florida | Feeds claim |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| H1 (ILLUSTRATIVE) | Deaths; cause definition not recorded in our record | 74.2 million deaths; strata not recorded | Ambient temperature; data type and spatial support not recorded | Two-stage time series, DLNM, 21-day lag, plus multivariate meta-regression (MCC network) | Attribution relative to the MMT | 21 days; df not recorded | Not recorded | Pooled, 384 locations; heterogeneity not recorded | 13 countries including the USA, 1985-2012 | MMT about the 60th percentile of local temperature in tropical areas to the 80th-90th in temperate areas. Heat-attributable fraction **withheld: interval not in our record** (rule above) | Abstract | Serious: multi-country, not Florida; low- and middle-income settings under-represented; locations not a random sample | C4 |

*Source for H1: [gasparrini2015-multicountry], as summarised in `public-health.md`. H1 shows the format and the withholding rule; the heat AF from this study is a global figure and may never appear as a Miami-Dade figure (scientific-uncertainty §4).*

### 4. Methods
- **Review type:** *narrative, or PRISMA 2020-style [page2021-prisma2020]. A report may say "no study found" or "the evidence shows" only with a logged search in Appendix A. Do not claim PRISMA compliance until the checklist has been read item by item; it has not been read yet (`knowledge/research-director/limitations.md` item 4).*
- **Search:** *APIs, queries, date window, eligibility, grey literature (Appendix A).*
- **Grading:** *GRADE-style, project rule (governance §2), with a reason for each up or down step written in §9. Grades come from `docs/research/audits/<file>` pinned by commit in `audit_refs`, only where the S4 reuse rule is met; otherwise they are proposed and then audited. ROBINS-E [higgins2024-robins-e] where applicable.*
- **Analysis:** *estimands as frozen; model; interval method; how dependence is handled (spatial for area analyses; temporal autocorrelation, overdispersion, seasonality and trend for daily-count designs); multiple-testing control; every sensitivity row; code commit.*
- **[Health module] Analysis:** *design (time series or case-crossover); outcome definition as frozen; exposure metric and spatial support; cross-basis, lag window and df with reasons [gasparrini2010-dlnm]; reference temperature and how the MMT was estimated (local, not imported); confounders; AF/AN definition, forward or backward [gasparrini2014-attributable], with the interval method; residual checks; the sensitivity panel (lag length, df, pollutant adjustment, age strata).*
- **Deviations from protocol:** *each with date and reason, or "None". Say for each whether it came before or after results were seen; a deviation after results were seen leaves the affected result exploratory.*
- **Reproducibility:** *the command or workflow run that regenerates every number; whether it was rerun, by whom, and when. Open, code-based methods make spatial results auditable [brunsdon2020-reproducible-spatial-data-science] [nosek2015-top-guidelines] (both cited for the general principle only).*
- **[Health module] Reproducibility, restricted-data variant:** *code public and pinned by commit; data not public; a documented run on SYNTHETIC data with a fixed seed that anyone can repeat; a rerun on the real data by the statistician inside the DUA environment, reported as an output hash only.*

### 5. Data: versions and provenance
| Dataset | Quantity (metric) | Source and `source_version` | Release `YYYY.MM.N` and layer id | Spatial unit, vintage, CRS | Temporal coverage and time zone | Uncertainty carried | Missing data and handling | Status flags | Licence and attribution |
|---|---|---|---|---|---|---|---|---|---|
| *one row per layer* | | | | | | | | | |

- **Mismatches flagged:** *period gaps (for example LST years vs the ACS 5-year period); vintage crosswalks; coarse grids used only as regional covariates.*
- **Retrieved:** *`retrieved_at` per source; manifest SHA-256.*
- **Context layers:** *for CDC PLACES, the release year, BRFSS year, crude or age-adjusted, 95% CI and the badge "model-based, vulnerability context only" (S5). For SVI or any composite, the components shown separately.*
- **[Health module] Restricted data:** *the S5b card: DUA reference, permitted uses, geography and time resolution, storage and retention, suppression rule and its source, steward review status. No manifest hash for DUA data; they are not a data release.*

### 6. Results (five labels on every number)
*One row per number, and one quantity per value cell. Row ids are `<claim id>.<n>` when one claim has several numbers. No blank cells: write "not quantified" or "not recorded"; a cell withheld by the suppression rule reads "**suppressed** (rule: <DUA or steward>, <source>)", never "not quantified". Give the effect size with its interval first and the p-value second. Use association verbs for observational results. Values from different studies are never averaged.*

*If any cell in a table is suppressed, add under the table: "Suppression rule applied: <rule>, source <DUA section or steward, dated>. Complementary suppression checked across totals, other tables, exports and the version diff."*

| Row | Statement | Value (interval) | Metric | Data type | **Measured or modelled (place modelled)** | Place and scale (weighted?) | Time | Uncertainty | Sources and data |
|---|---|---|---|---|---|---|---|---|---|
| C1a.1 (ILLUSTRATIVE) | More tree cover is **associated with** lower daytime LST across cities (per-percent gradient) | 0.25 °C lower daytime LST per 10% tree cover | LST | Satellite retrieval; machine-learning attribution | Measured | 229 cities, four climate zones; city scale; weighting not recorded | Daytime; period not recorded | Interval not recorded (abstract-level) | E2 |
| C1a.2 (ILLUSTRATIVE) | Same claim, second study | About 0.063 °C lower daytime LST per 1% tree cover | LST | Satellite retrieval; multivariable regression | Measured | 510 cities worldwide; city-level aggregates; weighting not recorded | Daytime; period not recorded | Interval not recorded (abstract-level); bivariate models overestimated the efficiency | E4 |
| C1b (ILLUSTRATIVE) | Tree areas **had** lower LST than continuous urban fabric in European cities (class contrast, not a gradient) | 0-4 K lower (Southern Europe); 8-12 K lower (Central Europe) | LST | Satellite retrieval and land cover | Measured | 293 European cities; land-cover class; weighting not recorded | Time of day and period not recorded in our source record | Interval not recorded (abstract-level) | E1 |
| C2.1 (ILLUSTRATIVE) | Daytime air temperature **was lower where canopy was higher** (non-linear association) in one temperate city | Direction only; no single value recorded | Air temperature (sensor height not recorded) | Mobile traverse observation | Measured | Madison, Wisconsin; strongest at city-block scale (60-90 m); weighting not recorded | One summer, daytime | Not quantified in our record | E3 |
| C2.2 (ILLUSTRATIVE) | Air temperature under trees **was** on average lower (meta-analysis; comparator not recorded in our source record) | 0.8 °C lower on average | Air temperature | Pooled field measurements | Measured | Global, mainly Europe and temperate; site scale; weighting not recorded | Not recorded; treed areas can be warmer at night | Interval not recorded (abstract-level) | E5 |
| C3 (ILLUSTRATIVE) | In one temperate city, the daytime air-temperature association with canopy was greatest above about 40% canopy. **Not a proven threshold** (scientific-uncertainty §4) | About 40% canopy | Air temperature (sensor height not recorded) | Mobile traverse observation | Measured | Madison, Wisconsin only; city-block scale; weighting not recorded | One summer, daytime | Not quantified; single study | E3 |

**Transfer to the pilot region:** *for each claim, say whether it transfers to humid subtropical, highly air-conditioned South Florida, and why. ILLUSTRATIVE: summer LST in Miami-Dade was reported as not significantly correlated with station air temperature over 2013-2022, and few stations were available [muse2024-miami-lst-sat] (Landsat 8, daytime overpass about 11:00-12:00 local; cloud-free scenes, which bias toward drier conditions). C1a and C1b therefore say nothing about the air temperature residents experience. C2 and C3 come from temperate evidence; in humid climates, modelled transpiration limits make the transfer doubtful (E7, modelled).*

#### [Health module] Results rows for health and attributable-burden numbers
*Every health RR or AF row has an interval; otherwise the value cell reads "withheld: interval not in the text read" and only the direction may be stated. AF/AN rows also state the forward or backward definition [gasparrini2014-attributable], the counterfactual (MMT, local or imported) and the fixed tag **"model-based counterfactual, not certified heat deaths"**.*

| Row | Statement | Value (interval) | Metric | Data type | Measured or modelled | Place and scale (pooled or single-site) | Time | Uncertainty | AF/AN definition and counterfactual | Sources and data |
|---|---|---|---|---|---|---|---|---|---|---|
| C4 (ILLUSTRATIVE) | The minimum mortality temperature **varied with local climate**: it sat at a lower percentile of local temperature in tropical than in temperate locations | About the 60th percentile (tropical) to about the 80th-90th (temperate) | MMT as a percentile of local temperature | Estimated from observed daily deaths and temperature (DLNM) | Model-based estimate from observed data | 384 locations, 13 countries including the USA; pooled; not Florida | 1985-2012 | Interval not recorded (abstract-level) | Not applicable | H1 |
| C5 (ILLUSTRATIVE) | Share of deaths attributable to heat (above the MMT) in the pooled multi-country sample | **Withheld: interval not in the text read** | Attributable fraction, all-cause mortality | Model-based counterfactual, not certified heat deaths | Modelled | 384 locations, 13 countries; pooled; **never a Miami-Dade figure** | 1985-2012 | Not recorded | Definition (forward or backward) not recorded; MMT-based counterfactual | H1 |

### 7. Disagreements (both sides; no winner in prose)
| # | Question | Position A (source, design, place, metric) | Position B (source, design, place, metric) | Likely reason they differ | What would settle it here | Status and who decides |
|---|---|---|---|---|---|---|
| D1 (ILLUSTRATIVE) | Is lower daytime LST with more canopy stronger per unit canopy in dry or in humid cities? | Higher cooling efficiency in hot, dry cities (vapour-pressure deficit); multivariable regression, 510 cities (E4) [yang2022-global-tree-cooling-efficiency] | Highest daytime efficiency in humid regions; machine-learning attribution, 229 cities (E2) [yu2025-tree-cooling-229-cities] | Different city samples, models and climate classes; both use LST | Paired canopy, LST, air temperature and heat index by tract and season in the three counties | Contested. The director decides publication with both sides shown; the owner decides if the director wrote it **or the methodology auditor still objects** (governance §4). |

### 7b. Contested because the evidence is thin (single study, single city or other climate)
*Governance §4 makes a claim contested when it rests on one study, one city or a different climate, even with no opposing source. There is no Position B, so it goes here, not in §7.*

| Claim | Why contested (trigger) | What is missing | What would settle it here | Status and who decides |
|---|---|---|---|---|
| C3 (ILLUSTRATIVE) | Single study, single temperate city, one summer (audit 2f); the two multi-city LST studies report roughly linear slopes, not a threshold | Any replication; any humid subtropical measurement; air temperature at block scale in the pilot counties | Block-scale air-temperature traverses or a dense sensor network across a canopy gradient in the three counties, in the wet season | Contested. Same rule as D1. |

### 8. Limitations
**Standard limitations.** *Keep each unless it is not applicable; if removed, say why.*
1. **Area-level only.** Tract results describe no resident, household or building. Area-level associations can differ from individual ones [greenland1989-ecological].
2. **LST is not air temperature.** It is not "feels like" either, and it is not health risk.
3. **Associations are not effects**, unless §4 names a design that identifies an effect and §9 grades it.
4. **Reading depth.** *Count of sources read in full, at abstract level, or not reviewed. Intervals and periods are missing where only abstracts were read.*
5. **No local outcome evidence** for any intervention in the three counties, unless §3 shows otherwise.
6. **Areal unit.** Results may change with the unit and zoning [fotheringham1991-maup]. *Name the sensitivity row that tests this.*
7. **Unread official pages.** *List any that were unreachable.*
8. **[Health module] Transfer.** Relative risks vary between places. Evidence from cooler, drier or less air-conditioned places may not transfer to humid subtropical, highly air-conditioned South Florida. A relative risk per degree describes relative, not absolute, burden. No peer-reviewed DLNM study of Miami-Dade, Broward or Palm Beach mortality or ED visits was retrieved (`public-health.md`, thin area 5), unless §3 shows otherwise.
9. **[Health module] Restricted data.** *If outcome data were used under a DUA: readers cannot rerun the numbers on the real data; the synthetic rerun and the statistician's output hash are in Appendix B.*

**Specific to this report:** *list.*

**What this report does not say:** *the MAY NOT items (scientific-uncertainty §4) a reader might infer here. Example: "This report does not say that planting trees will lower temperatures by a given amount in any South Florida tract."*

**[Health module] Mandatory "does not say" lines** (keep each; remove one only with the reason):
- "This report does not estimate heat deaths or ED visits for any tract."
- "This report does not multiply modelled prevalence (CDC PLACES) by temperature or a relative risk."
- "Surface temperature (LST) maps in this report are not measures of heat-health risk."
- "Attributable fractions from global or multi-country studies are not Miami-Dade figures."
- "Differences between cities in air-conditioning or green space are not the effect of an intervention in any tract."
- "A lower relative risk per degree here does not mean a lower number of heat-related deaths."
- "This report quotes no figures from the CDC Heat & Health Tracker, which has not been verified here."

### 9. Grade per claim
*One row per claim, and one grade per row. The certainty grade uses the project rule. Write every reason for each step up or down **in the row**; a pointer to an audit file is not enough, because the file can change and the report cannot. The claims-CSV `confidence` column is a different thing and is not shown.*

*Claim types: association; descriptive; projection; intervention effect; causal; **attributable burden (model-based counterfactual)**, never above low as evidence of a real-world count; **context layer (modelled; not outcome)**, for PLACES, SVI and similar, which is not graded as outcome evidence.*

| Claim id | Claim type | Certainty | Framework | Measured or modelled (place modelled) | Place and climate of evidence | Pooled or single-site | Metric | Reasons up/down (written here) | Indirectness to South Florida | Contested? | Audit reference (file, commit, row) | Review status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C1a (ILLUSTRATIVE) | Association | **Moderate** for direction | GRADE-style, project rule | Measured | Europe and global; tropical cities under-represented | Multi-city, not pooled | LST | Start low (cross-sectional). +1 dose-response: a consistent per-percent gradient in two global studies (E2, E4). Risk of bias: some concerns (confounding by income, density, elevation, water), not serious; no step down. No indirectness of outcome: the outcome is LST. | Not graded for South Florida magnitude here; see C1a-SF | Yes (D1) | `intervention-grades-2026-12-10.md`, `<commit>`, 2a | Audited |
| C1a-SF (ILLUSTRATIVE) | Association (magnitude, South Florida) | **Very low** | GRADE-style, project rule | Measured, other climates | As C1a | Multi-city, not pooled | LST | Start low. +1 dose-response (as 2a). −1 inconsistency: humid vs dry disagreement (D1). −1 indirectness: no humid subtropical US city singled out; tropical cities under-represented. The steps reach very low; without the rate-up they also reach very low (audit erratum 1). | Serious (included in the steps) | Yes (D1) | Same file, `3b43483664a336a0e07a320a376063dd84c4d918`, 2b | Audited (erratum 1) |
| C1b (ILLUSTRATIVE) | Association (class contrast) | **Low, proposed** (draft, pending audit; the auditor notes the steps reach low but has not audited it, re-check R4: audit with the first real report) | GRADE-style, project rule | Measured | 293 European cities | Multi-city, not pooled | LST | Start low (cross-sectional). No dose-response step: a class contrast is not a gradient. Risk of bias: some concerns, not serious (2a's judgement, provisional). Audit 2a's moderate is **not** reused: it covers direction, and C1b states a European magnitude (S4 reuse rule). | Not graded for South Florida | No | None (fresh proposal) | Proposed |
| C2 (ILLUSTRATIVE) | Association | **Low** | GRADE-style, project rule | Measured; modelled study (E7, simulated cities) used only to explain indirectness | Madison, Wisconsin (temperate continental); mainly temperate studies; one humid tropical park | E3 single-site; E5 pooled meta-analysis | Air temperature (sensor height not recorded) | Start low. +1 dose-response: canopy gradient in E3, direction agrees with E5. −1 indirectness, serious: temperate evidence; in humid climates transpiration is limited by stomatal response (E7, modelled, explanation only). Supporting modelled range in 2d not used to raise the grade. | Serious (included in the steps) | No | Same file, `<commit>`, 2d | Audited |
| C3 (ILLUSTRATIVE) | Association (single-study pattern) | **Very low** | GRADE-style, project rule | Measured | Madison, Wisconsin only | Single-site | Air temperature (sensor height not recorded) | Start low. −1 imprecision: one study, one city, one summer. −1 indirectness: temperate mid-sized city at block scale. The multi-city LST studies report roughly linear slopes, not a threshold. | Serious (included in the steps) | **Yes (§7b)** | Same file, `<commit>`, 2f | Audited |
| C4 (ILLUSTRATIVE) | Descriptive (model-based estimate) | **Not graded**: no audited health grade file exists yet | GRADE-style, project rule (when graded) | Model-based estimate from observed data | 384 locations, 13 countries including the USA; not Florida | Pooled | MMT percentile | To be supplied by Ruth and audited (her M5). Would start low (observational time series); not upgraded for sample size. | Serious: multi-country; low- and middle-income settings under-represented | Not assessed | None | Not graded |
| C5 (ILLUSTRATIVE) | Attributable burden (model-based counterfactual) | **Not graded**; ceiling low as evidence of a real-world count | GRADE-style, project rule (when graded) | **Modelled** (pooled multi-country) | As C4 | Pooled | Attributable fraction | Value withheld (no interval in the text read). | Serious; never a Miami-Dade figure | Not assessed | None | Not graded |

**Overall certainty:** *no higher than the lowest-graded claim the answer depends on. Front matter states the range, lowest first (for example "very low-moderate"), never "mixed".*

### 10. Review and sign-off record
| Role | Reviewer | Date | Verdict | Findings (blocking / major / minor) | Link |
|---|---|---|---|---|---|
| Citation check (CI) | `verify_citations.py`, base branch | | pass / fail | | CI run |
| Statistician | | | | | |
| Domain peer | | | | | |
| Methodology auditor | | | | | `docs/research/audits/...` |
| [Health module] Data steward (where the DUA requires) | *role or institution, as the DUA permits (P5)* | | | | *reference only* |
| [Health module] Security engineer (restricted data) | | | | | |
| Ready mark | Miriam, research director | | ready / not ready | | decision record |
| Contested decision (if any) | Director or owner | | | | |
| **Publisher (human)** | *role or name: P5* | | published | | `audit_log` entry |

**Human gates held by one person:** *list each gate (H1, H3, H4, H5) held by the same person in this version, or "None". Example: "H1, H3 and H4 were held by the project owner." (P13)*

### 11. AI and process provenance
- *Each agent: id, prompt version, exact model id (data-architecture §2), and role.*
- *Fetched documents: count and a link to the `fetched_documents` list; any injection attempt found and reported.*
- *Human roles: commissioner and publisher.*
- *Fixed statement, by route. The publication sentence states the rule **and** its enforcement status; it never says "No agent can publish" as a fact until the S10 controls exist and are cited.*
  - *Observatory report (agent-drafted):* "AI agents drafted and reviewed this report, and a human published it. Under the Observatory's rules only a human may publish. Enforcement: not yet technically enforced." *Once the controls exist, the last sentence becomes:* "Enforcement: [link to the security review and the pgTAP test]."
  - *Observatory report (human-drafted):* "Human researchers drafted this report; AI agents reviewed it [list the roles]; a human published it." *Then the same rule and enforcement sentences.*
  - *Researcher note (P7):* "A human researcher wrote this note. It has not been reviewed by the Observatory." *Then the same rule and enforcement sentences.*

### 12. How to cite this report
```
Climate Resilience and Urban Heat Intelligence Observatory (YYYY). <Title>.
Report RPT-YYYY-NNN, version X.Y.Z, published YYYY-MM-DD. Data release YYYY.MM.N.
<DOI or permalink to this version>. Accessed YYYY-MM-DD.
```
- **Always cite a version.** The permalink resolves to that version. A separate "latest" link exists for browsing only.
- **Machine-readable exports:** a CSL-JSON record (`type: report`, `number`, `version`, `issued`, `URL`, `DOI`) and a BibTeX `@techreport` with `number`, `version`, `url`. The evidence librarian should check the field set against the CSL and BibTeX documentation; neither has been read for this draft.
- **To cite one claim,** add the claim id, for example "RPT-YYYY-NNN v1.0, claim C2". The cited claim carries its own grade, metric and measured/modelled tag (§6, §9).
- **[Health module] Restricted data:** add the line "Outcome data: aggregate counts supplied under a data-use agreement; not publicly available." so readers know they cannot reproduce the numbers on the real data. DUA terms may limit how the data source is credited (P5).

### 13. Changelog
| Version | Date | Change | Why | Effect on answer or grades | Approved by (human) | Supersedes |
|---|---|---|---|---|---|---|
| 1.0.0 | | First publication | | | | |

*Nothing is edited silently. Every change, including typos, is listed (governance §3, step 4). An urgent withdrawal (S12) is listed with the generic reason "possible disclosure of restricted data" and never restates the withdrawn content. A new PLACES or ACS release is never described as prevalence rising or falling.*

### 14. References and exports
- *The reference list is generated from `bibliography.json` at `bibliography_commit`. Each entry shows its read level and retraction status.*
- *Exports: report (Markdown); references (BibTeX, CSL-JSON); claims (CSV).*

### Appendices
- **A. Search log and flow counts:** queries, dates, hits, duplicates, exclusions with reasons, included studies.
- **B. Reproducibility:** commands or workflow runs, input and output hashes, rerun record. **Restricted-data variant:** code commit; the synthetic run with its fixed seed, inputs and outputs; the statistician's rerun on the real data inside the DUA environment, recorded as date, environment (as the DUA permits) and output hash only. No input hash or row-level output from DUA data.
- **C. Extraction form:** one row per included study (systematic-review-method, step 5).

---

## 4. Decisions for the owner

| # | Decision | Options | My recommendation and why |
|---|---|---|---|
| P1 | Human protocol approval before searching (H1) | (a) required for commissioned jobs; (b) not required | (a). It is the project's analogue of pre-registration and stops searches being shaped after a conclusion. Links to D16. |
| P2 | Where the canonical published copy lives | (a) repo via PR, where the human merge is the publication; (b) database only, with an in-app button; (c) the in-app Publish opens a PR, the merge completes publication, and the database mirrors it | (c), **conditional on** the S10 controls (publish RPC, trigger, pgTAP test) and decision D (the `main` ruleset with code-owner review). Without decision D a merge is not a verified human gate (ADR-0014 line 57). Vera assesses the path; Rowan designs it. Ingrid accepts (c) only with those controls. |
| P3 | Role vocabulary and who may publish | Align governance §3, BUILD-PLAN step 11 and data-architecture §3 | One vocabulary. The publisher is never the submitter. While the owner is the only super_admin, accept commissioner = publisher and record it (P13). |
| P4 | DOI | (a) version permalinks plus content hash; (b) DOI per version; (c) DOI for major versions only | (a) for now. No DOI service's documentation was verified: help.zenodo.org was unreachable from this session. Revisit once a service is chosen and verified. |
| P5 | Credit line and reviewer names | Names vs roles for human reviewers and publishers; how agents are credited; how a data source under a DUA is credited | Roles in public, names in the internal record; agents listed under "produced with". **DUA terms may limit how the data source, steward or institution is credited**; the DUA wins. This is a value and privacy choice. |
| P6 | Audit depth per report | (a) every claim audited in full; (b) every claim that is not purely numeric audited in full; purely numeric claims (a value, interval or test result with no interpretive language) signed by the statistician, with 20% re-checked by the auditor | (b) as now worded, which is governance §5. My first draft's option (b) ("high-stakes claims only") was outside the rule and is withdrawn. |
| P7 | Reports by human researchers | (a) full chain required for the "Observatory report" label; (b) a lighter route, badged "Researcher note: not reviewed by the Observatory" | (a) for the label; (b) only with a clear badge **and never for health, causal, intervention-effect or equity claims**. Ruth asks for health and causal claims to be excluded; I add intervention-effect and equity claims because governance §5 sends those to the auditor in full. |
| P8 | Report licence | Owner's choice | Source licences can limit redistribution (for example Open-Meteo non-commercial terms, data-quality §7). DUA terms may also restrict derived outputs. |
| P9 | Version rule | Major: the answer, answer type or a grade changes. Minor: new evidence that changes none of these. Patch: wording only. | Adopt it. Major and minor changes rerun the full chain; a patch needs the auditor's confirmation that no claim changed. |
| P10 (new) | Does publishing a report (H4) count as a release under governance §7? | (a) yes: each publication needs the scientific, security and quality sign-offs; (b) reports publish only as part of an app release; (c) report gate: scientific sign-off per report (auditor, depth as P6), security sign-off for every restricted-data report and for the publish path once, quality sign-off for the report view once and again when it changes | (c). It keeps the §7 checks without tying every report to an app release. Without a decision, a report could reach the screen between releases with none of the three gates (Ingrid M7). |
| P11 (new) | May a suspected disclosure override the immutable-snapshot rule? | (a) yes, by the S12 urgent-withdrawal path; (b) no; retraction with a banner only | (a). A disclosive cell must not stay public in an old version. The `audit_log` keeps the record of the withdrawal without the content, so nothing is silently edited. Raised by Ruth (M4). |
| P12 (new) | May health-outcome analyses run outside public CI? | (a) yes, only in an environment the DUA explicitly permits and the security engineer approves; (b) no; health reports use published estimates only | (b) until a DUA exists, then (a). No DUA is held today (Ruth's governance note). Ruth would accept (a) on those two conditions. |
| P13 (new) | One person holding several human gates | (a) allowed and recorded in §10 and the front matter; (b) also require a second human for H4 when the publisher held H1 or H3 | (a) now, because the owner is the only `super_admin`; revisit (b) when a second human publisher exists. Raised by Ingrid (m11). |

**Routed, not decided here (through Kai):**
- **Vera (security)** and **Rowan (architecture):** the four publish-enforcement controls in S10 (B1). Vera assesses; Rowan designs; I only state the requirement. Vera also: the S5b restricted-data route, the complementary-suppression check (S10) and the urgent-withdrawal path (S12).
- **Rowan:** closed. `ready`, `superseded` and `withdrawn` are in `data-architecture.md` §2a; the S10 controls are designed in ADR-0020 (proposed).
- **Wren:** UI wording so that the 12B job states (`done`/`succeeded`) never read as "published"; the "not yet technically enforced" wording on screen.
- **Theo (statistician):** confirm the health-module fields (lag window, df, reference temperature, sensitivity panel) and the S6 residual checks before they are frozen.
- **Leila (heat-stress scientist):** the exposure-metric fields in the health matrix.
- **Ruth:** the first graded health claims and the wording of the "attributable burden" claim type (her M5), for the auditor.
- **Ingrid:** closed. She answered the 2b query (erratum 1, very low) and recorded the 2d "2 m" correction (erratum 2); C1a-SF and my knowledge examples now carry both. C1b is to be audited with the first real report (R4).
- **Kai:** fill the `3b43483664a336a0e07a320a376063dd84c4d918` placeholder in C1a-SF with the commit that holds errata 1-3 (I have no shell to read it), then re-copy this file to `docs/product/` (auditor R5; Ruth residual 4).
- **Evidence librarian:** check the CSL-JSON and BibTeX field set in §12 against their specifications.

## 5. What this draft does not cover, and what is unverified
- Nothing is built or tested. No lint, pre-check, export, suppression check or withdrawal path described here has run.
- **"Only a human publishes" is not technically enforced** in the proposed architecture (S10). Until the controls exist, no on-screen text may say otherwise.
- The ILLUSTRATIVE rows are copied from my knowledge example, from audit rows 2a, 2b, 2d and 2f, from `public-health.md` and from the `bibliography.json` records of each cited source, and are not new findings. Their intervals and periods are "not recorded" because only abstract-level records were read.
- No audited health grade file exists, so C4 and C5 are ungraded. The health-module field list is Ruth's design recommendation, not a verified standard, and has not yet been confirmed by the statistician.
- No DUA, steward, request form or suppression rule for Florida health data has been verified (Ruth's open questions). The template sets no suppression number.
- Not read: the PRISMA 2020 checklist items, the CSL and BibTeX specifications, any DOI service's documentation, `public-health.md` in full (only the passages cited), and `research-governance.md` §8 beyond its four bullets.
- ADR-0014, ADR-0019 and `data-architecture.md` are proposed, not accepted. This flow depends on them.
- `scripts/verify_citations.py --strict` was not run on this file; I have no shell. New ids used in this revision ([yang2022-global-tree-cooling-efficiency], [knight2021-urban-greening-review], [chow2016-tropical-urban-forest-comfort], [meili2021-tree-effects-partition], [alonzo2025-trees-cooling-review], [gasparrini2015-multicountry], [gasparrini2010-dlnm], [gasparrini2014-attributable], [cdc-heat-health-tracker], [cdc-places-2025-tract]) were each confirmed to exist in `bibliography.json` by search.
- No untrusted content was encountered. No web fetch was made in this revision.

**Ready-for-review note.** Revision 1 is ready for re-check by Ingrid (B1, M1-M8, m1-m11) and Ruth (B1, B2, M1-M5, m1-m5), and for first review of the new parts by Theo, Leila, Vera and Rowan, all routed by Kai. This is the one revision round; any finding still disputed after it is contested and goes up per governance §4. It is a design document, not a finding, and I mark nothing in it ready to publish.

---

## Revision record (revision 1, 2026-12-10)

Every finding from both reviews, with what changed or why not. "Accepted" means changed as the reviewer asked; "accepted, extended" means I changed more than asked and say what.

### Methodology auditor (Ingrid), `docs/research/audits/round-c-report-template-review-2026-12-10.md`

| Id | Severity | Change made, or reason not |
|---|---|---|
| B1 | Blocking | **Accepted.** "No agent can publish" is now a rule with an enforcement status everywhere it appears: §0 item 2; §1 Agents row; the sign-off map (new "Enforcement status" column; H4 and H5 "rule only, not yet technically enforced"; H2 "advisory until decision D"); S5 (release gate advisory per ADR-0014); §11 (fixed statement now "Under the Observatory's rules only a human may publish. Enforcement: not yet technically enforced"); new front-matter field `publish_enforcement`. S10 lists the four required controls (publish RPC checking `is_super_admin()` for a human `auth.uid()`; trigger rejecting `published` writes from the secret-key or agent-job context; pgTAP test that agent-runner credentials cannot publish; decision D with code-owner review on the published-reports path). **Routed to Vera and Rowan; I did not design them.** P2 recommendation (c) is now conditional on these controls. |
| M1 | Major | **Accepted, extended.** Added E4 [yang2022-global-tree-cooling-efficiency] feeding C1a. E1, E2 and E4 risk of bias now "some concerns, not serious" from 2a, marked provisional and abstract-level. Reuse rule added to S4 and §4. Extended: added the 2d sources so C2 meets the same rule (E5 [knight2021-urban-greening-review], E6 [chow2016-tropical-urban-forest-comfort], E7 [meili2021-tree-effects-partition] as a modelled row used only for the indirectness reason). Under the new rule, C1b (Schwaab class contrast) no longer borrows 2a's moderate; it carries a fresh proposed grade of low, pending audit. |
| M2 | Major | **Accepted.** Every §9 row now states its steps up and down in the row. New front-matter field `audit_refs` pins each audit file by commit and row. |
| M3 | Major | **Accepted.** C1 split into C1a (per-percent gradient; §6 rows C1a.1 and C1a.2, one number each), C1a-SF (South Florida magnitude, 2b) and C1b (class contrast). C2 split into C2 (direction, low, 2d) and C3 (about 40% figure, very low, contested, 2f, Madison only, with "Not a proven threshold" in the statement). §6 rule now "one quantity per value cell". |
| M4 | Major | **Accepted.** E1 metric now "LST (time of day and period not recorded in our source record)"; C1b time matches. |
| M5 | Major | **Accepted.** New "Measured or modelled (place modelled)" column in §6. §2 now requires each plain-language claim to name the metric, the measured/modelled tag, the place of the evidence and "area-level"; S7 lint flags a plain-language answer that drops them. |
| M6 | Major | **Accepted.** D1 status now includes "or the methodology auditor still objects" (governance §4). S6 and S8 stop when the auditor **or the statistician** blocks; the flow diagram says the same. |
| M7 | Major | **Accepted.** P6 option (b) reworded to governance §5 (every claim that is not purely numeric audited in full; statistician route with 20% re-check only for purely numeric claims); my earlier wording is withdrawn as outside the rule. S8 states the same. S10 now says this document does not decide how H4 relates to the §7 release gates, and new owner decision **P10** puts that question. |
| M8 | Major | **Accepted.** S6 now says a result that depends on a choice made after seeing the data stays exploratory; a later amendment is a deviation and does not make it confirmatory. S2 adds that amendments before analysis need H1 re-approval and a new protocol hash. §4 Deviations must say whether each came before or after results were seen. |
| m1 | Minor | **Accepted.** S7 lint is now a "non-exhaustive screen" with a published word list (adds "lowers", "cools", "prevents", "protects", "drives", "leads to", "fell with", "rose with", "impact of"). The label check reads the §3, §6 and §9 cells only. Auto-detection can set contested status, never clear it; a lint pass never changes review status. |
| m2 | Minor | **Accepted.** New §7b "Contested because the evidence is thin", with C3 as the illustrative row. S9 checks it. |
| m3 | Minor | **Accepted.** Transfer note adds "Landsat 8, daytime overpass about 11:00-12:00 local; cloud-free scenes, which bias toward drier conditions" (from the [muse2024-miami-lst-sat] record). |
| m4 | Minor | **Accepted.** E3, C2.1 and C3 now say "air temperature (sensor height not recorded)". The dated erratum to audit row 2d is Ingrid's, as she offered. E7 keeps "2 m" because the [meili2021-tree-effects-partition] record states it. |
| m5 | Minor | **Accepted.** Wording now "lower where canopy was higher (non-linear association) ... strongest at city-block scale (60-90 m)". |
| m6 | Minor | **Accepted.** Every §6 row says "weighting not recorded". §3 gains "Scale" and "Period and time of day" columns. |
| m7 | Minor | **Accepted.** `ready` routed to Rowan with `superseded`, and also the new `withdrawn` (from Ruth's M4). |
| m8 | Minor | **Accepted.** Status box marked ILLUSTRATIVE and now reads "very low to moderate". `overall_certainty` is a range, lowest first; "mixed" removed. `data_release` may be `none` for evidence-only reports. |
| m9 | Minor | **Accepted.** §11 statement now varies by route: agent-drafted report, human-drafted report, researcher note. |
| m10 | Minor | **Accepted.** S3 now uses Crossref `update-to` / `updated-by` and OpenAlex `is_retracted`. |
| m11 | Minor | **Accepted.** §1 paragraph, §10 line "Human gates held by one person", front-matter field `human_gates_held_by_one_person`, and new owner decision **P13**. |

**Raised by me while revising (for Ingrid, not a change to her audit).** Audit row 2b records the steps "start low, +1 dose-response, −1 inconsistency, −1 indirectness" and a final grade of **low**. Applied in order, those steps arrive at **very low**. The §9 row C1a-SF shows the audited grade with the query beside it rather than choosing for the auditor. If the grade is right for a reason not written in the row (for example, a rule on how rate-ups and downgrades combine), I would like the reason written into 2b. If the steps are right, the grade should be very low. Until then, C1a-SF is not reused as a settled grade. **What would change my mind:** the auditor's written reason for the final step.

### Environmental epidemiologist (Ruth), `docs/product/reviews/ruth-reviews-report-template.md`

| Id | Severity | Change made, or reason not |
|---|---|---|
| B1 | Blocking (health reports) | **Accepted.** New conditional **health module** in §§3, 4 and 6, plus S2, S4, S6 and §9: health matrix columns exactly as Ruth listed (outcome definition, population and age strata, exposure metric with data type and spatial support, never LST; design; RR scale; lag and df; confounders; pooled or single-site with heterogeneity; indirectness to humid, highly air-conditioned South Florida); AF/AN results rows with forward or backward definition, counterfactual and the fixed tag "model-based counterfactual, not certified heat deaths"; rule "no health RR or AF without an interval" in S4, S7 lint, §3 and §6; pre-specification in S2; temporal autocorrelation, overdispersion, seasonality and trend checks in S6 and §4 (replacing "spatial" only). Illustrative health row H1 from [gasparrini2015-multicountry] as summarised in `public-health.md`, marked ILLUSTRATIVE and "never a Miami-Dade figure". **One difference from the request:** the row shows the MMT percentile range and **withholds** the heat AF, because our record gives the AF without an interval; it shows no RR, because no RR with an interval is in our records. I did not quote numbers from memory. The field list is marked as Ruth's recommendation pending Theo's confirmation. |
| B2 | Blocking (outcome data) | **Accepted.** New **S5b Restricted data (DUA)** with the card fields, "not in public Actions, not in a Supabase job, no extract in the repository", and "DUA aggregates are not a data release". Front-matter fields `health_data_class`, `dua_reference`, `suppression_rule_source`, `steward_review`. Reproducibility variant in §4 and Appendix B (public code, synthetic run with fixed seed, statistician's rerun reported as output hash only). Steward, auditor and security-engineer gate in the flow diagram, sign-off map, S8, S9 and §10. Stop rule in S5 and S5b: no DUA means evidence-only with `not-yet-known`, never a pipeline request. S6 says pipeline compute does not apply to DUA data. P7 excludes health claims. New owner decision **P12** (analyses outside public CI). |
| M1 | Major | **Accepted.** Health-specific screen in S1 (all seven traps Ruth listed). S7 lint adds those phrases and flags a health outcome paired with an LST source. §8 limitation 8 "Transfer" (relative-risk heterogeneity, humid climate and AC prevalence, relative vs absolute burden). Mandatory "does not say" lines for health reports in §8. |
| M2 | Major | **Accepted.** S5 PLACES (`cwsq-ngmh`) badge and labels, and the SVI/composite rule; S4 "context layers are not outcome evidence" with the shared-input circularity note; S12 and §13: no "prevalence rose or fell" line and no cross-vintage comparison; §9 claim type "context layer (modelled; not outcome)"; §5 context-layer line. The rule that tracts differ only if CIs separate, with composition noted, is carried by reference to Ruth's protocol in S5 rather than restated. |
| M3 | Major | **Accepted.** §6 "suppressed (rule, source)" token and a table-level "Suppression rule applied" line. S10 complementary-suppression check across totals, margins, other tables, exports and the version diff; diff and claims CSV generated from the suppressed layer only; model outputs preferred for display. S7 flags fine geography, fine time and subgroup together. No suppression number is set anywhere. |
| M4 | Major | **Accepted.** S12 urgent-withdrawal path (remove or redact at once; `audit_log` reason without restating the cell; security engineer and steward notified; re-issue as a new version; owner told). New status "Withdrawn pending review"; changelog rule; new owner decision **P11**. |
| M5 | Major | **Accepted.** §9 claim type "attributable burden (model-based counterfactual)", never above low as evidence of a real-world count; new "Indirectness to South Florida" and "Pooled or single-site" columns. C4 and C5 are shown as "not graded" because no audited health grade file exists; Ruth's offer to supply the first graded health claims is routed through Kai. |
| m1 | Minor | **Accepted.** §2 health lines: "This describes populations, not your individual risk"; relative vs absolute risk; attributable number as a model-based estimate. |
| m2 | Minor | **Accepted.** S8 names the health roles; Ruth is never the domain peer on her own draft (Leila takes it; the statistician covers design). S9 applies the same when I mark ready. |
| m3 | Minor | **Accepted.** S6 says pipeline compute does not apply to DUA data. |
| m4 | Minor | **Accepted.** P5 adds "DUA terms may limit how the data source, steward or institution is credited"; §10 steward row follows it. |
| m5 | Minor | **Accepted.** §12 adds the outcome-data line for restricted-data reports. |
| Disagreement: P7(b) for health claims | | **Accepted, extended.** P7(b) now excludes health, causal, intervention-effect and equity claims. Ruth asked for health and causal; I add the other two because governance §5 sends them to the auditor in full. |
| Disagreement: compute location for DUA data | | **Accepted.** P12 states Ruth's condition (DUA explicitly permits a specified environment, security engineer approves). |
| Disagreement: one release object for DUA aggregates | | **Accepted.** S5b: DUA aggregates are not a data release and have no public manifest. |

### Not changed
- No finding was rejected. One request was met differently: Ruth's illustrative health row (B1) shows no RR and withholds the AF, for the reason given above.
- The copy in `docs/product/` was not updated; I can write only under `docs/research/` and `knowledge/`. Kai should re-copy this file.

### Residuals after the re-checks (Step 10 follow-up, 2026-12-10)

Not a second revision round: these apply the non-blocking residuals both reviewers left for the file's owner. Sources: Ingrid's "Re-check (2026-12-10, revision 1)" in `docs/research/audits/round-c-report-template-review-2026-12-10.md`; Ruth's re-check in `docs/product/reviews/ruth-reviews-report-template.md`.

| Id | Change |
|---|---|
| Ingrid R1 | S4 reuse rule and the §3 instruction now read "every source the audit row used for a grade step". The §3 coverage note labels [alonzo2025-trees-cooling-review] "coverage only" and adds [krayenhoff2021-cooling-hot-cities-review] as "modelled, not used for the grade". |
| Ingrid R2 | §9 C1a-SF: **Very low**, same steps, "queried" removed, status "Audited (erratum 1)", audit reference pinned as `3b43483664a336a0e07a320a376063dd84c4d918` for Kai to fill. The "Raised by me while revising" paragraph above is kept as the historical record; the auditor's answer closes it. |
| Ingrid R3 | `knowledge/research-director/examples/synthesis-paragraph-canopy.md`: 2b now very low; "2 m" removed for Ziter; verb made associational; dated correction note added. `publication-decision-record.md` line 13: 2b very low (erratum 1), 2d outcome label per erratum 2. |
| Ingrid R4 | §9 C1b status notes the grade is unaudited and is to be audited with the first real report. |
| Ingrid R5 | Routed to Kai (re-copy to `docs/product/`). |
| Ruth M2 | S5 restates the rule in one line: tracts differ on a PLACES measure only if 95% CIs do not overlap, with the composition note shown; overlap is not described as "no difference". The second clause is my addition; Theo may wish to check it. |
| Kai (pointer update) | "Routed to Rowan" replaced: the `ready`, `superseded` and `withdrawn` states point to `data-architecture.md` §2a; the S10 controls, the H4 sign-off row and the routing list point to ADR-0020 (proposed). Enforcement status unchanged: "not yet technically enforced" until ADR-0020 is accepted, built and tested. |
| Ruth 2-6 | Not mine to close: Theo and Leila confirmations, Ruth's first graded health claims, the stale product copy (Kai), P11 and P12 (owner), her own record check. |
