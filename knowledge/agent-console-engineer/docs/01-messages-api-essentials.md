---
title: Claude Messages API essentials for the Agents page (models, streaming, stop reasons, refusals, usage)
agent: agent-console-engineer
sources:
  - {url: "https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons.md", retrieved: "2026-12-10", institution: "Anthropic"}
  - {url: "https://platform.claude.com/docs/en/build-with-claude/streaming.md", retrieved: "2026-12-10", institution: "Anthropic"}
  - {url: "https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback.md", retrieved: "2026-12-10", institution: "Anthropic"}
  - {url: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md", retrieved: "2026-12-10", institution: "Anthropic (usage fields section)"}
  - {url: "https://platform.claude.com/docs/en/about-claude/models/overview.md", retrieved: "2026-12-10", institution: "Anthropic (via docs/architecture/platform-limits.md \u00a73; not re-read in this session)"}
summary: Seven stop reasons, of which refusal arrives as HTTP 200 with stop_details and max_tokens means truncated output; streaming usage in message_delta is cumulative; input_tokens excludes cached tokens. Model ids per tier come from ADR-0005/0009.
related: [docs/02-prompt-caching-and-tools.md, methods/02-agent-step-loop.md, examples/02-stop-reason-router.mjs, .claude/skills/observatory-claude-api/SKILL.md, docs/architecture/decisions/ADR-0005-model-per-agent-tier.md]
---

# Messages API essentials

## Models we use (ADR-0005, ADR-0009; prices and limits in platform-limits.md §3)
| Tier | Model id | Notes |
|---|---|---|
| Leads, auditors, anything that writes code or proposals | `claude-opus-5-5` | default effort `medium`; thinking always on (adaptive) |
| Research and engineering synthesis | `claude-sonnet-5-5` | default effort `high` |
| Metadata, extraction, link checks | `claude-haiku-5-5` | default effort `medium` |
All three appear in the `supportedModels` lists of the streaming, stop-reasons, define-tools and strict-tool-use pages read
on 2026-12-10. Model ids come from the `agents` table, never hard-coded (ADR-0005).

## Request basics
`POST https://api.anthropic.com/v1/messages` with `x-api-key`, `anthropic-version` and `content-type: application/json`;
required body fields `model`, `max_tokens`, `messages`. The cURL examples on the tool-use pages read 2026-12-10 send
`anthropic-version: 2026-10-21`. Which version strings are accepted was **not verified**; use the official SDK's default.
The key lives only in the Netlify function env var `ANTHROPIC_API_KEY` (security T2).

## Stop reasons (handling-stop-reasons page)
| `stop_reason` | Meaning (docs) | What our harness does |
|---|---|---|
| `end_turn` | completed naturally | store as complete |
| `max_tokens` | hit our `max_tokens` | store as **truncated**; if the last block is an incomplete `tool_use`, retry with higher `max_tokens` (docs); never present as finished |
| `stop_sequence` | one of our stop sequences fired | read `stop_sequence`; we do not use stop sequences today |
| `tool_use` | Claude is calling a client tool | validate input, run tool, return `tool_result` |
| `pause_turn` | server-tool loop hit its iteration limit (default 10 per request) | send the assistant content back to continue; only if we enable server tools |
| `refusal` | classifier declined; **HTTP 200, not an error** | store, show, do not loop; see refusal section |
| `model_context_window_exceeded` | response filled the context window | treat as truncated |

## Refusals (refusals-and-fallback page)
- Opus 5.5, Sonnet 5.5 and Haiku 5.5 all "include safety classifiers that can decline a request".
- `stop_details` on a refusal: `category` (`cyber`, `cryptanalysis`, `bio`, `frontier_llm`, `general_harms`,
  `reasoning_extraction`, or `null`), `explanation` (display, do not parse: "The text is not stable"), and
  `recommended_model` only when `fallbacks` is set. `stop_details` is `null` for every other stop reason.
- Billing: a refusal before any output is billed only for `bio`, `frontier_llm` and `reasoning_extraction` ("as of September
  2026"); otherwise not billed, but "The request still counts against your rate limits."
- Docs' recommended handling is to retry on another model ("You can usually still get an answer by sending the same request
  to another Claude model"), except `reasoning_extraction`, where you "change the prompt instead". Server-side fallback is
  **beta**: `fallbacks: "default"` plus header `server-side-fallback-2026-07-01`; the response names the serving model and a
  `fallback` content block marks the hand-off. **Haiku 5.5 has no server-side fallback**; with a list of fallback models it
  returns 400. `fallbacks` is not supported in the Message Batches API.
- Tool-design tip from the define-tools page: a parameter asking for the model's "reasoning" may trigger a
  `reasoning_extraction` refusal; ask for a short explanation or evidence instead.
- Project position: the observatory-claude-api skill says "do not retry by rephrasing". That is consistent with the docs for
  `reasoning_extraction`. Whether to enable model fallback (which changes the model from the ADR-0005 tier and adds cost
  under the $10 cap) is an open question, not a default.

## Streaming (streaming page)
- `"stream": true` gives server-sent events: `message_start` (Message with empty `content`), then per block
  `content_block_start` / `content_block_delta`* / `content_block_stop`, then one or more `message_delta`, then
  `message_stop`. `ping` events may appear anywhere.
- Delta types: `text_delta`, `input_json_delta` (partial JSON of a tool input; parse only at `content_block_stop`),
  `thinking_delta`, `signature_delta`.
- "The token counts shown in the `usage` field of the `message_delta` event are *cumulative*." Store the last value, do
  not sum deltas. `stop_reason` arrives in `message_delta.delta`.
- Errors can arrive mid-stream as `event: error`, e.g. `overloaded_error` ("would normally correspond to an HTTP 529").
  A stream that errors after partial text must be stored as failed/partial, not complete.

## Usage fields (prompt-caching page)
- `input_tokens` = uncached tokens **after the last cache breakpoint**, "not total input".
- `cache_creation_input_tokens`, `cache_read_input_tokens`; `cache_creation` splits into `ephemeral_5m_input_tokens` and
  `ephemeral_1h_input_tokens`.
- "total_input_tokens = cache_read_input_tokens + cache_creation_input_tokens + input_tokens".
- `output_tokens` as usual. Other usage fields (e.g. server tool counts, service tier) were not verified this session.

## Limitations
- The full Messages API reference page is about 1.3 M characters; only its opening (endpoint, headers, required body) was
  read. Response-object fields other than those named on the pages above are unverified.
- The models overview page was not re-read this session; model facts are carried from platform-limits.md (verified
  2026-12-10 by the architecture step).

## How this applies to the Observatory
- `agent_messages` stores: `model_id` **from the response** (it can differ from the request under fallback), full `usage`,
  `stop_reason`, `stop_details` when present, and a cost estimate (docs/02 formula).
- Sync chat functions stream for at most 60 s on Netlify (platform-limits.md §1); anything longer becomes an `agent_jobs`
  step (ADR-0006).
- At the Console spend limit requests return HTTP 400 `invalid_request_error` (platform-limits.md §3): stop the job, surface
  it, do not retry.
