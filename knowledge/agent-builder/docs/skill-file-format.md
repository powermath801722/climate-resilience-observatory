---
title: Claude Code skill files - format, fields, limits and how preloading interacts with them
agent: agent-builder
sources:
  - url: https://code.claude.com/docs/en/skills
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
  - url: https://code.claude.com/docs/en/sub-agents
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
  - repo: scripts/validate_agents.py, docs/roster/skill-template.md
summary: SKILL.md structure and documented fields, the 1,536-character listing cap and 500-line guidance, and why this
  project allows only name and description in skill frontmatter.
related: [knowledge/agent-builder/docs/subagent-file-format.md, docs/roster/skill-template.md]
---

# Skill files

From https://code.claude.com/docs/en/skills (retrieved 2026-12-10) unless marked "repo".

## Structure and location

`.claude/skills/<skill-name>/SKILL.md` for a project skill: YAML frontmatter, then Markdown instructions. The directory
name (or `name`) becomes the `/command`. Frontmatter is read only if the opening `---` is the first line; if the YAML
does not parse, "the skill still loads with no fields set". Unknown field names are ignored without error. Supporting
files may sit beside SKILL.md.

## Fields (documented)

`name`, `description` (recommended), `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`,
`user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context` (`fork`), `agent`, `background`,
`hooks`, `paths`, `shell`, `metadata`, `license`, `compatibility` (up to 500 characters).

## Limits and behaviour

- `description` + `when_to_use` are "truncated at 1,536 characters in the skill listing"; put the key use case first.
  Angle brackets show as `&lt;`/`&gt;`.
- "Keep `SKILL.md` under 500 lines. Move detailed reference material to separate files."
- Once invoked, the rendered SKILL.md "enters the conversation as a single message and stays there"; it is not re-read
  on later turns. After compaction only the start may be kept, so put the most important instructions near the top.
- `disable-model-invocation: true` also prevents preloading into subagents (sub-agents docs).
- Subagent `skills:` preloads the full text; without `Skill` in a subagent's tools it cannot invoke other skills. Our
  agents list explicit tools without `Skill`, so they use only their preloaded skills (repo: `.claude/agents/*.md`).

## Project rules (repo)

- `scripts/validate_agents.py` check 9 allows only `name` and `description` in skill frontmatter, so a skill cannot add
  `hooks`, `allowed-tools` or `context: fork`. Check 4 requires the eight sections (Purpose, When to use, Inputs, Procedure,
  Quality bar, Common failure modes, Validate, Knowledge) and a description under 1,536 characters with no angle brackets.
  Check 11 resolves every `[source-id]` against the bibliography. Notes flag skills outside 30-140 body lines.
- Skills are owner-only (ADR-0011 decision 6); changes arrive as proposals.

## Limitations

The 500-line figure is guidance, not an enforced limit. Token cost of preloaded skills was not measured; the line count
in `examples/agent_limits_report.output.txt` is a proxy.
