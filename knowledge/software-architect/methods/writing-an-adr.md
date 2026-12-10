---
title: How we write and supersede an ADR
agent: software-architect
sources:
  - repo: docs/architecture/decisions/ (ADR-0001 to ADR-0011), .claude/skills/technical-documentation/SKILL.md, docs/architecture/platform-limits.md
summary: House format (decision-sentence title, Status with date and decider, Context, Decision, Consequences,
  Alternatives, Sources with retrieval date), numbering, superseding, and the facts-only rule for limits.
related: [knowledge/software-architect/examples/ADR-0012-current-release-pointer.md, knowledge/software-architect/examples/adr_index_check.py]
---

# Writing an ADR

1. **Number:** one above the highest file in `docs/architecture/decisions/` (run `examples/adr_index_check.py`; on
   2026-12-10 the next is ADR-0012). Never reuse a number.
2. **File name:** `ADR-NNNN-short-kebab-summary.md`.
3. **Title line:** `# ADR-NNNN: <the decision as a sentence>` (for example "Agent code changes are approved in-app and
   delivered only as GitHub pull requests").
4. **Status line:** `- Status: proposed (YYYY-MM-DD, by whom)`; becomes `accepted` only with the owner's approval (as in
   ADR-0009); add `- Deciders:` where relevant.
5. **Context:** the problem and the verified facts that constrain it, each traceable to `platform-limits.md` or an
   official page with URL. No limits from memory; unverified items say "not verified".
6. **Decision:** numbered, concrete, testable statements (names of tables, functions, settings).
7. **Consequences:** costs, risks, what must now be tested, what becomes impossible.
8. **Alternatives considered:** each with the reason it lost (ADR-0009 to 0011 omit this section; new ADRs should not).
9. **Sources (retrieved YYYY-MM-DD):** URLs actually read.
10. **Superseding:** a changed decision gets a new ADR; mark the old one `superseded by ADR-NNNN`. Update the §7 table in
    `system-architecture.md` and any summary that lists ADRs in the same change.
11. **Review:** Vera (security) and Kai review Rowan's work (roster); security-relevant ADRs need Vera's sign-off.
