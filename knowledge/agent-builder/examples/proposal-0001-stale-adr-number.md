# P-0001: Correct the next-ADR number in the technical-documentation skill

Illustrative example of a proposal in the house format (`methods/writing-a-proposal.md`). The problem is real and was
found by `knowledge/software-architect/examples/adr_index_check.py` on 2026-12-10.

- **Status:** proposed (illustrative; not filed in `docs/roster/proposals/`)
- **Date:** 2026-12-10
- **Author:** agent-builder (Ada)
- **Reviewers required:** security-engineer (Vera), qa-accessibility-engineer (Quinn); owner decides and applies.

## Problem

`.claude/skills/technical-documentation/SKILL.md`, Procedure step 1, says "ADRs: next number is ADR-0011." ADR-0011
(`docs/architecture/decisions/ADR-0011-agent-files-and-enforcement.md`, accepted step 7) already exists, so an agent
following the skill would create a second ADR-0011. Evidence (saved output of the check script):

```
11 ADRs, numbers 1..11, contiguous
next free number: ADR-0012
technical-documentation skill says next is ADR-0011: STALE
```

The skill is preloaded by orchestrator, agent-builder, software-architect, netlify-engineer and ux-designer-apple-hig
(roster `skills`), so the stale number reaches five agents at startup (sub-agents docs: preloading injects the full skill text).

## Proposed change

Replace a hard-coded number, which will go stale again, with a rule:

```diff
-1. ADRs: next number is ADR-0011. Use the existing sections: title as a decision sentence; Status (proposed or accepted, date,
+1. ADRs: the next number is one above the highest file in docs/architecture/decisions/ (list the folder first; never reuse a
+   number). Use the existing sections: title as a decision sentence; Status (proposed or accepted, date,
```

## Regeneration and checks

No roster change, so no regeneration. Owner runs `python3 scripts/validate_agents.py` (expected: `OK: 27 agents, 37
skills, 42 guard tests passed.`; the skill keeps its eight sections and frontmatter keys) and
`python3 knowledge/software-architect/examples/adr_index_check.py` (the "skill says next is" line disappears because the
pattern no longer matches; that script's saved output must then be refreshed).

## Security impact

None: text-only change to a skill; no tool, path, web-policy or reviewer change; frontmatter untouched.

## Independence check

Ada does not review this; Vera and Quinn review; the owner applies. No agent's tools or reviewers change.

## Test plan

Owner re-runs the two commands above. Optional follow-up for the owner: a validator note when a skill names an ADR number
that already exists (would need a change to `scripts/validate_agents.py`, owner-only).

## Alternatives considered

- Bump the number to ADR-0012: correct today, stale after the next ADR. Rejected.
- Remove the step: loses the house-format guidance. Rejected.

What would change my mind: the owner prefers explicit numbers for auditability, in which case bump to ADR-0012 and add the
validator note.
