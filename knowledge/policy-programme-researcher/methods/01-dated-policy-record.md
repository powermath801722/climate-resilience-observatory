---
title: Dated policy records and process vs outcome evidence (how we record policy here)
agent: policy-programme-researcher
sources:
  - id: flsenate2024-hb433
  - id: osha2025-heat-rulemaking-page
  - id: berisha2016-maricopa-cooling-centers
  - id: nayak2019-cooling-center-access
  - id: gettel2025-maricopa-cooling-center-survey
  - id: turner2022-us-municipal-heat-plans
  - id: uejio2024-miami-dade-heat-action-plan
summary: Record format for every policy fact (what, who, jurisdiction, dates, status as of, source, evidence class), the five evidence classes, and a re-verification schedule. Process metrics (sites, reach, attendance, plan content) are never outcome evidence.
related: [docs/01-florida-hb433.md, docs/02-osha-heat-rulemaking.md, docs/03-miami-dade-cho-and-heat-action-plan.md, .claude/skills/qualitative-community-evidence/SKILL.md]
---

# Dated policy records

## 1. Record format

| Field | Example (HB 433) |
|---|---|
| record_id | `fl-hb433-2024-heat-preemption` |
| what | Political subdivisions may not require employers/contractors to meet heat-exposure requirements beyond state/federal law |
| who / jurisdiction | Florida Legislature / State of Florida |
| instrument | Statute (Ch. 2024-80) |
| dates | Approved 11 Apr 2024; effective 1 Jul 2024 |
| status_as_of | "In force as of 2026-12-10 per Florida Senate bill page" (amendments since: not checked) |
| source | [flsenate2024-hb433]; https://www.flsenate.gov/Session/Bill/2024/433 retrieved 2026-12-10 |
| evidence_class | legal text (summary read; enrolled text not read) |
| outcome_evidence | none found |
| next_check | before each release |

## 2. Evidence classes (never upgrade one to another)

1. **Legal text** (statute, rule, NPRM): what is required or proposed.
2. **Plan or intention** (county plans, municipal plans): what is intended. Of 175 plans in the 50 largest US cities, most
   mention heat, few include strategies, fewer cite evidence [turner2022-us-municipal-heat-plans].
3. **Process / implementation record** (sites opened, alerts issued, outreach counts, attendance): what was delivered.
   Cooling-centre counts, distances and user surveys measure reach, not prevented illness [berisha2016-maricopa-cooling-centers]
   [nayak2019-cooling-center-access]; Maricopa's heat deaths rose from 61 (2014) to 645 (2023) while cooling centres
   doubled [gettel2025-maricopa-cooling-center-survey], a contextual trend, not an effect estimate either way.
4. **Engagement record**: who took part, how many, how recruited, by whom (e.g. 298 residents in Miami-Dade workshops,
   reported in a paper co-authored by the CHO [uejio2024-miami-dade-heat-action-plan]).
5. **Outcome evaluation**: design with a counterfactual (docs/05), graded.

## 3. Re-verification

Status records (OSHA rule, NWS criteria, plan updates, archived EJ tools) are re-fetched from the official page before each
release; if a page cannot be fetched, the record keeps its last "as of" date and is flagged stale. Fetch failures in this
environment: WebFetch could not resolve flsenate.gov, osha.gov, cdc.gov or census.gov on 2026-12-10; Firecrawl scrape
worked.

## 4. Writing rules

"X was enacted/proposed/announced on [date] [source]" is allowed. "X protects / reduced / works" needs class 5 evidence. No
legal advice: describe what the text says, not what anyone must do.
