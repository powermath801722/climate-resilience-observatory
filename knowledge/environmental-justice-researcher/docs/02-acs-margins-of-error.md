---
title: ACS margins of error, standard errors and coefficients of variation
agent: environmental-justice-researcher
sources:
  - {url: "https://www.census.gov/programs-surveys/acs/library/handbooks/general.html", retrieved: "2026-12-10", institution: "U.S. Census Bureau (Understanding and Using American Community Survey Data: What All Data Users Need to Know, September 2020; page last revised 1 May 2025)"}
  - {url: "https://www.census.gov/content/dam/Census/library/publications/2020/acs/acs_general_handbook_2020_ch07.pdf", retrieved: "2026-12-10", institution: "U.S. Census Bureau (ch. 7, Understanding Error and Determining Statistical Significance)"}
  - {url: "https://www.census.gov/content/dam/Census/library/publications/2020/acs/acs_general_handbook_2020_ch08.pdf", retrieved: "2026-12-10", institution: "U.S. Census Bureau (ch. 8, Calculating Measures of Error for Derived Estimates)"}
  - id: census2023-acs5-south-florida
summary: "Official Census Bureau guidance, read this session: MOEs are at 90% confidence; SE = MOE/1.645; CV = SE/estimate x 100; approximation formulas for sums, proportions and ratios ignore covariance. Census sets no CV threshold; the project's 30%/40% rule is our own convention."
related: [docs/01-composite-index-construction.md, methods/01-index-sensitivity-protocol.md, docs/research/data-quality-and-provenance.md, .claude/skills/census-survey-data/SKILL.md]
---

# ACS margins of error

Verified on 2026-12-10 by fetching the Census Bureau handbook landing page and chapters 7 and 8 (Firecrawl scrape;
WebFetch could not resolve census.gov from this environment). These pages are not yet in `bibliography.json`; they are
listed for the evidence librarian in `open-questions.md`.

## 1. What the handbook says (paraphrased)

- **Confidence level.** MOEs for published ACS estimates are provided at the 90 percent confidence level; estimate ± MOE
  gives a 90% confidence interval (ch. 7).
- **Standard error.** SE = MOE / 1.645 (ch. 7, formula 1). For ACS 1-year estimates for 2005 or earlier the divisor is 1.65
  (ch. 7, footnote 57); irrelevant for the 5-year tract data we use.
- **Coefficient of variation.** CV = SE / estimate × 100, a relative measure of sampling error (ch. 7, formula 2).
  Combined: **CV = (MOE / 1.645) / estimate × 100**.
- **No universal threshold.** The handbook states there are no hard-and-fast rules for an acceptable range of error; users
  must judge the precision each application needs (ch. 7). So the Observatory's rule (suppress CV > 40%, warn 30-40%;
  `docs/research/data-quality-and-provenance.md` section 5) is a project convention, and must be described as such.
- **Natural limits.** A lower bound below zero for a count is reported as zero; percent upper bounds cap at 100 (ch. 7 tip).
- **Comparing two estimates.** Use |X1 − X2| / sqrt(SE1² + SE2²) against 1.645 (90%), 1.960 (95%) or 2.576 (99%).
  Overlapping confidence intervals are not a valid significance test (ch. 7). The Census statistical testing tool does not
  adjust for multiple comparisons (ch. 7, footnote 61): ranking 1,000+ tracts is a multiple-comparison problem.
- **Derived estimates (ch. 8).**
  - Sum or difference of counts: MOE = sqrt(Σ MOE_i²) (formula 1).
  - Proportion P = X/Y where X is a subset of Y: MOE(P) = (1/Y) · sqrt(MOE(X)² − P² · MOE(Y)²) (formula 6). If the value
    under the root is negative, use "+" instead, which is the ratio formula. A percentage's MOE is 100 × MOE(P).
  - Ratio (numerator not a subset of denominator): the same with "+".
  - These are approximations that ignore covariance; they can over- or under-state the SE, and diverge more as more
    estimates are combined. Prefer a published collapsed table where one exists; for exact MOEs on aggregations of
    selected 5-year Detailed Tables, the Variance Replicate Tables (80 replicates) incorporate covariance (ch. 7, ch. 8).

## 2. Worked check (handbook example, ch. 7)

One-person households, Colorado 2015 1-year: 564,757 ± 10,127 → SE 6,156 → CV 1.1%. Tract-level 5-year estimates for small
subgroups (e.g. people 65+ living alone, mobile-home units) routinely have CVs far above this; in the SYNTHETIC example,
109 of 480 indicator cells exceeded 40%, concentrated in exactly those small-group indicators, and 9 further cells were zero
estimates ("CV undefined", also suppressed).

## 3. Consequences for index work

- **Percent indicators** built from two ACS counts need formula 6, not the published MOE of either count.
- **Percentile ranks hide MOE.** Two tracts whose estimates are not statistically different can sit 20 ranks apart. Carry
  MOE into the index by simulation (draw each estimate from Normal(estimate, SE), truncated at natural limits, recompute
  the index) and report each tract's top-k membership stability, the share of draws in the top k (methods/01).
- **Suppressed indicators.** Removing a CV > 40% indicator for some tracts changes the index's composition for those
  tracts. Either drop the indicator for all tracts, aggregate to block-group clusters or larger units, or flag the tract's
  index as "low reliability". Never impute silently (data-quality-and-provenance.md section 5).
- **Period labelling.** ACS 5-year values are period estimates ("ACS 2020-2024 5-year"), not single-year values (census-survey-data skill).

## Limitations

The county figures in `south-florida-case-study.md` were published without MOEs [census2023-acs5-south-florida]; they
should be re-pulled with `_M` variables before display. The handbook is the 2020 edition; check for a newer edition before
citing in public text.

## How this applies to the Observatory

Every ACS-derived number on screen carries its MOE or a CV-based badge; every index carries a reliability flag and a
top-k membership stability; the 30/40% thresholds are labelled "Observatory convention" with the Census statement that
no fixed rule exists.
