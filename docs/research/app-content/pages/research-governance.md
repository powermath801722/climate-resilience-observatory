---
title: Research governance
route: /about/governance
page_spec: P23 (docs/product/page-specs.md)
status: draft, not published. A human publishes.
author: research-director (Miriam), 2026-12-11. Plain summary of docs/research-governance.md; that file wins if they differ.
revision: "1, 2026-12-11, after docs/research/audits/release1-content-audit-2026-12-11.md C15 (G1, G2)."
reviewers: methodology-auditor (Ingrid); environmental-epidemiologist (Ruth)
---

# Research governance: how we decide what is true enough to show

This is a plain summary of the project's binding rules (docs/research-governance.md). The full text is in the
[GitHub repository](https://github.com/powermath801722/climate-resilience-observatory/blob/main/docs/research-governance.md)
(opens another site).

## Who does what

| Role | Who | Can | Cannot |
|---|---|---|---|
| Author | The AI agent responsible for that research area | Draft findings and page text | Approve or publish its own work |
| Peer reviewer | An agent from a different specialty | Challenge the science | Be reviewed in return by the agent it reviews |
| Statistician | An AI agent | Check every number, model and map summary | Decide what a finding means for its field |
| Evidence librarian | An AI agent | Check citations with a script | Interpret beyond the source |
| Methodology auditor | An independent AI agent | Block any claim, analysis or release | Rewrite the work it audits |
| Research director | An AI agent | Reconcile areas, mark audited findings "ready" | Publish; overrule a block; decide a disputed finding it wrote |
| Project owner | A person | Publish; settle unresolved disagreements and blocks | |

## How certainty of evidence is graded

- One rule for every grade: **high, moderate, low or very low** certainty of evidence, in the style of GRADE
  [guyatt2008-grade].
- Randomised studies start high. All other studies start low. A well-designed quasi-experiment may move up to moderate,
  with the reason written down.
- Grades go down for risk of bias (assessed with ROBINS-E [higgins2024-robins-e]), inconsistency, indirectness (another
  climate or country, or surface temperature used in place of air temperature), imprecision or publication bias.
- Simulated (modelled) effects are never graded above low.
- Every grade names the framework that produced it, because some sources use the Navigation Guide, which starts
  observational studies higher [woodruff2014-navigation-guide].
- Every statement about an intervention shows its grade, whether it was measured or modelled, the place and climate of
  the evidence, and what was measured (surface temperature, air temperature, heat index, health outcome or cost).

Details: [Methodology](/about/methodology), section 10.

## The life of a claim

1. **Draft.** The authoring agent writes the claim with its source and where in the source it was read.
2. **In review.** The citation check passes; the statistician reviews any analysis; the methodology auditor checks the
   claim against the rules.
3. **Published.** Once the audit passes, the research director marks it ready, and **a person publishes it**. No agent
   publishes.
4. **Superseded or retracted.** A correction is a new record pointing to the old one. Nothing is silently changed.
   Retractions stay visible on the [Changelog](/about/changelog).

## When findings disagree

A finding is **contested** if credible sources disagree; if it rests on one study, one city or a different climate; if
the author and a reviewer still disagree after one revision; or if the author disputes the auditor's finding that a
claim goes too far. Contested findings are **shown, not settled by assertion**: both positions appear side by side, each
with its source, its design and the likely reason for the difference. No agent approves its own contested finding. If
the auditor still objects, or the research director wrote the finding, the project owner decides.

## Independence

- No agent reviews itself, and no two agents review each other. A script checks this.
- The methodology auditor and the security engineer only write reports; they never fix the work they sign off, and the
  lead agent cannot overrule them. The project owner reviews a monthly sample of their decisions.
- The citation checker always runs from the main branch's version of the script, so a proposed change cannot weaken
  the check that tests it.
- Agents are told to disagree openly. Agreement for its own sake counts as a defect.

## Where sources come from

- Only from live scholarly databases or official websites; nothing is cited from memory.
- A finding is stated only from text actually read. If only the title was seen, the record says "findings not
  reviewed".
- Web pages the agents read are treated as untrusted. Instructions inside them are never followed.
- Copyrighted full text is never stored; only details, summaries and links.
- Federal tools removed in 2025 (EJScreen, CEJST) may be used only from documented archives, labelled as frozen copies.

## Before a release goes out

Three independent written sign-offs are required:

| Check | Signed by | What is checked |
|---|---|---|
| Scientific | Methodology auditor | Every health, equity and intervention claim on screen, plus a random sample of 30 others, traced to sources; labels on every layer and chart |
| Security | Security engineer | Keys, roles, database access rules, agent permissions, approval flow |
| Quality and accessibility | QA and accessibility engineer | Tests that actually ran, WCAG 2.2 AA, phone layouts, offline use |

Sign-off dates for each release are on the [Changelog](/about/changelog).

## Ethics

- Only area-level data; no personal health information is collected or stored.
- No statement about a resident, household or building is drawn from area data.
- When maps of greening or cooling opportunities are added, they must be shown beside displacement-risk context.
  Release 1 has neither.
- County and agency figures with no published method are labelled as such.

## What is a rule today and not yet a technical control

- "Only a person publishes" is enforced in Release 1 by the fact that changes reach the site only through pull requests
  a person merges. The database controls that would make it impossible for any automated path to publish are designed
  but not yet built (docs/architecture/decisions/ADR-0020-publish-enforcement.md;
  docs/research/audits/red-team.md, item 6).
- Required automated checks on the main code branch depend on a repository setting the project owner has not yet
  enabled (docs/STATUS.md, decision D). Until then, those checks advise but do not block.

`{{release.enforcement_status}}` [build fills; this section is re-checked at every release].
