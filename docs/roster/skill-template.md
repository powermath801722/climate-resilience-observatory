# Skill writing brief (shared by the skill writers; not itself a skill)

Project: Climate Resilience and Urban Heat Intelligence Observatory (South Florida pilot: Miami-Dade 12086, Broward 12011,
Palm Beach 12099). Repo: /home/user/climate-resilience-observatory. Read first: CLAUDE.md if present, docs/expert-roster.md,
docs/research-governance.md, docs/research/scientific-uncertainty.md, docs/research/README.md, and the docs most relevant to
your skills (docs/research/*.md dossiers, docs/research/data-quality-and-provenance.md, docs/research/api-inventory.md,
docs/architecture/*.md and decisions/ADR-*.md).

Write each skill as .claude/skills/SKILL-NAME/SKILL.md (SKILL-NAME exactly as assigned: lowercase, hyphens).
These files are PRELOADED in full into every agent that lists the skill, so be substantive but compact: 45-90 lines each.

Exact format:

---
name: SKILL-NAME
description: One or two sentences, key use case first: what the skill does and when an agent should apply it. Under 300 characters. No angle brackets.
---

# Title in sentence case

## Purpose
2-4 lines.

## When to use
Bullets: concrete triggers in THIS project.

## Inputs
Bullets: what must exist before starting (files, data, decisions).

## Procedure
Numbered steps an agent can follow. Project-specific: name real repo paths, scripts (scripts/verify_citations.py,
scripts/build_bibliography.py, scripts/render_roster.py), ADRs, data sources and pilot geography where relevant.

## Quality bar
Bullets: what "done well" means; tie to the claim rules and governance where relevant.

## Common failure modes
Bullets: specific mistakes and how to avoid them (e.g. LST presented as air temperature; ACS MOE dropped; mocks counted as live).

## Validate
Bullets: checks to run or evidence to show before handing off (commands, tests, reviewer).

## Knowledge
Bullets: repo files to read (only paths that exist now), plus "knowledge/AGENT-NAME/ (step 8)" where relevant, and official
documentation URLs only when you are confident they are correct and current.

Rules: do not invent facts, numbers, thresholds or URLs. Where a fact comes from the research, cite the repo doc that holds it
(e.g. "see docs/research/remote-sensing-gis.md"). Prefer project rules over general advice. Plain, specific language; no filler.
Do not git commit. When done, list the files written with line counts.
