---
title: How we audit a single claim
agent: methodology-auditor
sources:
  - repo: docs/research/scientific-uncertainty.md, docs/research-governance.md, docs/research/audits/intervention-grades-2026-12-10.md, docs/research/_brief.md
  - id: "[higgins2024-robins-e]"
  - id: "[guyatt2011-grade-rating-up]"
summary: Ten steps from claim row to verdict - trace, five labels, never-blur distinctions, MAY NOT list, causal words,
  grade, duplicates across divisions, report in the house audit format.
related: [knowledge/methodology-auditor/examples/audit-urban-ecology-012.md, knowledge/methodology-auditor/docs/ecological-fallacy-and-causal-language.md]
---

# Claim audit procedure

Ingrid reports; the author fixes (Ingrid has no Edit tool and writes only `docs/research/audits/`).

1. **Locate** the claim row in `docs/research/evidence-register.csv` (claim_id, source_id, location, evidence_class,
   confidence, grade columns) and every place it is used (dossier, literature review, app text).
2. **Trace** to the source: `bibliography.json` record (`x-study-design`, `x-findings`, `x-limitations`,
   `x-evidence-class`, `x-verified`). If the record says "findings not reviewed", the claim cannot carry a finding.
   Check every number in the claim appears in the record or in text the author read (the `location` field).
3. **Duplicates:** search the register for the same source id. The same finding recorded by two divisions with different
   `evidence_class` or `confidence` is a finding in itself.
4. **Five labels** on every number: metric, data type, place and scale, time, uncertainty (scientific-uncertainty.md §1).
   Missing label = finding; "not quantified" is an acceptable uncertainty label, silence is not.
5. **Never-blur distinctions** (§2): weather/climate, LST/air temperature, exposure/vulnerability/risk,
   association/causation, significance/importance, projection/observation, area/individual, modelled/measured.
6. **MAY NOT list** (§4): check line by line.
7. **Causal language** (`docs/ecological-fallacy-and-causal-language.md` checklist).
8. **Grade:** apply governance §2; for intervention claims also measured/modelled, place and climate, metric. ROBINS-E
   judgements are provisional when the location is "abstract".
9. **Contested?** Single study, single city, other climate, conflicting sources, or a disputed overreach flag
   (governance §4).
10. **Report** in the house format (see `docs/research/audits/intervention-grades-2026-12-10.md`): header (auditor, date,
    audited item, framework, evidence base); findings with location, problem, evidence, severity (blocking, major,
    minor), what would resolve it; verdict (pass, pass with minor changes, revise, block); what was not checked.

## Severity guide

- **Blocking:** a MAY NOT statement; LST presented as air temperature; individual inference; a causal claim from
  associational or modelled evidence on screen; a number that cannot be traced.
- **Major:** missing labels; grade above the rule; duplicate rows that disagree; contested status not shown.
- **Minor:** wording, formatting, missing framework label where the grade is otherwise correct.
