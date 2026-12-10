# Limitations: environmental-epidemiologist

Last updated 2026-12-10.

## Evidence

- **No local exposure-response function** for Miami-Dade, Broward or Palm Beach was retrieved (public-health.md case study
  5; research-gaps.md Tier 1 gap 2). Every quantitative health statement today rests on national or multi-country studies.
- **Cardiovascular morbidity is contested:** meta-analysis associates heat with CVD mortality [liu2022-cardiovascular];
  US ED and admission studies find no association [sun2021-ed] [gronlund2014-hospital] [bobb2014-hospital].
- **Heat metric for humid climates unsettled** in the sources reviewed (public-health.md).
- **Harvesting in Florida not studied** (public-health.md).
- **Effect modification evidence is mostly ecological** (docs/03).
- **Most findings come from abstracts** (dossier header); several CDC pages were unverified until this session.

## Data

- **No health outcome data held**; all require DUAs (docs/05). Steward names, terms and suppression rules unknown.
- **Exposure misclassification:** one station or grid value per county; indoor temperature and time outdoors ignored;
  bias generally toward the null (public-health.md). ERA5 daily highs ran about 2 °C below Miami airport in a July 2024
  sample (research-gaps.md Tier 2).
- **Outcome ascertainment:** coded HRI under-counts [harduarmorano2016-florida]; syndromic definitions vary
  [vaidyanathan2024-ed]; claims data exclude the uninsured [sun2021-ed].
- **PLACES:** modelled, composition-driven, validated at state/county/place but not tract; CDC forbids evaluation, trend
  and overall-ranking uses (docs/04).
- **CDC Heat & Health Tracker:** content not verified [cdc-heat-health-tracker].

## Tools

- This role has no shell; the DLNM template is specified here and implemented by the statistician.
- The numpy example is a teaching model (fixed threshold, moving-average lag), not the template.
