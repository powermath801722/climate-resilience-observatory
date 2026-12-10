# Audit: claim urban-ecology-012 (tree cover and deaths in 93 European cities)

Illustrative example in the house audit format. The claim, its duplicate and the source record are real; the verdict is an
example of method, not a recorded project decision.

- **Auditor:** methodology-auditor (independent). Report only; the author fixes.
- **Date:** 2026-12-10
- **Audited item:** `evidence-register.csv` row urban-ecology-012 and its duplicate urban-climatology-023; uses in
  `docs/research/urban-ecology.md` (lines 44, 108, 121 on 2026-12-10).
- **Framework:** GRADE-style certainty, project rule (`docs/research-governance.md` §2); claim rules
  (`docs/research/scientific-uncertainty.md`).
- **Evidence base:** bibliography record [iungman2023-trees-mortality] (alias iungman2023-tree-cover-hia-europe), read at
  abstract level ("location: abstract").

## The claim as recorded

urban-ecology-012: "Increasing tree cover to 30% in 93 European cities was modelled to cool cities by a mean 0.4 C and
prevent 2644 (95% CI 2444-2824) summer deaths." evidence_class `assessment`, confidence `low`, grade `not graded`.

urban-climatology-023: "Modelled: raising tree cover to 30% would cool 93 European cities by 0.4 C on average and prevent
~1.84% of summer deaths." evidence_class `primary`, confidence `moderate`, grade `not graded`.

Source record: design "Health impact assessment (modelled), 250 m grid", place "93 European cities, summer 2015";
findings "raising tree cover to 30% was estimated to cool cities by 0.4 C on average and prevent ~2,644 deaths (1.84%)";
limitations "Modelled, not observed, cooling and deaths; relies on exposure-response functions and modelled
temperatures; European climates".

## Findings

| # | Location | Problem | Evidence | Severity | Resolves it |
|---|---|---|---|---|---|
| 1 | urban-ecology-012 | "prevent ... deaths" is causal wording for a counterfactual model output | Record: "Modelled, not observed"; checklist "counterfactual promise" | Major in the register; **blocking** if shown on screen in this form | "was estimated in a model to avert"; tag **modelled**, place 93 European cities |
| 2 | urban-ecology-012 | Missing labels on 0.4 C: metric (which temperature?), data type (model estimate), time (summer 2015), uncertainty (none given for the cooling) | scientific-uncertainty.md §1; record gives "summer 2015" and "modelled temperatures" | Major | Add "modelled temperature, summer 2015, uncertainty not reported in our record" |
| 3 | urban-ecology-012 | The 95% CI 2444-2824 is not in the bibliography `x-findings` | Record has "~2,644 deaths (1.84%)" only | Minor (traceability) | Author confirms the CI is in the abstract read and adds it to `x-findings` via the evidence librarian, or removes it |
| 4 | both rows | Same finding recorded twice with different evidence_class (`assessment` vs `primary`) and confidence (`low` vs `moderate`) | Register rows above | Major | One evidence class for the source (it is a modelled HIA, not primary observation); align or merge rows |
| 5 | urban-ecology.md line 108 | "Evidence strength: low to moderate as a what-if" | Governance §2: modelled effects are never above low | Major | State "low at most (modelled)" |
| 6 | urban-ecology.md line 121 | "Very low to low (model, other climate)" is a range, not a grade | Intervention audit row 2h: **very low** for heat mortality | Minor | Use "very low" with framework label |
| 7 | any app use | Transfer risk: European climate and AC prevalence differ from South Florida; using 0.4 C or 1.84% for the pilot would be a MAY NOT ("prevent Z deaths ... unless a labelled local scenario"; "global attributable fractions as Miami-Dade figures") | scientific-uncertainty.md §4 | **Blocking** for any local use | Only as a cited European modelled estimate; any local number must be a separately built, labelled scenario |

## Grade

Start low (non-randomised); modelled evidence capped at low; rate down for indirectness (European climate, different AC
prevalence and housing) to **very low** for heat mortality in South Florida, consistent with intervention audit row 2h.
Framework: GRADE-style, project rule. Measured or modelled: **modelled** (93 European cities, summer 2015).

## Verdict

**Revise** (register rows and dossier wording). Not usable on screen until findings 1, 2, 4 and 7 are resolved.

## Not checked

The abstract itself was not re-read for this example; the Monte Carlo method behind the CI (urban-ecology.md line 44)
was not reviewed.
