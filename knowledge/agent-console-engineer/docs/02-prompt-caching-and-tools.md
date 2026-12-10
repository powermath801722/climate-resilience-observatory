---
title: Prompt caching and tool definitions (strict tools, tool_choice limits)
agent: agent-console-engineer
sources:
  - {url: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md", retrieved: "2026-12-10", institution: "Anthropic"}
  - {url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md", retrieved: "2026-12-10", institution: "Anthropic"}
  - {url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools.md", retrieved: "2026-12-10", institution: "Anthropic"}
  - {url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use.md", retrieved: "2026-12-10", institution: "Anthropic"}
summary: Cache the stable prefix (tools, then system) with cache_control; up to 4 breakpoints; 512-token minimum on our three models; Opus 5.5 and Sonnet 5.5 reject forced tool_choice with 400, so use auto plus strict:true tools with additionalProperties:false.
related: [docs/01-messages-api-essentials.md, methods/02-agent-step-loop.md, .claude/skills/observatory-claude-api/SKILL.md]
---

# Prompt caching and tools

## Prompt caching (read 2026-12-10)
- Prefix order is `tools`, `system`, `messages`; a change at one level invalidates that level and all later ones. Hits need
  "100 percent identical prompt segments".
- Syntax: `"cache_control": {"type": "ephemeral"}` on a block (or top-level for automatic caching); 1 hour:
  `{"type": "ephemeral", "ttl": "1h"}`. Up to **4** explicit breakpoints; automatic caching uses one slot.
- Put the breakpoint "at the end of the static prefix, not on the varying block" (timestamps, user message).
- Minimum cacheable prompt: **512 tokens** on Opus 5.5, Sonnet 5.5, Haiku 5.5. Shorter prompts are silently not cached:
  "if both are 0, the prompt was not cached".
- TTL: 5 min default, refreshed free on each use; 1 h option; longer-TTL entries must come before shorter ones.
- Prices per MTok (input / 5m write / 1h write / read / output): Opus 5.5 $4 / $5 / $8 / $0.20 / $20; Sonnet 5.5
  $2 / $2.50 / $4 / $0.10 / $10; Haiku 5.5 (<=100K prompt) $0.10 / $0.125 / $0.20 / $0.01 / $0.50.
- Invalidators: tool definitions change -> everything; `tool_choice` change or images -> messages; thinking config or
  `output_config.effort` change -> messages (on some models tools and system too).
- Concurrency: "a cache entry only becomes available after the first response starts."

### Cost estimate formula we log (our arithmetic from the prices above)
`cost = (input_tokens*base + cache_creation_5m*1.25*base + cache_creation_1h*2*base + cache_read*read_price + output*out_price) / 1e6`
with `read_price` = $0.20 (Opus 5.5), $0.10 (Sonnet 5.5), $0.01 (Haiku 5.5 short prompts). Re-check prices before changing
the table in code.

## Tools (read 2026-12-10)
- Definition: `name` (`^[a-zA-Z0-9_-]{1,128}$`), `description` (docs: "by far the most important factor"; aim for 3-4+
  sentences), `input_schema` (JSON Schema), optional `input_examples`, `strict`, `cache_control`.
- Loop: response `stop_reason: "tool_use"` with `tool_use` blocks (`id`, `name`, `input`); next request appends the
  assistant content and a user message with `tool_result` blocks (`tool_use_id`, `content`).
  `tool_choice: {"type":"auto","disable_parallel_tool_use": true}` limits Claude to one tool call per turn.
- **Forced tool use:** "Claude Fable 5.2, ..., Claude Opus 5.5, Claude Sonnet 5.5, ..." -> "`any` and `tool` return a 400
  error". Use `auto` with strict tool use, or structured outputs for fixed JSON. Haiku 5.5 does accept forced tool use, but
  "a forced call skips thinking".
- **Strict tools:** `"strict": true` constrains sampling so "Tool `input` strictly follows the `input_schema`" and "Tool
  `name` is always valid". Examples set `"additionalProperties": false`. Supported JSON Schema subset is on the
  structured-outputs page (not read this session).
- Pricing: tools add a system prompt of 286 tokens for Opus 5.5, Sonnet 5.5 and Haiku 5.5 with `auto`/`none` (tool-use
  overview table), plus the tool definitions themselves.
- Client tools run in our code; server tools (`web_search`, `web_fetch`, `code_execution`, `tool_search`) run at
  Anthropic and may bill per use.

## Limitations
- Strict mode guarantees schema shape, not safety: a schema-valid `propose_change` can still target a denied path. Server
  validation (allow-list) remains authoritative (security T5).
- The structured-outputs JSON Schema limitations page was not read; test each strict schema once against the API in dev.

## How this applies to the Observatory
- Order every request: tool definitions (stable, sorted) -> system prompt (stable, versioned) -> breakpoint -> volatile
  context (job state, fetched-document summaries) -> user turn. Never put dates or ids before the breakpoint.
- Verify caching on the second call in dev: `cache_read_input_tokens > 0` (observatory-claude-api skill "Validate").
- All Observatory tools: `strict: true`, `additionalProperties: false`, enums for paths' allowed prefixes where possible.
- Agents that read untrusted documents get read-only tools; `propose_change` exists only for the lead turn (T4).
