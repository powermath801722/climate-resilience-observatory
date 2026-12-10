---
title: The scientific release gate - every high-stakes claim plus a random 30
agent: methodology-auditor
sources:
  - repo: docs/research-governance.md (sections 5 and 7), docs/research/scientific-uncertainty.md, knowledge/methodology-auditor/examples/release_gate_sample.py
summary: How Ingrid signs the scientific gate - define the on-screen claim set, audit 100% of high-stakes claims, draw a
  reproducible random sample of 30 others with a fixed seed, record everything, and block on any blocking finding.
related: [knowledge/methodology-auditor/methods/claim-audit-procedure.md, knowledge/research-director/docs/publication-workflow.md]
---

# Release-gate procedure

Governance §7: a release needs three independent written sign-offs. The scientific gate is Ingrid's: "Every high-stakes
on-screen claim (health, equity, intervention effects) plus a random sample of 30 others, traced to sources; claim rules;
labels on every layer and chart."

## Steps

1. **Freeze the claim set.** List every on-screen statement in the release (page text, layer labels, legends, chart
   captions, intervention cards) with the claim ids behind each. Before the app exists, the evidence register stands in
   (that is what the example script does).
2. **Classify high-stakes** = health, equity, or intervention effect. Use a screening rule to propose the list, then read
   it: the example's keyword screen proposed 182 of 395 register rows but its random "others" still contained a health
   claim (public-policy-006, ER visits), an equity claim (remote-sensing-gis-019, SUHI by race), an intervention
   implementation claim (risk-and-resilience-009, nursing-home emergency power) and a worker-scheduling adaptation claim
   (environmental-economics-006). **Move any such claim into the 100% set**; the screen is an aid, not the rule.
3. **Audit 100% of high-stakes claims** with `claim-audit-procedure.md`.
4. **Draw the random 30** from the remaining claims with a fixed seed, sorted by claim id first, and record seed, count,
   and a fingerprint of the claim set (`examples/release_gate_sample.py`). Ingrid has no shell: the statistician or the
   owner runs it and Kai passes the output. Do not redraw because a sample looks hard; a redraw must be recorded with a
   reason.
5. **Audit the 30** the same way. If any sampled claim has a blocking finding, widen: audit every claim from the same
   author and division for that failure mode, and record why.
6. **Labels on every layer and chart:** metric, data type, place and scale, time, uncertainty, source (the
   accessible-visualization skill carries the same list for builders).
7. **Statistician's numeric-only sign-offs:** re-check a random 20% (governance §5), using the same seeded method with a
   different, recorded seed.
8. **Write the sign-off** to `docs/research/audits/release-<version>.md`: claim set and fingerprint, high-stakes count,
   sample (seed and ids), findings, verdict. A single unresolved blocking finding blocks the release. Kai cannot overrule;
   unresolved disagreement goes to the owner with both positions.

## Why a fixed seed

Anyone can re-draw the same sample from the same register and confirm it was not chosen to avoid hard claims; the owner's
monthly review of Ingrid's decisions (governance §5) depends on that.
