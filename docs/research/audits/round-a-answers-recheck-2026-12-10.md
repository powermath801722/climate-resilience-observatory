# Round A answers: re-check after one author revision (D20), 2026-12-10

| Field | Value |
|---|---|
| Reviewer | Ingrid, methodology auditor (independent) |
| Date | 2026-12-10 |
| Task | Step 10 follow-up, design-review D20 |
| Files re-checked | The six answers in `docs/research/interviews/round-a/`: climatologist.md, remote-sensing-specialist.md, environmental-justice-researcher.md, environmental-epidemiologist.md, statistician.md, research-director-ac-grade.md |
| Against | My six challenges `docs/research/audits/round-a-challenge-2026-12-10-*.md` |
| Rules | `docs/research/scientific-uncertainty.md` §1-6; `docs/research-governance.md` §2, §4, §6 |
| Sample and seed | None. Each revised answer was read in full; no release-gate sample was drawn. |

## Method and scope

- I read each answer in full and its Revision record. For every blocking and major finding I checked that the changed text is actually in the body, not only claimed in the record.
- I spot-checked new or newly attributed citations against `bibliography.json`. All of these exist, and the attributed wording matches `x-findings` or `x-limitations`: usgs-landsat-c2-qa-bands, montanaro2014-tirs-stray-light, schwaab2021-urban-trees-lst, alonzo2025-trees-cooling-review (115 studies), hsu2021-suhi-disparities (all but 6 of 175), benz2021-surface-heat-race-class (76% and 71% of 1,056 counties), skarha2021-irma-nursing-homes-power (OR 1.25, 1.05-1.48), uejio2024-miami-dade-heat-action-plan (full list including Indigenous residents), zuzak2022-nri, fema-nri-dataverse-v1190, liu2022-cardiovascular (RR 1.021, 1.020-1.023; I2 up to 98.9%; tropical climates). The following exist; I checked their existence only: lo2023-optimal-heat-metric, armstrong2019-humidity-mortality, baldwin2023-humidity-debate, guo2024-hongkong-hot-nights, zeger2000-exposure-measurement-error, gasparrini2014-attributable, tobias2024-casecrossover, lu2006-casecrossover, census-ahs, eia-recs, aaronson2021-holc-maps-effects and fishback2024-fha-redlining.
- I checked the statistician's new synthetic numbers against the saved outputs:
  - `heat_income_gap_synthetic_output.txt`: 3.28 and 3.43 K; 2.73 K; 2.11-2.68 K; 0.030, -0.495 and -0.518.
  - `ej_suppression_demo_output.txt`: 0.708 and 0.050.
  - All match.
- I checked the cross-references the revisions rely on:
  - the climatologist's open-questions item 7;
  - ADR-0014 item 8 (CRS);
  - my Wave 3 concession recorded in `round-a-design-review-audit-2026-12-10.md`, line 242;
  - `literature-review.md` line 82 (D1 pending).
- **Not checked:**
  - I reran no script (I have no shell).
  - I fetched no external page.
  - The statistician's routed answers (a)-(e) and the EJ section 7 proposal are new material outside my challenges. I read them for claim-rule breaches only; they are not fully audited here.

## Verdicts

| Answer | Blocking resolved? | Majors | Verdict |
|---|---|---|---|
| Climatologist | B1 yes | M1-M7 all accepted and present in body | **Accept with residuals** |
| Remote-sensing specialist | none raised | M1-M8 accepted; M3 "defaults" note is within my proposed fix (rank separately; buffer as sensitivity), not a dispute | **Accept with residuals** |
| Environmental justice researcher | none raised | M1 accepted in part (demo withdrawn as evidence on suppression, which was one of my two options); M2-M8 accepted | **Accept with residuals** |
| Environmental epidemiologist | B1 yes (603 relabelled; county "~600" kept separate; display gated on full methods and statistician check) | N1-N8 accepted | **Accept with residuals** |
| Statistician | B1 yes; B2 yes | M1-M8 accepted; M2 null-gap and population-correlated DGPs deferred to V21 | **Accept with residuals** |
| Research director (AC grade) | B1 yes (hedged and cited; three wordings routed under D1) | M1-M5 accepted | **Accept with residuals** |

No answer remains blocked.

## Disputes after one revision, and why none is contested

Under governance §4 an item becomes contested when it is still disputed after one revision. In each of the four partial disagreements below, I accept the author's stated reason, so no dispute remains.

1. **EJ m6 (Harvard tracker URLs kept).** The author removed the lawsuit detail and the dates. The URLs are marked "unread leads, not evidence" and kept for the librarian. I accept this. Condition: the design review and the app must not cite them.
2. **Epidemiologist N12 (Gronlund cited for ozone and holidays).** She read the abstract, so governance §6 ("text actually read") is met. She also disclosed that our record lacks it and dropped PM2.5. I accept this. Residual: the librarian extends the record.
3. **Epidemiologist N14 (grades deferred).** My finding asked only for a carry-forward, so there was no real dispute.
4. **Remote-sensing M3 defaults.** Her choice is one of the options I offered.

## Residuals (carry forward; none blocks the design review)

**Climatologist**
- C-r1. The model day boundary, scenario, forcing and Open-Meteo processing are unverified. This needs a web-enabled session with open-meteo.com allowed.
- C-r2. The WMO normals statements are not yet in the bibliography (librarian).
- C-r3. The CMIP6 sidecar licence template needs fixing (data-pipeline engineer).
- C-r4. The trend method awaits Theo.

**Remote-sensing specialist**
- RS-r1. Three statements are still cited to [usgs-landsat-c2-st-page]: "no night ST", the vegetation-change warning, and "`qa` built partly from distance to cloud". The record's `x-findings` does not contain them. They do not trace until the librarian extends the record (her owner decision 4). They must not reach a screen before then.
- RS-r2. The "Round B decision" on CRS is settled in ADR-0014 item 8. `scientific-design-review.md` DG-15 still routes the same question to the owner (D15d). Kai and Miriam should reconcile the two.
- RS-r3. The thresholds (`qa`, `cdist`, land-change and water-edge screens, and the agreement criterion X) are open.

**Environmental justice researcher**
- EJ-r1. The demonstration of a whole-index suppression policy on a share-dependent error model is still to come. The statistician's `ej_suppression_demo.py` supplies the error model only. V11 on real ACS tracts comes first.
- EJ-r2. The weight bounds in section 3 are a value proposal for the owner (decision 6), not evidence.
- EJ-r3. The FEMA NRI text in section 7.3 is conditional on reading [fema-nri-techdoc].

**Environmental epidemiologist**
- EP-r1. The display label for the 603 figure should add "heat metric not named in the text we hold". It should also add "practice report with a county-affiliated co-author; not an independent evaluation", which is in the record's `x-limitations`. Display is already gated, so this is minor.
- EP-r2. Intervals read from Europe PMC abstracts are not in our records. The librarian adds them before any screen use.
- EP-r3. Section 5 item 2 gives area-level AC as "low certainty" but omits "contested (other climates)". The research director's answer and the design review do apply that label.
- EP-r4. Several items wait on others: the Amara provenance check of "~600"; the CDC FAQ record; the liu2022 erratum; the `public-health.md` "0-3 days" correction.

**Statistician**
- ST-r1. Still to do (V18 and V21):
  - source the block bootstrap and Conley-type standard errors;
  - run the null-gap and population-correlated DGPs;
  - test coverage on irregular, county-stratified geometry.
- ST-r2. The PySAL cross-check and the DAGitty parse are not done.
- ST-r3. The AS-15 derivation is the author's reasoning, with no published proof. I traced it by hand and found it valid in expectation under the stated conditions, but that is not verification.

**Research director (AC grade)**
- RD-r1. Several tasks are outstanding:
  - librarian tasks V18d, V18e and V18f (Bouchama full text, "working" and intervals; the GRADE 9 rigour wording);
  - the statistician's check of the E-values and the use of the odds ratio as a risk ratio (V25).
- RD-r2. My own intervention-grades audit still needs the amendments I disclosed: rows 1a and 1b contested, the measurement domain, "temperate cities", and the ROBINS-E caveat. Kai should schedule this.
- RD-r3. Owner decision D1 (grade, plus the choice among three wordings) and two proposed claim-rule changes (§2 combining rule; §3 "AC strongly protects").

## Decisions for the owner raised by this re-check

- D15d versus ADR-0014: which one governs the CRS for zonal statistics (RS-r2).
- No new contested items.
- All earlier owner decisions stand as listed in the answers and in `scientific-design-review.md`.
