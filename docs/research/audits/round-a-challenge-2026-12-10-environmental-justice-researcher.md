# Round A challenge: environmental justice researcher (Imani)

| Field | Value |
|---|---|
| Reviewer | Ingrid, methodology auditor (independent) |
| Date | 2026-12-10 |
| Task | W1-T3, Wave 1 of `docs/plans/2026-12-10-round-a-synthesis.md` (Step 10, Round A synthesis) |
| File reviewed | `docs/research/interviews/round-a/environmental-justice-researcher.md` (237 lines) |
| Supporting artefacts found | `knowledge/environmental-justice-researcher/examples/index_weighting_rank_sensitivity.py` and `.output.txt`; `knowledge/environmental-justice-researcher/methods/01-index-sensitivity-protocol.md`; `knowledge/environmental-justice-researcher/docs/02-acs-margins-of-error.md` |
| Rules applied | `docs/research/scientific-uncertainty.md` sections 1-6; `docs/research-governance.md` sections 2-6; `docs/research/data-quality-and-provenance.md` sections 1, 4-7 |
| Independence | I did not read the other five Round A answers or any parallel challenge. One grep hit listed file names only. |

## Scope

**Checked in full**

- Every one of the 27 `[source-id]`s in the answer. All 27 exist in `bibliography.json`.
- Every attributed finding against the record's `x-findings` and `x-limitations`. Where the evidence register held the same finding, I compared that row as well.
- The answer against claim-rules sections 1, 2 and 4, line by line, including the tract-card template and the "words that stay off the screen" list.
- The EJScreen/CEJST section against governance section 6 and data-quality sections 1, 5 and 7.
- Project-doc cross-references:
  - `dataset-inventory.md`: PLACES 698 + 415 + 364 tracts; canopy caveat; NRI Heat Wave caveat; PEDP vintage.
  - `research-gaps.md`: Tier 1 gap 4; Tier 2 AC.
- The synthetic demonstration:
  - All 13 numbers in the answer's two demo tables match the saved output `index_weighting_rank_sensitivity.output.txt` exactly: 7/10, 0.911, 4.5 and 22, 4, 13, 109 + 9 of 480, 9/10, and the four SYN rows.
  - I read the script's logic in full.

**Sampled**

- Intervention grades: the answer makes no intervention-effect claim, so `intervention-grades-2026-12-10.md` did not apply.

**Not checked**

- **The demo was not rerun.** I have no shell. "The script reproduces its saved output" is unverified. The statistician should rerun it from a clean checkout.
- **Reid et al. 2009 full text.** `ehp.niehs.nih.gov` did not resolve: it is outside this session's network allow-list. Finding M8 therefore rests on the bibliography record and the evidence register.
- **EDGI EJScreen page spot-check.** `envirodatagov.org` did not resolve. I relied on the record's `x-verified: url` status. No fetched content was received, so there was no prompt injection to report.
- The Harvard tracker and Sierra Club v. EPA leads (the answer also did not read them).
- ACS variable IDs, HOLC coverage, and the TIGER tract count.

## Blocking findings

None.

- No statement in the answer is on the MAY NOT list (scientific-uncertainty section 4).
- LST is never presented as air temperature.
- No individual inference is drawn.
- Redlining is handled as a marker, not a cause.
- The tract card carries "Not a probability of harm. Not a statement about any resident."
- Every demo number is traceable to a saved output.

## Non-blocking findings

### Major

**M1. The suppression demonstration rests on an unrealistic error model, and its "handled" rebuild contradicts the author's own method note.**

- **Location:** demo table lines 121-122 ("109 + 9 of 480"; "Top-10 overlap if those cells are suppressed: 9 of 10"); rule 6, line 162. Script lines 84-90 and 158.
- **Problem 1: the error model makes suppression random.**
  - The script sets every synthetic MOE proportional to its estimate (`moe = est * rel_moe * U(0.7, 1.3)`).
  - Each indicator's CV is therefore independent of the tract's value, so suppression falls at random with respect to level.
  - On real ACS proportions the standard error does not scale with the estimate, so CV falls as the share rises. Real CV > 40% suppression would remove mostly low-share tracts.
  - That is the auditor's reasoning from CV = SE / estimate. The statistician should confirm it on real tracts.
- **Problem 2: the rebuild distorts ranks.**
  - The rebuild ranks each indicator only among tracts that survive suppression, then averages each tract's available ranks.
  - With level-dependent suppression, a tract with a high share can be re-ranked near zero among the high-share survivors.
  - Each tract's theme composition also changes.
  - The author's own `docs/02-acs-margins-of-error.md` section 3 warns against exactly this. `methods/01` step 4 requires one policy for all tracts: drop the indicator everywhere, aggregate geography, or flag the tract "low reliability".
- **Problem 3: the answer's summary hides what dropped out.**
  - "9 of 10" omits that all 60 mobile-home cells and 40 of 60 living-alone-65+ cells were suppressed (output lines 43-46).
  - Those are the heat-relevant small-group indicators the answer itself selects (line 44 expects "very high CVs") and says will "move the list most" (line 133).
- **Evidence:** script lines 89-90 and 158; output lines 40-48; `methods/01` step 4; `docs/02` section 3; data-quality section 5.
- **What would resolve it:**
  - Regenerate synthetic MOEs from a sampling model in which SE does not scale with the estimate, or state that the demo cannot speak to suppression.
  - Make the suppressed variant use one of the three whole-index policies in `methods/01`.
  - Report which indicators drop out alongside the overlap figure.
  - Name the policy-choice conflict (suppression versus the heat-relevant indicators) as an owner decision (see below).

**M2. A general claim not supported by the evidence offered.**

- **Location:** line 13: "Defensible weightings disagree most at the top of the list".
- **Problem:** this is stated as a general fact with no citation, and the demo does not test it.
  - In the demo, rank moves A to B inside the A top 10 are 0 to 5 places. The whole-list median is 4.5, and the maximum move (22, SYN-042) is outside the top 10 (output lines 13-22 and 32).
  - What the demo does show is narrower: two highly correlated rankings (Spearman 0.911) still swap 3 of the 10 tracts that cross a cut-off.
- **Evidence:** governance section 6 (findings only from text or analysis actually read); saved output.
- **What would resolve it:** reword to "Even highly correlated weightings change which tracts cross a top-k cut-off, which is where targeting decisions are made". Alternatively, add a rank-position analysis that tests "most at the top".

**M3. The rank-band rule contradicts the next rule.**

- **Location:** rule 2, line 158 ("Tracts whose intervals overlap are grouped") versus rule 7, line 163 ("Overlapping confidence intervals are not a valid test").
- **Problem:** the main on-screen classification is defined by a criterion the answer itself, citing the Census handbook chapter 7, says is invalid.
- **Evidence:** answer lines 158 and 163; `knowledge/environmental-justice-researcher/docs/02-acs-margins-of-error.md` section 1 ("Comparing two estimates").
- **What would resolve it:**
  - Define rank bands from the simulated rank distribution (for example each tract's 90% rank interval across draws), labelled descriptive rather than a test.
  - If any pairwise ordering is shown, use the handbook's z-test with multiplicity control across the tract family.

**M4. The top-k stability metric is biased for top tracts and reads like a probability.**

- **Location:** line 14; tract card line 149 ("Stays in top 10% in xx% of 2,000 survey-error draws"); rule 5, line 161.
- **Problem 1: the resampling is centred on the observed values.**
  - The Monte Carlo resamples around the observed estimates.
  - Tracts observed at the top are partly there because of favourable sampling error. Resampling around those values does not remove that, so stability for top tracts is likely overstated.
  - This is selection on noisy extremes; it is auditor reasoning, for the statistician to confirm or refute.
- **Problem 2: the display invites a probability reading.**
  - A "xx% of draws" badge will be read as the probability that the tract is truly in the top 10%. It is not.
  - This is close to the section 4 trap of reading an index as a probability.
- **Problem 3: rule 5 omits the clipping.**
  - Rule 5 omits the [0, 100] clipping used in the script and in `methods/01` step 7.
  - Normal draws for small proportions with large MOEs pile mass at 0.
- **Evidence:** scientific-uncertainty section 4 (composite index as probability); statistical-analysis skill (interpretable uncertainty); script lines 149-155.
- **What would resolve it:**
  - Label the badge "sensitivity to survey error (resampled around published estimates); not a probability".
  - Have the statistician decide whether a shrinkage or other bias-aware approach is needed for top-k membership.
  - State the clipping and the small-proportion limitation in rule 5.

**M5. The "robust core" depends on an unspecified weight space.**

- **Location:** lines 93 (view F, "random weight sweep (several thousand weight vectors)"), 96-100, and 202.
- **Problem:** "High under every tested weighting" is the answer to the expected funding-list request (line 202), but its membership depends on choices the answer does not specify:
  - the bounds of the weight sweep;
  - the distribution the weights are drawn from.
- **Why it matters:**
  - A sweep that admits near-zero weight on any theme will shrink the core towards empty.
  - A narrow sweep will reproduce the base list.
  - Either result could be presented as robust.
- **Evidence:** NASEM's recommended process puts objectives and concept definitions first and includes robustness assessment [nasem2024-ej-geospatial-tools]. The answer itself says weights are a value choice (owner decision 1).
- **What would resolve it:**
  - Pre-specify the admissible weight bounds and the sampling distribution before seeing real results.
  - Record them as a value choice for the owner.
  - Report core size as a function of bound width.
  - Specify tie handling at the cut-off. The demo has a tie at rank 6, which shows ties occur.

**M6. The LST layer and the main equity output are named "exposure".**

- **Location:** lines 11 and 23 ("surface-heat exposure proxy"; "exposure proxy"); line 62 ("population-weighted exposure comparison by group").
- **Problem:** the metric is daytime summer LST.
  - The binding rule is that summer LST is not significantly related to air temperature in Miami-Dade. LST's validity as a proxy for people's heat exposure is therefore unestablished locally.
  - Calling the main equity output an "exposure comparison" invites the forbidden reading: an LST map as the air temperature residents experience.
  - The answer guards the card (line 145), but not the layer and output names that will become map titles.
- **Evidence:** scientific-uncertainty section 2 (LST row: "Always name LST") and section 4 (third bullet); [hsu2021-suhi-disparities] and [benz2021-surface-heat-race-class] limitations ("LST not air temperature").
- **What would resolve it:**
  - Title the layer and the group comparison by metric, for example "Summer daytime land surface temperature (LST) by group".
  - Reserve "exposure" for when an air-temperature or heat-index layer exists.
  - Carry an LST-versus-air-temperature validation item (below).

**M7. The primary equity output has no estimand or interval method.**

- **Location:** line 62 ("population-weighted exposure comparison by group, with intervals").
- **Problem:** this is the answer's main equity deliverable, yet none of the following is specified:
  - the contrast (difference in population-weighted mean LST, ratio, or distributional comparison);
  - the reference group;
  - which uncertainties enter the interval: ACS MOEs on group counts, within-tract LST spread (SD and P90 are computed at line 37), retrieval error, and spatial dependence between tracts.
- **Two local complications:**
  - Retrieval bias common to all tracts largely cancels in a between-group difference, but urban error is not quantified [malakar2018-landsat-lst].
  - In the pilot counties the conventional "minority" groups may be local majorities.
- **Evidence:** statistical-analysis skill step 1 and the "Write results" step; causal-inference skill step 1 (state the estimand); data-quality section 6 (spatial autocorrelation note).
- **What would resolve it:**
  - Write the estimand in one sentence.
  - Name the reference group and say why.
  - Specify the interval method with the statistician, including how spatial dependence is handled.
  - Add an income-stratified comparison alongside, as in [benz2021-surface-heat-race-class].

**M8. Findings attributed to sources go beyond their records.**

- **Location and problem**, one per citation:
  - **Line 53 and line 204, Reid [reid2009-heat-vulnerability-mapping].**
    - The answer says: "rated the Southeast least vulnerable, largely because AC prevalence is high", and "Reid's finding that AC masks Southeast vulnerability".
    - The record says only that the Southeast scored lowest and that AC prevalence was one of four factors.
    - Register row `south-florida-case-study-022` (abstract) says "partly reflecting AC prevalence". Row `environmental-justice-015` gives no reason.
    - "Masks" is the project's interpretation (`environmental-justice.md` line 20, in parentheses), not Reid's finding.
    - This attribution supports owner decision 4.
  - **Line 91, Conlon [conlon2020-hvi-pca-critique].** "PCA weights encode variance, not harm" is not in the record. It is a general property of PCA, so it should not be attributed to Conlon.
  - **Line 193, Manware [manware2022-us-hvi-holc-cejst].** "Agreement between indices that share ACS inputs is not independent evidence" is not in the record. The project source for this point is data-quality section 6 ("shared-input circularity").
  - **Line 61, EDGI [edgi2025-cejst-removal].** "CEJST excluded race by design": the record says CEJST "does not include race". "By design" is an addition.
- **Evidence:** governance section 6 ("Findings are stated only from text actually read"). The audit procedure (`knowledge/methodology-auditor/methods/claim-audit-procedure.md`, step 2) requires checking each attribution against its bibliography record.
- **What would resolve it:**
  - For Reid: use the register wording ("partly reflecting AC prevalence"), or have the evidence librarian read the paper and update `x-findings` with a location.
  - Re-attribute the PCA and shared-input points to reasoning or project docs.
  - Change "by design" to "does not include race".
- **Note:** the same "largely because" wording also appears in `docs/research/risk-and-resilience.md` line 77 and in the author's `knowledge/environmental-justice-researcher/docs/01-composite-index-construction.md` line 79. That is a project-wide item for the evidence librarian, not this answer alone.

### Minor

**m1. The demo is not referenced by path.**

- **Location:** line 112.
- **Problem:** the answer gives the seed but not the script or the output file. A design-review reader cannot trace the numbers without searching.
- **Resolve:** cite `knowledge/environmental-justice-researcher/examples/index_weighting_rank_sensitivity.py` and its `.output.txt`.

**m2. Labels and record fidelity (scientific-uncertainty section 1).**

- **Line 37:** "RMSE about 2.2-2.3 K" drops "(Landsat 5/7)". The layer uses Landsat 8/9, and the section 1 example keeps the qualifier [malakar2018-landsat-lst].
- **Line 40:** the time label "summers 1950-2020" is missing. "Night-time" is daily-minimum heat index and WBGT, and "coastal southern" should read "coastal central/southern" [mcallister2022-florida-summer-heat-stress].
- **Line 59:** "LST" should read "LST during extreme summer surface-heat events" [benz2021-surface-heat-race-class].

**m3. Causal and superlative wording.**

- **Line 38:** "proximate physical drivers". The record's limitations say "descriptive, not causal" [benz2021-surface-heat-race-class]. Use "associated mainly with".
- **Line 40:** "the burden that matters most in this climate" is not supported by any cited health evidence.
- **Line 53:** "exactly the variables that matter most" is likewise unsupported.
- **Resolve:** use "a burden the daytime layer does not capture" and "variables the cited evidence identifies as important".

**m4. Selective attribution.**

- **Location:** line 46.
- **Problem:** the Uejio list omits "Indigenous residents", which the record includes [uejio2024-miami-dade-heat-action-plan]. The omission matters because race and ethnicity are placed outside the index.
- **Resolve:** give the full list.

**m5. Archive labelling.**

- **Line 180 says "(read 2026-12-10)" for the PEDP items**, but the answer also says screening-tools.com did not resolve. The author read the bibliography records, not the pages. Say so.
- **Line 191's on-screen label "EJScreen v2.3 as archived"** conflicts with `dataset-inventory.md` line 245, where PEDP describes its copy as "v3.2022.3".
  - The version string must come from the archive's own metadata in the manifest.
  - The label must name which archive is shown: Dataverse [epa2024-ejscreen-dataverse] or PEDP [pedp2025-ejscreen-reconstruction].
- **"Spot-check at least one value against a Wayback snapshot"** is a weak provenance test. Compare a sample of values, and compare the Dataverse and PEDP copies with each other.

**m6. Unread leads in the text.**

- **Location:** lines 176-179.
- **What they are:** the Harvard tracker entries and the reported Sierra Club v. EPA dismissal, both dated "13 March 2026".
- **Assessment:** they are correctly labelled as unread and are not cited. They should still not travel into the design review. The coincident dates are a further reason for caution.

### What the answer gets right (for the record, not as approval)

- Exposure, vulnerability and context are kept as separate layers.
- The composite is optional and never a risk score.
- The CV 30/40% thresholds are labelled "Observatory convention" with the Census statement [census2020-acs-general-handbook].
- The AC and outage gap is stated, with a refusal to impute AC from income.
- Race and ethnicity are treated as a stratifier, with reasons and a stated condition for changing position.
- The EJ archive rules match governance section 6 and data-quality sections 1, 5 and 7: checksum, `archived-unofficial`, never current, 2010-to-2020 population allocation, temporal-mismatch flag.
- PLACES is kept beside the index because of shared-input circularity.
- Supervised indices are not "validated" on their training outcome.
- Tate 2012 and Spielman 2020 are correctly left uncited for findings.

## Points the research director must carry into the design review

**Agreed-method candidates (subject to the fixes above)**

1. Four separate layers: surface heat (LST), sensitivity, adaptive capacity, context. Side-by-side and bivariate views; no single risk ramp.
2. The index sensitivity protocol (`knowledge/environmental-justice-researcher/methods/01-index-sensitivity-protocol.md`) as the project protocol for any composite, amended for M1, M3, M4 and M5.
3. EJScreen and CEJST as badged, checksummed archived context only, never inputs, with a manifest in the repository and the data held elsewhere.
4. A population-weighted group comparison as an area statement, once M6 and M7 define its name, estimand and intervals.
5. A three-way classification (robust, contested, uncertain) in place of a ranked list, with pre-specified weight bounds.

**Assumptions to record explicitly**

- ACS errors are independent across indicators, and draws are Normal and clipped.
- LST is a surface-heat layer, not air temperature. Retrieval error is validated only at non-urban sites on Landsat 5/7.
- AC, energy burden and outage exposure are absent, so every index is incomplete on them.
- The 1,477 PLACES tract rows are unreconciled with TIGER.
- The ACS vintage is pinned by the data-pipeline-engineer from Census metadata. Confirm it is the latest 5-year release at build time.

**Validation items**

1. How summer LST relates to air temperature in the pilot counties (stations or sensors), before LST is used as anything more than surface heat.
2. The real-data pattern of CV against indicator level, before choosing the suppression policy (M1).
3. The index against local heat-health outcomes (research-gaps Tier 1 gap 4), with the epidemiologist, on held-out data.
4. Rerun the demo from a clean checkout and diff it against the saved output (statistician).
5. Remaining checks:
   - HOLC coverage of the pilot counties;
   - ACS table and variable IDs;
   - a Dataverse versus PEDP value and checksum comparison;
   - the Reid full text (M8).

**Owner decisions (the answer's five, plus three)**

1. Whether a composite is shown at all, and which weightings are the default (answer decision 1).
2. Race and ethnicity as a stratifier or as an index input (answer decision 2).
3. Block group as co-primary or as a sensitivity check (answer decision 3).
4. Whether to pursue AC and outage data (answer decision 4).
5. Where the public mirror of the index spec and manifest lives (answer decision 5).
6. **New:** the admissible weight bounds and distribution for the sweep that defines the "robust core" (M5). This is a value choice.
7. **New:** whether the CV > 40% display-suppression convention applies to index inputs, and if so which policy: drop the indicator everywhere, aggregate geography, or flag the tract. Each choice trades reliability against losing the heat-relevant small-group indicators (M1).
8. **New:** whether on-screen titles may use "exposure" for LST-based layers, or must name the metric (M6). My position: name the metric.

## Verdict

**Revise.** The framework is sound and its on-screen safeguards comply with the claim rules, but its suppression method, robust-core definition, rank-band rule, equity-output estimand and four source attributions must be fixed before the research director adopts it as the agreed method.

0 blocking, 8 major, 6 minor.
