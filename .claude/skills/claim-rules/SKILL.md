---
name: claim-rules
description: "Apply docs/research/scientific-uncertainty.md to any number, sentence, map label or chart: five labels on every number, the never-blur distinctions and the forbidden claims. Use before handing off any research text or on-screen statement."
---

# Claim rules

## Purpose
Stop overreach before it reaches a page. docs/research/scientific-uncertainty.md is binding on every agent; the methodology
auditor enforces it and a violation blocks a release. This skill is the working checklist for that file; the file itself wins.

## When to use
- Writing or reviewing any dossier claim, synthesis, intervention card, layer label, legend, tooltip or chart caption.
- Adding a claim to docs/research/_claims/*.csv.
- Auditing for the scientific release gate (every high-stakes claim plus a random sample of 30 others).

## Inputs
- The claim text and its source ids, the data behind any number, and the grade (evidence-grading skill).
- docs/research/scientific-uncertainty.md read in full for this task (do not work from memory of it).

## Procedure
1. Five labels on every number (section 1): metric; data type; place and scale (and whether population-weighted); time
   (period, time of day, local or UTC); uncertainty (interval, model spread, MOE, retrieval error, or "not quantified").
2. Never-blur check (section 2): weather vs climate; LST vs air temperature or "feels like"; exposure vs vulnerability vs
   risk; association vs causation; statistical vs practical significance; projection vs observation; area estimate vs
   individual; modelled vs measured intervention effect.
3. Verb check: cross-sectional coefficients are "associations", never "effects" or "impacts". Projections are ranges across
   models and scenarios. Effect sizes with intervals first, p-values second.
4. Forbidden-claims check against section 4. Common traps here: individual risk from tract values; 35 °C wet-bulb as "the"
   limit; LST map as resident air temperature; attributing 2024's hot nights to climate change; redlining "caused" a
   temperature difference; cooling centres or heat warnings reduce deaths; a Miami-Dade programme reduced harm; tree-count
   to degrees or deaths outside a labelled local scenario; 40% canopy as proven; composite index as probability of harm;
   Florida dollar costs of heat as observed; "600 excess heat deaths a year" without "county estimate; method not published";
   global attributable fractions as Miami-Dade figures; unadjusted LISA maps as findings.
5. Permitted-claims check (section 3): if the statement is on the may-state list, it still needs its citation and date.
6. Intervention claims carry grade, measured or modelled, place and climate, metric (research-governance.md section 2).
7. Show uncertainty beside the claim; if divisions disagree, show both positions and why (section 6).
8. Record each fix; if the author disputes an overreach flag, the finding becomes contested (research-governance.md section 4).

## Quality bar
- Zero forbidden claims; every number carries all five labels or an explicit "not quantified".
- Wording is no stronger than the study design and grade allow.
- Policy facts are dated and sourced (e.g. HB 433 effective 1 July 2024; OSHA heat rule proposed 30 Aug 2024).
- Frozen federal tools (EJScreen, CEJST) labelled as archived copies.

## Common failure modes
- "Hottest neighbourhoods" on an LST map without naming LST and the overpass time.
- Dropping the ACS margin of error when a tract estimate is quoted.
- Letting a plain-language summary say "reduces" where the body says "is associated with".
- Single-model CMIP6 output described as "the forecast".
- Treating permission in section 3 as permission without a citation.

## Validate
- Walk sections 1, 2, 4 and 6 of scientific-uncertainty.md line by line against the text; list each check and its result.
- For maps and charts, confirm the label, units, source, date and caveat are visible on the view.
- Methodology auditor audits; the statistician signs off purely numeric claims (auditor re-checks 20%).

## Knowledge
- docs/research/scientific-uncertainty.md, docs/research-governance.md
- docs/research/literature-review.md, docs/research/south-florida-case-study.md, docs/research/data-quality-and-provenance.md
- The division dossier for the claim's topic (its "Implications for the Observatory" section)
- knowledge/AGENT-NAME/ (step 8)
