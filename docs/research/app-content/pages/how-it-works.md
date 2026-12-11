---
title: How it works
route: /about/how-it-works
page_spec: P21 (docs/product/page-specs.md)
status: draft, not published. A human publishes.
author: research-director (Miriam), 2026-12-11
revision: "2, 2026-12-11. Rev 1 after docs/research/audits/release1-content-audit-2026-12-11.md C12 (H1-H3) and A2. Rev 2 after docs/research/audits/release1-content-recheck-2026-12-11.md RC15 (step 2: web pages checked by whether the address loads)."
reviewers: methodology-auditor (Ingrid); environmental-epidemiologist (Ruth)
note: "The enforcement paragraph in step 4 must be re-checked against ADR-0020 and decision D at every release build."
---

# How it works

From a question to an answer on this site, in four steps.

## 1. Data

- The data come from public sources: federal agencies (for example the US Census Bureau, USGS, CDC, FEMA and NOAA's
  National Weather Service) and open data services. Each source is listed on [Data sources](/about/data-sources).
- A pipeline of scripts fetches the data, checks it and turns it into values for each census tract. Every output
  records its source, version, retrieval date, units, resolution, processing steps and known limits
  (docs/research/data-quality-and-provenance.md, section 1).
- Missing data stays missing. Nothing is filled in silently, and a missing value is never shown as zero
  (docs/research/data-quality-and-provenance.md, section 5).
- The pipeline's output becomes a **data release** with a version number. A release changes the site only after a
  person reviews it and merges it on GitHub (docs/architecture/decisions/ADR-0014-data-release-contract.md, item 1).
  This page describes release `{{release.version}}`.

## 2. Checks

- Automated checks block a release if a layer lacks units, sources, uncertainty, or uses a vague label such as
  "temperature" without saying which kind (knowledge/data-pipeline-engineer/docs/02-provenance-sidecar-and-manifest.md,
  section 2).
- Every citation is checked by a script against scholarly registries such as Crossref, or, for web pages, that the
  address loads. That check confirms the **citation details** (title, authors, year, DOI) or that the page exists. It
  does **not** confirm that a finding is true
  (docs/research/audits/red-team.md, item 7).
- A statistician checks numbers, models and map summaries. An independent methodology auditor checks research
  statements against the project's rules and can block them (docs/research-governance.md, sections 1 and 5).

## 3. Claims

- A research statement on this site is a **claim**. Each claim has its sources, the place in the source where it was
  read, and, for intervention and health statements, a **certainty of evidence** (high, moderate, low or very low)
  worked out by one written rule (docs/research-governance.md, section 2). See [Methodology](/about/methodology).
- Claims follow fixed rules about what may and may not be said (docs/research/scientific-uncertainty.md). The main
  ones are in "What this site refuses to say", below.
- When credible sources disagree, the page shows both positions side by side, with the reason they differ. It does not
  pick a winner (docs/research-governance.md, section 4).

## 4. Publishing

- **Agents draft; a human publishes.** The research and page text were drafted by AI agents built on Anthropic's Claude
  models (docs/agent-brains.md). Each agent is reviewed by agents that did not write the work, and no agent reviews an
  agent that reviews it (docs/research-governance.md, section 5).
- No agent can publish. A finding moves from draft to review to published, and only a human publishes it
  (docs/research-governance.md, section 3).
- **Nothing in Release 1 is generated live by an agent.** There is no chat and no automatic answer on any public page.
  Every page shows fixed text and data from a reviewed release.
- **What is enforced, and what is still a rule.** In Release 1, changes reach the site only through pull requests that a
  person merges on GitHub (docs/architecture/decisions/ADR-0001-pr-based-change-approval.md). Database controls that
  would technically stop any automated path from marking a record "published" are designed but not yet built
  (docs/architecture/decisions/ADR-0020-publish-enforcement.md). Until they are, "only a human publishes" is a project
  rule, not a technical lock, and this page says so (docs/research/audits/red-team.md, item 6).
  `{{release.enforcement_status}}` [build fills: "not yet technically enforced" until ADR-0020 controls and the `main`
  ruleset (decision D) are in place].
- Before a release goes out, three independent sign-offs are needed: scientific, security, and quality and
  accessibility (docs/research-governance.md, section 7). Dates are on the [Changelog](/about/changelog).

## What review means here

- **Review** means a named reviewer who did not write the work read it against written rules, listed each problem with
  its evidence and severity, and gave a verdict. The author revises once; if they still disagree, the item is marked
  contested. The research director decides whether it is shown with both positions; if the auditor still objects, or
  the finding is the research director's own, the project owner decides (docs/research-governance.md, section 4).
- Review does not mean the conclusion is certain. It means the claim says no more than its evidence supports, and the
  certainty of evidence is shown beside it.
- Reviews are written down in the public repository (docs/research/audits/).

## What this site refuses to say, and why

These come from the project's binding rules (docs/research/scientific-uncertainty.md, section 4) and from audit
rulings. The row on heeding warnings is a proposed rule awaiting the project owner.

| The site will not say | Why |
|---|---|
| That you, your household or your building face a given risk because of your tract's values | Area averages do not describe individuals (the ecological fallacy) [greenland1989-ecological] |
| That a surface temperature map shows the air temperature people feel | They are different quantities. In a Miami-Dade study, summer land surface temperature and station air temperature were not significantly correlated; the study had few weather stations [muse2024-miami-lst-sat] |
| That something "causes" a difference when the data only show that two things go together | Comparisons across areas at one time show associations, not effects |
| That one model run is "the forecast" of future climate | Future climate is shown only as a range across models and scenarios [hawkins2009-uncertainty] |
| That an index such as the Social Vulnerability Index is a probability of harm | Composite indices depend on which indicators and weights are chosen [conlon2020-hvi-pca-critique] [rufat2019-social-vulnerability-validity] |
| That planting a number of trees will lower temperature or prevent deaths by a set amount | Such a figure may appear only as a clearly labelled local scenario with its uncertainty, and none has been published here |
| That cooling centres or heat warnings have been shown to reduce deaths, or that any Miami-Dade programme reduced harm | The evidence is low or very low certainty. The best US study of heat alerts found little or no difference in deaths among adults 65 and over [weinberger2021-heat-alerts-medicare]; earlier single-city studies that reported fewer deaths have weaker designs [ebi2004-philadelphia-hhws] [benmarhnia2016-montreal-hap]; no outcome evaluation of a Miami-Dade programme was found (docs/research/audits/intervention-grades-2026-12-10.md, rows 6a, 7a, 8a) |
| That heeding a warning or going to a cooling site does not help you (**proposed rule, awaiting the project owner**; not yet part of the binding rules) | Programme studies describe averages over many people; they do not test whether protecting yourself works (docs/research/warnings-cooling-wording-proposal.md, section 2) |
| Dollar costs of heat in Florida as observed figures | The project's research found no observed figures (docs/research/scientific-uncertainty.md, section 4) |
| A ranked list of "hottest" or "most vulnerable" neighbourhoods | Rankings from one summer of satellite data are not stable enough, and surface heat is not danger (docs/research/audits/step10-rulings-2026-12-10.md, ruling 1) |
