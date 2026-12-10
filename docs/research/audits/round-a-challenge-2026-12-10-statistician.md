# Round A challenge: statistician (Theo)

- **Reviewer:** Ingrid, methodology auditor (independent)
- **Date:** 2026-12-10
- **Task:** W1-T5, Wave 1 of `docs/plans/2026-12-10-round-a-synthesis.md`
- **File reviewed:** `docs/research/interviews/round-a/statistician.md`, with its synthetic demonstration
  `analysis/round_a/heat_income_gap_synthetic.py`, its saved output `heat_income_gap_synthetic_output.txt`, and the
  imported `docs/research/samples/methods/morans_i_permutation_synthetic.py`
- **Rules applied:** `docs/research/scientific-uncertainty.md` (sections 1-6), `docs/research-governance.md` (sections 2-6),
  `docs/research/data-quality-and-provenance.md`, `docs/research/statistical-methods.md` (as an existing project doc
  for conflict checks)
- **Verdict:** **revise** (section 6)

## 1. Scope

**Checked in full:**

- Every sentence of the answer against the claim rules: five labels, the never-blur distinctions, the MAY NOT list and
  causal wording.
- All 33 `[source-id]`s exist in `docs/research/bibliography.json`. I opened the records behind every attributed finding
  and compared the answer's wording with `x-findings` and `x-limitations`. Records opened: muse2024-miami-lst-sat,
  benz2021-surface-heat-race-class, mcdonald2021-tree-cover-income, chakraborty2022-urban-humidity,
  schwarz2015-trees-grow-on-money, ziter2019-canopy-impervious, harduarmorano2016-florida-hri,
  khan2020-restricted-spatial-regression, hodges2010-spatial-confounding, dormann2007-spatial-autocorrelation-methods,
  tennant2020-dags-review, malakar2018-landsat-lst, clement2023-miami-hyperlocal, census2020-acs-general-handbook,
  cdc-places-2025-tract, zhang2014-mrp and wang2018-sae.
- The DAG, by hand: arrows, latent tags and the stated adjustment set for canopy -> LST.
- The synthetic script, line by line: the data-generating process (DGP), the estimators, and whether the code implements
  the estimands as written. I compared the saved output with the numbers quoted in the answer.
- Conflicts with `data-quality-and-provenance.md` and `statistical-methods.md`.

**Sampled:** for the remaining ids, which are cited only for a concept or a method name (robinson1950, greenland1989,
kwan2012, anselin1996, rey2021, riebler2016, diezroux2001, reich2021, bhaskaran2013, gasparrini2010, benjamini1995,
greenland2016, vanderweele2017, fotheringham1991, yang2022, hernan2004), I checked that the id exists and, where my
knowledge files describe the record, that the use matches it.

**Not checked:**

- I did not rerun the script; I have no shell. I rely on Kai's statement that the 2026-12-10 rerun exited 0 and
  reproduced the saved output byte for byte. That confirms reproducibility only.
- The arithmetic of the numbers in the saved output was not independently recomputed.
- No external sources were fetched. The CI citation check status was not re-read.
- **Independence note:** a `Grep` over `docs/research/*.md` incidentally returned single lines from two other Round A
  answers (`environmental-justice-researcher.md`, `remote-sensing-specialist.md`). I did not open those files and none
  of their content is used in this report.
- No embedded instructions (prompt injection) were found in any file read.

## 2. What the answer gets right

These parts should be kept, so that the findings below are read in proportion:

- It narrows the owner's question to LST and labels it clear-sky, late-morning and area-level. It states that LST is not
  air temperature and cites [muse2024-miami-lst-sat] correctly.
- It writes the estimands before any data are pulled, and it keeps people-weighted and place-weighted results apart.
- It refuses to read E4 as causal mediation.
- It refuses to estimate any heat-illness effect, and it identifies the PLACES circularity, which the record supports
  [cdc-places-2025-tract] [zhang2014-mrp].
- It does not claim that a spatial model fixes confounding, consistent with [hodges2010-spatial-confounding] and
  [khan2020-restricted-spatial-regression].
- LISA maps are optional and exploratory, with BH-FDR and enough permutations.
- It gives no multilevel model for three counties, and the sensitivity panel is pre-specified.
- It declines to compute an E-value on a continuous outcome until the method is sourced, which is correct use of
  [vanderweele2017-e-value].
- Missing evidence is listed rather than filled in.

## 3. Blocking findings

These must be resolved before the corresponding parts of the answer enter `scientific-design-review.md` as agreed methods.

### B1. "Pathways, not confounders" is an unsupported causal claim, contradicted by the answer's own DAG and "shown" by a DGP that assumes it

- **Location:**
  - section 1 item 4;
  - section 3 E;
  - section 3, synthetic demonstration, line 124 ("income influences 'LST' only through canopy, impervious cover and a
    shared 'coast' variable") and the table row "Adjusting for mediators changes the question";
  - the closing Summary ("A synthetic demonstration shows why ... adjusting for mediators shrank the slope from -2.51 to
    -0.38");
  - script docstring lines 19-26.
- **Problem:**
  1. **The claim is causal and unsupported.** The answer asserts as fact that "Canopy and impervious cover are *pathways*
     of the income gap, not confounders of it". That is a statement about South Florida's causal structure, and no
     evidence is offered for it.
  2. **The answer's own DAG contradicts it.** The DAG draws `Amen0 -> Inc`, `Amen0 -> C`, `Amen0 -> Imp`, `H -> Inc` and
     `H -> Imp`, and the "arrows that carry the argument" table says sorting "cannot be separated" in a cross-section.
     In that DAG, canopy and impervious cover are both mediators (`Inc -> C -> S`) and lie on back-door paths
     (`Inc <- Amen0 -> C -> S`, `Inc <- H -> Imp -> S`). They are therefore not purely pathways.
  3. **The demonstration assumes its conclusion.** The synthetic DGP leaves out `Amen0`, `H` and the direct `Inc -> S`
     arrow that the DAG draws. Canopy and impervious cover are generated only as functions of income plus noise. The
     -2.51 to -0.38 contrast is therefore true by construction. It illustrates what adjusting for a mediator does inside
     that DGP; it does not show that land cover is a mediator anywhere real.
  4. **Line 124 calls the shared cause a pathway.** It says income "influences" LST "through" the coast variable, but
     coast is a common cause (a confounder), not a pathway.
  5. **"Less biased" has no meaning for this estimand.** For a descriptive disparity, confounding bias is not defined.
- **Evidence and rule:**
  - scientific-uncertainty.md section 2 (association vs causation): structural causal claims need a design that
    supports them.
  - research-governance.md section 2: simulated results are never evidence of a real-world outcome.
  - The causal-inference skill, step 2: the DAG and the adjustment set must agree with the text.
- **What would resolve it:**
  1. Justify "no adjustment for canopy or impervious cover in E1 and E2" by the **definition of the estimand**: E1 and E2
     are unadjusted descriptive disparities whatever the causal structure. Do not justify it by a claim that land cover
     is a mediator.
  2. State that, under the answer's own DAG, canopy and impervious cover are both mediators and proxies of unmeasured
     confounders (`Amen0`, `H`). E4 is therefore uninterpretable as either "the part explained by land cover" or "the
     residual direct link".
  3. Reword line 124: "the whole income-LST association in this DGP runs through canopy, impervious cover and a shared
     cause (coast)".
  4. Add a second synthetic DGP with sorting (`Amen0 -> Inc` and `Amen0 -> C`) and a direct `Inc -> S` arrow. Show that
     the adjusted slope then moves for reasons the analyst cannot separate.
  5. Remove "shows why" from the Summary, or qualify it as "illustrates, under an assumed DGP".

### B2. The "primary interval for E1" (ACS MOE Monte Carlo) is not an interval for E1 as defined

- **Location:** section 3 D, "Measurement interval (the primary interval for E1)", first bullet. Also the table row "ACS-type
  error in income shrinks a fifth-based gap toward zero", and script section F.
- **Problem:**
  1. **E1 is defined on published estimates.** It groups tracts by "tract median household income (ACS 2020-2024
     5-year)", that is, by the published estimates. On that definition the grouping is fixed and income sampling error
     adds no uncertainty to E1.
  2. **If E1 means true income, the method is biased.** If E1 is meant to refer to true income, the observed gap is
     already attenuated by ACS error. Drawing new incomes centred on the published estimates adds a second round of error
     and attenuates the gap further.
  3. **The script's own output shows this.** With income treated as exact, the gap is 3.35 K. The Monte Carlo 2.5-97.5%
     range is 2.34-2.99 K, which excludes the point estimate.
  4. **So the "interval" fits neither definition.** It is a sensitivity of the gap to added noise, centred away from the
     estimate. Displayed beside E1 as its uncertainty, it would put a false uncertainty label on the headline number.
  5. **The parts are not combined.** The answer does not say how this Monte Carlo interval combines with the
     scene/year "range" and the unquantified retrieval error to form one "primary interval".
- **Evidence and rule:**
  - scientific-uncertainty.md section 1: the uncertainty label must describe the uncertainty of the number shown.
  - The answer's own caveat ("It is not a correction for the attenuation"; "This is an assumption, not a correction")
    concedes the point but keeps the label "primary interval".
  - statistical-methods.md practical guidance 7 requires ACS MOE to be propagated or displayed, not turned into a
    mislabelled interval.
- **What would resolve it:**
  1. State whether E1 is defined on published estimates or on true tract income. This is an owner or research-director
     decision; see section 5.
  2. **If published estimates:** report ACS error as a labelled *misclassification sensitivity row*, not an interval. The
     primary interval then comes from LST composite and scene variation, plus the process interval if needed (see M8).
  3. **If true income:** use a measurement-error method whose primary source has been verified into `bibliography.json`
     by the evidence librarian. Show by simulation that its interval covers the true-income gap.
  4. In either case, define how the separate uncertainty components are reported. Either show them side by side,
     labelled, or combine them by a stated rule. Never combine them silently.

## 4. Non-blocking findings

### Major

**M1. The headline wording groups people by their own income; the estimand groups them by tract median.**

- **Location:** section 1 item 1 ("higher where lower-income people live"); Summary ("where lower-income residents
  live").
- **Problem:** E1 correctly compares "people living in tracts in the lowest and the highest fifth of tract median
  household income". The headline phrase instead describes lower-income *people*. Many residents of low-median tracts
  are not low-income, and the reverse is also true. If the phrase reached app text it would be an individual-level
  implication, which is blocking at the release gate.
- **Evidence and rule:**
  - scientific-uncertainty.md section 2 (area estimate vs individual) and section 4 first bullet;
  - [robinson1950-ecological-correlations] and [greenland1989-ecological], both cited by the answer itself.
- **Resolve:**
  1. Reword the headline to "in tracts with lower median household income".
  2. Optionally add a candidate estimand E1b. It would weight tract LST by the ACS counts of households in each income
     bracket ("the average household in bracket k lives in a tract whose mean LST is ..."). This groups people by their
     own income while keeping exposure at area level. It is still an area statement, and its bracket counts carry MOEs.

**M2. The demonstration does not implement E1 or E2 as written, yet the answer says it runs "this exact workflow".**

- **Location:** section 3, synthetic demonstration, first paragraph; script `quintile_gap` and `quintile_means`.
- **Problems:**
  1. E1 specifies population-weighted fifths, each holding about 20% of residents. The code uses tract-count cut-points
     (`np.quantile(income, ...)`, commented "tract cut-points").
  2. There are no counties, so neither within-county fifths nor the E2 county fixed effects are exercised.
  3. Population is generated independently of everything else. The demo therefore cannot show the people-versus-places
     difference the answer emphasises: weighted and unweighted gaps are 3.35 K and 3.44 K.
  4. Coverage is evaluated only for the E2 slope, never for the E1 gap.
  5. The DGP has a single, strong, built-in negative income-LST association (richer near the cooler "coast"). No null or
     reversed DGP is run, so the demo cannot show how the workflow behaves when there is no gap, or when coastal density
     reverses it.
- **Rule:** reproducible-research and statistical-analysis skill, "Validate": the code must implement the stated estimand.
- **Resolve:**
  1. Either change "this exact workflow" to "a simplified version (tract-count quintiles, one county, population
     independent of exposure)", or implement population-weighted fifths and county strata.
  2. Add a null-gap DGP and a population-correlated DGP.

**M3. The primary inference method for E2 is unsourced, validated only under ideal conditions, and underspecified.**

- **Location:** section 3 D (process interval); section 4 table; section 8.
- **Problems:**
  1. **No source.** The spatial block bootstrap is proposed as the primary interval method, but its methods source is
     not in `bibliography.json`. The answer admits this. research-governance.md section 6 requires every source to come
     from a live API or official site, never from memory, and a method without a source cannot be an agreed method.
  2. **Ideal-condition validation.** The only support is coverage of 0.940 and 0.938. Those were obtained on a regular
     24 x 24 lattice with stationary SAR fields, square blocks and one DGP. statistical-methods.md "Limits" already warns
     that real tracts have irregular neighbour counts, islands and edges.
  3. **Not specified:**
     - how blocks are built on irregular tracts in a narrow coastal strip;
     - whether blocks are nested within counties (needed for the county fixed effects and for within-county fifths);
     - whether fifth cut-points are recomputed in each resample;
     - the minimum number of blocks per county.
  4. **Unstated deviation.** The plan departs from the project's documented sequence (statistical-methods.md practical
     guidance 5: OLS, then residual Moran's I, then LM diagnostics, then a spatial model if needed) without saying so.
     The departure may be justified, but it must be explicit.
- **Resolve:**
  1. The evidence librarian sources the block bootstrap and spatially robust (Conley-type) standard errors.
  2. Specify the block construction, county nesting and re-ranking rules.
  3. Re-run coverage on an irregular, county-stratified geometry before the method is frozen.
  4. State the deviation from statistical-methods.md and why.

**M4. The population weighting conflicts with the project's definition of population-weighted exposure.**

- **Location:** E1 and E2 (section 2); section 3 C.
- **Problem:**
  - data-quality-and-provenance.md section 6 defines population-weighted exposure as pixel-level weighting: ACS
    block-group counts spread over developed NLCD pixels, or building footprints.
  - E1 and E2 instead weight a tract-mean LST, taken over all valid land pixels, by tract population. That LST includes
    industrial land, airport aprons and parks, which statistical-methods.md practical guidance 1 says "is not residential
    exposure".
  - The answer does not mention the project definition.
- **Resolve:**
  1. State which definition E1 and E2 use.
  2. Add the dasymetric (residential-pixel) version as a primary or sensitivity row.
  3. The research director reconciles this with the project doc.

**M5. The handling of high-CV income estimates conflicts with the project's suppression rule.**

- **Location:** section 7, "Exclusions" row.
- **Problem:**
  - data-quality-and-provenance.md section 5 says to suppress ACS estimates with a coefficient of variation (CV) above 40%.
  - The answer keeps them in the primary analysis and drops them only as a sensitivity row.
  - There may be good analytic reasons. Excluding them may bias the result, because high-CV tracts are not random.
    But the conflict is not stated.
- **Resolve:** state the conflict and the reason. The research director or owner decides whether the 40% rule governs
  analyses or only displays (section 5).

**M6. The DAG does not encode the clear-sky selection mechanism the text relies on.**

- **Location:** DAG `Cloud [latent]`, `S -> LST`, `Cloud -> LST`; the arrows table row "S -> LST <- Cloud" citing
  [hernan2004-selection-bias]; section 3 A item 3.
- **Problems:**
  1. As drawn, `Cloud` has no parents and no arrow into `S`. Restricting to clear scenes then redefines the estimand as
     clear-sky surface temperature but induces no collider bias in the income-LST contrast.
  2. Selection bias in the sense of [hernan2004-selection-bias] needs conditioning on a common effect. The answer's own
     not-missing-at-random argument rests on clear-sky scenes being biased toward drier conditions
     [muse2024-miami-lst-sat]. That argument needs, for example, `G -> Cloud` (sea breeze and coastal versus inland
     convection) and `Cloud -> S`. Neither arrow is drawn.
- **Resolve:**
  1. Add the arrows the argument needs, or define `S` explicitly as clear-sky surface temperature.
  2. Add a pre-specified diagnostic: per-tract valid-scene counts against income and coast distance.
  3. Add an "identical scene set across tracts" composite to the missing-LST sensitivity row.

**M7. An air-temperature scale result is used as the process scale for LST without naming the metric.**

- **Location:** section 6, canopy -> LST row, caution (ii): "Process scale is 60-90 m in one temperate city
  [ziter2019-canopy-impervious]".
- **Problem:** the record is bicycle-traverse **air temperature** in Madison, Wisconsin. The answer uses it, unlabelled,
  in an LST analysis.
- **Rule:** scientific-uncertainty.md section 2 (LST vs air temperature) and section 1 (metric label).
- **Resolve:** "Canopy cooling of daytime air temperature was strongest at the 60-90 m scale (mobile air-temperature
  traverses, Madison, one summer) [ziter2019-canopy-impervious]; the scale for LST in South Florida is not established."

**M8. The two primary estimands use different inferential frames.**

- **Location:** section 3 D.
- **Problem:**
  - E1 gets only a finite-population "measurement" interval.
  - E2 gets a superpopulation "process" interval.
  - The answer's own owner decision is whether to compare counties (within-county versus pooled). Any between-county or
    between-period comparison of E1 needs a process interval, and none is planned.
  - Showing a narrow E1 interval beside a wide E2 interval invites misreading.
- **Resolve:**
  1. Specify, for each estimand and each comparison, which interval is the headline and why.
  2. Give E1 a process interval whenever E1 is compared across counties or periods.

### Minor

**m1. Significance language.**

- **Location:** section 1 item 1.
- **Problem:** "the summer correlation ... was not significant" uses the significance dichotomy that the answer itself
  rules out (section 3 F), and statistical-methods.md practical guidance 9 rules it out too.
- **Resolve:** "the source reports no significant summer correlation; the coefficient is not in our record
  [muse2024-miami-lst-sat]".

**m2. A grade is assigned before the analysis exists.**

- **Location:** section 6, "Only as an adjusted area-level association (low certainty)".
- **Problem:** under governance section 2 it would start at low and probably be rated down for indirectness: LST
  standing in for exposure, at tract scale.
- **Resolve:** write "would start at low under the project rule; downgrades to be assessed", and name the framework.

**m3. Prior evidence: labels and scope missing.**

- **Location:** section 2, prior evidence, [mcdonald2021-tree-cover-income].
- **Problem:**
  - The metric (NAIP-derived tree cover), scale (block level), period and uncertainty are not stated.
  - "US urbanized areas" should be "large US urbanized areas (5,723 communities)", as in the record.
- **Rule:** scientific-uncertainty.md section 1.
- **Resolve:** add the labels, using "not in our record" where they are absent.

**m4. The estimand's time label is incomplete.**

- **Location:** E1 (section 2).
- **Problem:**
  - "Summer" months and LST composite years are not fixed. They are deferred to the remote-sensing specialist.
  - The gap between ACS 2020-2024 and the LST years must be recorded and flagged under data-quality-and-provenance.md
    section 4 (more than 3 years).
- **Resolve:** fix both before any pre-registration.

**m5. DAG details.**

- **Problems:**
  - `G` mixes a measured variable (distance to coast) with latent ones (sea breeze). Split it.
  - `H -> AC` is missing (housing age and AC presence).
  - "Housing age as a partial proxy for H" is not required by the drawn DAG: {Imp, G, Inc} already closes every
    back-door path from C to S, which I traced by hand. Say it is a robustness addition, or draw the `H` arrows that
    would require it.
  - Canopy and impervious cover are compositionally linked within a pixel; no arrow or note says so.

**m6. A limitation is attributed as a finding.**

- **Location:** "Administrative coding undercounts heat illness [harduarmorano2016-florida-hri]".
- **Problem:** this text is in the record's `x-limitations`, not `x-findings`.
- **Resolve:** cite it as "noted as a limitation in our record of ..." unless the librarian confirms that the paper states
  it.

**m7. Spatial error versus OLS.**

- **Location:** section 4 table, row 2.
- **Problem:** "A spatial error model re-weights tracts and so estimates a slightly different quantity" is true only
  under misspecification. Under a correct mean model both target the same slope, which row 3 implies.
- **Resolve:** align the two rows.

**m8. Population weights are not specified.**

- **Problem:** the answer does not say whether weights come from the 2020 decennial census or ACS B01003 (which has an
  MOE). The same applies to the 65+ weighting row.
- **Resolve:** name the source of each weight.

## 5. Points the research director must carry into the design review

**Agreed-method candidates** (subject to the fixes above):

1. The question is narrowed to LST, labelled clear-sky, late-morning and area-level.
2. E1, E2, E3 and E5 are descriptive estimands, written before data, with people-weighted and place-weighted results
   side by side.
3. No covariate adjustment in the headline disparity, justified by the estimand definition (B1).
4. E4 is reported only as a non-causal descriptive decomposition, with the caveat that it cannot be interpreted (B1).
5. Moran's I is run on the variables and the residuals, with stated weights, 9,999 permutations and weights sensitivity
   (queen, rook, k-nearest neighbours with k = 4, 6, 8). Islands are linked explicitly.
6. LISA maps are optional, exploratory, BH-FDR adjusted, and never shown as findings.
7. A spatial error model is a sensitivity row. Disagreement between models is read as a warning sign, not a choice of
   the right model.
8. No multilevel model at three counties.
9. No heat-illness effect is estimable from the planned data, and PLACES must not be "explained by" ACS income.
10. A pre-specified sensitivity panel, with every row reported.

**Assumptions to state explicitly:**

- ACS income error is unrelated to LST (non-differential).
- The clear-sky missingness mechanism.
- Tract LST is a proxy of residential surface context only.
- The stationarity that the block bootstrap needs.
- The DAG's latent nodes (`Amen0`, `H`) are unmeasured, so no causal reading of income-LST or canopy-LST is
  identifiable.

**Validation items before any real number:**

1. Cross-check all home-grown code against PySAL [rey2021-pysal-ecosystem].
2. Run extra synthetic DGPs: null gap, sorting with a direct income-LST arrow (B1), population correlated with exposure
   (M2).
3. Test block-bootstrap coverage on irregular, county-stratified geometry (M3).
4. Diagnose per-tract valid-scene counts against income and coast distance (M6).
5. Compare tract-population weighting with dasymetric weighting (M4).
6. Check the 40 PLACES measures for any heat-illness item.
7. The evidence librarian sources the block bootstrap, Conley-type standard errors, the continuous-outcome E-value,
   Rubin's rules and any measurement-error method used for B2.

**Owner decisions:**

1. Headline E1: within-county or pooled fifths (raised by the answer).
2. E1 defined on published ACS estimates or on true tract income (B2).
3. Headline grouping: tract-median fifths (E1) or household-income brackets (E1b) (M1).
4. Whether the CV > 40% suppression rule governs analyses or only displays (M5).
5. Tract-population or dasymetric weighting for "population-weighted" (M4).
6. From the answer: an air-temperature or heat-index layer; freezing the plan as a pre-registration (recommended only
   after B1, B2 and M2-M8 are resolved); a data-use agreement for heat-illness counts.

## 6. Verdict

**Revise.**

The descriptive design is sound and appropriately modest, but the "pathways, not confounders" justification is an
unsupported causal claim demonstrated by a DGP that assumes it, and the proposed primary interval for E1 does not
describe E1's uncertainty; both must be fixed before the method is adopted.

---

**Summary:** Theo's answer is careful on LST labelling, health non-estimability, PLACES circularity and spatial
confounding. It has two blocking problems:

- a causal assertion (canopy and impervious cover are pathways, not confounders) that its own DAG contradicts and its
  synthetic DGP assumes;
- an ACS Monte Carlo "primary interval" for E1 whose own output excludes the point estimate.

Eight major and eight minor findings concern estimand wording, the demo's fidelity, the unsourced block bootstrap, and
conflicts with data-quality-and-provenance.md.

**Uncertainty and limits:**

- I did not rerun the script; I rely on Kai's reproducibility check.
- I did not recompute the output arithmetic or fetch any source.
- Concept-only citations were sampled, not traced.
- My hand trace of the DAG's back-door paths was not checked with DAGitty.

**Files changed:** `docs/research/audits/round-a-challenge-2026-12-10-statistician.md`

**Needs review by:** the project owner (the auditor's reviewer).

**Decisions for the owner:** section 5, items 1-6.
