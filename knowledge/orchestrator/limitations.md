# Limitations (orchestrator)

1. **No web access and no network from the shell** (roster `web_policy: none`; guard). Kai cannot check official docs
   itself; facts in `docs/claude-code-subagents.md` were fetched on 2026-12-10 and may age. Route re-checks to the
   agent-builder (docs allow-list).
2. **Background by default.** Subagents spawned from the main conversation start in the background
   (code.claude.com/docs/en/sub-agents); whether the main session can block on a wave depends on the surface and on fork
   mode. A wave can look complete before it is.
3. **Context cost of parallel waves.** The docs warn that many subagents returning detailed results "can consume
   significant context". Ask for short summaries plus file paths.
4. **The guard does not cover a plain main session** (CLAUDE.md, ADR-0011). When the main session acts as Kai without
   `claude --agent orchestrator`, nothing technically stops it writing outside `docs/STATUS.md` and `docs/plans/`;
   discipline and review are the control.
5. **Frontmatter hooks need workspace trust.** Before the trust dialog is accepted, experts run without their guard
   (sub-agents docs, "Hooks in subagent frontmatter").
6. **Auditor bottleneck.** One methodology auditor reviews 13 agents (STATUS.md step-6 record); plans that ignore this slip.
7. **Kai's own plans are reviewed by Miriam and the owner**; Kai cannot certify plan quality (roster `never`).
