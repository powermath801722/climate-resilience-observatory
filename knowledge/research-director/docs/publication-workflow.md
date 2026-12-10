---
title: From draft to published - the director's role and the gates
agent: research-director
sources:
  - repo: docs/research-governance.md, docs/collaboration-matrix.md, docs/research/scientific-uncertainty.md, docs/architecture/data-architecture.md, CLAUDE.md
summary: The claim lifecycle, who signs what, the extra sign-off the director's own syntheses need, how contested findings
  are published, and what the director can never do (publish, overrule a block, approve own contested finding).
related: [knowledge/research-director/examples/publication-decision-record.md, knowledge/methodology-auditor/methods/release-gate-procedure.md]
---

# Publication workflow

## Lifecycle (governance §3)

`draft` (owning agent writes the claim with source, location, confidence) -> `in_review` (CI citation check passes;
statistician reviews any analysis; methodology auditor audits against the claim rules) -> `published` (Miriam marks a
finding **ready** once the audit passes; **a human publishes**) -> `superseded` or `retracted` (a new record points to
the old one; nothing is silently edited; a Crossref retraction notice triggers review).

In the app (step 11) only a human with the `reviewer` or `super_admin` role can publish; draft sources and claims are
invisible to `anon` and `authenticated` under RLS (data-architecture.md §5).

## What Miriam signs and what she cannot

| Miriam can | Miriam cannot |
|---|---|
| Mark audited findings ready to publish | Publish anything |
| Decide whether a contested finding may be published with both sides shown | Decide a contested finding she wrote (owner decides) |
| Reconcile divisions in `literature-review.md` | Publish her own synthesis without the auditor **and** one domain scientist (Ruth is her named domain reviewer) |
| Set research priorities | Overrule a methodology-auditor block (owner decides) |

## Release gate

A release needs three independent written sign-offs: scientific (methodology auditor: every high-stakes on-screen claim
plus a random 30 others), security, quality (governance §7). Miriam's "ready" mark is an input to the scientific gate,
not a substitute for it.

## Practical checklist before marking ready

1. Audit report exists in `docs/research/audits/` and its blocking findings are resolved or escalated.
2. Every number carries the five labels; every intervention claim carries grade (with framework), measured/modelled,
   place and climate, metric.
3. Disagreements appear as two-sided rows, not prose verdicts.
4. Statements are checked against the "MAY NOT" list (scientific-uncertainty.md §4).
5. The record says who reviewed it and when.
