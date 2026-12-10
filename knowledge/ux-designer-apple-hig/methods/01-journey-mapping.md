---
title: How we write a journey map
agent: ux-designer-apple-hig
sources:
  - repo: docs/research/scientific-uncertainty.md
  - repo: docs/research-governance.md sections 7-8
  - {url: "https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/", retrieved: "2026-12-10", institution: "W3C WAI"}
summary: Template and checklist for Observatory journey maps, built so that every journey ends at sources and caveats and passes the claim rules and WCAG 2.2 flow criteria.
related: [knowledge/ux-designer-apple-hig/examples/resident-hot-neighbourhood-journey.md]
---

# Journey mapping

## Template

1. **Status line:** illustrative / validated with N users (date) / in production. Never imply testing that did not happen.
2. **Persona and question** in the user's words; device and assistive technology assumptions.
3. **Honest answer scope:** what the app can answer, what it cannot (from dataset-inventory.md and the claim rules).
4. **Stages table:** stage, user does/thinks, screen and content, guardrails (claim rules + WCAG 2.2 + HIG).
5. **Emotional curve** with design responses.
6. **Failure modes prevented.**
7. **Reviewers needed:** owning scientist for wording, methodology auditor for claims, Quinn for accessibility, Sable for
   visual.

## Checklist before hand-off

- [ ] Every number placeholder carries the five labels somewhere on the same screen or one tap away.
- [ ] No sentence about an individual from area data; no causal words for associations.
- [ ] LST never called temperature, heat or "feels like".
- [ ] A non-map path exists at every stage (table, search, text summary).
- [ ] Focus-not-obscured, target size, dragging alternative, consistent help, redundant entry, accessible authentication
      considered where relevant.
- [ ] Offline and error states covered ("unavailable" is not "none").
- [ ] Ends at sources and caveats, with release version.
- [ ] Citations use `[source-id]` from `bibliography.json`; wording placeholders marked for scientists.

## Where the output goes

Journeys and page specs live in `docs/product/` (Wren's write path). Knowledge examples here are templates, not product
decisions.

## Limitations

Journeys are hypotheses until tested with users, including assistive-technology users; none has been tested yet.

## How this applies to the Observatory

Every page spec references the journey it serves, so reviewers can check that each screen keeps the question-to-sources spine intact.
