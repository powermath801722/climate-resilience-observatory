---
title: "Evaluation designs for heat programmes: DiD, comparative ITS, synthetic control"
agent: policy-programme-researcher
sources:
  - id: bernal2016-its-tutorial
  - id: goodmanbacon2021-did-timing
  - id: abadie2010-synthetic-control
  - id: benmarhnia2016-montreal-hap
  - id: hess2018-ahmedabad-hap
  - id: weinberger2021-heat-alerts-medicare
  - id: ebi2004-philadelphia-hhws
  - id: boeckmann2014-planned-adaptation-sr
summary: Programme effects need a counterfactual. DiD and ITS with a comparison series are the realistic designs for the pilot; staggered adoption (Miami-Dade 2023, Broward 2024) breaks naive two-way fixed effects; synthetic control fits one treated county. Even a clean design supports "associated with", graded at most moderate.
related: [methods/02-comparison-county-evaluation.md, examples/its_comparison_county_synthetic.py, .claude/skills/causal-inference/SKILL.md]
---

# Evaluation designs

## 1. Why naive comparisons fail

Heat programmes switch on during the hottest days, so outcomes on programme days are confounded by severity; pre/post
comparisons absorb secular trends (public-policy.md "Counterfactual problem"). Ahmedabad's pre/post estimate (~1,190 deaths
avoided a year) sits beside a non-significant post-period IRR for Tmax > 40 °C (0.95, 0.73-1.22) and no control city
[hess2018-ahmedabad-hap]. Planned-adaptation reviews call methodological problems a major hindrance
[boeckmann2014-planned-adaptation-sr].

## 2. Designs

| Design | Core idea | Key assumption | Pilot use |
|---|---|---|---|
| Difference-in-differences (DiD) | Change in treated minus change in comparison | Parallel trends absent treatment; no concurrent differential shocks | Montreal HAP is the model (reduced hot-day mortality, larger for older and low-education groups) [benmarhnia2016-montreal-hap]; audit 6a: Low; contested |
| Staggered DiD | Several units adopt at different times | Two-way fixed effects mixes all 2×2 comparisons, including already-treated units as controls, and can be biased with heterogeneous effects [goodmanbacon2021-did-timing] | Miami-Dade 2023, Broward 2024: use an adoption-robust estimator or separate 2×2s with Palm Beach as never-treated |
| Interrupted time series (ITS) | Segmented regression: level and slope change at the interruption | Pre-trend would have continued; model seasonality, autocorrelation, overdispersion; tutorial has a 2020 corrigendum [bernal2016-its-tutorial] | Single-county ITS is weak; add a comparison series |
| Comparative ITS | ITS on the treated-minus-comparison difference | Comparison absorbs shared shocks (hot summers, coding changes) | Primary design for Tier 1 gap 5 (example in examples/) |
| Synthetic control | Weighted combination of untreated units mimicking the treated pre-period [abadie2010-synthetic-control] | Good pre-period fit; donor pool untreated | Miami-Dade vs a donor pool of Florida counties without threshold changes (needs county data) |
| Day-level DiD within heat-index band | Compare days with HI in the band where only Miami-Dade alerts (105 <= HI < 108 °F; Palm Beach alerts at 108 °F [nws-mfl2024-heat-criteria]) vs same-band days in Palm Beach, before vs after | Band days comparable across counties | Most specific to the threshold mechanism; small number of days |

Matched-day designs (alert days vs non-alert days at similar heat index) are another option; nationally they left only
54.6% of alert days analysable [weinberger2021-heat-alerts-medicare].

## 3. Threats specific to the pilot

- **Co-interventions:** Miami-Dade's Heat Season and CHO activities overlap the 2023 threshold change (docs/03).
- **Contamination:** Broward switched in July 2024; it is not a clean comparison after that date.
- **Product renaming** in 2025 (Excessive → Extreme Heat) and alert archive limits (7 days) (data-quality section 7):
  alert histories must be rebuilt from archived products.
- **Outcome measurement:** coded HRI vs syndromic definitions; facility participation changes; small counts in May and Oct.
- **Population differences:** Palm Beach is older (24.6% 65+ vs 16.8%) and differs in composition
  (south-florida-case-study.md, ACS 2019-2023; MOEs not shown there).
- **Direction:** alerts may raise care-seeking (more HRI visits) while lowering severe outcomes
  [weinberger2021-heat-alerts-medicare]; specify outcomes and expected directions in advance.

## 4. Grading

Non-randomised evidence starts low; a well-designed DiD/ITS with control can be rated up to moderate with the reason
recorded (scientific-uncertainty.md section 5). Audit grades (`docs/research/audits/intervention-grades-2026-12-10.md`):
- Philadelphia's early HHWS estimate (~2.6 lives per warning day) [ebi2004-philadelphia-hhws]: single-city regression with
  a trend-line counterfactual, ROBINS-E serious risk of bias; any benefit claim from warnings is **very low** (audit 7a).
  The best-designed US evidence gives **low** certainty of little or no mortality reduction in adults 65+
  [weinberger2021-heat-alerts-medicare] (audit 7a).
- Ahmedabad [hess2018-ahmedabad-hap]: pre/post with no control city, so **no rate-up** (audit 6a).
- Heat action plans and mortality overall: **Low**, measured, Montreal and Ahmedabad only; contested (single cities,
  different climates from humid, highly air-conditioned Miami-Dade) (audit 6a). The Montreal DiD's rate-up is conditional
  on parallel-trend checks not yet read in full text.

## How this applies to the Observatory

The app may host the design and, once run on permitted data, show the estimate with its CI, design, grade and threats. It
may not state that any Miami-Dade programme or alert change reduced harm before such an evaluation exists.
