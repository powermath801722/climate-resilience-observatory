---
title: How we audit agents, skills and knowledge folders
agent: agent-builder
sources:
  - repo: scripts/validate_agents.py, scripts/validate_knowledge.py, docs/STATUS.md (step 7 review record), docs/roster/knowledge-template.md
  - url: https://code.claude.com/docs/en/sub-agents
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
  - url: https://code.claude.com/docs/en/skills
    retrieved: 2026-12-10
    institution: Anthropic (Claude Code documentation)
summary: A repeatable audit procedure - validators first, then documented limits, then content drift and overlap - that
  ends in findings and, where needed, proposals.
related: [knowledge/agent-builder/examples/agent_limits_report.py, knowledge/agent-builder/methods/writing-a-proposal.md]
---

# Auditing agents, skills and knowledge

1. **Run the validators** (or ask a shell-holding agent through Kai; Ada has no shell):
   `python3 scripts/validate_agents.py` and `python3 scripts/validate_knowledge.py --run`. Record the exact output.
2. **Documented limits:** run `knowledge/agent-builder/examples/agent_limits_report.py`: names, descriptions, preloaded
   skill counts (32 cap), skill description length (1,536 cap), SKILL.md length (500-line guidance), preload weight.
3. **Unknown fields:** compare every frontmatter key against the documented tables; unknown keys are silently ignored, so
   a typo means a control that does not exist.
4. **Overlap and gaps:** two agents whose `owns` or descriptions claim the same work; work in the collaboration chains with
   no owner (for example a research-gap tier without an owner); an `owns` file outside the agent's `edit_paths`.
5. **Drift:** facts in skills or knowledge that the repo has moved past (next ADR number, column names in the register,
   counts in STATUS.md). `examples/agent_limits_report.py` covers limits; drift needs reading.
6. **Knowledge folders:** layout and headers per `docs/roster/knowledge-template.md`; every example ran with saved output;
   facts carry a path, a `[source-id]` or a URL with retrieval date; nothing duplicated from a skill.
7. **Write findings** (location, problem, evidence, severity, fix) and, for anything owner-only, a proposal.

## Limitations

Ada cannot run code. Validator output must come from the orchestrator, security engineer or QA, and Ada should say so in
the audit rather than assume a pass.
