# Knowledge cross-review, 2026-12-10 (step 8)

Three independent reviews in the roles the roster assigns (no reciprocal pairs). All runnable examples re-ran and
reproduced their saved output; their arithmetic was confirmed. Findings below are to be fixed in the named folder.
Authoritative grades: `docs/research/audits/intervention-grades-2026-12-10.md` (cited as "audit NN").
Owner-only repo docs were fixed directly by the build session (overpass time, LST accuracy wording, register).

## Cross-cutting rules for every fix
- Grades use only high, moderate, low, very low (research-governance.md section 2) with the audit row id where one exists.
  Never "strong", "moderate-high", "low-moderate", "A/B/C". A non-audited observational grade is "low (starts low; not
  yet audited)".
- Landsat overpass: late morning, about 11:43-11:55 EDT in the summer 2024 scenes; never "~10:30".
- Landsat LST accuracy: "RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7) [malakar2018-landsat-lst];
  0.6-0.7 K only over water; urban and humid error not quantified". Never "1-2 K at best".
- If an example changes, re-run it from the repo root and overwrite its saved output.

## Climatologist (reviewed by heat-stress scientist)
1. methods/01 step 4: replace "Tmin can occur near dawn of the following night" with "the calendar-day Tmin usually falls
   near dawn (the preceding night); in convective summers it can be set in the afternoon (reviewer reasoning, not a repo
   source)". Where hourly ERA5 exists, also count a night-window minimum (e.g. 20:00-08:00 local) and report agreement.
2. limitations.md #9: "Trend direction is moderate-high certainty" becomes "Direction consistent across three station
   studies; GRADE-style certainty under the project rule not yet assessed (observational, starts low)".
3. examples/multimodel_range_synthetic: delete the pooled "Overall envelope across models AND scenarios" block or label it
   "diagnostic, never displayed" (scenarios side by side, never pooled; SSPs carry no probabilities [riahi2017-ssps]).
4. Add a method note: night-time humid heat (dew point, minimum heat index, minimum WBGT) climatology, since the Florida
   trend is strongest there [mcallister2022-florida-summer-heat-stress] [milrad2025-southeast-humid-heat]; ERA5 kept at
   grid-cell level with a cell id attached to each tract (no reanalysis choropleth), consistent with docs/02 rule 3.

## Heat-stress scientist (reviewed by urban climatologist)
1. docs/03 table, [lu2023-heat-index-fatal] row: add "light/moderate exertion indoors; laboratory data on young adults".
2. docs/03 "Some coastal subtropical stations have already reported Tw of 35 C": add "brief peaks; station humidity quality
   uncertain; not the sustained Tw of [sherwood2010-adaptability-limit]; Miami conditions are far below it".
3. examples/heat-index-layer-spec.md: replace the box flag "RH >= 80% and T > 88 F" with: compute the extended heat index
   [lu2022-extended-heat-index] every hour and flag where it differs from the NWS value, until open question 2 is decided.
4. Add guidance: heat index from low-cost sensors (RH accuracy above 90%, radiation shielding) for Tier-1 gap 1; and for gap
   3 require the heat index plus at least one other index, because index choice can reverse greening conclusions
   [simpson2023-indices-disagree].

## Urban ecologist (reviewed by urban climatologist)
1. MUST. examples/street-trees-intervention-card.md rows 1-3: split by audit row and copy the final grades: 2a Moderate
   (direction, daytime LST), 2b Low (South Florida magnitude), 2d Low (daytime air temperature), 2f Very low (40%
   threshold), 2c/2e Very low (night). Close open question #6 (answered by audit 2a).
2. MUST. docs/04 "moderate-certainty relative rankings" and card rows 6-7 "Moderate": these are observational surveys and a
   non-systematic review with no recorded rate-up; use "low (starts low; not yet audited)".
3. methods/02 and limitations.md: replace "~10:30 local overpass" with the observed times (see cross-cutting rules).

## Urban climatologist (reviewed by remote-sensing specialist)
1. MUST. examples/atlas-interpretation-lst-layer.md: replace "about 1-2 K at best" with the accuracy wording above.
2. Same file: "trees and water stay cooler at the surface [phelan2015-uhi-remedies] [ziter2019-canopy-impervious]" is
   miscited (Ziter measured air temperature; Phelan is about materials). Cite [schwaab2021-urban-trees-lst]
   [yang2022-global-tree-cooling-efficiency].
3. methods/01 section 4: "only if validating LST" becomes "only if comparing LST with air temperature" (air temperature
   cannot validate LST).
4. limitations.md #3: "moderate evidence" becomes "low certainty (project rule)"; #6 "All intervention numbers are
   'modelled, other climate'" becomes "measured or modelled, other place; use the audit grades (2d and 5a-5c are measured)".

## Remote-sensing specialist (reviewed by climatologist)
1. MUST. docs/02 Accuracy, methods/01 step 13, the example outputs and limitations.md #5: replace "1-2 K at best" with the
   accuracy wording above (re-run the affected example).
2. docs/02 and open question #5: delete the stale "claim-rules table uses ~10:30" text and close #5 (fixed 2026-12-10).
3. methods/01: label the single JJA composite a single-season snapshot (2024 was a record year: 83 hot nights against a
   1991-2020 mean of 31.1, climate-science.md); require several summers before any ranking; treat the FP-IT to GEOS-IT
   input change (limitation 9) as a break between years.
4. Add a joint method note (with the urban climatologist's gap-1 work): comparing LST with station and hourly ERA5 at
   overpass time, by tract and season; and the canopy covariate gap 3 needs.

## Environmental justice researcher (reviewed by epidemiologist and statistician)
1. MUST. docs/05 section 3 and methods/02 step 1: periods "2011-2015 vs 2016-2020 vs 2020-2024" overlap (2020). Use
   2010-2014, 2015-2019, 2020-2024.
2. MUST. examples/claim-card-redlining-heat.md: "Association: strong and consistent" becomes "Low (measured,
   cross-sectional LST); rate up to moderate only with a recorded dose-response reason (A to D gradient), as audit 2a did;
   causation: not established".
3. docs/05 table: rename "Strength (dossier)" to "Per-study strength (not GRADE certainty)" and drop "low-moderate".
4. examples/index_weighting_rank_sensitivity.py: give zero estimates a non-zero MOE and flag them "CV undefined", counted as
   suppressed; clip draws to the natural limits [0, 100]; print stability to 3 decimals (SYN-058 is 0.899); rename
   "P(top10 | A, ACS error)" to "top-10 membership stability (resampling around observed estimates, independent errors
   assumed)"; show the index with suppressed cells handled. Re-run and save output.

## Policy and programme researcher (reviewed by epidemiologist)
1. MUST. docs/05 section 4: "low to low-moderate" for Philadelphia and Ahmedabad becomes the audit grades: Philadelphia
   benefit claim very low (serious ROBINS-E risk, audit 7a); Ahmedabad pre/post, no rate-up; heat action plans overall
   Low and contested (audit 6a). Tag the Montreal row "audit 6a: Low; contested".
2. docs/05 band-day row "(105-108 F)" becomes "105 <= HI < 108 F" (Palm Beach alerts at 108 [nws-mfl2024-heat-criteria]).
3. methods/02 and examples/evaluation-protocol: pre-specify 2023 as a transition season (excluded), with sensitivity runs
   coding it as pre and as post (the 2023 start date is unverified).
4. docs/02-osha-heat-rulemaking.md section 2: match [crs2026-osha-heat]: "a 2021 general-duty-clause citation of a Florida
   sugar-cane harvesting employer" (not "willful violation for 2020").

## Infrastructure and resilience engineer (reviewed by epidemiologist)
1. MUST. docs/03: "Residential AC diffusion explains essentially the entire 20th-century decline" becomes "AC is associated
   with lower heat mortality (low certainty, audit 1a/1b); estimates of the share explained conflict (very low, audit 1c)".
2. MUST. docs/01 Grading notes and open question #8: use audit 4a Low (mixed), 4b Very low, 4c Low and modelled
   (Australia), 4d/4e Very low and modelled; close Q8.
3. docs/02 allowed sentence "roughly 3-6 C" becomes "about 2.6-6 C (low certainty, measured, Los Angeles area; audit 5a)".
4. docs/06: add to the 35 C wet-bulb mention "not a survival threshold; Miami conditions are far below it"; mark the
   nws-mfl2024 URL verified (read 2026-12-10).

## Environmental epidemiologist (reviewed by heat-stress scientist and statistician)
1. MUST. methods/01-dlnm-template-spec.md exposure_daily contract: add `algorithm` (heat-index algorithm, WBGT method),
   `inputs` (dew point or RH, hourly), `temporal_resolution`, `sun_shade`; compute daily maxima from hourly pairs; add an
   exposure-source axis (station vs ERA5 vs ERA5-Land) to the sensitivity grid (ERA5 about 2 C below MIA in samples).
2. docs/03 "ages 15-35 highest ED rates [harduarmorano2016-florida]" is not in the source record: remove or mark unverified.
3. docs/01 section 4: armas2026 uses summer mean temperature (not monthly); an uncontrolled single ecological regression is
   very low under section 2.
4. Add a short note for Tier-1 gap 4 (index validation design): effect modification of exposure-response by index strata
   (ecological), scale matching, shared-ACS circularity, no supervised same-outcome "validation".
5. examples/poisson_lag_irls_synthetic: print that this draw's CI (1.042-1.073) misses the true RR 1.040; report Monte Carlo
   SE (about 1.5 points) for the 94% and 84% coverage figures; note 84% matches theory (about 0.85) and that coverage is
   optimistic because the model uses the true threshold and lag form. Re-run and save output.
6. examples/places-tract-card.md: "1,000 Monte Carlo draws" and "its county's poverty level" are not in
   [cdc-places-2025-tract]; cite [cdc-places-methodology] (read 2026-12-10) or remove; note [liu2022-cardiovascular] has an
   unread erratum.

## Environmental economist (reviewed by policy researcher and statistician)
1. MUST. docs/01 section 2 table: "AC protection strong historically [barreca2016-ac-mortality-decline]" and the HAP effects
   get their audit grades and places (1a Low, 1c Very low, 1d no outcome evidence; 6a Low).
2. MUST. examples/cost-panel-review.md "Compliant rewrite": add the price year and state that benefits are a synthetic lump
   with no VSL basis.
3. docs/03 rule 3: tree-mortality inputs [mcdonald2019-tree-cover-value] [mcdonald2024-tree-inequality] are audit 2h very
   low, modelled, US national.
4. methods/01 "Implemented in miniature by" becomes "partly illustrated by", or extend the script (price year, VSL axis,
   +/-30% at every rate, survival); state the timing convention (year-0 undiscounted, end-of-year flows) in the script
   docstring and output. Re-run and save output if changed.

## Statistician (reviewed by methodology auditor)
1. docs/01 and methods/01: "the first rejection needs p <= q/m" is not necessary for step-up BH: "P+1 >= m/q is sufficient
   for any single rejection; k tied minima need only P+1 >= m/(kq)".
2. examples/maup_aggregation_synthetic.py line 98: use the t quantile (2.145, df 14) or label "normal approximation".
   Re-run and save output.
3. methods/02 section 3.7: restrict the attributable sum to days with T > MMT, cumulative RR versus MMT.

## Evidence librarian (reviewed by methodology auditor)
1. MUST. docs/01, limitations.md, open-questions 1-3: rewrite from the current scripts: one failing source records
   `check_error` (which fails --strict) instead of aborting; `x-audit-note` needs `x-audit-accepts` listing the exact
   problems; `Retry-After` is honoured (capped at 60 s).
2. MUST. docs/01: build_bibliography.py keeps `grade`, `grade_framework`, `grade_reason` and stops on an invalid grade.
3. Add `check_error` to audit_triage.py ORDER and blocking count. (The build session regenerates its saved output after the
   full audit run.)
4. Replace "Eleven" with nine sources with corrections in docs/01, limitations.md and open question #6.

## Research director (reviewed by methodology auditor)
1. examples/synthesis-paragraph-canopy.md: "three independent multi-city satellite analyses" becomes "three multi-city
   analyses (overlap of city samples not checked)".
