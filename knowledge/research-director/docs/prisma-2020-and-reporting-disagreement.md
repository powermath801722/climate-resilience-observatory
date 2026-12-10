---
title: PRISMA 2020 reporting and how a synthesis shows disagreement and uncertainty
agent: research-director
sources:
  - id: "[page2021-prisma2020]"
  - id: "[woodruff2014-navigation-guide]"
  - id: "[guyatt2011-grade-rating-up]"
  - id: "[vanderbles2019-uncertainty]"
  - id: "[vanderbles2020-trust]"
  - repo: docs/research/literature-review.md, docs/research-governance.md, docs/research/research-methodology.md
summary: What PRISMA 2020 requires of a synthesis that claims to be comprehensive, what it does not do, and the
  evidence-based rules for presenting disagreement and uncertainty that this project uses.
related: [knowledge/research-director/methods/synthesis-method.md, .claude/skills/systematic-review-method/SKILL.md]
---

# PRISMA 2020 and reporting disagreement

## What PRISMA 2020 is (and is not)

- PRISMA 2020 replaces PRISMA 2009 with a 27-item checklist, an expanded checklist, an abstract checklist and revised flow
  diagrams for original and updated reviews [page2021-prisma2020]. It is a **reporting** guideline, not a risk-of-bias
  or certainty tool (bibliography `x-limitations`). Risk of bias comes from ROBINS-E [higgins2024-robins-e]; certainty
  from the project's GRADE-style rule (research-governance.md §2).
- The procedure (protocol, logged searches, deduplication, screening with reasons, extraction form, flow counts) is in the
  preloaded `systematic-review-method` skill; not repeated here.
- The checklist items themselves were **not read** in this session (only the record's abstract-level findings). Before
  claiming PRISMA compliance, read the checklist from the paper (DOI 10.1136/bmj.n71) and record which items are met.

## Which syntheses must be PRISMA-style

A synthesis that claims to be comprehensive ("no study found", "evidence is limited", "the evidence shows") needs a logged
search behind it. `literature-review.md` is a narrative cross-division synthesis built from division dossiers; it must
not be described as systematic. The living evidence map of heat interventions (research-gaps.md Tier 3) is the planned
PRISMA 2020-style product.

## Showing disagreement (project rules)

- Contested findings are shown, not resolved by assertion (governance §4). The model format is the disagreement table in
  `literature-review.md`: Question | Positions with citations | Why it matters here.
- Each side gets its citation, design, place, climate and metric, and the likely reason for the difference (design,
  metric, climate, population, period, framework).
- Grades from different frameworks are not comparable: the Navigation Guide starts human observational studies at
  moderate [woodruff2014-navigation-guide], while the project rule starts them at low; GRADE rates up for large effects
  (about two-fold or five-fold risk change) or dose-response [guyatt2011-grade-rating-up]. State the framework beside
  every grade.
- Never vote-count, never average measured and modelled evidence, never let the side with more citations win by default
  (`research-synthesis` skill, failure modes).

## Showing uncertainty (evidence for the house style)

- A framework for communicating epistemic uncertainty separates direct uncertainty (about a number) from indirect
  uncertainty (quality of the evidence) and lists nine ways to express direct uncertainty; limited evidence suggests
  communicating uncertainty need not harm audiences [vanderbles2019-uncertainty].
- In UK experiments, numeric uncertainty about facts produced only a small decrease in trust; verbal uncertainty reduced
  trust more than numeric ranges [vanderbles2020-trust]. Limits: UK samples, not heat topics.
- Hence the rule in `scientific-uncertainty.md` §6: numeric ranges rather than vague words; evidence quality next to the
  claim, not in a footnote.

## Limitations

All findings above are abstract-level (bibliography `x-findings`). PRISMA's item list, the Navigation Guide's full
procedure and the trust experiments' effect sizes were not read in full.
