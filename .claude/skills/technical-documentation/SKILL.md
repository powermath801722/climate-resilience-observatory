---
name: technical-documentation
description: "Write and maintain READMEs, ADRs, runbooks, platform-limit tables and docs/STATUS.md updates that are dated, sourced and match the code. Apply after any decision, design change, incident procedure or completed task."
---

# Technical documentation

## Purpose
Keep the Observatory's engineering record accurate and reproducible: decisions in ADRs, limits with source URLs and
retrieval dates, runbooks that work during an incident, and a current docs/STATUS.md (CLAUDE.md: update it after every task).

## When to use
- A decision is made or changed (new ADR, or a superseding one).
- A platform limit, price or permission is used in a design or budget.
- An incident procedure, setup step or new script appears.
- Any task ends: update docs/STATUS.md.

## Inputs
- Existing ADRs in docs/architecture/decisions/ (ADR-0001 to ADR-0010) and their format.
- docs/architecture/platform-limits.md conventions: every row has a value and an official source URL, retrieval date stated,
  unverified items said to be unverified.
- The owner decisions in ADR-0009 and the open items in docs/STATUS.md.

## Procedure
1. ADRs: next number is the highest in `docs/architecture/decisions/` plus one (ADR-0012 as of 2026-12-10). Use the existing sections: title as a decision sentence; Status (proposed or accepted, date,
   who); Context; Decision; Consequences; Alternatives; Sources (retrieved date). Never edit an accepted decision silently;
   write a new ADR that supersedes it and mark the old one.
2. Limits and prices: add or update rows in platform-limits.md only from an official page you read, with URL and date. If
   not verified, write "not verified". No numbers from memory.
3. Runbooks: numbered, imperative steps that work when the app is down (deployment-architecture.md §6 is the model: kill
   switch via SQL editor, revoke tokens, rollback). Include who can do each step and how to confirm it worked.
4. READMEs: what the folder is, how to run it, what it must never contain (secrets, large data, copyrighted full text).
5. docs/STATUS.md: update the date and step, what changed and where, decisions waiting for the owner, Supabase database
   size after loads (ADR-0010), and known gaps. Facts only; link to evidence.
6. Generated files: do not hand-edit `docs/expert-roster.md`, `docs/skills-matrix.md`, `docs/collaboration-matrix.md` or
   `.claude/agents/`; edit `docs/roster/roster.json` (owner approval) and rerun `python3 scripts/render_roster.py` and
   `python3 scripts/build_agents.py`.
7. Cross-link: system-architecture.md §7 ADR table and §8 open decisions stay in sync with new ADRs.
8. Plain language, short sentences, real paths. State test results only if the tests ran; label mocked results.

## Quality bar
- A new engineer can find why each design choice was made and what would change it.
- Every number has a source and date; every path named exists or is marked as proposed.
- STATUS.md matches the repository after the task.

## Common failure modes
- Rewriting an accepted ADR instead of superseding it.
- Copying a limit from memory or from a third-party blog.
- Describing planned files as if they exist (e.g. `netlify/functions/` before it is built).
- Leaving open decisions in system-architecture.md that ADR-0009 already resolved, without a note.
- Editing generated roster docs by hand, which the next render overwrites.

## Validate
- Check every link and path in the changed docs resolves (`ls`, or a link check).
- Re-read against ADR-0001, ADR-0009 and ADR-0010 for contradictions.
- Rerun the roster scripts if roster-derived docs were affected and confirm no diff remains.
- Reviewer: the agent's named reviewers in docs/expert-roster.md.

## Knowledge
- docs/architecture/decisions/ (all ADRs), docs/architecture/platform-limits.md, docs/architecture/deployment-architecture.md
- docs/STATUS.md, README.md, CLAUDE.md, docs/expert-roster.md, docs/research-governance.md
- knowledge/AGENT-NAME/ (step 8) for orchestrator, agent-builder, software-architect, netlify-engineer, ux-designer-apple-hig
