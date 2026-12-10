# ADR-0005: Claude model per agent tier

- Status: proposed (2026-12-10); the human decides the cost/quality trade-off

## Context
Agents differ: a lead/expert agent that converses with the super_admin and drafts change proposals; synthesis agents that write
dossier sections from verified sources; extraction/triage agents that read many abstracts and documents. Current models and list
prices (per million tokens, input/output), verified on the Anthropic models overview and pricing pages:
Fable 5.2 $8/$40; Opus 5.5 $4/$20; Sonnet 5.5 $2/$10; Haiku 5.5 $0.10/$0.50 (prompts up to 100k tokens). All have 1M-token
context and 128K max output. The docs recommend starting with Opus 5.5 for most workloads and describe Haiku 5.5 as for
high-volume classification, extraction and routing. Batch API is 50 % off; cache reads are 0.05x base input on Opus 5.5 and
Sonnet 5.5; minimum cacheable prompt is 512 tokens on these models. Default effort is `medium` on Opus 5.5 and Haiku 5.5, `high` on
Sonnet 5.5.

## Decision
| Tier | Model id | Effort | Use |
|---|---|---|---|
| Lead / expert chat, change proposals | `claude-opus-5-5` | `medium` for chat, `high` for proposals | reasoning, code diffs, final review |
| Synthesis | `claude-sonnet-5-5` | `medium` | drafting from verified sources |
| Extraction / triage / screening | `claude-haiku-5-5` | `low`-`medium` | structured extraction with strict JSON schemas; Batch API when latency is irrelevant |
| Escalation (optional) | `claude-fable-5-2` | `high` | only when evals show Opus 5.5 at higher effort falls short |

Implementation rules: model ids live in the `agents` table/config, never hard-coded; log `model_id` and `usage` on every call;
use streaming for long outputs; prompt-cache the stable system prompt + tool definitions; handle `stop_reason: "refusal"` and
`max_tokens`; use `tool_choice: auto` with `strict: true` tools (forced tool choice is rejected on Opus 5.5 / Sonnet 5.5);
do not send `thinking: {type: "disabled"}` to Opus 5.5 (lower effort instead).

## Consequences
- Indicative cost of a research step reading 200k input and writing 20k output tokens (no caching): Opus 5.5 about $1.20,
  Sonnet 5.5 about $0.60, Haiku 5.5 about $0.03. Caching and batching reduce this.
- Three models means three cache namespaces; a single-model setup (Opus 5.5 at low effort for sub-tasks) is simpler and should be
  measured against this split before committing.
- Model retirement dates (not sooner than Sept-Oct 2027) mean a planned migration within ~1 year.

## Alternatives
- Opus 5.5 everywhere at varying effort: simplest, higher cost for bulk extraction.
- Haiku everywhere: cheapest, weaker synthesis and code proposals; rejected for proposals.

## Sources (retrieved 2026-12-10)
- https://platform.claude.com/docs/en/about-claude/models/overview.md
- https://platform.claude.com/docs/en/about-claude/pricing.md
- https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md
- https://platform.claude.com/docs/en/api/rate-limits.md
