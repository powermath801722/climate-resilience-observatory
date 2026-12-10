---
title: Health data governance for heat-health analyses (DUAs, small cells, no PHI)
agent: environmental-epidemiologist
sources:
  - id: harduarmorano2016-florida
  - id: vaidyanathan2024-ed
  - id: cdc-heat-health-tracker
  - id: cdc-places-2025-tract
summary: The Observatory holds no health outcome data. Any ED, hospital or death data come under a DUA, stay aggregate, stay outside the public repo, database and knowledge files, and are published only as suppressed aggregates or model outputs. The suppression threshold comes from the DUA or steward; this repo sets no number.
related: [.claude/skills/health-data-governance/SKILL.md, methods/01-dlnm-template-spec.md, docs/research-governance.md]
---

# Health data governance

The health-data-governance skill gives the procedure. This note adds the planning detail you need when writing a data
request and the template spec.

## 1. What exists and who holds it

| Data | Holder (as described in repo docs) | Status here |
|---|---|---|
| Florida ED, discharge and death data (used by [harduarmorano2016-florida]) | State agencies | Access controls; not requested |
| Syndromic HRI ED visits (NSSP) [vaidyanathan2024-ed] | CDC / state syndromic programmes (Florida ESSENCE per dataset-inventory.md) | DUA needed; facility coverage varies |
| CDC Heat & Health Tracker [cdc-heat-health-tracker] | CDC | Not verified; no figures may be shown |
| CDC PLACES [cdc-places-2025-tract] | CDC, public | Model output; no DUA; not outcome data |

Names of specific Florida data stewards, request forms and fees were not verified (open-questions.md).

## 2. Minimum-necessary request (template for the data request)

- Unit: county (12086, 12011, 12099) × day; optional strata age group (e.g. <65, 65-74, 75+) × sex; cause groups by
  ICD-10-CM code lists stated in the spec.
- Period: as long as available (≥10 warm seasons preferred for stable DLNM curves; to be confirmed with the statistician).
- No names, addresses, dates of birth, record ids, or exact dates of individual events beyond the daily count.
- Request the steward's small-cell rule and complementary suppression requirement in writing.

## 3. Where data may live

Raw extracts: only where the DUA permits; never in the public repository (ADR-0009), never in Postgres (no person-level
health tables in the schema), never in `knowledge/` or test fixtures (health-data-governance skill). Published: model
outputs (curves, RR with CIs, AF/AN with CIs) and suppressed aggregates.

## 4. Small cells

- Apply the DUA's threshold; record which rule and its source. Do not invent a number.
- Complementary suppression: check row and column totals, other tables and other time aggregations so suppressed cells
  cannot be recovered by subtraction.
- Fine geography × fine time × subgroup multiplies small cells: prefer coarser strata for display, model outputs for detail.

## 5. Outcome definitions to fix in advance

Heat-related illness (ICD-coded) vs all-cause or cause-specific counts; syndromic definitions differ by facility and
year [vaidyanathan2024-ed]; coded HRI under-ascertains the burden [harduarmorano2016-florida]. Coordinate death
definitions with the policy-programme-researcher (death-definition harmonisation).

## How this applies to the Observatory

Until a DUA is signed, every health page uses published estimates with citations and labels; the template runs only on
SYNTHETIC data (examples/poisson_lag_irls_synthetic.py). Before release: steward check where required, methodology-auditor
(all health claims), security-engineer (storage).
