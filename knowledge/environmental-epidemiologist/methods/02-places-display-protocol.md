---
title: How a CDC PLACES value is shown here (display protocol)
agent: environmental-epidemiologist
sources:
  - {url: "https://www.cdc.gov/places/faqs/index.html", retrieved: "2026-12-10", institution: "CDC"}
  - {url: "https://www.cdc.gov/places/methodology/index.html", retrieved: "2026-12-10", institution: "CDC"}
  - id: cdc-places-2025-tract
summary: "Five rules for any PLACES layer or number, derived from CDC's own FAQ and the project claim rules: label as modelled with CI and BRFSS year; compare only via CIs on single measures; no overall ranking, no trends, no evaluation; no multiplication with temperature."
related: [docs/04-cdc-places-model-based-estimates.md, examples/places-tract-card.md]
---

# PLACES display protocol

1. **Label.** "Modelled prevalence (CDC PLACES, 2025 release; BRFSS 2023 data; model-based estimate)". Show the 95% CI
   beside the value, not in a tooltip only. Crude vs age-adjusted stated; tract values are crude.
2. **Compare carefully, single measures only.** Two tracts are described as different only if their CIs do not overlap
   *and* the text notes composition differences (CDC FAQ). Otherwise "estimates are similar given their uncertainty".
   (Non-overlap is a conservative screen here, not a significance test.)
3. **Forbidden uses** (CDC FAQ plus scientific-uncertainty.md section 4): evaluating any programme; showing change over
   releases as a local trend; ranking tracts by overall health or a composite of PLACES measures; multiplying prevalence by
   temperature or RR to get tract heat deaths; statements about residents.
4. **Context, not outcome.** PLACES appears in the vulnerability panel beside exposure layers, with the note "Model
   inputs include age, sex, race/ethnicity, education and county poverty, so tract values largely reflect population
   composition."
5. **Provenance.** Dataset id `cwsq-ngmh`, request URL, retrieval date, `year` field, measure id; status flag `model-based`
   (data-quality-and-provenance.md section 1).
