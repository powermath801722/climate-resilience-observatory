---
title: Hurricane Irma and Florida nursing homes - what the evidence shows and does not
agent: infrastructure-resilience-engineer
sources:
  - id: skarha2021-irma-nursing-homes-power
  - id: dosa2020-irma
  - id: issa2018-irma
  - id: hutton2020-emergencypower
summary: After Irma (2017), Florida nursing homes that lost power had higher 7- and 30-day mortality (observational cohort), Irma exposure overall was associated with hundreds of excess deaths, and compliance with new emergency-power rules was uneven; no study evaluates whether the rules reduce deaths.
related: [04-grid-peak-demand-outage-risk.md, 06-fema-nri-and-compound-hazards.md, ../../../docs/research/risk-and-resilience.md, ../../../docs/research/public-policy.md]
---

# Hurricane Irma and Florida nursing homes

Ids: `skarha2021-irma-nursing-homes-power` has aliases `skarha2021-poweroutage` and `skarha2021-irma-power-outage-nh`;
`dosa2020-irma` has alias `dosa2020-irma-nursing-homes`; `issa2018-irma` has alias `issa2018-irma-deaths`. All resolve.

## The four studies

| Study | Design | Key result (from record) | Main limits |
|---|---|---|---|
| [skarha2021-irma-nursing-homes-power] | retrospective cohort, 54,095 Florida nursing-home residents | Post-storm power loss associated with higher odds of death within 7 days (OR 1.25, 95% CI 1.05-1.48) and 30 days (OR 1.12, 1.02-1.23), and hospitalisation within 30 days for ages 65-74 (OR 1.16) | power status from state surveys (facility level); evacuated residents excluded (selection); heat not measured |
| [dosa2020-irma] | retrospective cohort vs historical comparison year (2015), 640 facilities | Irma exposure associated with 262 additional deaths at 30 days and 433 at 90 days; mortality OR 1.12 (30 d), 1.07 (90 d) | comparison year may differ; mechanism (heat, outage, evacuation) not isolated; deaths may be under-reported |
| [issa2018-irma] | disaster mortality surveillance, descriptive (FL, GA, NC) | Most common circumstances: exacerbation of existing conditions and power outage; heat-related and oxygen-dependent deaths where outage contributed; 6.7 million Florida customers lost power | death-certificate/media identification; overlapping categories |
| [hutton2020-emergencypower] | qualitative case study (12 nursing homes) | Implementation of post-Irma emergency-power rules inconsistent across homes and counties; facilities without prior life-safety violations complied first | small sample; compliance process, not health outcomes |

## What may be said

- "Florida nursing homes that lost power after Hurricane Irma had higher mortality" (`scientific-uncertainty.md` s.3), with
  OR, interval, design and the selection caveat.
- The evidence strength in `risk-and-resilience.md` is "moderate to strong"; under the project rule an observational
  cohort starts at **low**. Any higher grade needs a recorded reason (e.g. large effect does not apply at OR 1.25). Flag to
  the methodology auditor rather than copying "moderate".

## What may not be said

- That backup-power mandates have been shown to save lives (`scientific-uncertainty.md` s.4; no policy evaluation exists).
- That heat caused the deaths: indoor temperature was not measured in any of the four studies.
- That a specific facility is at risk from area-level data.

## Competing explanations to show side by side

Hurricane exposure overall [dosa2020-irma] vs power loss specifically [skarha2021-irma-nursing-homes-power]; evacuation,
staffing and heat are entangled (`risk-and-resilience.md`, "Live disagreements"). A sensitivity analysis for unmeasured
confounding (E-value) could be reported by the statistician; see `knowledge/statistician/examples/e_value_calculator.py`,
which works this OR as a test case under an explicit rare-outcome assumption.

## Limitations

- All four are about one storm in one year. Facility power data come from state surveys whose current access is unknown
  (`risk-and-resilience.md`, datasets).

## How this applies to the Observatory

- The compound layer (methods/02) may place nursing homes and other facilities as **locations** (if a verified public
  facility list exists), never as risk scores for residents.
- An evaluation of the post-Irma rules is a research gap (`infrastructure.md`); candidate designs (e.g. comparison of
  outage-exposed facilities with and without generators in a later storm) go to the statistician and
  environmental epidemiologist.
