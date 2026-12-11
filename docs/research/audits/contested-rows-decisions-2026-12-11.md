# Contested rows: publish-with-both-sides decisions (A5)

- **Decided by:** research-director (Miriam).
- **Date:** 2026-12-11.
- **Closes, when copied into the cards:** release-level item A5 in `docs/research/audits/release1-content-audit-2026-12-11.md`
  (re-confirmed open in `release1-content-recheck-2026-12-11.md`, section A).
- **Rule applied:** `docs/research-governance.md` §4. The research director decides whether a contested finding may be
  published with both sides shown. If the methodology auditor still objects, or the finding is the research director's own,
  the owner decides.
- **What this record is not:** a publication. A decision here means only that the row *may* be shown as contested,
  with both positions, once its conditions are met. Each row still needs the auditor's step-14 scientific sign-off, and
  a person publishes (governance §3).

## Independence check

- None of the 11 rows is my work:
  - building-efficiency, cool-pavements and shade-structures were authored by the infrastructure-resilience-engineer;
  - tree-canopy by the urban-ecologist;
  - heat-warnings by the policy-programme-researcher;
  - the grades are the methodology auditor's (`intervention-grades-2026-12-10.md`).
- The auditor objects to the current wording of only one row, 1a (owner decision D1, item A3). That row goes to the
  owner. It is also on my own escalation list (the AC grade decision).
- For the other 10 rows, the re-check (section F) says all required contested flags are set in source. It raises no
  objection to showing them contested.

## Conditions that apply to every row below

- **C-A1.** The auditor's D2 amendment record exists (A1), and her `grade_ref` mapping check has passed. This is
  required for every row; it bears directly on 1a, 1b and 5a, whose contested flags come from D2 item 1 and Ruling 4 R1.
- **C-R.** The renderer shows the row's contested flag and reason on every view that shows its chip. This covers the
  card, the `/adapt/` index and `/adapt/compare` (re-check RC2, RC3). It also shows the §1d state tokens (RC1).
- **C-N.** The source count follows ruling Q1 ("Sources used for this grade: n"), and no unconfirmed count ships (RC4).

## Decisions

| Row | Card file | Why contested (short) | Decision | How both sides are shown | Row-specific conditions | By | Date |
|---|---|---|---|---|---|---|---|
| 1a | `adaptation/building-efficiency.json` | Other climates; borderline grade call; grade and wording under D1 | **Not decided by the research director. Referred to the project owner (D1).** | After D1: the chosen wording, shown as contested whatever the grade (A3) | D1 decided; B1 closed; RC7 placeholder wording until then | Owner (pending) | not yet |
| 1b | `adaptation/building-efficiency.json` | Other places and periods; AC is already near-universal in South Florida | May be published with both sides shown | The associational finding (two ecological studies, direction consistent), beside the transfer reason: historical AC spread is not the South Florida question | C-A1 (flag from D2 item 1) | research-director (Miriam) | 2026-12-11 |
| 1c | `adaptation/building-efficiency.json` | Three credible studies disagree on magnitude | May be published with all three positions shown | Positions A, B and C side by side, none chosen; "AC explains most of the decline" is never stated | Position C keeps the RC9 wording ("found no clear evidence (the authors' test; ...)") | research-director (Miriam) | 2026-12-11 |
| 2b | `adaptation/tree-canopy.json` | Two multi-city LST studies disagree on whether dry or humid cities get more cooling per unit canopy | May be published with both positions shown | Yang 2022 and Yu 2025 side by side, both labelled LST, with likely reasons (samples, periods, models) | No per-tract LST figure for Miami-Dade, except as a labelled local scenario | research-director (Miriam) | 2026-12-11 |
| 2f | `adaptation/tree-canopy.json` | One temperate city, one summer | May be published as contested | The reported threshold, beside "unknown for subtropical South Florida, tract scale and heat index; a hypothesis, not a target" | Never shown as a target or a proven threshold (s-u §4) | research-director (Miriam) | 2026-12-11 |
| 3a | `adaptation/shade-structures.json` | One city, one summer, hot-dry climate | May be published as contested | The Phoenix PET result, beside the transfer reason (humid climate, diffuse radiation; inference, not measured) | RC13: `summary_plain` carries "(low certainty, contested)" and no intensifier | research-director (Miriam) | 2026-12-11 |
| 5a | `adaptation/cool-pavements.json` | Two studies in one area; possible conflict of interest in one | May be published as contested | The two Los Angeles results kept separate, with the conflict-of-interest note visible | C-A1 (flag from Ruling 4 R1); RC13 pavements `summary_plain` carries "(low certainty, contested)" | research-director (Miriam) | 2026-12-11 |
| 5b | `adaptation/cool-pavements.json` | Small effects; two short single-area campaigns; different designs; possible conflict of interest | May be published as contested | Both studies with their comparison designs and the conflict-of-interest note | RC5 fixed on the card (`summary_plain`) | research-director (Miriam) | 2026-12-11 |
| 5c | `adaptation/cool-pavements.json` | Two measured studies disagree on the direction | May be published with both positions shown | Position A (MRT higher at midday [middel2020-reflective-pavement-mrt]) and Position B (MRT lower [taha2024-pacoima-cool-pavement]) side by side, with the reasons listed as untested and neither chosen. The auditor passed this display (re-check F). | The site never says cool pavements improve pedestrian comfort (s-u §4) | research-director (Miriam) | 2026-12-11 |
| 6a | `adaptation/heat-warnings.json` | Single cities in different climates; Montreal upgrade conditional; Ahmedabad has no control | May be published as contested | Montreal (difference-in-differences, conditional upgrade) and Ahmedabad (pre/post, no control) shown with their designs; the Ahmedabad deaths-avoided figure is not shown as an effect | The conditional note on the Montreal parallel-trends check stays visible until it is read in full text | research-director (Miriam) | 2026-12-11 |
| 7a | `adaptation/heat-warnings.json` | National study (little or no effect) vs earlier single-city and review evidence | May be published with both positions shown | Weinberger 2021 (low certainty of little or no effect), beside the Philadelphia estimate, labelled not an effect estimate, and the review; "not studied: whether acting on an alert protects you" | RC4 staff text removed from `n_studies_note`; RC12 resolved on the same card | research-director (Miriam) | 2026-12-11 |

## Fields for the card authors

- For rows 1b, 1c, 2b, 2f, 3a, 5a, 5b, 5c, 6a and 7a, set:
  - `"contested_decision_by": "research-director (Miriam)"`
  - `"contested_decision_date": "2026-12-11"`
  - and add `"contested_decision_ref": "docs/research/audits/contested-rows-decisions-2026-12-11.md"`.
- For row 1a, set `"contested_decision_by": "project owner (D1, pending)"` and `"contested_decision_date": null` until the
  owner decides.

## What would change these decisions

- A row's evidence changes (a new study, a full-text read of the Montreal parallel-trends checks or the Pacoima conflict
  of interest), or the auditor objects to a row's display after the renderer fixes. Either sends that row back here. If
  the auditor's objection stands, the row goes to the owner.

## Review

- Methodology auditor (Ingrid): checks that this record closes A5, and that the fields copied into the cards match it.
- Project owner: row 1a (D1).
