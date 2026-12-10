---
name: observatory-claude-api
description: "Call the Claude Messages API from Observatory functions with the ADR-0005 model per tier, streaming, prompt caching, strict tools, usage and model_id logging, and correct handling of refusal and max_tokens. Apply to any agent harness or prompt code."
---

# Claude API

## Purpose
Every Claude call in the Agents page is cheap enough for the $10/month Console cap (ADR-0009), auditable (model id, usage and
stop reason stored), and safe against untrusted content. Sources: ADR-0005, platform-limits.md §3, security-architecture.md.

## When to use
- Writing `netlify/functions/_lib/anthropic.ts`, the chat function, or the agent step worker (proposed layout).
- Adding or changing an agent's system prompt in `src/agents/prompts/` or its tools.
- Choosing a model or effort, or investigating cost, refusals or truncated output.

## Inputs
- The agent's row in the `agents` table: `default_model_id`, `effort`, `system_prompt_path`, `prompt_version`,
  `allowed_tools`, `can_propose_changes` (data-architecture.md §3).
- `ANTHROPIC_API_KEY` as a Netlify function env var only; never in the browser.
- Job budgets: `budget_tokens`, `max_steps`, `daily_token_budget` (ADR-0006).

## Procedure
1. Model per tier (ADR-0005, ADR-0009): `claude-opus-5-5` for leads, auditors and anything that writes code (effort
   `medium` for chat, `high` for proposals); `claude-sonnet-5-5` for research and engineering synthesis; `claude-haiku-5-5`
   for metadata, extraction and link checks. Read model ids from config, never hard-code them.
2. Streaming for long outputs; sync streams stop at 60 s on Netlify, so long turns run as background job steps.
3. Prompt caching: put the stable system prompt and tool definitions first and mark them with `cache_control`; minimum
   cacheable prefix is 512 tokens on these models; default TTL 5 min. Keep volatile content after the cache breakpoint.
4. Tools: `tool_choice: auto` with `strict: true` schemas. Forced `tool_choice` (`any`/`tool`) returns 400 on Opus 5.5 and
   Sonnet 5.5. Do not send `thinking: {type: "disabled"}` to Opus 5.5; lower effort instead. Validate every tool input.
5. Stop reasons: `end_turn` normal; `tool_use` run the tool and continue; `max_tokens` mark the output truncated and continue
   or fail visibly, never store it as complete; `refusal` arrives as HTTP 200, store it, show it, do not retry by rephrasing.
6. Log every call to `agent_messages`: `model_id` (from the response), `usage` (input, output, cache creation and cache read
   tokens), `stop_reason`, `cost_usd_estimate`; update `spent_*` on the job; check budgets before each call.
7. Untrusted content: wrap fetched documents in a delimited block with URL and hash marked as untrusted data; agents reading
   such content get read-only tools and never `propose_change` (security-architecture.md T4).
8. Errors: retry 429 and 5xx with backoff; at the Console spend limit requests return 400 `invalid_request_error`, so stop
   the job and surface it rather than retrying.
9. Use the Batch API (50 % off) for Haiku extraction when latency does not matter.

## Quality bar
- Every stored assistant message has model id, usage and stop reason; costs reconcile with the Console.
- Cache read tokens appear on repeated calls with the same prefix; if not, the prefix is changing.
- No truncated or refused output is presented as a finished answer.

## Common failure modes
- Timestamps or user data placed before the cache breakpoint, so nothing caches.
- Logging the requested model instead of the response's model.
- Treating `refusal` as an error and looping.
- Feeding raw fetched HTML into the turn that can propose changes.

## Validate
- Unit tests with recorded responses for each stop reason (`end_turn`, `tool_use`, `max_tokens`, `refusal`), labelled as mocks.
- One live call in a dev environment showing logged `model_id` and `usage`, including a cache read on the second call.
- Run the injected-document test set against changed prompts. Reviewers: security-engineer, qa-accessibility-engineer.

## Knowledge
- docs/architecture/decisions/ADR-0005-model-per-agent-tier.md, ADR-0006-job-queue-postgres-leases.md,
  ADR-0009-owner-decisions-2026-12-10.md
- docs/architecture/platform-limits.md §3, docs/architecture/security-architecture.md, docs/architecture/data-architecture.md
- knowledge/agent-builder/, knowledge/agent-console-engineer/ (step 8)
- https://platform.claude.com/docs/en/about-claude/models/overview.md
- https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md
