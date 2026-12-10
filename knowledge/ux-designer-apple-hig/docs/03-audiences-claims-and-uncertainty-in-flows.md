---
title: Four audiences, the claim rules and uncertainty in user flows
agent: ux-designer-apple-hig
sources:
  - repo: docs/research/scientific-uncertainty.md (all sections)
  - repo: docs/research-governance.md sections 7 and 8
  - repo: docs/research/dataset-inventory.md ("What the combined inventory can and cannot support")
  - id: [vanderbles2019-uncertainty]
  - id: [vanderbles2020-trust]
  - id: [muse2024-miami-lst-sat]
  - id: [benz2021-surface-heat-race-class]
summary: What students, researchers, planners and residents come for, what the evidence can and cannot give each, and the flow-level patterns that keep LST, associations, area estimates and projections honest from question to sources and caveats.
related: [knowledge/ux-designer-apple-hig/methods/01-journey-mapping.md, knowledge/ux-designer-apple-hig/examples/resident-hot-neighbourhood-journey.md]
---

# Audiences, claims and uncertainty

## 1. Audiences (roster: "journeys for students, researchers, planners and residents")

| Audience | Typical question | Can be answered (dataset-inventory.md) | Must be refused or reframed |
|---|---|---|---|
| Resident | "Why is my area dark on the map? Am I at risk?" | area-level surface temperature, land features associated with it, today's NWS alerts | personal risk; air temperature at home; cause |
| Student | "What is an urban heat island?" | definitions, LST vs air temperature, glossary, worked map reading | single numbers without labels |
| Planner | "Which tracts have high surface heat and low canopy?" | tract layers with uncertainty, overlap views, exports with provenance | intervention effects in South Florida (no causal evidence in the inventory); "planting N trees lowers Y" unless a labelled local scenario |
| Researcher | "How was this computed? Can I reproduce it?" | methods, manifests, checksums, sources, claims with grades | unpublished or draft claims |

## 2. Never-blur distinctions as flow patterns (scientific-uncertainty.md section 2)

| Distinction | Flow pattern |
|---|---|
| LST vs air temperature | LST layers carry a persistent one-line caveat; "is it dangerous?" routes to a separate box and to NWS alerts. Evidence: Miami-Dade summer LST not significantly related to air temperature [muse2024-miami-lst-sat] |
| Area vs individual | place search returns "the tract containing this point"; no "your home" copy anywhere |
| Association vs effect | equity and land-cover explanations say "associated with"; the tract-level evidence is descriptive, not causal [benz2021-surface-heat-race-class] |
| Exposure vs vulnerability vs risk | separate layers and separate cards; risk never shown as one colour without its parts |
| Projection vs observation | projections only as ranges with a "projection" badge and scenario names |
| Modelled vs measured intervention effect | "modelled" tag and place on every intervention card |

## 3. Uncertainty in flows

- Put uncertainty **next to** the number on the first screen that shows it (scientific-uncertainty.md section 6).
- Prefer numeric ranges to verbal hedges: numeric uncertainty produced only a small decrease in trust; verbal
  uncertainty reduced it more [vanderbles2020-trust] (UK samples, not heat-specific).
- Distinguish uncertainty about the number (MOE, CI, model spread) from quality of the evidence (GRADE badge)
  [vanderbles2019-uncertainty].
- Disagreement between divisions: show both positions and why they differ, not a blended answer.

## 4. From question to sources and caveats: the spine of every journey

1. Question in the user's words → 2. the view that answers what can be answered → 3. the five labels visible →
4. uncertainty beside the number → 5. what this cannot tell you → 6. sources and caveats page → 7. reproduce/export.
Every journey map checks each step exists and is reachable without the map.

## Limitations

- No usability research with Observatory users exists yet; audience needs above are derived from the roster and the
  evidence limits, not observed.
- The van der Bles studies are about communicating numbers, not maps or apps.

## How this applies to the Observatory

Every journey Wren writes starts from the audience table and follows the seven-step spine; a journey that cannot reach step 6 (sources and caveats) is not ready for review.
