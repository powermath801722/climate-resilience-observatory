# Round A interview: Theo, statistician (2026-12-10)

**Revised 2026-12-10** (author revision round D20, against `docs/research/audits/round-a-challenge-2026-12-10-statistician.md`).
The revision record is at the end, followed by "Answers to routed questions".

**Question:** Given the tract-level data we plan to use (LST, canopy, impervious surface, ACS income and age, PLACES
estimates), what is the simplest analysis that honestly answers "is heat exposure unequal by income?" How do we check
for spatial autocorrelation, when is a multilevel or spatial model justified, and how should the sensitivity analysis
run? Draw a causal diagram for canopy, income, LST and heat illness, and say which effects we can and cannot estimate.

**Status:** design only. No tract data have been downloaded. The only numbers computed here come from **synthetic**
demonstrations and describe no real place. Ready for review by the methodology auditor (Ingrid).

---

## 1. The short answer

1. **With these data the honest question is narrower:** *"Is daytime land surface temperature (LST) higher in tracts
   with lower median household income?"* It is not "is heat exposure unequal?", and it is not about lower-income
   *people* (tract medians describe tracts, not residents). LST is the temperature of surfaces, not of the air people
   breathe. For Miami-Dade, the source reports no significant summer correlation between Landsat LST and station air
   temperature; the coefficient is not in our record (Miami-Dade; 2013-2022; daytime overpass about 11:00-12:00 local;
   few stations; satellite retrieval vs station observation) [muse2024-miami-lst-sat]. Every result below must be
   labelled LST, clear-sky, late morning, and area-level.
2. **The simplest honest analysis is descriptive. It needs no causal model and no covariate adjustment:**
   - a population-weighted mean LST for each tract-income fifth;
   - the gap between the lowest and highest fifth;
   - one population-weighted slope ("LST difference per doubling of tract median income").

   Each comes with a labelled uncertainty statement (section 3 D) and a fixed sensitivity panel (section 7).
3. **Spatial autocorrelation will almost certainly matter for the intervals, not for the definition of the gap.** We
   check it with Moran's I on the variables and the residuals. The interval method for E2 is not yet agreed (AM-S10;
   V18 source, V21 coverage). A spatial error model is a sensitivity analysis. A spatial model is not a fix for
   confounding.
4. **E1 and E2 are not adjusted for canopy or impervious cover, by definition.** They are defined as unadjusted
   descriptive disparities, whatever the causal structure. Under my own causal diagram (section 5), canopy and
   impervious cover lie on paths from income *and* are proxies of unmeasured common causes (past amenities, history).
   A model that adds them (E4) therefore cannot be read as "the part explained by land cover" or as "the direct link".
5. **No effect on heat illness can be estimated from the planned data.** There is no heat-illness outcome in it, LST is
   not personal exposure, and PLACES is partly built from the same ACS demographics (section 6).

## 2. The estimands (written before any data are pulled)

| ID | Estimand (one sentence) | Role |
|---|---|---|
| **E1** | Among residents of each pilot county, the difference in mean summer clear-sky late-morning LST between people living in tracts in the lowest and the highest fifth of **published** tract median household income (ACS 2020-2024 5-year). Fifths are population-weighted, so each holds about 20% of residents. | Primary. *Defined on published estimates is my proposal (option a); owner decision D5.* |
| **E2** | The population-weighted difference in tract mean LST per doubling of published tract median household income, with county fixed effects. | Primary (gradient) |
| E1b | The mean tract LST of the tract in which the average household in ACS household-income bracket *k* lives (tract LST weighted by the ACS count of households in bracket *k*). Groups households by their own income; exposure stays at area level, and the bracket counts carry MOEs. | Candidate (auditor ST-M1); owner decision D6b. I recommend it as a sensitivity row, not the headline. |
| E3 | Canopy and impervious-cover gaps by income fifth, defined as for E1. | Secondary, descriptive |
| E4 | Change in the E2 gradient when canopy and impervious cover enter the model. | Secondary, a *descriptive decomposition only*: not interpretable as mediation, as "explained by land cover", or as a direct link (section 1 item 4; synthetic section G) |
| E5 | Residents aged 65+ in each income fifth by LST fifth: overlap of exposure and age, shown as separate layers. | Secondary, descriptive |

Labels fixed before pre-registration (ST-m4, ST-m8, ST-M4):

- **Time.** Summer = June-August (JJA), proposed to match the counts-only pilot (V6, JJA 2022-2026). The composite years
  are frozen with the remote-sensing specialist before any pre-registration. The gap between ACS 2020-2024 and the LST
  years is recorded and flagged if it exceeds 3 years (data-quality-and-provenance.md section 4).
- **Population weights.** Proposed: ACS 2020-2024 total population (B01003_001), the same period as income, with its MOE
  carried. Alternative row: the 2020 decennial count. For the 65+ row, the ACS age table; the exact variable ids are to
  be confirmed from the API variable metadata (the repo sample does not list them).
- **Which "population-weighted".** E1 and E2 as written weight a tract-mean LST (all valid land pixels) by tract
  population. That is **not** the project definition of population-weighted exposure (data-quality section 6: pixel-level
  weights, ACS block-group counts spread over developed NLCD pixels, or building footprints). Tract LST includes
  industrial land, airport aprons and parks, which "is not residential exposure" (statistical-methods.md practical
  guidance 1). I propose computing both; which is the headline is owner decision D7, and the research director
  reconciles the wording with data-quality section 6.

Why these choices:

- **Population weighting.** It answers a question about *people who live in tracts*. Unweighted results describe
  *places* and are reported beside it.
- **Within-county fifths.** Neighbours share a regional climate and a jurisdiction. The pooled tri-county version is a
  sensitivity row. *Which one is the headline is owner decision D6a.*
- **Log2 income.** Income is right-skewed. "Per doubling" is readable.
- Stating the estimand up front is the step most applied work skips: only 21% of reviewed DAG papers did
  [tennant2020-dags-review].

**What E1 and E2 are not:**

- They are not statements about individuals. Not everyone in a low-income tract has low income, and area correlations
  need not hold for individuals [robinson1950-ecological-correlations] [greenland1989-ecological].
- They are not air temperature.
- They are not where people spend the day. They describe residential context only (UGCoP [kwan2012-ugcop]).

**Prior evidence (context, not a local result):** satellite surface temperatures are, on average, higher in
lower-income tracts in most US cities. Examples:

- Poorest tracts were hotter than the richest in 76% of 1,056 US counties [benz2021-surface-heat-race-class]. Metric: LST
  anomalies during extreme summer surface-heat events; tract level; the period and interval are not in our record.
- Low-income blocks had less tree cover in 92% of large US urbanized areas (5,723 communities)
  [mcdonald2021-tree-cover-income]. Metric: NAIP-derived tree cover (and Landsat summer LST); block level; income from
  census estimates; period and uncertainty not in our record.

I found no published tri-county income-LST estimate in `bibliography.json`. The evidence librarian could confirm.

## 3. The analysis, step by step

**A. Data rules (before computing anything)**

1. Use 2020-vintage tract polygons (cartographic boundaries) and join on the 11-digit GEOID.
2. Convert ACS sentinels (-666666666 and related) to null. Keep `B19013_001M` and compute CV = (MOE/1.645)/estimate
   [census2020-acs-general-handbook].
3. Define the LST composite once, with the remote-sensing specialist: scenes, months, years, cloud and water masks.
   Mark a tract "insufficient data" when under 50% of its land pixels are valid.
   - Cloud-free scenes are biased toward drier conditions [muse2024-miami-lst-sat], so missing LST is plausibly *not*
     missing at random.
   - **Pre-specified diagnostic (ST-M6; V8):** per-tract valid-scene counts and dates against income and distance to
     coast. If counts track income, E1 compares tracts observed under different weather, and the "identical scene set"
     row in section 7 becomes a co-headline.
4. Flag tracts dominated by water, parks or airports, and tracts with very small populations. The exclusion threshold
   is to be set with the environmental-justice researcher.
5. **High-CV income (ST-M5).** data-quality section 5 says to suppress ACS estimates with CV above 40%. I keep them in the
   primary *analysis* and drop them in a sensitivity row, and I state the conflict: high-CV tracts are not a random
   subset (they tend to be small or unusual tracts; the synthetic `analysis/round_a/ej_suppression_demo.py` shows why
   CV-based suppression is level- and size-dependent under a share-dependent error model), so dropping them changes
   the population E1 describes. Whether the 40% rule governs analyses or only displays is owner decision D8.
6. Report how many tracts each rule removes, by county.

**B. Describe.** For each county:

- n tracts;
- missingness;
- median and IQR beside mean and SD of LST, canopy, impervious cover and income;
- the five fifth-specific mean LSTs, weighted and unweighted.

**C. Estimate E1 and E2.** E1 is a difference of weighted means. E2 is one weighted least-squares regression:
`LST ~ log2(income) + county`. No other covariates, because E1 and E2 are *defined* as unadjusted disparities (section 1,
point 4). This is a definition of the question, not a claim about South Florida's causal structure.

**D. Uncertainty: what each number carries (revised for ST-B2 and ST-M8)**

*What E1 is defined on decides which interval belongs beside it. That is owner decision D5. Both options:*

| | Option (a), **proposed**: E1 on published ACS estimates | Option (b): E1 on true tract income |
|---|---|---|
| Does ACS income error add uncertainty to E1? | **No.** The grouping is fixed by the published values. | Yes, and the published-estimate gap is already a biased (usually attenuated) estimate of it. |
| ACS error is reported as | A labelled **misclassification-sensitivity row**: "how much the gap moves if incomes were re-drawn within their MOEs". Never shown as E1's interval. | Input to a measurement-error correction. |
| Method needed | None beyond section 7 | A measurement-error method whose primary source the evidence librarian has verified into `bibliography.json` (V18i), plus a simulation showing its interval covers the true-income gap. **Neither exists yet.** |
| Why I propose it | It is the quantity the platform can state and reproduce. Option (b) would be preferable in principle, but cannot be delivered honestly today. | |

Why the earlier "measurement interval" was wrong: re-drawing incomes around published estimates adds a second round of
error to estimates that already carry one. In the synthetic demonstration (section G below) the published-income gap is
2.73 K, the true-income gap 3.28 K, and the naive re-draw range 2.11-2.68 K: an interval for neither.

**Headline interval per estimand and comparison (ST-M8):**

| Number | Inferential frame | Headline uncertainty | Shown beside it, labelled, never combined silently |
|---|---|---|---|
| E1 within one county, one composite | Finite population: every tract observed | **LST-side range**: E1 recomputed per single summer and per composite rule (min-max across the pre-specified rules), labelled "range across composites, not a confidence interval" | ACS misclassification-sensitivity row (option a); "LST retrieval error not quantified; urban error unknown" [malakar2018-landsat-lst]; process interval if it exists |
| E1 compared across counties or periods | Superpopulation: is the difference larger than the spatial process would produce by chance? | **Process interval** (method per AM-S10, once V18 and V21 pass); until then "uncertainty not quantified; descriptive only" | The LST-side range for each component |
| E2 | Superpopulation (a gradient is read as a property of the process) | **Process interval** (same condition) | LST-side range; ACS row |
| E3, E5 | As E1 | As E1 | As E1 |

The components are shown side by side with their meaning. I do not propose a rule that adds them into one interval: they
describe different things (composite choice, misclassification, retrieval error, spatial process), and one of them is
not quantified.

**Process interval: specification and status (ST-M3).** The spatial block bootstrap is *proposed, not agreed* (AM-S10).

- **Deviation stated.** statistical-methods.md practical guidance 5 sets OLS, then residual Moran's I, then LM diagnostics,
  then a spatial model. I keep that sequence for *diagnosis* (section 4), but I propose a resampling interval rather
  than a spatial model for the *headline* interval, because E2 is a descriptive population-weighted slope and a spatial
  error model re-weights tracts (it estimates the same slope only if the mean model is correct; section 4 row 3). The
  spatial error model stays a sensitivity row.
- **Blocks.** Built within each county (blocks never cross county lines, so county fixed effects and within-county fifths
  survive every resample), as contiguous groups of tracts from a regionalisation of tract centroids with a target size;
  barrier-island and key tracts join their nearest mainland block. At least two block sizes.
- **Minimum blocks.** Proposed: at least 20 blocks per county at the larger block size (convention, unsourced; V21 tests
  it). If a county cannot meet it, its process interval is reported as not quantified.
- **Re-ranking.** Fifth cut-points are recomputed within each resample, so the interval includes the variability of the
  grouping.
- **Gates.** V18: a primary methods source for the block bootstrap (and Conley-type spatial standard errors as an
  alternative) verified by the evidence librarian. V21: coverage on irregular, county-stratified geometry, with the
  target coverage and tolerance written down before the runs. Assumption to state: spatial stationarity (AS-16).

**E. Adding canopy and impervious cover (E4) is a different description, not a better estimate.** E4 reports how the E2
slope changes when canopy and impervious cover enter the model. Under the DAG in section 5, canopy and impervious cover
are on paths from income (`Inc -> C -> S`) and on back-door paths through unmeasured causes (`Inc <- Amen0 -> C -> S`,
`Inc <- H -> Imp -> S`); impervious cover is also a common effect of income and history, so conditioning on it can
open a path through H. E4 is therefore uninterpretable both as "the part explained by land cover" and as "the residual
direct link". "Less biased" has no meaning for a descriptive estimand, and I no longer use the phrase.

**F. Results text.** Effect size and its labelled uncertainty first, labelled "area-level association, LST". No
"significant/non-significant" language [greenland2016-p-value-misinterpretations].

Whether a given LST gap matters in practice is a domain question for the heat-stress scientist. For scale: in European
cities, vegetation's association with heat index was about one sixth of its association with surface temperature
(crowdsourced stations, 2019 heatwave; not South Florida) [chakraborty2022-urban-humidity].

### Synthetic demonstration (SYNTHETIC; describes no real place)

`analysis/round_a/heat_income_gap_synthetic.py` (revised 2026-12-10; output saved beside it; rerun byte-identical)
runs a **simplified version** of this workflow on an invented 24 x 24 lattice (576 pseudo-tracts): one invented region
(no counties, so neither within-county fifths nor county fixed effects are exercised), a regular lattice, and population
generated independently of exposure. Fifths are now population-weighted, as E1 specifies. It uses numpy only, seed
20261210, and re-uses the repo's Moran's I code.

- **DGP-1** (sections A-F, H): the whole income-LST association runs through canopy, impervious cover and a shared
  cause (coast). That is an assumption of the simulation.
- **DGP-2** (section G): adds sorting (a latent past-amenity variable drives income and canopy), latent history (drives
  income, impervious cover and LST) and an optional direct income -> LST arrow.

Labels for all numbers in the table: metric, synthetic surface-temperature variable (K); data type, simulation; place,
invented lattice; time, none; uncertainty, Monte Carlo SE of a coverage near 0.95 with 400 replications about 0.011,
of a share near 0.5 with 500 replications about 0.022.

| What it illustrates (under the assumed DGP) | Synthetic result |
|---|---|
| Residuals of E2 are spatially autocorrelated | Moran's I = 0.558 (rook W, row-standardised, 999 permutations, pseudo-p 0.001; approximate for residuals) |
| Ordinary SEs are too small | Mean classical SE 0.126 vs true sampling SD 0.197 |
| Coverage of nominal 95% intervals (400 replications) | Classical 0.765; iid tract bootstrap 0.795; spatial block bootstrap 0.940 (64 blocks) and 0.938 (16 blocks). Regular lattice only; not evidence for irregular tracts (V21). |
| People vs places | Gap 3.28 K with population-weighted fifths; 3.43 K with tract-count fifths, unweighted. Small, because population is independent of LST here (a population-correlated DGP is part of V21). |
| Adding land cover in DGP-1 | Total slope -2.51 K per doubling; with canopy and impervious cover, -0.38 K. True by construction in DGP-1; shows nothing about real causal structure. |
| Adding land cover in DGP-2 (all measured covariates, including coast) | No direct link and no latent history: adjusted slope 0.030. Direct link d = -0.5: -0.495. **No direct link but latent history (h = 0.35): -0.518.** Two different worlds give the same adjusted slope; the analyst cannot separate them. (h = 0.35 was chosen in a disclosed pilot run to make this point.) |
| E1 on published vs true income (one realisation, invented CVs 5-35%) | Published-income gap 2.73 K; true-income gap 3.28 K; naive re-draw around published values 2.11-2.68 K (2.5-97.5%), which covers neither |
| AS-15: does ACS-type error attenuate, not reverse, the gap? (500 replications per row) | See "Answers to routed questions" (b) |

Lessons for the real analysis:

- Plan for the spatial correction, but do not adopt the block bootstrap until V18 and V21 pass.
- Never present E4 as the "true" disparity or as a mediated share.
- Do not show an ACS re-draw range as E1's interval.

## 4. Spatial autocorrelation, and when a spatial or multilevel model is justified

**How we check:**

1. **Weights (W).** Queen contiguity on 2020 tract polygons, row-standardised. Barrier-island and key tracts without a
   contiguous neighbour are linked to their nearest tracts by k-nearest neighbours, written into the output. No empty
   rows.
2. **Global Moran's I** on LST, log income, canopy and the E2 residuals:
   - 9,999 permutations;
   - report I, E[I] = -1/(n-1), z_sim and pseudo-p.
   - Moran's I describes similarity among neighbours. It is not an effect size or a spillover strength.
3. **W sensitivity:** rook, and k-nearest neighbours with k = 4, 6 and 8.
4. **Local maps (LISA or Gi*)** are not needed to answer the question. If one is drawn:
   - apply BH-FDR across all tracts [benjamini1995-fdr];
   - use enough permutations for the adjusted threshold to be reachable;
   - label it exploratory.
5. **Cross-check** home-grown code against PySAL [rey2021-pysal-ecosystem]. PySAL is not installed in this environment
   yet.

Residual autocorrelation inflates type I error and can bias estimates [dormann2007-spatial-autocorrelation-methods]. A
precedent: in a canopy-income study of seven US cities, spatial autoregressive models fit better than OLS
[schwarz2015-trees-grow-on-money].

**When a spatial model is justified, and which one:**

| Situation | Model | Why |
|---|---|---|
| Residual I near zero under all W choices | OLS / WLS with the descriptive estimand | Nothing to fix |
| Residual I clearly positive (expected) | Keep the descriptive point estimate. Process interval per section 3 D (once agreed). Fit a **spatial error model** as a sensitivity row. | Under a correct mean model, WLS and the spatial error model target the same slope and differ in efficiency and standard errors. Under misspecification they target different quantities, which is the next row. |
| Spatial error and OLS estimates differ materially | Report both. Treat the difference as a warning of spatial confounding or misspecification, not as a choice of the "right" one. | Spatial random effects can shift estimates without reducing bias [hodges2010-spatial-confounding]; restricted spatial regression usually does worse [khan2020-restricted-spatial-regression] |
| The *question* is spillover (does canopy in one tract cool its neighbours?) | Spatial lag or interference design. Report direct, indirect and total impacts. | A different estimand [reich2021-spatial-causal-inference-review]. Whether surface temperature spills over between tracts is for the urban climatologist. |
| Choosing between lag and error | Theory first, then robust LM diagnostics [anselin1996-lm-diagnostics] | Diagnostics inform; they do not decide |

**When a multilevel model is justified:**

- **Not for E1 and E2 now.** Three counties are far too few to estimate a between-county variance. County fixed effects
  do the job more simply.
- **Justified when there are two real levels and interest in both.** An example is people (survey or patient records)
  nested in tracts, where contextual and individual factors can be separated [diezroux2001-neighborhood-effects].
- **Justified when the platform expands to many regions** and the question becomes "how much does the income gradient
  vary between cities?" (random slopes). Earlier county-by-county work compared 1,056 counties
  [benz2021-surface-heat-race-class].
- **Justified for small-area health rates, if heat-illness counts are ever obtained.** That case needs hierarchical
  spatial smoothing (BYM2) with population offsets [riebler2016-bym2], because raw rates in small tracts are unstable.

## 5. Causal diagram (canopy, income, LST, heat illness)

DAGitty-style text. `[latent]` marks nodes we do not observe in the planned data. The quoted descriptions are for
readers; the text has not been parsed by DAGitty here (no web access), so the reviewer should paste-check it.

```
dag {
  H      [latent]   "history and structure: redlining, segregation, development era, construction materials"
  Gobs              "measured geography: distance to coast, elevation, water"
  SB     [latent]   "sea breeze and convection regime"
  Amen0  [latent]   "past land cover and amenities (drive sorting)"
  HAge              "housing age (ACS; partial proxy of H)"
  Age               "tract age structure (ACS)"
  Inc    [exposure] "tract median household income (ACS, with MOE)"
  C                 "tree canopy"
  Imp               "impervious surface"
  Cloud  [latent]   "cloud and rain history"
  S      [latent]   "surface temperature field at overpass time (all-sky)"
  Nclear            "clear scenes available per tract (which days enter the composite)"
  LST               "Landsat LST composite: clear-sky, late-morning measurement of S"
  Tair   [latent]   "air temperature / heat index where people are"
  AC     [latent]   "housing quality and working AC"
  Work   [latent]   "outdoor work"
  Chronic [latent]  "chronic illness (true prevalence)"
  PLACES            "CDC PLACES modelled prevalence"
  Care   [latent]   "care access and coding practice"
  Y      [latent, outcome] "heat illness (true)"
  Yrec   [latent]   "recorded heat-illness ED visits / admissions"

  H -> Inc   H -> Amen0   H -> Imp   H -> AC   H -> S   H -> HAge
  Gobs -> SB   Gobs -> Inc   Gobs -> Amen0   Gobs -> S
  SB -> S   SB -> Tair   SB -> Cloud
  Amen0 -> Inc   Amen0 -> C   Amen0 -> Imp
  Age -> Inc   Age -> Chronic   Age -> Y
  Inc -> C   Inc -> Imp   Inc -> S   Inc -> AC   Inc -> Work   Inc -> Chronic   Inc -> Care
  C -> S   Imp -> S   C -> Tair   Imp -> Tair   S -> Tair
  Cloud -> S   Cloud -> Nclear
  S -> LST   Nclear -> LST
  S -> Y   Tair -> Y   AC -> Y   Work -> Y   Chronic -> Y
  Chronic -> PLACES   Age -> PLACES   Inc -> PLACES
  Y -> Yrec   Care -> Yrec
}
```

Canopy and impervious cover are also compositionally linked: within a pixel or tract, land given to one is not available
to the other. The DAG has no arrow for this; it means the two coefficients in any joint model are partly a single
land-allocation contrast, not two separable associations.

The arrows that carry the argument:

| Arrow | Reason it is drawn |
|---|---|
| Amen0 -> Inc and Amen0 -> C | **Sorting.** Greener, cooler places attract higher incomes, and income also buys canopy (Inc -> C). In a single cross-section this two-way relationship cannot be separated. |
| H -> Inc, H -> Imp, H -> S, H -> AC | Historical disinvestment and development era shape today's incomes, built form, construction materials (hence surface temperature beyond canopy and impervious share) and housing quality. Mostly unmeasured; housing age is a partial proxy. |
| Gobs -> SB -> S, Tair, Cloud | Coast and elevation are measured; the sea-breeze and convection regime they drive is not. It affects temperatures and cloudiness. |
| Gobs -> Inc | Coastal location affects property values: a shared cause. |
| Inc -> S (direct) | Roof materials, lot size, pools and irrigation are not captured by canopy or impervious cover. |
| Cloud -> S, Cloud -> Nclear -> LST | LST exists only on clear days. Restricting to clear scenes (i) redefines the target as clear-sky surface temperature and (ii) makes each tract's composite depend on *which* days were clear there. Because cloudiness depends on the sea-breeze regime, which also relates (through coast) to income, the composite can differ by income for reasons of sampling weather rather than surfaces. This is differential measurement, not collider bias as drawn; I no longer cite [hernan2004-selection-bias] for it. Diagnostic: section 3 A item 3. |
| S -> Tair -> Y | Surfaces warm the air and raise radiant load, but LST is not air temperature [muse2024-miami-lst-sat]. |
| Inc -> PLACES, Age -> PLACES | PLACES is modelled from survey data plus demographic and area-poverty inputs [zhang2014-mrp] [wang2018-sae] [cdc-places-2025-tract]. Using it as an outcome against ACS income is partly circular. |
| Y -> Yrec <- Care | Recorded heat illness depends on care-seeking and coding. Undercounting by administrative coding is noted as a limitation in our record of [harduarmorano2016-florida-hri]. |

## 6. What we can and cannot estimate

| Quantity | With planned data? | Why |
|---|---|---|
| LST gap and gradient by income (E1, E2) | **Yes, descriptive** | No identification assumptions are needed for a descriptive disparity. Area-level, LST only. Uncertainty per section 3 D. |
| Canopy and impervious-cover gaps by income (E3) | **Yes, descriptive** | Same as above |
| Change in the gradient when land cover is added (E4) | **Yes as a description; not interpretable** | Land cover is both on income's paths and a proxy of unmeasured common causes (Amen0, H). Causal mediation would also need no unmeasured mediator-outcome confounding; H violates that. |
| Overlap of older residents and LST (E5) | **Yes, descriptive** | Exposure and age kept as separate layers |
| *Causal* effect of income on LST | **No** | Not a well-defined tract intervention. Sorting (Amen0) and history (H) are unmeasured. |
| Canopy -> LST | **Not identified; an adjusted area-level association only** | With `H -> S` drawn, paths such as `C <- Amen0 <- H -> S` stay open whatever measured set is used. Proposed adjustment: {Imp, Gobs, Inc, HAge}; HAge is a partial proxy of H, so residual confounding is expected. Would start at low under the project rule (research-governance.md section 2, GRADE-style); downgrades, for example indirectness (LST standing in for exposure, tract scale), to be assessed when an analysis exists. Three cautions: |
| | | (i) Tract LST is partly an arithmetic mix of canopy and non-canopy pixels, so the slope describes today's surfaces, not what planting would achieve. |
| | | (ii) Canopy cooling of daytime **air temperature** was strongest at the 60-90 m scale (mobile air-temperature traverses, Madison, one summer) [ziter2019-canopy-impervious]; the scale for LST in South Florida is not established, and tracts are far coarser [fotheringham1991-maup]. |
| | | (iii) Bivariate fits overstate [yang2022-global-tree-cooling-efficiency]. |
| Canopy -> air temperature | **No** | No tract-wide air-temperature data. Hyperlocal sensors exist for some sites but are not tract coverage [clement2023-miami-hyperlocal]. |
| Canopy, LST or income -> heat illness | **No** | No heat-illness outcome is in the planned data. |
| | | PLACES has no heat-illness measure in any repo document. The full 40-measure list was not checked, so this is unverified. |
| | | LST is not personal exposure. |
| | | Even with tract counts, between-tract comparisons are ecological [greenland1989-ecological]. |
| | | The credible route is a daily time-series or case-crossover design under a data-use agreement [bhaskaran2013-timeseries] [gasparrini2010-dlnm]. Tract characteristics can then be examined as modifiers, still ecological. Alternatively, a quasi-experiment around a planting rollout. |
| Any statement about an individual | **No** | Area data only |
| PLACES prevalence "explained by" income | **No (circular)** | Shared ACS inputs |

**Unmeasured confounding.** For the canopy-LST association, I will report how the coefficient moves as measured proxies
of G and H are added. Outcomes are continuous, and the E-value is defined on the risk-ratio scale
[vanderweele2017-e-value]. Its continuous-outcome approximation is not in our bibliography, so I will not compute one
until it is sourced.

## 7. Sensitivity panel (pre-specified; every row reported, headline never chosen after the fact)

| Choice varied | Alternatives | What it tests |
|---|---|---|
| Exposure definition | JJA vs May-June (the LST peak [muse2024-miami-lst-sat]); each single summer vs a multi-year composite; median vs mean of scenes | Scene and season dependence (these rows form E1's LST-side range) |
| Scene set | Tract-specific clear scenes vs an **identical scene set across tracts** (only dates clear over most of the county) | Weather sampling that differs by tract (ST-M6) |
| Exposure metric | LST vs any air-temperature or heat-index layer, if one is approved | Whether the conclusion survives leaving LST |
| Income measure | Median household income; poverty rate; per-capita income | Construct choice |
| Grouping | Within-county fifths; pooled tri-county fifths; continuous gradient; household-income brackets (E1b) | Headline framing |
| Weighting | Tract population; dasymetric (residential-pixel) weighting; unweighted; population aged 65+ | People vs places vs older people; data-quality section 6 definition (ST-M4) |
| Population source | ACS 2020-2024 B01003_001; 2020 decennial count | Weight source (ST-m8) |
| Scale and zoning (MAUP) | Block group, tract, ZCTA, hexagon grid [fotheringham1991-maup] | Unit dependence. Block-group ACS MOEs are large |
| Spatial weights | Queen, rook, kNN with k = 4, 6, 8 | Moran's I and SE dependence on W |
| Interval method | Spatial block bootstrap (two or more block sizes, county-nested); spatial error model | Inference under autocorrelation (once agreed) |
| Exclusions | With and without water, park and airport flags, small-population tracts, and high-CV (above 40%) income | Influence of edge tracts; the CV rule (D8) |
| Missing LST | Complete-case; more scenes; multiple imputation with income, canopy, impervious cover and neighbours' LST; delta shifts for not-missing-at-random | Clear-sky selection |
| ACS error (misclassification sensitivity) | Re-draw each tract's income within its MOE, re-rank, recompute (1,000 draws). **Labelled a sensitivity row, never E1's interval.** Expect it to sit below the published gap. | How much the gap depends on tracts near fifth boundaries |

Interpretation is one line per estimand: *"stable / changes size / changes sign across the panel"*, with the panel shown
beside the headline.

## 8. Missing evidence (stated, not filled)

- **No tri-county data yet.** No result in this document is about South Florida.
- **No air-temperature or heat-index layer covering all tracts** is in the plan. Without one, the question stays about
  LST.
- **No heat-illness counts** (they need a data-use agreement).
- **Primary methods sources not in `bibliography.json`:**
  - the spatial block bootstrap (and Conley-type spatial standard errors);
  - the E-value approximation for continuous outcomes;
  - Rubin's combining rules;
  - any measurement-error method for option (b) of D5.
- **PySAL, scipy and statsmodels are not installed here.** The synthetic scripts use home-grown numpy code. They have not
  been cross-checked against a maintained library.
- **Not yet run (V21):** a null-gap DGP, a population-correlated DGP, and block-bootstrap coverage on irregular,
  county-stratified geometry.

---

## Revision record (D20, 2026-12-10)

| ID | Response | What changed |
|---|---|---|
| B1 | Accepted | "Pathways, not confounders" removed. No adjustment is justified by the estimand definition (section 1 item 4, 3 C). E4 stated as uninterpretable under my own DAG (2, 3 E, 6). Script docstring and section E reworded ("true by construction"). Added DGP-2 (sorting, latent history, direct arrow; script section G): two different worlds give adjusted slopes of -0.495 and -0.518. "Shows why" removed from the summary. |
| B2 | Accepted | Section 3 D rewritten: options (a) published and (b) true income set out, (a) proposed, owner decides D5. The ACS re-draw is a labelled misclassification-sensitivity row, never an interval. Script section F now separates published (2.73 K) and true (3.28 K) gaps; the re-draw (2.11-2.68 K) covers neither. Components shown side by side, no combining rule. |
| M1 | Accepted | Headline reworded to "tracts with lower median household income"; E1b added as a candidate (sensitivity row; D6b). |
| M2 | Accepted | "This exact workflow" replaced by "simplified version" with the simplifications listed; population-weighted fifths implemented. Null-gap and population-correlated DGPs deferred to V21 and listed in section 8. |
| M3 | Accepted | Deviation from practical guidance 5 stated; block construction, county nesting, minimum blocks and re-ranking specified; method stays "proposed" until V18 and V21. |
| M4 | Accepted | The definition used is stated, the conflict with data-quality section 6 named, a dasymetric row added; owner D7. |
| M5 | Accepted | Conflict and reason stated (3 A item 5); owner D8. |
| M6 | Accepted | DAG now has SB -> Cloud, Cloud -> S, Nclear; the selection-bias citation is withdrawn; diagnostic and identical-scene-set row added. |
| M7 | Accepted | Ziter reworded as air temperature, Madison, one summer. |
| M8 | Accepted | Table of headline interval per estimand and comparison (3 D). |
| m1 | Accepted | "The source reports no significant summer correlation; the coefficient is not in our record". |
| m2 | Accepted | "Would start at low under the project rule; downgrades to be assessed", framework named. |
| m3 | Accepted | McDonald labels added; Benz metric labelled. |
| m4 | Accepted | JJA proposed; composite years frozen before pre-registration; ACS-LST gap flagged if over 3 years. |
| m5 | Accepted, one addition | G split into Gobs and SB; H -> AC added. I also added H -> S (construction materials), so housing age is now a required but partial proxy and canopy -> LST is stated as not identified. Compositional link noted. |
| m6 | Accepted | Cited as a limitation in our record. |
| m7 | Accepted | Section 4 rows 2 and 3 aligned. |
| m8 | Accepted | Weight sources named (2 and 7). |
| Hand-off (EJ revision M1) | Done | `analysis/round_a/ej_suppression_demo.py` and its saved output: under a share-dependent error model, suppression is concentrated in small-group indicators, low shares and small denominators (65+ living alone: 0.708 of lowest-share fifth suppressed vs 0.050 of highest); under the EJ demo's proportional model it is flat (0.550-0.650). The EJ file itself is not edited (outside my paths). |

Script changes: `analysis/round_a/heat_income_gap_synthetic.py` (sections A, E-H; seeds SEED+3 to SEED+5 for new
sections, so sections B-E are unchanged); rerun 2026-12-10, exit 0, output saved, second rerun byte-identical.

## Answers to routed questions

### (a) Health-module fields (`report-template-and-flow.md` S3, S6): confirmed with amendments

These are implementation requirements from my DLNM spec (`knowledge/statistician/methods/02-dlnm-implementation-spec.md`)
and reasoning; they are not a verified external standard.

1. **"df" is three fields, not one:** exposure-response basis (function and knot positions as percentiles of the local
   exposure); lag-response basis (function, knots, df); seasonality and trend (df per year). Each with a reason, fixed in
   the protocol before outcome data are opened. If an information criterion chooses among them, the criterion and the
   candidate set are pre-specified [gasparrini2010-dlnm] [bhaskaran2013-timeseries].
2. **Lag window: confirmed as required; the value is Ruth's.** My spec's default of 21 days follows a multi-country
   all-temperature analysis [gasparrini2015-multicountry], whose record notes that long lags matter most for cold. For a
   heat estimand, the panel must include at least one shorter and one longer lag than the headline (short lags can
   overstate net burden through harvesting; long lags can absorb seasonality).
3. **Reference temperature: amended.** Local MMT, searched on a fixed grid within a pre-specified percentile range,
   reported with its percentile and a Monte Carlo interval. A fixed-percentile reference is a mandatory sensitivity row
   (percentile set by Ruth before the data are opened), because AF/AN are conditional on the reference
   [gasparrini2014-attributable], and in a narrow-range subtropical series the MMT may be poorly identified (my
   reasoning, untested). If the MMT falls on the edge of the search range, the AF is reported under the fixed-percentile
   reference only, labelled.
4. **Sensitivity panel: confirmed** (lag length, df, pollutant adjustment, age strata), **plus**: exposure metric (daily
   mean, maximum, heat index, each named); knot placement; quasi-Poisson vs negative binomial; storm and outage days
   excluded; design cross-check, time series vs time-stratified case-crossover [tobias2024-casecrossover]
   [lu2006-casecrossover]; local MMT vs fixed percentile.
5. **S6 residual checks: confirmed, specified.** Partial autocorrelation of deviance residuals and the dispersion
   parameter reported; the remedy for residual autocorrelation is pre-specified, not chosen after seeing the estimate.
   Add two fields: the exposure-error type (fixed monitor: Berkson and classical mixed [zeger2000-exposure-measurement-error]);
   "implementation validated against R `dlnm`: yes/no, reference run" (open question 2 in my knowledge folder). No health
   number is shown before that validation.

### (b) AS-15: the conditions are sufficient in part, incomplete, and only partly checkable

Let the fifths be formed on published income W and the true income be X.

- **"Attenuated" (|gap on W| no larger than |gap on X|) needs:** (i) non-differential error: given X, the error carries no
  information about LST; (ii) mean LST monotone in true income; (iii) fifths of equal population share (quantile-defined,
  as E1 is). Then no 20% group can have a more extreme mean than the true bottom or top 20%. "Classical" error is not
  needed for this part. With fixed-dollar groups the guarantee does not hold.
- **"Not reversed" needs in addition:** W stochastically increasing in X (it holds for classical, roughly normal error;
  strongly heteroscedastic error can weaken it).
- **Missing from AS-15:** both statements hold *in expectation*, not in every realisation. When the true gap is small
  compared with LST noise, a single published-income gap can exceed or reverse the true one.
- **Checkability with the planned data:** (i) the bias part is not checkable (the error is unobserved); the variance part
  is partly checkable (CV against LST, V11). (ii) Only on published fifths, which are themselves affected by the error:
  partial. (iii) By design. Stochastic ordering: partly, by CV against income (V11). The realisation risk: by simulation
  using the real tract CVs, added to V11.
- **SYNTHETIC check** (script section H, 500 replications each; gap = Q1 - Q5 in K; share attenuated; share
  sign-flipped): classical non-differential 3.650 -> 3.085, 1.000, 0.000; CV rising with LST 3.622 -> 3.196, 0.986,
  0.000; differential bias (hotter tracts read poorer) 3.644 -> 3.888, 0.090, 0.000 (inflated, not attenuated); weak
  gradient 0.355 -> 0.294, 0.622, 0.076.

### (c) U-1: single-season LST snapshot layer

- **Sort by LST: no.** A sort of a published table is a published ranking in effect, whoever clicks. A single summer is
  never ranked (AM-R9) on sampling grounds, and that does not depend on the interface. Other columns stay sortable.
- **Class breaks: fixed °C intervals, yes, with conditions.** The same breaks for all three counties and across releases;
  set before the data are viewed; anchored on round values; width at least 2 °C (proposal: the non-urban validation RMSE
  is about 2.2-2.3 K on Landsat 5/7, and urban error is not quantified [malakar2018-landsat-lst], so narrower classes
  imply distinctions the retrieval may not support). Fixed classes still order colours, so no class is labelled
  "hottest". Class count and palette are Sable's.
- **Summers before ranking: at least 4.** AM-R9 requires agreement across disjoint sets of summers, and each set must not
  itself be a single-summer snapshot, so the minimum is two halves of two summers. I propose alternating years, so that
  each half straddles the 1 January 2024 atmospheric-input break. This is necessary, not sufficient. Ranking also needs
  each half to meet the pixel gate (V6), split-half agreement (proposed convention: Spearman at least 0.90, set before
  V6 runs; unsourced), and rank bands from the simulated rank distribution, never interval overlap (red-team item 8).

### (d) Red-team item 3: what Explore may compute on request without audit

**Proposed rule: "look up, never compute".** Explore shows only numbers that the release pipeline computed and that were
in the frozen claim set at the release gate:

1. **Single-layer descriptives** (n, median, IQR, data-state counts) per released layer for fixed subsets (all three
   counties; each county). These are purely numeric: I sign them off; the auditor re-checks 20%.
2. **Pairs from a pre-specified list**, each a claim template with fixed wording, audited at the gate. Each pair carries
   its interval only if the method has passed V21; otherwise "uncertainty not quantified; descriptive only". BH-FDR is
   applied at release across the whole offered family (pairs x subsets), and the family is named on the chart
   [benjamini1995-fdr].
3. **Not offered:** any LST x health-outcome pair; PLACES against ACS or SVI as a headline association (circular);
   free filters or subsets; the income-LST group comparison until D5, V8 and V21 pass. A new pair becomes a report
   request (S1), not a live computation.

The client may render, page and filter among precomputed values; it computes no new statistic.

### (e) Data-state thresholds (`page-specs.md` 1.3)

| State | Threshold | Status |
|---|---|---|
| Use with caution, ACS | CV 30% to 40% | Project convention (data-quality section 5); owner-level. I confirm it. |
| Suppressed, ACS | CV above 40%; estimate 0 ("CV undefined"); source sentinel (reason "not published by source") | 40%: convention. Zero and sentinel rules: my proposal. Display only, pending D8 for analyses. CV is unstable for shares near 0: a rule for small shares is an open owner question (with the EJ researcher). |
| Suppressed, LST | Under 50% of land pixels valid, where a valid pixel has at least 3 clear observations in the composite | Convention (data-quality section 5); N at least 3 is a proposal owned by the remote-sensing specialist. |
| Use with caution, LST | 50% to under 75% of land pixels valid | My proposal (a convention, unsourced); check against the V6 counts before freezing. |
| Flags: `cloud_contaminated`, `small_population`, `no_land` | Pipeline definitions | Remote-sensing specialist, EJ researcher and data-pipeline engineer. For `small_population` I propose no number; I recommend a rule tied to the reliability of the population estimate. |
| PLACES | No project threshold; the 95% CI is shown | Ruth's display protocol |

All thresholds are written into the release manifest before the data are viewed.

---

**Summary:** The question stays descriptive: is clear-sky, late-morning LST higher in tracts with lower median household
income? E1 and E2 are unadjusted by definition, not because land cover is a mediator. Under my own DAG, land cover is
both a pathway and a proxy of unmeasured causes, so E4 is uninterpretable. A sorting simulation illustrates this, under
an assumed DGP: two different worlds give the same adjusted slope. ACS error is a misclassification-sensitivity row, not
E1's interval. Which quantity E1 is defined on is owner decision D5. Nothing about heat illness can be estimated from the
planned data.

**Uncertainty and limits:**

- No real data were analysed. All synthetic results depend on invented generating processes; one DGP-2 parameter
  (h = 0.35) was chosen in a pilot run.
- The block-bootstrap, measurement-error and continuous-outcome E-value sources are not in the bibliography.
- The DAG text was not parsed by DAGitty.
- Code is not cross-checked against PySAL.
- The threshold and summer-count proposals are conventions, not sourced values.
- The AS-15 derivation is my reasoning; it has not been checked against a published proof.

**Files changed:**

- `docs/research/interviews/round-a/statistician.md`
- `analysis/round_a/heat_income_gap_synthetic.py`
- `analysis/round_a/heat_income_gap_synthetic_output.txt`
- `analysis/round_a/ej_suppression_demo.py`
- `analysis/round_a/ej_suppression_demo_output.txt`

**Needs review by:** Ingrid (methodology-auditor), for all causal and interpretive statements, the DAG and the routed
answers. Ruth for (a); Priya and Sable for (c); Wren for (e).

**Decisions for the owner:** D5 (what E1 is defined on; I propose published estimates). D6a (within-county or pooled
fifths). D6b (E1 or E1b as the headline). D7 (tract-population or dasymetric weighting). D8 (whether the CV rule
governs analyses). The summer minimum and agreement threshold (D15c). The "look up, never compute" rule for Explore.
Earlier items, unchanged: an air-temperature or heat-index layer; a pre-registration freeze after V21; a data-use
agreement.
