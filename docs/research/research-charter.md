# Research charter

## Mission

Answer difficult questions about urban heat accurately, transparently and reproducibly, and show exactly where every
conclusion came from.

## Primary research question

How do climate change, urban development, environmental conditions and socioeconomic inequalities interact to produce
unequal heat exposure and health risks, and which scientifically supported interventions most effectively improve urban
resilience?

## Scope

- **Pilot region:** Miami-Dade (FIPS 12086), Broward (12011) and Palm Beach (12099) counties, Florida.
  Architecture must generalise to other regions.
- **Unit of analysis:** census tract for area statistics; points and grid cells for climate data, always labelled.
- **Divisions:** climate science; atmospheric science and heat stress; urban climatology; remote sensing and GIS;
  environmental justice; environmental epidemiology; environmental economics; infrastructure and energy; urban ecology;
  public policy; risk and resilience; research methodology and statistics.

## Sub-questions

1. How has heat (day, night, humid) changed in the pilot region, and what do projections say, with what spread?
2. How large are intra-urban differences in surface temperature, air temperature and heat index, and how do they relate?
3. Are those differences distributed unequally by income, race, housing and historical policy, and on which metric?
4. What does the evidence say about heat and health locally, and what can area-level data responsibly show?
5. Which interventions have measured, not only modelled, benefits, under what conditions, and at what cost and equity risk?
6. How do compound hazards (outages, hurricanes, flooding) change heat risk in an air-conditioned region?

## Standards

- **Sources:** discovered through live scholarly APIs or official sites; every DOI verified by script; nothing cited from
  memory; findings stated only from text actually read, otherwise "findings not reviewed".
- **Claims:** recorded in `evidence-register.csv` with source, location and confidence.
- **Grading:** GRADE-style certainty with ROBINS-E risk of bias (see `scientific-uncertainty.md`).
- **Claim rules:** `scientific-uncertainty.md` is binding for the app and every agent.
- **Disagreement:** shown, not resolved by assertion. Each side gets its citation and the likely reason they differ.
- **Reproducibility:** every analysis is a script with saved output; every derived data layer carries provenance
  (see `data-quality-and-provenance.md`).
- **Ethics:** aggregate data only; no personal health information; no statements about individuals from area data;
  displacement risk flagged next to greening opportunities.

## Governance

The research director owns synthesis. The methodology auditor independently audits claims and can block a release.
No agent approves its own contested finding. Changes to research files go through pull requests that must pass the
citation check.
