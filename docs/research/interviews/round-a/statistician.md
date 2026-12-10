# Round A interview: Theo, statistician (2026-12-10)

**Question:** Given the tract-level data we plan to use (LST, canopy, impervious surface, ACS income and age, PLACES
estimates), what is the simplest analysis that honestly answers "is heat exposure unequal by income?" How do we check
for spatial autocorrelation, when is a multilevel or spatial model justified, and how should the sensitivity analysis
run? Draw a causal diagram for canopy, income, LST and heat illness, and say which effects we can and cannot estimate.

**Status:** design only. No tract data have been downloaded. The only numbers computed here come from a **synthetic**
demonstration and describe no real place. Ready for review by the methodology auditor (Ingrid).

---

## 1. The short answer

1. **With these data the honest question is narrower:** *"Is daytime land surface temperature (LST) higher where
   lower-income people live?"* It is not "is heat exposure unequal?" LST is the temperature of surfaces, not of the
   air people breathe. In Miami-Dade, the summer correlation between Landsat 8 LST and station air temperature was not
   significant (Miami-Dade; 2013-2022; late-morning overpass; few stations; satellite retrieval vs station observation)
   [muse2024-miami-lst-sat]. Every result below must be labelled LST, clear-sky, late morning, and area-level.
2. **The simplest honest analysis is descriptive. It needs no causal model and no covariate adjustment:**
   - a population-weighted mean LST for each tract-income quintile;
   - the gap between the lowest and highest quintile;
   - one population-weighted slope ("LST difference per doubling of tract median income").

   All three come with intervals and a fixed sensitivity panel.
3. **Spatial autocorrelation will almost certainly matter for the intervals, not for the definition of the gap.** We
   check it with Moran's I on the variables and the residuals. We widen the interval with a spatial block bootstrap. A
   spatial error model is a sensitivity analysis. A spatial model is not a fix for confounding.
4. **Adjusting for canopy or impervious cover would not make the answer "less biased".** It would change the question
   (section 3, item E). Canopy and impervious cover are *pathways* of the income gap, not confounders of it.
5. **No effect on heat illness can be estimated from the planned data.** There is no heat-illness outcome in it, LST is
   not personal exposure, and PLACES is partly built from the same ACS demographics (section 6).

## 2. The estimands (written before any data are pulled)

| ID | Estimand (one sentence) | Role |
|---|---|---|
| **E1** | Among residents of each pilot county, the difference in mean summer clear-sky late-morning LST between people living in tracts in the lowest and the highest fifth of tract median household income (ACS 2020-2024 5-year). Fifths are population-weighted, so each holds about 20% of residents. | Primary |
| **E2** | The population-weighted difference in tract mean LST per doubling of tract median household income, with county fixed effects. | Primary (gradient) |
| E3 | Canopy and impervious-cover gaps by income fifth, defined as for E1. | Secondary, descriptive |
| E4 | Share of the E2 gradient that goes away when canopy and impervious cover enter the model. | Secondary, a *descriptive decomposition*, not causal mediation |
| E5 | Residents aged 65+ in each income fifth by LST fifth: overlap of exposure and age, shown as separate layers. | Secondary, descriptive |

Why these choices:

- **Population weighting.** It answers a question about *people*. Unweighted results describe *places* and are
  reported beside it.
- **Within-county fifths.** Neighbours share a regional climate and a jurisdiction. The pooled tri-county version is a
  sensitivity row. *Which one is the headline is a decision for the owner.*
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

- Poorest tracts were hotter than the richest in 76% of 1,056 US counties [benz2021-surface-heat-race-class]. This is
  LST anomalies during extreme events; the period and interval are not in our record.
- Low-income blocks had less tree cover in 92% of US urbanized areas [mcdonald2021-tree-cover-income].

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
4. Flag tracts dominated by water, parks or airports, and tracts with very small populations. The exclusion threshold
   is to be set with the environmental-justice researcher.
5. Report how many tracts each rule removes, by county.

**B. Describe.** For each county:

- n tracts;
- missingness;
- median and IQR beside mean and SD of LST, canopy, impervious cover and income;
- the five fifth-specific mean LSTs, weighted and unweighted.

**C. Estimate E1 and E2.** E1 is a difference of weighted means. E2 is one weighted least-squares regression:
`LST ~ log2(income) + county`. No other covariates, because this is the total disparity (section 1, point 4).

**D. Two kinds of interval, both reported and labelled:**

- **Measurement interval (the primary interval for E1).** We observe every tract, so E1 is a census quantity and has no
  sampling error from sampling tracts. Its uncertainty comes from three sources:
  - **ACS sampling error.** It moves tracts between fifths. We propagate it by Monte Carlo: draw incomes from each
    tract's MOE, re-rank, recompute E1, and repeat 1,000 times.
  - **Scene and year choice for LST.** Recompute E1 per summer and per composite rule, and show the range.
  - **LST retrieval error.** RMSE is about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7); urban error is
    not quantified [malakar2018-landsat-lst]. Shared bias cancels in a difference; bias that differs by surface type
    may not. This part is not quantified.
- **Process interval (for E2, and for comparisons with other years or regions).** This treats the pattern as one
  realisation of a spatial process. Neighbouring tracts are not independent, so ordinary standard errors are too
  small. The primary method is a spatial block bootstrap: resample contiguous groups of tracts, at two or more block
  sizes.

**E. Do not "adjust away" the answer.** In the DAG (section 5), canopy and impervious cover lie *between* income and
LST. A model that includes them estimates E4: the gap *not accounted for* by land cover. That is a useful description,
but it is a different quantity. It is not a less-biased E2.

**F. Results text.** Effect size and interval first, labelled "area-level association, LST". No
"significant/non-significant" language [greenland2016-p-value-misinterpretations].

Whether a given LST gap matters in practice is a domain question for the heat-stress scientist. For scale: in European
cities, vegetation's association with heat index was about one sixth of its association with surface temperature
(crowdsourced stations, 2019 heatwave; not South Florida) [chakraborty2022-urban-humidity].

### Synthetic demonstration (SYNTHETIC; describes no real place)

The script `analysis/round_a/heat_income_gap_synthetic.py` runs this exact workflow on an invented 24 x 24 lattice
(576 pseudo-tracts). In the invented process, income influences "LST" only through canopy, impervious cover and a shared
"coast" variable.

- It uses numpy only, seed 20261210, and re-uses the repo's Moran's I code.
- The output is saved beside it, and a rerun is byte-identical.

Labels for all numbers in the table: metric, synthetic surface-temperature variable (K); data type, simulation; place,
invented lattice; time, none; uncertainty, Monte Carlo SE of a coverage near 0.95 with 400 replications is about 0.011.

| What it shows | Synthetic result |
|---|---|
| Residuals of E2 are spatially autocorrelated | Moran's I = 0.558 (rook W, row-standardised, 999 permutations, pseudo-p 0.001; approximate for residuals) |
| Ordinary SEs are too small | Mean classical SE 0.126 vs true sampling SD 0.197 |
| Coverage of nominal 95% intervals (400 replications) | Classical 0.765; iid tract bootstrap 0.795; spatial block bootstrap 0.940 (64 blocks) and 0.938 (16 blocks) |
| Adjusting for mediators changes the question | Total slope -2.51 K per doubling; with canopy and impervious cover in the model, -0.38 K. The remainder is the shared "coast" cause, not a direct income link |
| ACS-type error in income shrinks a fifth-based gap toward zero | Gap 3.35 K with income taken as exact; adding tract CVs of 5-35% gives a median of 2.67 K (2.5-97.5%: 2.34-2.99 K) |

Lessons for the real analysis:

- Plan for the spatial correction.
- Never present E4 as the "true" disparity.
- Expect published-income fifth gaps to be *attenuated* if ACS error is unrelated to LST. This is an assumption, not a
  correction.

The block bootstrap worked in *this* invented process only. Its primary methods source is not yet in
`bibliography.json` (requested below).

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
| Residual I clearly positive (expected) | Keep the descriptive point estimate. Use a spatial block bootstrap interval. Fit a **spatial error model** as a sensitivity row. | The estimand is the descriptive gap. A spatial error model re-weights tracts and so estimates a slightly different quantity. |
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

DAGitty text (paste into dagitty.net). `[latent]` marks nodes we do not observe in the planned data.

```
dag {
  H      [latent]   "history and structure: redlining, segregation, development era, housing age"
  G                 "geography: distance to coast, sea breeze, elevation, water"
  Amen0  [latent]   "past land cover and amenities (drive sorting)"
  Age               "tract age structure (ACS)"
  Inc    [exposure] "tract median household income (ACS, with MOE)"
  C                 "tree canopy"
  Imp               "impervious surface"
  S      [latent]   "true surface temperature field"
  LST               "Landsat LST: clear-sky, late-morning measurement of S"
  Cloud  [latent]   "cloud cover (decides which scenes exist)"
  Tair   [latent]   "air temperature / heat index where people are"
  AC     [latent]   "housing quality and working AC"
  Work   [latent]   "outdoor work"
  Chronic [latent]  "chronic illness (true prevalence)"
  PLACES            "CDC PLACES modelled prevalence"
  Care   [latent]   "care access and coding practice"
  Y      [latent, outcome] "heat illness (true)"
  Yrec   [latent]   "recorded heat-illness ED visits / admissions"

  H -> Inc   H -> Amen0   H -> Imp
  G -> Inc   G -> Amen0   G -> S   G -> Tair
  Amen0 -> Inc   Amen0 -> C   Amen0 -> Imp
  Age -> Inc   Age -> Chronic   Age -> Y
  Inc -> C   Inc -> Imp   Inc -> S   Inc -> AC   Inc -> Work   Inc -> Chronic   Inc -> Care
  C -> S   Imp -> S   C -> Tair   Imp -> Tair   S -> Tair
  S -> LST   Cloud -> LST
  S -> Y   Tair -> Y   AC -> Y   Work -> Y   Chronic -> Y
  Chronic -> PLACES   Age -> PLACES   Inc -> PLACES
  Y -> Yrec   Care -> Yrec
}
```

The arrows that carry the argument:

| Arrow | Reason it is drawn |
|---|---|
| Amen0 -> Inc and Amen0 -> C | **Sorting.** Greener, cooler places attract higher incomes, and income also buys canopy (Inc -> C). In a single cross-section this is a two-way relationship that cannot be separated. |
| H -> Inc, H -> Imp | Historical disinvestment shapes both today's incomes and today's built form. It is mostly unmeasured. |
| G -> Inc, G -> S, G -> Tair | Coast and sea breeze affect both property values and temperatures. This is a shared cause. |
| Inc -> S (direct) | Roof materials, lot size, pools and irrigation are not captured by canopy or impervious cover. |
| S -> LST <- Cloud | LST is a *measurement* of surface temperature that exists only on clear days. Analysing only tracts and scenes with clear pixels is selection [hernan2004-selection-bias]. |
| S -> Tair -> Y | Surfaces warm the air and raise radiant load, but LST is not air temperature [muse2024-miami-lst-sat]. |
| Inc -> PLACES, Age -> PLACES | PLACES is modelled from survey data plus demographic and area-poverty inputs [zhang2014-mrp] [wang2018-sae] [cdc-places-2025-tract]. Using it as an outcome against ACS income is partly circular. |
| Y -> Yrec <- Care | Recorded heat illness depends on care-seeking and coding. Administrative coding undercounts heat illness [harduarmorano2016-florida-hri]. |

## 6. What we can and cannot estimate

| Quantity | With planned data? | Why |
|---|---|---|
| LST gap and gradient by income (E1, E2) | **Yes, descriptive** | No identification assumptions are needed. Area-level, LST only. |
| Canopy and impervious-cover gaps by income (E3) | **Yes, descriptive** | Same as above |
| Share of the LST gap that goes with land cover (E4) | **Yes as a description; no as causal mediation** | Causal mediation needs no unmeasured mediator-outcome confounding. G and H violate that. |
| Overlap of older residents and LST (E5) | **Yes, descriptive** | Exposure and age kept as separate layers |
| *Causal* effect of income on LST | **No** | Not a well-defined tract intervention. Sorting (Amen0) and history (H) are unmeasured. |
| Canopy -> LST, conditional on impervious cover, coast, income and housing age | **Only as an adjusted area-level association (low certainty)** | Adjustment set from the DAG: {Imp, G, Inc, housing age as a partial proxy for H}. Three cautions: |
| | | (i) Tract LST is partly an arithmetic mix of canopy and non-canopy pixels, so the slope describes today's surfaces, not what planting would achieve. |
| | | (ii) Process scale is 60-90 m in one temperate city [ziter2019-canopy-impervious] vs kilometre-wide tracts [fotheringham1991-maup]. |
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
| Exposure definition | Summer months vs May-June (the LST peak [muse2024-miami-lst-sat]); each single summer vs a multi-year composite; median vs mean of scenes | Scene and season dependence |
| Exposure metric | LST vs any air-temperature or heat-index layer, if one is approved | Whether the conclusion survives leaving LST |
| Income measure | Median household income; poverty rate; per-capita income | Construct choice |
| Grouping | Within-county fifths; pooled tri-county fifths; continuous gradient | Headline framing |
| Weighting | Population; unweighted; population aged 65+ | People vs places vs older people |
| Scale and zoning (MAUP) | Block group, tract, ZCTA, hexagon grid [fotheringham1991-maup] | Unit dependence. Block-group ACS MOEs are large |
| Spatial weights | Queen, rook, kNN with k = 4, 6, 8 | Moran's I and SE dependence on W |
| Interval method | Spatial block bootstrap (two or more block sizes); spatial error model | Inference under autocorrelation |
| Exclusions | With and without water, park and airport flags, small-population tracts, and high-CV (above 40%) income | Influence of edge tracts |
| Missing LST | Complete-case; more scenes; multiple imputation with income, canopy, impervious cover and neighbours' LST; delta shifts for not-missing-at-random | Clear-sky selection |
| ACS error | Monte Carlo re-ranking with each tract's MOE | Misclassification between fifths |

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
  - Rubin's combining rules.
- **PySAL, scipy and statsmodels are not installed here.** The synthetic script uses home-grown numpy code. It has not
  been cross-checked against a maintained library.

---

**Summary:** The honest version of the question is descriptive and specific: is late-morning clear-sky LST higher where
lower-income residents live? Answer it with population-weighted income-fifth gaps and a per-doubling gradient. Each
carries a measurement interval (ACS MOE, scene choice) and a spatially robust process interval. Report them without
adjusting for canopy or impervious cover, which are pathways, not confounders. A synthetic demonstration shows why:
ordinary 95% intervals covered 77% of the time under spatial autocorrelation, against 94% for a spatial block bootstrap,
and adjusting for mediators shrank the slope from -2.51 to -0.38. These are invented numbers. Nothing about heat illness
can be estimated from the planned data.

**Uncertainty and limits:**

- No real data were analysed.
- The synthetic results depend on an invented generating process.
- The block-bootstrap and E-value methods sources are not yet in the bibliography.
- The PLACES measure list was not checked for a heat-illness measure.
- Code was not cross-checked against PySAL (not installed).
- The domain choices are proposals for the named experts: LST composite, exclusion threshold, lag vs error mechanism,
  and practical-importance size.

**Files changed:**

- `docs/research/interviews/round-a/statistician.md`
- `analysis/round_a/heat_income_gap_synthetic.py`
- `analysis/round_a/heat_income_gap_synthetic_output.txt`

**Needs review by:** Ingrid (methodology-auditor), for all causal and interpretive statements and the DAG.

**Decisions for the owner:**

1. Headline E1: within-county fifths (my recommendation) or pooled tri-county.
2. Whether to add an air-temperature or heat-index exposure layer, so the project can answer the question about air
   rather than surfaces.
3. Whether to freeze this plan (estimands, exclusions, sensitivity panel) as a pre-registration before any data pull.
4. Whether to pursue a data-use agreement for heat-illness counts, which every health arrow in the DAG requires.
5. Ask the evidence librarian to source the spatial block bootstrap, the continuous-outcome E-value approximation and
   Rubin's rules.
