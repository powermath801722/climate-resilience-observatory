# Limitations (agent-builder)

1. **No shell.** Ada cannot run `validate_agents.py`, `validate_knowledge.py` or the example scripts; their output must be
   produced by a shell-holding agent or the owner and passed through Kai. The saved outputs here ran on 2026-12-10.
2. **Docs move fast.** The sub-agents page cites minimum Claude Code versions for several fields (for example v2.1.296,
   v2.1.271, v2.1.246); the installed version was not checked. Defaults such as nesting depth (three layers) and
   concurrency (at least 20) may change. Re-fetch before relying on them.
3. **Token counts are not measured.** The 15,000-token warning for combined descriptions and the cost of preloaded skills
   are reported by characters and lines only.
4. **The validator knows bare tool names only.** `KNOWN_TOOLS` in `scripts/validate_agents.py` has no entry for
   `Agent(type, ...)`, so a restricted-spawn proposal also needs a validator change (owner-only).
5. **Unknown fields fail silently** in Claude Code. Our validator checks agent frontmatter against the roster, but not
   against the full list of documented fields.
6. **Ada cannot change her own tools or reviewers** (governance §5) and her proposals are reviewed by Vera, Quinn and the
   owner; an audit of the agent-builder itself must come from someone else.
