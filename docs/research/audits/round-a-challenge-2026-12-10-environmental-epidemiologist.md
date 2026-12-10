# Round A challenge: environmental epidemiologist (Ruth)

- **Reviewer:** Ingrid (methodology-auditor), independent
- **Date:** 2026-12-10
- **File reviewed:** `docs/research/interviews/round-a/environmental-epidemiologist.md` (Step 10, Round A, task W1-T4 of
  `docs/plans/2026-12-10-round-a-synthesis.md`)
- **Rules applied:** `docs/research/scientific-uncertainty.md` sections 1-6; `docs/research-governance.md` sections 2-6 and 8;
  `docs/research/data-quality-and-provenance.md` sections 1, 4, 6, 7; authoritative grades in
  `docs/research/audits/intervention-grades-2026-12-10.md`.
- **Independence:** I review Ruth; Ruth does not review me. I did not read the other five Round A answers or the parallel
  challenges. I did not edit the answer.

## Scope

**Checked in full**

- All 30 cited `[source-id]`s exist in `bibliography.json`. Two resolve through `x-aliases`: `mcallister2022-florida` resolves
  to `mcallister2022-florida-summer-heat-stress`, and `harduarmorano2016-florida` resolves to `harduarmorano2016-florida-hri`.
- I compared every attributed finding with the `x-findings` and `x-limitations` fields of its record. Records read:
  `sun2021-ed`, `bobb2014-hospital`, `gronlund2014-hospital`, `liu2021-kidney`, `liu2021-mentalhealth`,
  `hajat2009-heterogeneity`, `gasparrini2015-multicountry`, the McAllister and Harduar Morano records, `uejio2024-miami-dade-heat-action-plan`,
  `gasparrini2010-dlnm`, `bhaskaran2013-timeseries`, `muse2024-miami-lst-sat`, `greenland1989-ecological`,
  `bouchama2007-prognostic`, `sera2019-urban`, `sera2020-airconditioning`, `lehnert2020-svi-heat-georgia`,
  `cdc-places-2025-tract`, `cdc-places-methodology`, `cdc-heat-health-tracker`, `wang2018-sae`, `zhang2015-validation`,
  `atsdr2024-svi`, `flanagan2011-svi`, `rufat2019-social-vulnerability-validity`, `conlon2020-hvi-pca-critique`. I also read
  two uncited but relevant records, `liu2022-cardiovascular` and `lo2023-optimal-heat-metric`.
- I checked `citation-audit.md` for the cited ids. Three are `url_unreachable`: `cdc-places-methodology`,
  `atsdr2024-svi` and `cdc-heat-health-tracker`.
- I checked the `evidence-register.csv` rows for `uejio2024-miami-dade-heat-action-plan` (rows 95, 96, 186 and 187; location
  "abstract").
- I checked project documents for conflicts: `public-policy.md` (line 64), `south-florida-case-study.md` (lines 38 and 102),
  `research-gaps.md` (Tier 1 gap 5), `public-health.md` (lines 19, 35, 42, 53 and 73-74), and Ruth's knowledge files
  `docs/04`, `methods/02`, `examples/places-tract-card.md` and `docs/05`.
- I used WebFetch on the Crossref record for DOI 10.1175/bams-d-23-0055.1 (Uejio 2024). It has no update or retraction
  relations. Its abstract attributes the 7.8% (603 deaths) figure to a "time series analysis", and the figure appears in the
  Significance Statement. The page contained no embedded instructions.
- I checked the roster footer format and reviewers against `docs/expert-roster.md`.

**Sampled, not exhaustive:** the five-label check (section 1) on every number in sections 2, 5 and 8, and the
replacement wordings in section 8 line by line.

**Not checked**

- Full texts of any study.
- The CDC PLACES methodology and FAQ pages. WebFetch fails on www.cdc.gov ("ENOTFOUND", outside the session's allowed
  network domains). Ruth's paraphrase in `knowledge/environmental-epidemiologist/docs/04` is the only record of those pages.
- The records for `tobias2024-casecrossover`, `lu2006-casecrossover` and `zhang2014-mrp`. These are cited for methods only.
- The Uejio 2024 model specification (lag basis, metric, interval). It is not in the abstract.

## Blocking findings

**B1. The prescribed on-screen label for the Miami-Dade "603 summer deaths" figure is wrong, and it merges two different
quantities.**

- **Location:** section 2 table, row "Miami-Dade summer deaths" (line 29); section 7 "may show" table, last row (line 93);
  section 8 closing paragraph (line 114); section 1 (line 11).
- **Problem**
  - The answer would put "county estimate; method not published" on screen beside the 603 figure. That label is factually
    wrong for this number. The 603 figure comes from a peer-reviewed BAMS article [uejio2024-miami-dade-heat-action-plan].
    Its abstract says the figure came from a time-series analysis (Crossref, read 2026-12-10). Line 29 already says the
    correct thing, "method not verified by me". The on-screen label then turns that into "method not published".
  - The claim-rule item the answer cites (scientific-uncertainty.md section 4, "600 excess heat deaths a year") refers to a
    different source. That source is the county web page's "~600 excess deaths annually during extreme heat"
    [miamidade-extreme-heat-page], whose method is not given (public-policy.md line 64; south-florida-case-study.md line 38).
    The project keeps that figure separate from heat-coded deaths (~34 a year) and does not equate it with Uejio's
    "7.8% of summer deaths on hot humid days associated with same/previous-day heat".
  - The answer merges the two figures without evidence that they are the same quantity.
  - The display rule also omits the five labels (section 1):
    - Metric: the definition of a "hot humid day" and the heat metric.
    - Data type: a time-series model estimate.
    - Time: the study period.
    - Uncertainty: no interval, and no "not quantified".
  - Section 1 also says that no local exposure-response study was retrieved. Uejio 2024 contains a local time-series
    analysis. A study exists, but its details have not been read and nobody has replicated it. The two statements
    contradict each other, and the contradiction changes how the Tier 1 gap is framed.
- **Evidence:**
  - scientific-uncertainty.md section 1 (five labels) and section 4 (the 600 item).
  - research-governance.md section 8, which reserves "without a published method" for statistics that lack one.
  - `uejio2024-miami-dade-heat-action-plan` `x-study-design` ("statistical vulnerability and time-series analysis").
  - evidence-register rows 95 and 187 (location: abstract).
- **Why blocking:** this is a display rule for a high-stakes health number. As written, it would put an inaccurate
  provenance label and an unlabelled estimate on a resident's screen.
- **What would resolve it**
  1. Ruth reads the Uejio 2024 methods and reports the following, or marks each item "not reported":
     - the metric;
     - the lag (same and previous day);
     - the model;
     - whether 603 is an attributable number;
     - its interval;
     - the study period.
  2. The label for this figure becomes "published estimate, Miami-Dade, [period], time-series model, [interval or
     uncertainty not reported]". "Method not published" stays reserved for the county web-page figure.
  3. Amara (policy-programme-researcher, who owns the provenance of county statistics) establishes whether the county's
     "~600" derives from Uejio 2024. Until that is shown, the two figures are kept apart.
  4. Section 1 is restated: "one local time-series estimate exists [uejio2024-miami-dade-heat-action-plan]; its model details
     are not yet read and it is unreplicated."
  5. The statistician checks the number before display.

## Non-blocking findings

**N1 (major). Causal verbs in the evidence table and the lag section.**

- **Location:** lines 21-22 ("Heat raises all-cause ED visits", "Heat raises some hospital admissions", "Heat waves raised
  admissions", "extreme heat raised renal admissions by 15%"); line 29 ("everyday summer heat ... drove risk"); line 63
  ("raised heat-wave death risk", "were protective").
- **Problem:** all of these are observational designs: case-crossover, time series and case-control. The permitted
  wording is "is associated with" (scientific-uncertainty.md section 3). "Raises", "drove" and "protective" are on the
  auditor's causal-verb checklist. The answer's own sections 1 and 7 use the correct verb, so the table is the text most
  likely to be lifted into the design review unchanged.
- **Evidence:** scientific-uncertainty.md sections 2-3; `knowledge/methodology-auditor/docs/ecological-fallacy-and-causal-language.md`.
- **Fix:** replace these verbs with "was associated with" or "was higher on". If any of this text reaches a screen, this
  finding becomes blocking.

**N2 (major). Numbers in sections 2 and 5 lack required labels.**

- **Location:** lines 21-29 and 63-65.
- **Problem:** almost no estimate carries its interval or a "not quantified" note. Several have no study period:
  - sun2021: 2010-2019, May-September;
  - bobb2014: 1999-2010;
  - gronlund2014: 1992-2006;
  - lehnert2020: 2002-2008;
  - uejio2024: none given.

  Other labels are incomplete:
  - hajat2009: "1-3% per 1 °C" omits "mortality" and "above the location's threshold".
  - zhang2015: omits "Missouri counties".
  - gronlund2014: drops the all-cause +3% and respiratory +4% associations in the record.
  - The table gives no metric per row. Sun used extreme-heat days, Gronlund used the 99th percentile of apparent
    temperature, and Bobb used a 99th-percentile, two-day definition.
- **Evidence:** scientific-uncertainty.md section 1. Silence on uncertainty is a finding; "not quantified" is acceptable.
- **Fix:** add period, metric and interval to each row. Where our record has no interval, write "interval not in our
  record".

**N3 (major). The cardiovascular "contested" item cites no source for one side and compares different outcomes.**

- **Location:** line 33.
- **Problem**
  - "A meta-analysis finds heat associated with cardiovascular mortality" carries no `[source-id]`. The dossier cites
    [liu2022-cardiovascular] for it (public-health.md line 73). That paper has an erratum nobody has read (noted in Ruth's
    own `examples/places-tract-card.md`).
  - The two sides measure different outcomes: mortality versus ED visits and admissions. That may not be a conflict on
    "the same question" (governance section 4). The dossier gives explanations the answer drops: deaths occurring before
    care, coding, and population differences.
  - The `liu2022-cardiovascular` record also reports higher risk in tropical climates. This is relevant to the owner's
    humid-subtropical question and is not mentioned.
- **Evidence:** CLAUDE.md ("Every citation is `[source-id]`"); governance sections 4 and 6; public-health.md line 73.
- **Fix:**
  1. Cite [liu2022-cardiovascular] after the erratum is read (evidence librarian).
  2. Frame the item as mortality versus morbidity, with the candidate explanations.
  3. Keep it shown as contested only if, after that reading, the two sides genuinely disagree on the same outcome.

**N4 (major). AC statements conflict with the authoritative grades and lack the grade.**

- **Location:** line 64 ("AC explains only about 14-20% of the decline"); line 112 (replacement wording for never-claim 3).
- **Problem**
  - The grades audit rates "share of the decline explained by AC" **very low**. The reason is serious inconsistency:
    barreca2016 finds "essentially the entire" decline, sera2020 finds 14-20%, and bobb2014-adaptation finds no
    significant city-level evidence. The audit also says the app should not state what AC "explains"
    (intervention-grades-2026-12-10.md, item 1c). The answer states one side as fact, using "explains".
  - `sera2020-airconditioning` is a longitudinal location-year meta-regression over 311 locations from 1972 to 2009. It is
    area-level effect modification, not purely a "between-city" comparison.
  - The replacement wording on AC and social contact is an intervention-related on-screen claim. It omits the required
    grade line. Item 1a is **low**, measured, from a case-control meta-analysis. The record's places are mostly the USA
    and Europe. The metric is individual heat-wave death. The record also notes possible confounding by health and
    wealth.
  - Social contact has no grade in the authoritative file.
- **Evidence:** governance section 2 ("Every intervention claim carries: grade, measured or modelled, place and climate,
  metric"); intervention-grades items 1a and 1c.
- **Fix**
  1. Line 64 should present both positions, at very low certainty, and say "is associated with".
  2. The replacement wording should carry "low certainty (GRADE-style, project rule); measured; case-control studies,
     mostly USA and Europe; outcome: individual heat-wave death".
  3. Drop social contact, or route it to grading first.

**N5 (major). The section 8 replacement wordings miss labels required by the rules and by Ruth's own protocol.**

- **Location:** line 102 (PLACES and SVI wording); line 107 (LST wording).
- **Problem**
  - **PLACES:** the wording omits the tract identifier, "crude prevalence among adults", the release and BRFSS year, and
    the citation. It describes the model as "age, sex, race/ethnicity and education" only, and drops county poverty share
    and state and county random effects. Ruth's own `methods/02-places-display-protocol.md` requires "crude" and the full
    input list.
  - **SVI:** there is a placeholder for the version, but none for the ranking basis (state- or US-ranked;
    data-quality section 1 gives the example "SVI 2022 (FL-ranked)") or for the ACS period. There is no uncertainty label.
    SVI percentile ranks are built from ACS estimates with margins of error, so "rank uncertainty not quantified" is the
    minimum.
  - **LST:** there is no uncertainty label, for example "retrieval error; urban error not quantified" as in section 1. The
    wording does not say whether the tract value is a population-weighted or an unweighted area mean.
- **Evidence:** scientific-uncertainty.md section 1; data-quality-and-provenance.md sections 1 and 6.
- **Fix:** complete all five labels in each template. The 6.5% (95% CI 5.7-7.3) example traces correctly to
  `docs/research/samples/health/places_tract_miami-dade_sample.json` (tract 12086000107). Name that tract and mark the example
  illustrative.

**N6 (major). CDC FAQ cautions are uncited, and one is attributed to a record that does not contain it.**

- **Location:** line 75 (FAQ cautions, no id); line 111 ("cannot detect local intervention effects or track local change
  [cdc-places-2025-tract]").
- **Problem:** the `cdc-places-2025-tract` record supports the programme-evaluation caution only. "Track local change",
  "do not rank overall health", "compare confidence intervals" and "environment is not explicitly modelled" come from the
  FAQ page. That page has no bibliography record.
- **Evidence:** CLAUDE.md citation rule; governance section 6.
- **Fix:** the evidence librarian (Margo) adds a record for the CDC PLACES FAQ page, dated, with the page date "updated
  12 Dec 2025" as read by Ruth. Ruth then cites it at lines 75 and 111.

**N7 (major). The lag claim is not traceable to its cited source.**

- **Location:** line 39 and the Summary (line 126): "heat effects are usually acute, within about 0-3 days, whereas cold
  effects extend over weeks [gasparrini2010-dlnm]".
- **Problem:** the `gasparrini2010-dlnm` record is a methods paper with a New York City illustration. Its `x-findings` say
  nothing about 0-3 days, and its limitations say "Findings beyond the abstract not reviewed". The claim is inherited from
  public-health.md line 19, which has the same problem. The answer then rests a design argument on it (short versus long
  lag windows).
- **Evidence:** governance section 6 ("Findings are stated only from text actually read"); claim-audit-procedure step 2.
- **Fix:** cite a source whose record states the lag pattern, or reword as "lag structure is an analyst choice to be set
  by local sensitivity analysis" and drop "0-3 days" from the Summary. If "0-3 days" reaches a screen untraced, this
  finding becomes blocking. The dossier needs the same correction (Ruth owns public-health.md).

**N8 (major). The humid-subtropical evidence is reported selectively, although the owner asked about it specifically.**

- **Location:** lines 23, 31 and 35.
- **Problem**
  - The answer reports the subtropical vulnerability in `liu2021-mentalhealth`. It omits that `liu2021-kidney` found
    larger relative risks in temperate zones and that `liu2022-cardiovascular` found higher risk in tropical climates.
  - "Heat metric is unsettled ... I found no consensus" cites nothing. Yet `lo2023-optimal-heat-metric` (604 locations,
    39 countries) is in the bibliography. It reports that the optimal metric varies by country and that dry-bulb
    temperature performs similarly to humidity-based metrics in the present-day climate.
  - Line 31 cites `sun2021-ed` for "relative risk per degree"; Sun used extreme-heat days.
- **Evidence:** governance section 4 (show conflicting sources); the records named.
- **Fix:** add the missing climate-zone results and [lo2023-optimal-heat-metric] with their limits. Correct "per
  degree".

**N9 (minor). The "attributable numbers" recommendation is not conditioned on local data.**

- **Location:** line 31 ("we report relative risk and attributable numbers together").
- **Problem:** the answer forbids importing global fractions and finds no verified local model. The only candidate
  attributable number is the Uejio figure (see B1).
- **Fix:** add "once a local exposure-response model exists and has been checked by the statistician".

**N10 (minor). Bibliography status is misdescribed.**

- **Location:** line 77 and the "Uncertainty and limits" line.
- **Problem:** `cdc-places-methodology` is not marked "unverified". It carries `x-verified: "url"`, yet `x-findings`
  still says "Not read", and `citation-audit.md` lists it `url_unreachable`. The record contradicts itself and overstates
  its verification. Ruth's conclusion (treat it as unverified) is right. The same `url_unreachable` status applies to
  `atsdr2024-svi`, which the answer relies on for "16 variables" and the court-order banner without disclosing the status.
- **Fix:** Margo corrects both records. Ruth discloses the status of `atsdr2024-svi`.

**N11 (minor). A citation does not support its sentence.**

- **Location:** line 73.
- **Problem:** `wang2018-sae` is cited for "correlating PLACES with ACS or SVI is partly circular". Its record is a
  Boston city-level validation and does not state circularity.
- **Fix:** cite data-quality-and-provenance.md section 6 and the model inputs instead.

**N12 (minor). A confounder list is cited to a record that does not support it, and no DAG is given.**

- **Location:** line 52.
- **Problem:** ozone, PM2.5 and holidays are attributed to `gronlund2014-hospital`, whose record mentions none of them.
  The answer classifies air pollution as a confounder without a directed acyclic graph (DAG). Whether pollution is a
  confounder or a mediator of heat is a design decision that must be derived, not asserted (causal-inference skill,
  step 2).
- **Fix:** drop the citation for that list, or cite a record that states it. Flag the classification for the DAG.

**N13 (minor). Three statements are unsourced or added to the records.**

- **Location:** line 29 ("co-authored by the Chief Heat Officer"); line 27 ("including Miami"); line 88 ("Station data").
- **Problem**
  - Crossref confirms Jane Gilbert as a co-author. No project record states her role.
  - The `mcallister2022` record says "coastal Peninsula/Keys sites", not Miami.
  - In that study WBGT is estimated from standard meteorological variables, not measured, and no trend attribution was
    performed.
- **Fix:**
  - Remove or source the role.
  - Use the record's wording.
  - Label the layer "estimated WBGT from airport station variables; no attribution performed".

**N14 (minor). Grades for the exposure-outcome claims are deferred.**

- **Location:** line 17.
- **Problem:** no grade is required for an interview answer. But the heat-health associations proposed for screen need a
  certainty grade beside them (scientific-uncertainty.md section 6). They are not intervention claims, so the
  intervention-grades file does not cover them.
- **Fix:** a carry-forward item for the design review; see below.

**Format check:** the footer is complete. It has Summary, Uncertainty and limits, Files changed, Needs review by, and
Decisions for the owner. The reviewers named (heat-stress-scientist, statistician, methodology-auditor) match the roster.
Its status line and its "what I could not verify" section are candid. The answer gets the following right, and these
should survive revision:

- its section 5 and its never-claim 1;
- its refusal to set a suppression threshold, consistent with `docs/05-health-data-governance.md`;
- treating PLACES as modelled context;
- its exclusion of the 0.42% global heat fraction as a local figure.

## Points the research director must carry into the design review

**Agreed-method candidates.** These are consistent with the claim rules and need no change of principle.

1. Exposure, vulnerability and risk appear as separate layers. There is no tract-level heat-death or ED prediction, and
   no score combining PLACES or SVI with temperature.
2. PLACES display follows `knowledge/environmental-epidemiologist/methods/02-places-display-protocol.md`:
   - crude prevalence, adults;
   - 95% CI beside the value;
   - a model-based badge;
   - no ranking, trends or programme evaluation.
3. Local outcome analysis uses a time-series or time-stratified case-crossover design with a distributed lag non-linear
   model (DLNM). The following are fixed before any data are seen: the lag window, its sensitivity analysis, and a
   comparison of metrics (air temperature, heat index, WBGT; compare [lo2023-optimal-heat-metric]).
4. Any vulnerability index is validated by effect modification, with the index fixed before outcomes are examined
   (answer section 9; Ruth's `methods/03-index-validation-design.md`).

**Assumptions to record as assumptions, not findings**

- The heat lag pattern ("0-3 days") is inherited background that has not been traced (N7).
- Non-differential exposure misclassification from one station per county biases toward no association. The answer gives
  this without a source; it holds only under conditions the analysis should state.
- PLACES tract values have no tract-level validation (CDC reports state, county and place; [zhang2015-validation] is
  county-level, Missouri).

**Validation items before anything reaches a screen**

1. Read the Uejio 2024 full methods (B1).
2. Amara determines whether the county web-page "~600" derives from it (B1).
3. Margo:
   - adds a record for the CDC PLACES FAQ;
   - fixes the `cdc-places-methodology` and `atsdr2024-svi` records;
   - reads the `liu2022-cardiovascular` erratum.
4. Certainty grades, under the project rule, for every heat-health association that will appear on screen (N14).
5. A DAG for the local analysis that classifies air pollution and humidity (N12).

**Owner decisions**

1. Ruth's two items: approve a request for a data-use agreement for aggregate daily ED or death counts and name a
   steward; and display no Heat and Health Tracker figure until that source is verified.
2. Proposed claim-rule clarification. The rules are owner-only; I propose and the owner applies. In
   scientific-uncertainty.md section 4, name the source of "600 excess heat deaths a year" ([miamidade-extreme-heat-page])
   so that it cannot be applied to the published Uejio estimate.
3. Allow www.cdc.gov in the session network settings so that CDC pages can be verified by fetch. Today the PLACES
   methodology and FAQ, the SVI page and the Tracker all rest on one agent's paraphrase or are unreachable.

## Verdict

**Revise.**

B1 blocks the 603-figure display rule (section 7 last row, line 114) from entering the design review until it is resolved.
The rest of the answer may go forward once findings N1-N8 are fixed.

**One-line verdict:** The answer's core position on PLACES, SVI, LST and the ecological fallacy is sound. Its display rule
for the one local mortality figure is mislabelled and conflates two quantities (blocking), and its evidence table needs
associational verbs, full labels and complete citations before the research director relies on it.
