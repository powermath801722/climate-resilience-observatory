# Imani, environmental justice researcher: Step 10 interview, Round A (2026-12-10)

**Owner's question.** Design a framework to study unequal heat exposure across South Florida tracts without building a simplistic vulnerability ranking. Which indicators, from which datasets, at what geography? How do weighting choices change who looks "most vulnerable"? How should uncertainty be shown? What should we do now that EJScreen and CEJST are no longer hosted by the federal government?

No app exists yet and I have run nothing on real South Florida tracts. Everything below is a design, plus one demonstration on fabricated data that is labelled as such.

---

## The short answer

1. **Do not build one ranking. Build four separate layers**: a surface-heat exposure proxy, sensitivity, adaptive capacity, and context (displacement pressure, archived EJ tools). Exposure, vulnerability and risk stay separate, as the claim rules require. A composite is an optional view, shown only with its weight spread and its survey error.
2. **Geography.** The primary unit is the 2020-vintage census tract (ACS 2020-2024 5-year). Block groups, and ZCTA or hexagon grids, are scale checks, because results move with the unit (MAUP).
3. **Weighting.** Defensible weightings disagree most at the top of the list, which is where targeting decisions are made. A synthetic demonstration shows this below. The real South Florida version is the first deliverable, not a finding yet.
4. **Uncertainty.** Every tract shows its ACS margins of error, how much its rank moves across weightings, how often it stays in the top group when survey error is resampled, and the measurement limits of satellite surface temperature.
5. **EJScreen and CEJST.** Treat them as frozen, badged, archived context. Do not build on them. Rebuild the concept from public primary sources that are still published, and re-check their status on a schedule.

---

## 1. Three questions kept apart

| Question | What answers it | What it must never become |
|---|---|---|
| Who lives where surfaces are hottest? (exposure proxy) | Satellite land surface temperature (LST), impervious surface, canopy | A statement about air temperature, or about any resident |
| Who is more sensitive, or has less capacity to cope? (vulnerability) | ACS indicators, with margins of error | "The" vulnerability, or a probability of harm |
| Where do the two overlap, and how sure are we? | A side-by-side or bivariate overlay | A single risk score |

A fourth, separate layer shows displacement pressure beside any greening map. It is context, not prediction.

---

## 2. Indicators, datasets, geography

### Exposure proxies (surface, not air)

| Indicator | Dataset | How computed | Limits to print on the layer |
|---|---|---|---|
| Summer clear-sky daytime LST | Landsat Collection 2 Level 2 (Planetary Computer) | Area-weighted tract mean in an equal-area CRS, plus SD, P90, valid-pixel count; suppress tracts with under 50% valid land pixels | LST is not air temperature. In Miami-Dade summer it is not significantly related to air temperature (scientific-uncertainty.md section 2). Retrieval RMSE is about 2.2-2.3 K at non-urban land sites; urban error is not quantified [malakar2018-landsat-lst]. Clear-sky, late-morning overpass only |
| Impervious surface, tree canopy | NLCD annual products | Tract fractions, water excluded | Canopy is modelled and tends to miss narrow street-tree canopy (dataset-inventory.md). These are explanatory land-cover layers, not vulnerability inputs. National work finds built-up land and less vegetation are the proximate physical drivers [benz2021-surface-heat-race-class] |

**A gap to state, not hide.** Night-time heat, heat index and indoor temperature are not available at tract scale. Stations are points and ERA5 is too coarse to use as a tract layer. Night-time heat index and WBGT rose significantly at all eight Florida stations studied, most at coastal southern sites [mcallister2022-florida-summer-heat-stress]. A daytime LST layer can therefore under-describe the burden that matters most in this climate.

### Sensitivity and adaptive capacity (ACS 2020-2024 5-year, each with its `_M` margin of error)

- **Sensitivity:** share aged 65+, children, disability, and 65+ living alone (expect very high CVs at tract level).
- **Adaptive capacity and structural position:** poverty or low income, renter share and cost-burdened renters, households without a vehicle, limited-English households, mobile-home units, outdoor-work occupations as a proxy for occupational exposure.
- **Why these:** in Miami-Dade, areas with the highest severe heat-related illness rates had hotter LST and/or more outdoor workers, people in poverty, mobile-home residents and households with children. That study is area-level and descriptive, and it uses LST rather than air temperature [uejio2024-miami-dade-heat-action-plan].
- **ACS table and variable IDs are not named here.** I would not write them from memory. The data-pipeline-engineer confirms them from the Census variable metadata.

### What is missing, and why it matters most here

AC ownership and operability, energy burden and power-outage exposure by tract are not loaded (research-gaps.md Tier 2). The American Housing Survey and the Residential Energy Consumption Survey are candidate sources, but neither URL was verified in this project [census-ahs] [eia-recs].

A national heat vulnerability index rated the Southeast least vulnerable, largely because AC prevalence is high [reid2009-heat-vulnerability-mapping]. Imported uncritically, that logic would under-rank households that cannot afford to run AC, renters, mobile-home residents and outdoor workers. Florida nursing homes that lost power after Hurricane Irma had higher mortality [skarha2021-irma-nursing-homes-power]. **Until AC and outage data exist, every South Florida index is incomplete on exactly the variables that matter most, and the layer must say so.**

### Race and ethnicity: a stratifier, not an index input

My position (open to challenge, see section 6): race and ethnicity are not weighted into the vulnerability index. They are used to report who bears the exposure.

- Racial disparities in LST persist after adjusting for income in 71% of 1,056 counties [benz2021-surface-heat-race-class].
- In 169 of the 175 largest US urbanized areas, the average person of colour lives in a tract with higher summer daytime surface urban heat island intensity than the average non-Hispanic white person [hsu2021-suhi-disparities].
- CEJST excluded race by design [edgi2025-cejst-removal]. An index that excludes race cannot detect a racial disparity. An index that includes it blends "who is hit" with "who is flagged".
- The equity output is therefore a **population-weighted exposure comparison by group**, with intervals. It is an area statement ("the average resident of group X lives in a tract where ..."), never a statement about a person.

### Context layers, kept off the main index

- Displacement-pressure indicators: susceptibility and change shown as two groups, with the Census significance test on change (knowledge methods/02).
- CDC PLACES tract estimates (`cdc-places-2025-tract`): modelled, 95% CI, built partly from ACS demographics, so partly circular with the index. Shown beside it, not inside it.
- CDC/ATSDR SVI, as an explicit comparison index [flanagan2011-svi] [atsdr2024-svi]. Never averaged with ours.
- FEMA NRI as context only. Its Heat Wave expected annual loss depends on county event records and exposed dollar value, so it ranks wealthy areas as higher-loss (dataset-inventory.md).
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
| D: PCA factor scores, shown beside an equal-weight version | PCA weights encode variance, not harm [conlon2020-hvi-pca-critique] |
| E: leave-one-indicator-out; with and without an AC proxy once one exists | Which single choice moves the list |
| F: random weight sweep (several thousand weight vectors) | Each tract's rank range across all weightings |
| G: same indices at block group | Scale dependence |

The output is a three-way classification, not a list:

- **High under every tested weighting** (the robust core)
- **High under some weightings** (contested)
- **High only if survey error falls one way** (membership uncertain)

Outcome-supervised weights are possible only with local health data under a data-use agreement, jointly with the epidemiologist. A supervised index cannot then be "validated" on the outcome it was fitted to.

### What the literature says about how much this matters

- In Detroit, an unsupervised PCA heat vulnerability index was not associated with extreme-heat mortality, while an outcome-supervised one was [conlon2020-hvi-pca-critique].
- Across 13 validation studies, higher index scores usually went with more health risk, but the relationship was weak [niu2021-hvi-systematic-review].
- After Hurricane Sandy, prevailing social vulnerability indices had lower construct validity than weighted or profile configurations [rufat2019-social-vulnerability-validity].
- Of 106 disaster risk and vulnerability indices reviewed, only 19% ran any sensitivity or uncertainty analysis [beccari2016-indicators].
- No index has been validated against heat-health outcomes in the three pilot counties (research-gaps.md Tier 1 gap 4).

### Demonstration on SYNTHETIC data (60 fabricated tracts, seed 20261210; describes no real place)

| Result | Value |
|---|---|
| Top-10 tracts shared by weighting A (equal themes) and B (age/isolation 0.45) | **7 of 10** |
| Spearman correlation of the two full rankings | 0.911 |
| Median and maximum rank move, A to B | 4.5 and 22 |
| Tracts whose top-10 membership holds in at least 90% of survey-error draws (A) | 4 |
| Tracts whose membership is uncertain (stability 0.10 to 0.90) | 13 |
| Indicator cells with CV above 40%, plus zero estimates | 109 + 9 of 480 |
| Top-10 overlap if those cells are suppressed | 9 of 10 |

| Synthetic tract | Rank under A | Rank under B | Top-10 stability under A |
|---|---|---|---|
| SYN-006 | 1 | 2 | 0.977 |
| SYN-041 | 8 | 13 | 0.725 |
| SYN-036 | 9 | 12 | 0.530 |
| SYN-059 | 15 | 5 | 0.062 |

**Lesson.** A rank correlation of 0.91 sounds reassuring, yet three of the ten "worst" tracts change. Survey error and the suppression policy shift the list again. One tract is stable, one moves with weights, one is a coin-flip, and one enters the top 10 only under B.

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
Stays in top 10% in xx% of 2,000 survey-error draws
Reliability: xx of xx indicators usable
"Relative rank among N tracts, ACS 2020-2024 5-year. Not a probability
 of harm. Not a statement about any resident."
```

### Rules

1. **Five labels on every number:** metric, data type, place and scale (weighted or not), time, uncertainty. "Not quantified" is allowed, a blank is not.
2. **Rank bands, not rank numbers.** Tracts whose intervals overlap are grouped. Robust, contested and uncertain tracts look different on the map.
3. **Side-by-side maps** of exposure and vulnerability, plus a bivariate overlay. No single "risk" colour ramp.
4. **A weight slider** with a live top-10 overlap counter, and both lists visible together.
5. **Margins of error carried through.** Percentages use the Census proportion formula and sums use root-sum-square. These ignore covariance, and the app says so. The tract-level simulation draws each estimate from Normal(estimate, MOE/1.645), assumes independent errors, and uses at least 1,000 draws with a fixed seed.
6. **Reliability thresholds are ours.** The Census handbook sets no hard-and-fast acceptable-error rule, so the 30% and 40% CV rules are labelled "Observatory convention" [census2020-acs-general-handbook]. One suppression policy applies to every tract. The index is also shown rebuilt under that policy.
7. **No ordering of tracts whose estimates are not statistically different.** Overlapping confidence intervals are not a valid test; ranking over 1,000 tracts is a multiple-comparison problem (handbook ch. 7).
8. **Hot-spot or cluster maps** carry BH-FDR adjustment, W, permutations and an "exploratory" title, or they are not shown.
9. **Scale shown, not buried.** Where block group and tract disagree, both appear.
10. **Causal wording.** "Associated with", never "effect" or "caused". Redlining is described as a marker of structural disinvestment. Whether the 1930s maps caused today's differences is debated between Aaronson et al. and Fishback et al., and neither studies heat [aaronson2021-holc-maps-effects] [fishback2024-fha-redlining]. That question escalates to the research director.
11. **Words that stay off the screen:** "hottest neighbourhoods" without "LST", "most vulnerable tracts" as a bare list, any sentence about a household from a tract value.

---

## 5. EJScreen and CEJST: what to do now

### What I could verify today (2026-12-10)

- **Direct checks failed.** My fetches of epa.gov, whitehouse.gov and screening-tools.com did not resolve. Those hosts are outside this session's allowed network list. I did not read any current official page.
- **One web search** (secondary, untrusted) returned a summary that cites the Harvard Environmental and Energy Law Program's tracker as listing both tools as removed, with entries dated 13 March 2026, and unofficial copies at screening-tools.com. I did not open those pages. The summary found no restoration of either tool. Pages named in the results:
  - https://eelp.law.harvard.edu/tracker/ceqs-climate-economic-justice-screening-tool-removed/
  - https://eelp.law.harvard.edu/?p=9951
- **One unread lead:** the same summary mentions a court challenge to the EJScreen removal (Sierra Club v. EPA, D.C. Cir.) reportedly dismissed on 13 March 2026 for lack of standing. I have not read it and do not rely on it. These URLs are not in `bibliography.json`, so they cannot be cited as `[source-id]` until the evidence librarian reads and adds them.
- **Already in the bibliography (read 2026-12-10):**
  - EDGI documents EJScreen's removal from epa.gov on 5 February 2025 [edgi2025-ejscreen-removal].
  - PEDP reports White House access to CEJST v2 ended on 22 January 2025 [pedp2025-cejst-reconstruction].
  - PEDP offers an unofficial reconstruction of EJScreen v2.3 [pedp2025-ejscreen-reconstruction].
  - Block-group EJScreen data sit on Harvard Dataverse, DOI 10.7910/dvn/rlr5ax [epa2024-ejscreen-dataverse].
  - The CDC/ATSDR SVI remains online under a court-order restoration banner [atsdr2024-svi].
- **Not verified:** the agencies' rationale; whether any official successor exists; whether the Dataverse and PEDP files match the federal originals (no checksum comparison has been done). These dates are as reported by archivists, not by the agencies.

### What I recommend

1. **Do not make either tool an input.** Both are frozen, unofficial and cannot be updated to new findings. I would rebuild the concept from primary sources that are still published: ACS, SVI, PLACES, NRI, NLCD and Landsat. Which of their individual indicators we can regenerate must be inventoried from archived technical documentation first. I have not done that.
2. **Use the archives as badged context only.** Rules: use only an archive with a documented provenance chain; record mirror URL, retrieval date and SHA-256; flag `archived-unofficial`; never label current; spot-check at least one value against a Wayback snapshot; never mix archived percentiles with recomputed ones. The on-screen text reads "EJScreen v2.3 as archived; EPA access ended 5 Feb 2025 per EDGI."
3. **Handle the vintage.** CEJST is on 2010 tracts and needs the 2010-to-2020 relationship file allocated by population, not area. The archived layers are older than ACS 2020-2024, so a temporal-mismatch flag is shown. Archived EJScreen data on Dataverse is block-group level. PEDP describes its copy as using ACS 2018-2022 (dataset-inventory.md; unverified).
4. **Compare, but do not call it validation.** Showing whether our index agrees with archived CEJST designations is useful. Agreement between indices that share ACS inputs is not independent evidence [manware2022-us-hvi-holc-cejst].
5. **Store a manifest, not the data.** Large data files are not committed (CLAUDE.md). The repository holds a manifest of URLs, DOIs, dates and checksums; the data-pipeline-engineer chooses where the files live within the Free-plan limits.
6. **Adopt the design bar the federal tools are judged against.** The NASEM consensus report sets it: objectives first, then indicator selection and integration, robustness assessment, community engagement, validation and full documentation [nasem2024-ej-geospatial-tools]. Our index spec, weights and code should be versioned and mirrored publicly so that our own tool cannot disappear the way these did.
7. **Re-check on a schedule.** The evidence librarian reads the official EPA and CEQ pages, EDGI, PEDP and the Harvard tracker each quarter and records a dated result. Successor tools, including state-level ones, are not reviewed here and are unknown to me.

---

## 6. Where I expect disagreement, and what would change my mind

- **A single priority list for funding.** Someone will ask for one. I will offer the "robust core" (high under every weighting and stable under survey error) with its caveats, not a ranking. If the epidemiologist shows an outcome-supervised index that holds up on held-out local data, I would give it more weight.
- **Race as stratifier, not input.** The alternative is to include it, as many indices do. I would reconsider if the owner wants the index itself to carry a structural-racism indicator, provided the exposure comparison by group stays alongside.
- **Leaving AC out.** Excluding an AC proxy is not neutral either. Reid's finding that AC masks Southeast vulnerability and the Florida outage evidence argue for it, but the data do not exist yet. The index must say so, and I will not impute AC from income.
- **Index validity.** The evidence says validity is weak to moderate and outcome-dependent. I would drop the composite view entirely if local validation shows it is no better than poverty alone.

---

## Summary

I propose an atlas of four separate layers (surface-heat exposure proxy, sensitivity, adaptive capacity, context) on 2020-vintage tracts, with block-group and ZCTA or hexagon checks. Weightings are tested by scenario and by random sweep, and results are reported as robust, contested or uncertain tracts rather than a ranking. EJScreen and CEJST become badged, checksummed archived context while we rebuild the concept from primary sources and re-check their status on a schedule.

## Uncertainty and limits

- No real South Florida index has been run. The weighting numbers are from fabricated tracts and show behaviour, not places.
- I could not read EPA, White House or PEDP pages (hosts not allowed in this session). The current-status statement rests on one web-search summary pointing at Harvard's tracker pages, which I did not open. The lawsuit detail is unverified.
- The archives are unofficial and no checksum comparison with federal originals has been done. Agency rationale and any successor are unverified.
- Tate 2012 and Spielman et al. 2020 are in the bibliography but their findings were not reviewed, so I attribute nothing to them [tate2012-svi-uncertainty] [spielman2020-svi-evaluation].
- AC, energy burden and outage data by tract are not loaded. HOLC coverage of the pilot counties is not verified. ACS table IDs are not confirmed. The 1,477 tract count is from PLACES, not TIGER.
- Disparity evidence is mostly LST. Air-temperature gradients between neighbourhoods are smaller and less studied.

## Files changed

- `/home/user/climate-resilience-observatory/docs/research/interviews/round-a/environmental-justice-researcher.md` (new; folder created)

## Needs review by

Ruth (environmental-epidemiologist), Theo (statistician), Ingrid (methodology-auditor).

## Decisions for the owner

1. Whether any composite view is shown at all, and if so which weightings appear by default. Weights are a value choice, not a finding.
2. Race and ethnicity as a stratifier for exposure comparison, not an index input (my recommendation), or as an index input.
3. Whether block group is a co-primary unit or only a sensitivity check.
4. Whether to pursue AC and outage data (AHS, RECS or utility partners). Without them the index misses the main South Florida heat variables.
5. Where our own index spec and archive manifest are mirrored publicly.
