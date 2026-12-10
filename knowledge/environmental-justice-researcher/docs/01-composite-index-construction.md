---
title: Composite vulnerability index construction, weighting and validation
agent: environmental-justice-researcher
sources:
  - id: flanagan2011-svi
  - id: atsdr2024-svi
  - id: reid2009-heat-vulnerability-mapping
  - id: conlon2020-hvi-pca-critique
  - id: niu2021-hvi-systematic-review
  - id: rufat2019-social-vulnerability-validity
  - id: beccari2016-indicators
  - id: nasem2024-ej-geospatial-tools
  - id: lehnert2020-svi-heat-georgia
  - id: tate2012-svi-uncertainty
  - id: spielman2020-svi-evaluation
  - id: manware2022-us-hvi-holc-cejst
summary: How SVI-style and PCA-style indices are built, which choices move tract ranks, and what validation studies found (weak to moderate, outcome-dependent). No index is "the" vulnerability.
related: [methods/01-index-sensitivity-protocol.md, examples/index_weighting_rank_sensitivity.py, docs/02-acs-margins-of-error.md, docs/research/risk-and-resilience.md]
---

# Composite vulnerability index construction

## 1. The two families used in heat work

**Percentile-rank summation (CDC/ATSDR SVI).** Census variables are converted to percentile ranks, summed within themes,
and the theme and overall sums are ranked again; all variables count equally [flanagan2011-svi]. The 2011 paper used 15
census variables; the current SVI uses 16 ACS 5-year variables in four themes [atsdr2024-svi]. It is a general hazard
index built for emergency management, not a heat index [flanagan2011-svi] [atsdr2024-svi]. The ATSDR page carries a
banner saying HHS was required by court order to restore it to its 29 January 2025 version [atsdr2024-svi].

**Factor-analytic indices (most HVIs).** Reid et al. built the first national tract HVI from 10 variables by factor
analysis; four factors explained more than 75% of variance [reid2009-heat-vulnerability-mapping]. Most HVIs since use PCA or
factor analysis [niu2021-hvi-systematic-review]. Factor weights come from the data's correlation structure, not from evidence
about harm: a factor that explains much variance is not thereby more dangerous.

## 2. Choices that move ranks

Every one of these is a value judgement and must be documented [nasem2024-ej-geospatial-tools] [conlon2020-hvi-pca-critique]:

| Choice | Options | Effect |
|---|---|---|
| Indicator set | which variables; heat-specific (age 65+, living alone, AC, outdoor work) or generic | Determines what "vulnerable" means |
| Direction | e.g. is renter share a burden (less control over cooling) or neutral? | Sign errors invert ranks |
| Normalisation | percentile rank, z-score, min-max | Percentile ranks discard distance: a 0.1-point gap and a 10-point gap can be one rank apart |
| Weighting | equal per variable, equal per theme, PCA loadings, expert, outcome-supervised | Equal-per-theme silently up-weights variables in small themes |
| Aggregation | additive vs geometric; compensatory vs not | Additive lets a low score offset a high one |
| Unit and scale | block group, tract, ZCTA, county | MAUP: rank orders change [conlon2020-hvi-pca-critique] |
| Ranking frame | state-ranked vs US-ranked; year | Not comparable; never average across frames (data-quality-and-provenance.md section 6) |

Of 106 disaster risk, vulnerability and resilience indices reviewed, only 19% ran any sensitivity or uncertainty analysis
[beccari2016-indicators]. Tate 2012 is the standard reference on uncertainty and sensitivity analysis of social
vulnerability indices, but its findings were not reviewed in this project (abstract unavailable) [tate2012-svi-uncertainty];
likewise Spielman et al. 2020 on SVI indicator quality [spielman2020-svi-evaluation]. Do not attribute specific numbers
to either until the evidence librarian has read them.

The worked example (`examples/index_weighting_rank_sensitivity.py`, SYNTHETIC data) shows two defensible theme weightings
sharing only 7 of their top-10 tracts despite a Spearman correlation of 0.91 between full rankings: a high overall
correlation can hide large moves at the top, which is where targeting decisions are made.

## 3. Validation: what the literature found

- **Systematic review (13 HVI validation studies):** higher HVI usually associated with more health risk, but the
  relationship was weak [niu2021-hvi-systematic-review].
- **Detroit:** an unsupervised PCA HVI was *not* associated with extreme-heat mortality; an outcome-supervised HVI was
  [conlon2020-hvi-pca-critique]. Supervision improves fit but builds the outcome into the index, so it cannot then be
  "validated" on the same outcome.
- **Hurricane Sandy:** prevailing social vulnerability indices had lower construct validity than weighted or profile
  configurations and explained property loss poorly; validity depends on the outcome [rufat2019-social-vulnerability-validity].
- **Georgia:** county SVI rank was associated with heat-related ED visits and deaths [lehnert2020-svi-heat-georgia]
  (county scale; does not establish tract validity).
- **National HVI vs HOLC grade and CEJST:** a PCA HVI rises from HOLC A to D and is higher in CEJST-disadvantaged tracts
  [manware2022-us-hvi-holc-cejst]. This is convergence between indices that share ACS inputs, not validation against harm.

**Circularity.** Index variables (poverty, race/ethnicity, age) also predict outcomes through many paths, and PLACES, SVI
and CEJST all draw on ACS (data-quality-and-provenance.md section 6). Agreement among them is not independent evidence.

## 4. The Florida AC problem

Reid's national HVI rated the Southeast *least* vulnerable, with AC prevalence as one of its four factors (the project
register records the low score as partly reflecting AC prevalence) [reid2009-heat-vulnerability-mapping]. My reading, not
Reid's finding: in South Florida that can mask households that cannot afford to run AC, renters with
little control over cooling, mobile-home residents, outdoor workers and outage exposure (south-florida-case-study.md
"Housing, AC and power"). An AC-weighted index imported uncritically will under-rank these places.

## Limitations

No index has been validated against heat-health outcomes in the three pilot counties (research-gaps.md Tier 1 gap 4).
The SVI's exact variable list and ranking steps should be read from the current ATSDR documentation before the pipeline
reproduces them; this note relies on the bibliography records only.

## How this applies to the Observatory

- Ship indices only with their indicator table, weights, and at least one alternative weighting (methods/01).
- Show rank movement and top-k membership stability under ACS error (resampling around observed estimates, independent errors assumed), not a single list.
- Label every index "index score (relative rank), not a probability of harm" (scientific-uncertainty.md section 4).
- Validation against local outcomes is joint work with the environmental-epidemiologist once DUA data exist.
