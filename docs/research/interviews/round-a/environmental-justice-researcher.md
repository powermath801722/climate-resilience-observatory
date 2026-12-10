# Imani, environmental justice researcher: Step 10 interview, Round A (2026-12-10)

**Revised 2026-12-10** (one author-revision round, design-review D20, against the methodology auditor's challenge `docs/research/audits/round-a-challenge-2026-12-10-environmental-justice-researcher.md`). The Revision record is section 8. Section 7 is a new, separate **proposal** for red-team item 5; it decides nothing.

**Owner's question.** Design a framework to study unequal heat exposure across South Florida tracts without building a simplistic vulnerability ranking. Which indicators, from which datasets, at what geography? How do weighting choices change who looks "most vulnerable"? How should uncertainty be shown? What should we do now that EJScreen and CEJST are no longer hosted by the federal government?

No app exists yet and I have run nothing on real South Florida tracts. Everything below is a design, plus one demonstration on fabricated data that is labelled as such.

---

## The short answer

1. **Do not build one ranking. Build four separate layers**: a surface-heat layer (land surface temperature, LST), sensitivity, adaptive capacity, and context (displacement pressure, archived EJ tools). Exposure, vulnerability and risk stay separate, as the claim rules require. I reserve the word "exposure" for a layer built on air temperature or heat index; the LST layer is named for what it measures. A composite is an optional view, shown only with its weight spread and its survey error.
2. **Geography.** The primary unit is the 2020-vintage census tract (ACS 2020-2024 5-year). Block groups, and ZCTA or hexagon grids, are scale checks, because results move with the unit (MAUP).
3. **Weighting.** Even highly correlated weightings change which tracts cross a top-k cut-off, which is where targeting decisions are made. A synthetic demonstration shows this below. The real South Florida version is the first deliverable, not a finding yet.
4. **Uncertainty.** Every tract shows its ACS margins of error, how much its rank moves across weightings, how sensitive its top-group membership is to survey error (resampled around the published estimates; not a probability), and the measurement limits of satellite surface temperature.
5. **EJScreen and CEJST.** Treat them as frozen, badged, archived context. Do not build on them. Rebuild the concept from public primary sources that are still published, and re-check their status on a schedule.

---

## 1. Three questions kept apart

| Question | What answers it | What it must never become |
|---|---|---|
| Where are surfaces hottest, and who lives there? (surface-heat layer) | Satellite land surface temperature (LST), impervious surface, canopy | A statement about air temperature, or about any resident |
| Who is more sensitive, or has less capacity to cope? (vulnerability) | ACS indicators, with margins of error | "The" vulnerability, or a probability of harm |
| Where do the two overlap, and how sure are we? | A side-by-side or bivariate overlay | A single risk score |

A fourth, separate layer shows displacement pressure beside any greening map. It is context, not prediction.

---

## 2. Indicators, datasets, geography

### Surface-heat layers (LST and land cover; surface, not air)

| Indicator | Dataset | How computed | Limits to print on the layer |
|---|---|---|---|
| Summer clear-sky daytime LST | Landsat Collection 2 Level 2 (Planetary Computer) | Area-weighted tract mean in an equal-area CRS, plus SD, P90, valid-pixel count; suppress tracts with under 50% valid land pixels | LST is not air temperature. In Miami-Dade summer it is not significantly related to air temperature (scientific-uncertainty.md section 2), so LST's validity as a proxy for what residents experience is unestablished locally. Retrieval RMSE is about 2.2-2.3 K at non-urban land sites for Landsat 5/7; I have seen no equivalent figure for Landsat 8/9, and urban error is not quantified [malakar2018-landsat-lst]. Clear-sky, late-morning overpass only |
| Impervious surface, tree canopy | NLCD annual products | Tract fractions, water excluded | Canopy is modelled and tends to miss narrow street-tree canopy (dataset-inventory.md). These are explanatory land-cover layers, not vulnerability inputs. In national work, hotter tracts during extreme summer surface-heat events are associated mainly with built-up land and less vegetation; the study is descriptive, not causal [benz2021-surface-heat-race-class] |

**A gap to state, not hide.** Night-time heat, heat index and indoor temperature are not available at tract scale. Stations are points and ERA5 is too coarse to use as a tract layer. In summers 1950-2020, daily-minimum heat index and WBGT rose significantly at all eight Florida stations studied, with the largest increases at coastal central and southern sites; WBGT was estimated from standard meteorological variables, not measured [mcallister2022-florida-summer-heat-stress]. A daytime LST layer does not capture that night-time burden. The cited evidence does not rank which burden matters most for health.

### Sensitivity and adaptive capacity (ACS 2020-2024 5-year, each with its `_M` margin of error)

- **Sensitivity:** share aged 65+, children, disability, and 65+ living alone (expect very high CVs at tract level).
- **Adaptive capacity and structural position:** poverty or low income, renter share and cost-burdened renters, households without a vehicle, limited-English households, mobile-home units, outdoor-work occupations as a proxy for occupational exposure.
- **Why these:** in Miami-Dade, areas with the highest severe heat-related illness rates had hotter LST and/or higher proportions of outdoor workers, Indigenous residents, people in poverty, mobile-home residents and households with children. The outcome is severe heat-related illness rates, the unit is areas (an ecological analysis), and the heat metric is LST rather than air temperature [uejio2024-miami-dade-heat-action-plan]. I read this from its bibliography record, not the full paper. "Indigenous residents" is on the study's list but is not an index input here, because race and ethnicity are handled as stratifiers (below, owner decision 2).
- **ACS table and variable IDs are not named here.** I would not write them from memory. The data-pipeline-engineer confirms them from the Census variable metadata.

### What is missing, and why it matters here

AC ownership and operability, energy burden and power-outage exposure by tract are not loaded (research-gaps.md Tier 2). The American Housing Survey and the Residential Energy Consumption Survey are candidate sources, but neither URL was verified in this project [census-ahs] [eia-recs].

A national heat vulnerability index scored the Southeast lowest; AC prevalence was one of its four factors, and the project register records the low score as partly reflecting AC prevalence [reid2009-heat-vulnerability-mapping]. I have not read the paper's full text. **My reading, not Reid's finding:** imported uncritically, an index that treats AC prevalence as protective could under-rank households that cannot afford to run AC, renters, mobile-home residents and outdoor workers. The only Florida outage evidence I hold is indirect: after Hurricane Irma, nursing-home residents whose facility lost power had higher odds of death within 7 days (OR 1.25, 95% CI 1.05-1.48); observational, facility-level, heat not measured [skarha2021-irma-nursing-homes-power]. **Until AC and outage data exist, every South Florida index is incomplete on variables the cited evidence identifies as important, and the layer must say so.** Section 7.4 proposes the note text.

### Race and ethnicity: a stratifier, not an index input

My position (open to challenge, see section 6): race and ethnicity are not weighted into the vulnerability index. They are used to report who bears the surface heat.

- In the extreme summer surface-heat events analysed, racial disparities in LST persist after adjusting for income in 71% of 1,056 counties [benz2021-surface-heat-race-class].
- In 169 of the 175 largest US urbanized areas, the average person of colour lives in a tract with higher summer daytime surface urban heat island intensity than the average non-Hispanic white person [hsu2021-suhi-disparities].
- CEJST does not include race [edgi2025-cejst-removal]. My reasoning: an index that excludes race cannot detect a racial disparity, and an index that includes it blends "who is hit" with "who is flagged".
- The equity output is **"Summer daytime LST by group"**, a population-weighted comparison with intervals. It is an area statement ("the average resident of group X lives in a tract where ..."), never a statement about a person. It is not called an exposure comparison until an air-temperature or heat-index layer exists.

**Specification of the equity output** (to be agreed with the statistician):

- **Estimand, one sentence.** For each group g, the difference in kelvin between the population-weighted mean summer clear-sky late-morning LST across the tracts where g's residents live (each tract weighted by g's ACS population) and the same quantity for a reference, within each county and across the three counties, for a named multi-scene summer composite.
- **Reference.** Two comparisons. (1) Each group against all residents of the same county, which avoids picking a "majority" group: the audit notes the conventional minority groups may be local majorities in the pilot counties, and I have not checked the ACS counts. (2) Each group against non-Hispanic white residents, only for comparability with [hsu2021-suhi-disparities] and [benz2021-surface-heat-race-class].
- **Income-stratified version** alongside, as in [benz2021-surface-heat-race-class]. It is descriptive; it does not "adjust away" structural factors.
- **What enters the interval.**
  - ACS MOEs on group counts: Monte Carlo, independent errors assumed, clipped at zero.
  - Scene-to-scene variation across the composite's dates: resample scenes.
  - Spatial dependence between tracts: the statistician chooses the method (for example a spatial block bootstrap). I do not.
  - Within-tract LST spread: the mean ignores it, so a P90 version is shown as a sensitivity.
  - Retrieval error: assumed to be a near-common offset that largely cancels in a difference. That is unverified, because urban error is not quantified [malakar2018-landsat-lst]. Shown as "not quantified".

### Context layers, kept off the main index

- Displacement-pressure indicators: susceptibility and change shown as two groups, with the Census significance test on change (knowledge methods/02).
- CDC PLACES tract estimates (`cdc-places-2025-tract`): modelled, 95% CI. Per the epidemiologist's notes (`knowledge/environmental-epidemiologist/docs/04`), the model inputs are BRFSS individual demographics, county poverty and census block populations, so tract values largely reflect population composition. I did not re-read CDC's pages. Shown beside the index, not inside it.
- CDC/ATSDR SVI, as an explicit comparison index [flanagan2011-svi] [atsdr2024-svi]. Never averaged with ours.
- FEMA NRI as context only, and only after its technical documentation has been read (section 7.3). The project text says its Heat Wave expected annual loss depends on county event records and exposed dollar value, so it ranks wealthy areas as higher-loss (dataset-inventory.md). I have not checked that against FEMA documentation [fema-nri-techdoc].
- HOLC redlining grade: excluded from the index. Coverage of the pilot counties is not verified. It would appear only as a "marker of structural disinvestment", never as a cause (see claim card).

### Geography

- **Primary:** 2020-vintage tracts (TIGER/Line 2025), ACS 2020-2024. The PLACES pilot-county aggregation returns 698 + 415 + 364 = 1,477 tract rows (dataset-inventory.md). That must be reconciled with the TIGER count.
- **Second scale:** block groups, where ACS margins of error are larger and some indicators will drop out. They are shown where they change the answer. Archived EJScreen is a block-group product.
- **MAUP check:** rerun at ZCTA or hexagon. ZCTAs do not nest in tracts, so values pass through a population-allocated relationship file, not a join.
- **Barrier islands and keys:** neighbours defined explicitly for any spatial statistic.
- **Unweighted means places, population-weighted means people.** Say which, on every layer.

---

## 3. How weighting changes who looks "most vulnerable"

### What I would run on the real tracts

| View | What it tests |
|---|---|
| A: equal weight per theme (SVI-style percentile summation) | The conventional baseline [flanagan2011-svi] |
| B: heat-sensitivity weighting (age and isolation up-weighted) | A defensible alternative reading of "heat vulnerable" |
| C: equal weight per indicator | Equal-per-theme silently up-weights indicators in small themes |
| D: PCA factor scores, shown beside an equal-weight version | PCA weights encode variance, not harm. That is my reasoning about PCA in general, not a finding of the Detroit study cited below |
| E: leave-one-indicator-out; with and without an AC proxy once one exists | Which single choice moves the list |
| F: random weight sweep (pre-specified space, below) | Each tract's rank range across all admissible weightings |
| G: same indices at block group | Scale dependence |

The output is a three-way classification, not a list:

- **High under every tested weighting** (the robust core)
- **High under some weightings** (contested)
- **High only if survey error falls one way** (membership sensitive to survey error)

Tracts with a heat-relevant indicator suppressed form a fourth group, "incomplete" (section 7.2).

**Pre-specification of the weight sweep and the "robust core" (proposal; a value choice for the owner, new decision 6).** The core's membership depends on the weight space, so it is fixed before any real-tract result is seen:

- **Weight space.** The four theme weights on the simplex, each between 0.5 and 2 times its equal weight (0.125 to 0.50 for four themes). Sampling uniform over that region, 5,000 vectors, fixed seed.
- **Core size as a function of bound width.** Report it at three widths: 0.75 to 1.33 times equal weight, 0.5 to 2 times, and an unconstrained floor of 0.05 per theme. A narrow sweep reproduces the base list and a sweep admitting near-zero weights shrinks the core towards empty, so the reader sees both ends.
- **Core definition.** In the top k (k fixed in advance, for example the top 10% of tracts) under every sampled vector and under every named view A to E and G.
- **Ties.** Tied tracts share the better rank ("min" method, as in the demo script). The number of tracts tied at the cut-off is reported and those tracts are flagged. The demo has a tie at rank 6, so ties do occur.
- These numbers are my proposal for discussion. They are not derived from evidence.

Outcome-supervised weights are possible only with local health data under a data-use agreement, jointly with the epidemiologist. A supervised index cannot then be "validated" on the outcome it was fitted to.

### What the literature says about how much this matters

- In Detroit, an unsupervised PCA heat vulnerability index was not associated with extreme-heat mortality, while an outcome-supervised one was [conlon2020-hvi-pca-critique].
- Across 13 validation studies, higher index scores usually went with more health risk, but the relationship was weak [niu2021-hvi-systematic-review].
- After Hurricane Sandy, prevailing social vulnerability indices had lower construct validity than weighted or profile configurations [rufat2019-social-vulnerability-validity].
- Of 106 disaster risk and vulnerability indices reviewed, only 19% ran any sensitivity or uncertainty analysis [beccari2016-indicators].
- No index has been validated against heat-health outcomes in the three pilot counties (research-gaps.md Tier 1 gap 4).

### Demonstration on SYNTHETIC data (60 fabricated tracts, seed 20261210; describes no real place)

Script: `knowledge/environmental-justice-researcher/examples/index_weighting_rank_sensitivity.py`. Saved output: `knowledge/environmental-justice-researcher/examples/index_weighting_rank_sensitivity.output.txt`. All numbers below are copied from that output. I have no shell and did not rerun it; the statistician should rerun it from a clean checkout.

**What this demonstration can speak to: weighting and survey-error resampling.**

| Result | Value |
|---|---|
| Top-10 tracts shared by weighting A (equal themes) and B (age/isolation 0.45) | **7 of 10** |
| Spearman correlation of the two full rankings | 0.911 |
| Median and maximum rank move, A to B (whole list; the maximum, SYN-042, is outside the top 10) | 4.5 and 22 |
| Tracts whose top-10 membership holds in at least 90% of survey-error draws (A) | 4 |
| Tracts whose membership is sensitive to survey error (share of draws 0.10 to 0.90) | 13 |

The survey-error rows describe sensitivity of membership when each estimate is redrawn around its published value. They are not probabilities that a tract truly belongs in the top 10, and resampling around observed values probably overstates stability for tracts observed at the top (an auditor hypothesis for the statistician to confirm).

| Synthetic tract | Rank under A | Rank under B | Top-10 sensitivity to survey error under A (share of draws) |
|---|---|---|---|
| SYN-006 | 1 | 2 | 0.977 |
| SYN-041 | 8 | 13 | 0.725 |
| SYN-036 | 9 | 12 | 0.530 |
| SYN-059 | 15 | 5 | 0.062 |

**What this demonstration cannot speak to: suppression.** I withdraw the earlier "9 of 10 if suppressed" figure as evidence about suppression, for three reasons.

1. **The error model makes suppression random.** Every synthetic MOE is proportional to its estimate (script lines 89-90), so each indicator's CV is unrelated to the tract's level. On real ACS shares the standard error does not scale with the estimate; under a simple sampling model CV falls as the share rises. That is reasoning from CV = SE / estimate, not a result, and ACS design effects may change it. It is tested on real tracts first (validation item V11).
2. **The "handled" rebuild is not one of the policies in the protocol.** The script sets suppressed cells to missing, ranks each indicator among surviving tracts, and averages each tract's available ranks. `methods/01-index-sensitivity-protocol.md` step 4 requires one policy for every tract: drop the indicator everywhere, aggregate geography, or flag the tract "low reliability". My own note `docs/02-acs-margins-of-error.md` section 3 warns against exactly this per-tract change of composition.
3. **The summary hid what dropped out.** The suppressed cells were all 60 mobile-home cells, 40 of 60 living-alone-65+ cells and 18 of 60 no-vehicle cells (118 of 480 in total: 109 with CV above 40% plus 9 zero estimates). Those are the small-group indicators this design selects as heat-relevant. A near-unchanged top 10 says nothing reassuring when the indicators that matter most are gone.

I have not regenerated the demonstration: it needs a shell, and editing the script without rerunning it would break the "script reproduces saved output" guard. Hand-off: the statistician regenerates synthetic MOEs from a sampling model in which SE does not scale with the estimate, applies one whole-index policy, and reports which indicators drop out. Which policy applies is owner decision 7 (D8).

**Lesson.** A rank correlation of 0.91 sounds reassuring, yet three of the ten "worst" tracts change. Survey error shifts the list again. One synthetic tract is stable, one moves with weights, one is sensitive to survey error, and one enters the top 10 only under B.

**What I cannot say.** I cannot say which South Florida tracts these would be. My expectation (a hypothesis, not a result) is that mobile homes, outdoor work and the missing AC variable will move the list most.

---

## 4. Presenting uncertainty

### Layout of a tract card (placeholders only; no real values)

```
Tract 12086xxxxxx (2020 vintage)                     [LAYOUT ONLY]
Surface heat: LST, summer clear-sky, late-morning overpass
   xx.x C mean, SD x.x, P90 xx.x, n = xxx valid pixels, coverage xx%
   "Land surface temperature. Not air temperature."
Indicators: estimate +/- MOE (90%), CV badge per indicator
   (CV 30-40% warn, above 40% suppressed: "Observatory convention")
Index views: A rank band | B rank band | weight sweep range [lo-hi] of N tracts
   (rank band = 90% rank interval across survey-error draws; descriptive)
Sensitivity to survey error: in the top 10% in xx% of 2,000 draws
   resampled around published estimates. Not a probability.
Reliability: xx of xx indicators usable. Missing: [indicator names]
"Relative rank among N tracts, ACS 2020-2024 5-year. Not a probability
 of harm. Not a statement about any resident."
Not included: air-conditioning operability, power-outage exposure.
```

### Rules

1. **Five labels on every number:** metric, data type, place and scale (weighted or not), time, uncertainty. "Not quantified" is allowed, a blank is not.
2. **Rank bands, not rank numbers, defined from the simulated rank distribution.** A tract's band is its 90% rank interval across the survey-error draws, labelled descriptive and not a test. It inherits the resampling-around-observed-values limit in rule 5. If any pairwise ordering is ever shown, it uses the handbook's z-test with multiplicity control across the tract family, not overlapping intervals. Robust, contested, sensitive and incomplete tracts look different on the map.
3. **Side-by-side maps** of surface heat and vulnerability, plus a bivariate overlay. No single "risk" colour ramp.
4. **A weight slider** with a live top-10 overlap counter, and both lists visible together.
5. **Margins of error carried through.** Percentages use the Census proportion formula and sums use root-sum-square. These ignore covariance, and the app says so. The tract-level simulation draws each estimate from Normal(estimate, MOE/1.645), **clipped to [0, 100]**, assumes independent errors, and uses at least 1,000 draws with a fixed seed. **Limits stated on screen:** for small proportions with large MOEs, clipping piles probability at 0; and because draws are centred on the observed estimates, top-k stability is probably overstated for tracts observed at the top. The badge reads "Sensitivity to survey error (resampled around published estimates). Not a probability." Whether a shrinkage or other bias-aware approach is needed for top-k membership is the statistician's decision.
6. **Reliability thresholds are ours.** The Census handbook sets no hard-and-fast acceptable-error rule, so the 30% and 40% CV rules are labelled "Observatory convention" [census2020-acs-general-handbook]. Whether the 40% display rule also applies to index inputs, and under which policy, is open (owner decision 7, D8). Whichever is chosen applies to every tract, and the index is also shown rebuilt under it.
7. **No ordering of tracts whose estimates are not statistically different.** Overlapping confidence intervals are not a valid test; ranking over 1,000 tracts is a multiple-comparison problem (handbook ch. 7).
8. **Hot-spot or cluster maps** carry BH-FDR adjustment, W, permutations and an "exploratory" title, or they are not shown.
9. **Scale shown, not buried.** Where block group and tract disagree, both appear.
10. **Causal wording.** "Associated with", never "effect" or "caused". Redlining is described as a marker of structural disinvestment. Whether the 1930s maps caused today's differences is debated between Aaronson et al. and Fishback et al., and neither studies heat [aaronson2021-holc-maps-effects] [fishback2024-fha-redlining]. That question escalates to the research director.
11. **Words that stay off the screen:** "hottest neighbourhoods" without "LST", "exposure" for an LST layer, "most vulnerable tracts" as a bare list, any sentence about a household from a tract value. Layers and group comparisons are titled by metric, for example "Summer daytime land surface temperature (LST)" and "Summer daytime LST by group".

---

## 5. EJScreen and CEJST: what to do now

### What I could verify today (2026-12-10)

- **Direct checks failed.** My fetches of epa.gov, whitehouse.gov and screening-tools.com did not resolve. Those hosts are outside this session's allowed network list. I did not read any current official page.
- **One web search** (secondary, untrusted) returned a summary pointing at the Harvard Environmental and Energy Law Program's tracker as listing both tools as removed, and at unofficial copies at screening-tools.com. I did not open those pages. I rely on none of it. For the evidence librarian only, as unread leads, not evidence:
  - https://eelp.law.harvard.edu/tracker/ceqs-climate-economic-justice-screening-tool-removed/
  - https://eelp.law.harvard.edu/?p=9951
- **Already in the bibliography.** I read the bibliography records on 2026-12-10, not the underlying pages (screening-tools.com and the PEDP pages did not resolve):
  - EDGI documents EJScreen's removal from epa.gov on 5 February 2025 [edgi2025-ejscreen-removal].
  - PEDP reports White House access to CEJST v2 ended on 22 January 2025 [pedp2025-cejst-reconstruction].
  - PEDP offers an unofficial reconstruction of EJScreen [pedp2025-ejscreen-reconstruction].
  - Block-group EJScreen data sit on Harvard Dataverse, DOI 10.7910/dvn/rlr5ax [epa2024-ejscreen-dataverse].
  - The CDC/ATSDR SVI remains online under a court-order restoration banner [atsdr2024-svi].
- **Not verified:** the agencies' rationale; whether any official successor exists; whether the Dataverse and PEDP files match the federal originals (no comparison has been done). These dates are as reported by archivists, not by the agencies.

### What I recommend

1. **Do not make either tool an input.** Both are frozen, unofficial and cannot be updated to new findings. I would rebuild the concept from primary sources that are still published: ACS, SVI, PLACES, NRI, NLCD and Landsat. Which of their individual indicators we can regenerate must be inventoried from archived technical documentation first. I have not done that.
2. **Use the archives as badged context only.** Rules: use only an archive with a documented provenance chain; record mirror URL, retrieval date and SHA-256; flag `archived-unofficial`; never label current; never mix archived percentiles with recomputed ones. **Provenance test:** compare a sample of values (not one) between the Dataverse copy and the PEDP copy, and against any Wayback snapshot that exists. Differences may reflect version, not corruption (dataset-inventory.md gives the last official version as v2.32, while PEDP calls its copy "v3.2022.3"), and neither comparison proves fidelity to the federal original. **On-screen label:** "EJScreen as archived by [Harvard Dataverse | PEDP], version [string from that archive's own metadata]; EPA access ended 5 Feb 2025 per EDGI." The version string comes from the manifest, not from my text.
3. **Handle the vintage.** CEJST is on 2010 tracts and needs the 2010-to-2020 relationship file allocated by population, not area. The archived layers are older than ACS 2020-2024, so a temporal-mismatch flag is shown. Archived EJScreen data on Dataverse is block-group level. PEDP describes its copy as using ACS 2018-2022 (dataset-inventory.md; unverified).
4. **Compare, but do not call it validation.** Showing whether our index agrees with archived CEJST designations is useful. PLACES, SVI and CEJST are partly built from ACS, so agreement among them is not independent evidence (data-quality-and-provenance.md section 6). For what a national HVI shows against CEJST, see [manware2022-us-hvi-holc-cejst]: CEJST-disadvantaged tracts had a higher mean HVI (19.13 vs 16.68), in a PCA index not validated against outcomes in the abstract.
5. **Store a manifest, not the data.** Large data files are not committed (CLAUDE.md). The repository holds a manifest of URLs, DOIs, dates and checksums; the data-pipeline-engineer chooses where the files live within the Free-plan limits.
6. **Adopt the design bar the federal tools are judged against.** The NASEM consensus report sets it: objectives first, then indicator selection and integration, robustness assessment, community engagement, validation and full documentation [nasem2024-ej-geospatial-tools]. Our index spec, weights and code should be versioned and mirrored publicly so that our own tool cannot disappear the way these did.
7. **Re-check on a schedule.** The evidence librarian reads the official EPA and CEQ pages, EDGI, PEDP and the Harvard tracker each quarter and records a dated result. Successor tools, including state-level ones, are not reviewed here and are unknown to me.

---

## 6. Where I expect disagreement, and what would change my mind

- **A single priority list for funding.** Someone will ask for one. I will offer the "robust core" (high under every admissible weighting and stable under survey error) with its caveats, and the incomplete tracts listed separately, not a ranking. If the epidemiologist shows an outcome-supervised index that holds up on held-out local data, I would give it more weight.
- **Race as stratifier, not input.** The alternative is to include it, as many indices do. I would reconsider if the owner wants the index itself to carry a structural-racism indicator, provided the LST-by-group comparison stays alongside.
- **Leaving AC out.** Excluding an AC proxy is not neutral either. Reid's index gave the Southeast the lowest score with AC prevalence as one of four factors, and the Florida outage evidence is indirect (nursing homes). That AC prevalence masks local vulnerability is my reading, not a cited finding. The data do not exist yet, the index must say so, and I will not impute AC from income.
- **Index validity.** The evidence says validity is weak to moderate and outcome-dependent. I would drop the composite view entirely if local validation shows it is no better than poverty alone.
- **Suppression versus keeping heat-relevant indicators (D8).** I do not claim the display rule must change. I claim the trade-off is the owner's and must be visible (section 7).

---

## 7. PROPOSAL (not a decision): red-team item 5, vulnerability understated where heat risk is likely highest

Source: `docs/research/audits/red-team.md` item 5. **Owner decisions stay open:** D8 (scope of the CV rule) and whether the FEMA NRI layer is included in 12A. Everything here is my proposal, for the statistician, the epidemiologist, the methodology auditor, and the owner. Nothing here is a finding about real tracts.

### 7.1 What I accept and what I would test first

I accept the risk: a planner could read "suppressed" or "incomplete" as "low". I would not adopt the scenario's mechanism as stated. The 60 of 60 and 40 of 60 suppression figures come from a synthetic generator whose MOEs are proportional to estimates (section 3), so they say nothing about which real tracts are suppressed. Two patterns are plausible on real data, and they need opposite handling:

- **(a) Suppression concentrated where the group is small.** Under a simple binomial model CV falls as the share rises (reasoning, untested on ACS). Suppressed tracts would then be mostly low-share tracts, and the harm is that a suppressed tract is scored on its remaining indicators and cannot be told apart from a truly low one.
- **(b) Suppression concentrated in small-population tracts regardless of share** (design effects and small samples). Then it falls on the same tracts across indicators, which the "incomplete" class (7.2) captures directly.

**First step (red-team fix 1):** the statistician runs V11 on real ACS tracts before D8 is decided: share of tracts with CV above 40% and 30-40%, by indicator, county, estimate quartile and tract population. I do not set thresholds.

### 7.2 How suppressed-but-important indicators are shown

"Heat-relevant indicator" means an indicator in the sensitivity and adaptive-capacity lists of section 2; the owner confirms the list as part of D8. State names below are those of `docs/product/page-specs.md` section 1.3.

1. **Never silent, never blank.** A suppressed heat-relevant indicator keeps its row in the tract card and the table. State cell: "Suppressed: CV above 40% (Observatory convention)". Value cell: never blank and never "0". Added text: "Not shown because the survey estimate is too uncertain. This does not mean the value is low."
2. **The owner chooses one of three display options for heat-relevant indicators.** My ranking, with costs:
   - **Option A, my recommendation: map fill stays suppressed; the table and card show the published estimate with its MOE and CV.** The state cell reads "Use with caution: CV above 40%, estimate shown with margin of error". This is the "use with caution with MOE shown" route in the red-team fix. The Census handbook states no hard-and-fast acceptable-error rule [census2020-acs-general-handbook]. Cost: a reader may take a shown number as precise. Quinn's comprehension probe should test that before release. The suppressed value never enters a map fill or a rank.
   - **Option B: coarser geography for that indicator only.** Sum counts over contiguous tracts in the same county until CV is at most 40% (root-sum-square for sums, the proportion formula for shares), shown as a separately labelled "tract group" layer, never as a tract value. Cost: a second geography, MAUP, and more build work. The statistician decides whether it is sound.
   - **Option C: drop the indicator everywhere** (protocol step 4). Cost: it removes the indicators the Miami-Dade study relates to severe heat-related illness [uejio2024-miami-dade-heat-action-plan], so I do not recommend it for them.
3. **A fourth class, "incomplete".** A tract missing any heat-relevant indicator is neither "robust" nor "contested". It is "incomplete", never placed in the robust core, never sorted to the bottom, and listed in its own block: "Not ranked: key indicators unreliable (n tracts)". No silent averaging of the remaining indicator ranks.
4. **Counts line.** The map text summary (page-specs 1.3) gains "`<j>` tracts have at least one heat-relevant indicator suppressed". Wren owns the string; I propose it through the orchestrator.
5. **Legend and transparency page.** P18 lists, per release, the policy, thresholds and counts per indicator and county. The legend card carries a one-line link: "`<n>` of `<N>` tracts lack a reliable estimate for `<indicator>`".
6. **Reliability line on every tract card:** "Reliability: xx of xx indicators usable. Missing: [names]".

**What would change my mind.** If V11 shows suppression only in tracts with negligible group counts, the incomplete class is small and Option A adds little. If comprehension testing shows people read a displayed MOE-flagged number as precise, I would move to Option B or C.

### 7.3 How the FEMA NRI layer is titled and grouped

**Precondition.** [fema-nri-techdoc] is unread: its record says hazards.fema.gov was not reachable and the Heat Wave component details are not reviewed. I cannot name the exact field, reference population for the percentile, or loss method from the sources I hold. Everything below is conditional. If the documentation has not been read before 12A, the owner should drop the layer; nothing in the index depends on it.

What I can cite: NRI multiplies exposure, annualised frequency and historic loss ratio into expected annual loss for 18 hazards, then combines it with Social Vulnerability and Community Resilience scores into relative Risk Index scores for tracts and counties [zuzak2022-nri]. Scores are percentiles [fema-nri-dataverse-v1190], and that record describes a third-party archive of the March 2023 release, to be checked against FEMA's current version.

- **Quantity.** Show the Heat Wave expected-annual-loss component, not the composite Risk Index. My reasoning (documentation unread): the composite folds a social vulnerability score into a hazard layer, which would put a second vulnerability index inside a layer meant as context.
- **Title template.** "FEMA National Risk Index, Heat Wave: expected annual loss, relative percentile (v1.19.0, March 2023 release, archived copy)". The word "risk" appears only inside the product's proper name. It is never "heat risk" or "heat-wave risk".
- **Group.** Context group only, beside PLACES, SVI, archived EJScreen and CEJST, and displacement. Never in the vulnerability group, never in an index, never a default layer.
- **Exclusions.** Not an option in the bivariate overlay with LST or any vulnerability layer (an overlay would read as a risk score, contrary to P05's no-single-risk-layer rule). Not in default sorts or "top N" lists.
- **Legend card text.** "Context only. Relative percentile of expected annual loss from past heat-wave records, from a federal product (March 2023 release, archived copy). Not a measure of health risk or of who is vulnerable." If the documentation confirms that dollar value of exposed buildings and population drives the loss, add: "Higher values can reflect more exposed property value, not greater vulnerability." I will not print that sentence until it is verified; the project text asserting it has not been checked.
- **Check after reading.** Describe, across the pilot tracts, how the heat-wave EAL percentile relates to median home value and to our sensitivity layer. Report it; do not use it to rank.

### 7.4 What the "incomplete without AC/outage data" note says

Placement: every vulnerability view's legend card, the bivariate overlay, the tract card, "About this layer", the Limitations page and the export caveats file.

- **Short form (legend card, tooltip, screen reader, prefixed "Limitation:"):** "Not included: air-conditioning operability, power-outage exposure. No tract-level data are loaded. A low value here does not mean low need."
- **Long form (tract card and Limitations):** "This view uses survey indicators only. It does not include whether homes have working air conditioning, what households spend on cooling, or power-outage exposure, because these are not available by tract in this release. After Hurricane Irma, Florida nursing-home residents whose facility lost power had higher odds of death within 7 days (odds ratio 1.25, 95% CI 1.05 to 1.48); that study is observational, at facility level, and did not measure heat [skarha2021-irma-nursing-homes-power]. A national heat vulnerability index scored the Southeast lowest, with AC prevalence as one of its four factors [reid2009-heat-vulnerability-mapping]. A view without these variables can therefore miss households that lack working cooling. This note describes a gap in the data. It is not an estimate of how large the gap is."
- **Rules.** No imputation of AC from income. The note is retired only when AC or outage data are loaded and documented, and then replaced by a note naming that source and its limits. If the owner pursues AHS or RECS (owner decision 4), their URLs must be verified first [census-ahs] [eia-recs].

### 7.5 Reviewers and open decisions for this proposal

Statistician: V11, the suppression policy, Option B soundness. Epidemiologist: whether heat-relevant indicators are the right list. Methodology auditor: wording against the claim rules. Owner: D8, FEMA layer inclusion, Option A, B or C.

---

## 8. Revision record (design-review D20, one author-revision round, 2026-12-10)

Finding IDs are those of Ingrid's challenge. "Accepted" means my text changed as she proposed. Nothing below was rerun: I have no shell.

| ID | Response | What changed, or why I kept my text |
|---|---|---|
| M1 | Accepted in part | Demo withdrawn as evidence about suppression; the three problems and which indicators dropped out are stated (section 3). **Kept:** I do not regenerate or edit the script. I cannot rerun it, and an edited script with an unreproduced output would break the reproduction guard. Handed to the statistician. Problem 1 (CV falls with share) is auditor reasoning, untested; I use it as a hypothesis to test at V11, not as a fact. The policy conflict is named as owner decision 7 (D8). |
| M2 | Accepted | Short answer item 3 reworded as proposed. |
| M3 | Accepted | Rule 2 defines rank bands from the simulated rank distribution, labelled descriptive; pairwise ordering only by z-test with multiplicity control. |
| M4 | Accepted | Badge relabelled "not a probability"; "resampled around published estimates"; shrinkage left to the statistician; clipping and the small-proportion limit in rule 5. I treat the overstatement-for-top-tracts point as probable, not proven. |
| M5 | Accepted | Weight bounds, distribution, core size by bound width and tie handling pre-specified as a proposal (owner decision 6). The numbers are mine, not evidence. |
| M6 | Accepted | Layer and equity output named by metric ("LST by group"); "exposure" reserved for air-temperature or heat-index layers; owner decision 8. |
| M7 | Accepted | Estimand, references, interval components and income-stratified version written (section 2). Interval method for spatial dependence left to the statistician. |
| M8 | Accepted | Reid reworded to the register wording, with "masks" marked as my reading; PCA and shared-input points re-attributed to my reasoning and to data-quality section 6; EDGI changed to "does not include race". Same wording fixed in my `knowledge/.../docs/01-composite-index-construction.md`; `risk-and-resilience.md` line 77 is not mine (evidence librarian). |
| m1 | Accepted | Script and output paths cited. |
| m2 | Accepted | Landsat 5/7 qualifier; 1950-2020, daily-minimum and "central and southern"; Benz "extreme summer surface-heat events". |
| m3 | Accepted | "Associated mainly with"; the two "matters most" superlatives removed. Also EJ-m3 per synthesis plan. |
| m4 | Accepted | Full Uejio list including Indigenous residents, plus outcome, unit and metric (synthesis plan finding 1). |
| m5 | Accepted | PEDP wording corrected (records read, not pages); label names the archive and takes the version from metadata; sample comparison replaces one Wayback check. |
| m6 | **Partly disagreed** | I removed the lawsuit detail and the "13 March 2026" dates. I kept the two Harvard tracker URLs, marked unread and not evidence, because the evidence librarian needs the pointer to read them, and deleting it loses a lead without removing any risk. |
| Plan item 2 | Accepted | PLACES inputs named per the epidemiologist's notes instead of "built from ACS". |

---

## Summary

I propose an atlas of four separate layers (surface-heat layer, sensitivity, adaptive capacity, context) on 2020-vintage tracts, with block-group and ZCTA or hexagon checks. Weightings are tested by scenario and by a pre-specified random sweep, and results are reported as robust, contested, sensitive or incomplete tracts rather than a ranking. EJScreen and CEJST become badged, checksummed archived context. Section 7 is a separate proposal for how suppressed indicators, the FEMA NRI layer and the missing AC and outage data are shown.

## Uncertainty and limits

- No real South Florida index has been run. The weighting numbers are from fabricated tracts and show behaviour, not places. The synthetic suppression result is withdrawn as evidence. I did not rerun the demo (no shell).
- The CV-falls-with-share argument and the "top-k stability overstated at the top" argument are reasoning, untested on ACS (V11, statistician).
- LST's relation to air temperature in the pilot counties is unvalidated locally; retrieval error is quantified only for non-urban Landsat 5/7 sites.
- I could not read EPA, White House, PEDP or FEMA pages (hosts not allowed in this session). The EJ archive status rests on bibliography records and archivist reports. Agency rationale, successors and archive fidelity are unverified.
- [fema-nri-techdoc] is unread, so all NRI text in 7.3 is conditional. Reid and Uejio were read from records, not full text. Tate 2012 and Spielman et al. 2020 are in the bibliography but their findings were not reviewed [tate2012-svi-uncertainty] [spielman2020-svi-evaluation].
- AC, energy burden and outage data by tract are not loaded. HOLC coverage of the pilot counties, ACS table IDs, the local ACS group shares, and the TIGER tract count (PLACES gives 1,477 rows) are unverified.
- Disparity evidence is mostly LST. Air-temperature gradients between neighbourhoods are smaller and less studied.

## Files changed

- `/home/user/climate-resilience-observatory/docs/research/interviews/round-a/environmental-justice-researcher.md` (revised; new sections 7 and 8)
- `/home/user/climate-resilience-observatory/knowledge/environmental-justice-researcher/docs/01-composite-index-construction.md` (Reid wording only)

## Needs review by

Ruth (environmental-epidemiologist), Theo (statistician), Ingrid (methodology-auditor).

## Decisions for the owner

1. Whether any composite view is shown at all, and which weightings are the default. Weights are a value choice, not a finding.
2. Race and ethnicity as a stratifier for the LST-by-group comparison (my recommendation), or as an index input.
3. Whether block group is a co-primary unit or only a sensitivity check.
4. Whether to pursue AC and outage data (AHS, RECS or utility partners).
5. Where our own index spec and archive manifest are mirrored publicly.
6. The admissible weight bounds and sampling distribution that define the "robust core" (section 3 proposal).
7. D8: whether the CV above 40% suppression convention applies to index inputs, and if so which display option (7.2 A, B or C) and which index policy.
8. Whether on-screen titles may use "exposure" for LST-based layers. My position: name the metric.
9. Whether the FEMA NRI heat-wave layer is included in 12A at all (7.3); if not read first, I support dropping it.
