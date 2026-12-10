// Runnable with Node 22: `node 02-stop-reason-router.mjs`
// MOCKED: responses below are SYNTHETIC objects shaped like Messages API responses (fields as described on the
// stop-reasons, refusals, streaming and prompt-caching pages read 2026-12-10). No API call is made.
// Shows: routing on stop_reason, logging model from the RESPONSE, cost from usage incl. cache fields,
// and taking the LAST (cumulative) usage from a stream's message_delta events.
import assert from 'node:assert/strict';

// USD per million tokens, from https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md (2026-12-10).
const PRICES = {
  'claude-opus-5-5':   { in: 4.00, w5m: 5.00,  w1h: 8.00, read: 0.20, out: 20.00 },
  'claude-sonnet-5-5': { in: 2.00, w5m: 2.50,  w1h: 4.00, read: 0.10, out: 10.00 },
  'claude-haiku-5-5':  { in: 0.10, w5m: 0.125, w1h: 0.20, read: 0.01, out: 0.50 },  // prompts <= 100K tokens only
};
// Refusals before any output are billed only for these categories ("as of September 2026", refusals-and-fallback page).
const BILLED_REFUSAL_CATEGORIES = new Set(['bio', 'frontier_llm', 'reasoning_extraction']);
export function costUsd(model, u, resp = {}) {
  const p = PRICES[model];
  if (!p) return null;                                   // unknown model: do not guess a price
  if (resp.stop_reason === 'refusal' && (resp.content ?? []).length === 0 &&
      !BILLED_REFUSAL_CATEGORIES.has(resp.stop_details?.category)) return 0;  // estimate only; Console is authoritative
  const w5 = u.cache_creation?.ephemeral_5m_input_tokens ?? u.cache_creation_input_tokens ?? 0;
  const w1 = u.cache_creation?.ephemeral_1h_input_tokens ?? 0;
  return (u.input_tokens * p.in + w5 * p.w5m + w1 * p.w1h + (u.cache_read_input_tokens ?? 0) * p.read + u.output_tokens * p.out) / 1e6;
}

export function route(resp) {
  const last = resp.content.at(-1);
  switch (resp.stop_reason) {
    case 'end_turn':      return { action: 'store_complete' };
    case 'tool_use':      return { action: 'run_tools', tools: resp.content.filter(b => b.type === 'tool_use').map(b => b.name) };
    case 'max_tokens':    return last?.type === 'tool_use'
                            ? { action: 'retry_higher_max_tokens', truncated: true }      // incomplete tool_use block
                            : { action: 'store_truncated', truncated: true };
    case 'model_context_window_exceeded': return { action: 'store_truncated', truncated: true };
    case 'refusal':       return { action: 'hold_for_admin', category: resp.stop_details?.category ?? null,
                                   explanation: resp.stop_details?.explanation ?? null, retry_rephrased: false };
    case 'pause_turn':    return { action: 'continue_server_tools' };
    case 'stop_sequence': return { action: 'store_complete', stop_sequence: resp.stop_sequence };
    default:              return { action: 'fail_unknown_stop_reason' };   // fail closed
  }
}

const u = (input, output, extra = {}) => ({ input_tokens: input, output_tokens: output, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, ...extra });
const recorded = [   // SYNTHETIC
  { label: 'end_turn, second call reads cache', resp: { model: 'claude-opus-5-5', stop_reason: 'end_turn', stop_details: null,
      content: [{ type: 'text', text: 'SYNTHETIC answer' }], usage: u(120, 800, { cache_read_input_tokens: 6000 }) },
    expect: 'store_complete' },
  { label: 'tool_use', resp: { model: 'claude-sonnet-5-5', stop_reason: 'tool_use', stop_details: null,
      content: [{ type: 'text', text: 'Checking.' }, { type: 'tool_use', id: 'toolu_SYNTH', name: 'search_sources', input: { query: 'SYNTHETIC' } }],
      usage: u(300, 90, { cache_creation_input_tokens: 6000, cache_creation: { ephemeral_5m_input_tokens: 6000, ephemeral_1h_input_tokens: 0 } }) },
    expect: 'run_tools' },
  { label: 'max_tokens mid tool_use', resp: { model: 'claude-opus-5-5', stop_reason: 'max_tokens', stop_details: null,
      content: [{ type: 'tool_use', id: 'toolu_SYNTH2', name: 'write_draft', input: {} }], usage: u(500, 4096) },
    expect: 'retry_higher_max_tokens' },
  { label: 'max_tokens in text', resp: { model: 'claude-haiku-5-5', stop_reason: 'max_tokens', stop_details: null,
      content: [{ type: 'text', text: 'SYNTHETIC partial...' }], usage: u(2000, 1024) },
    expect: 'store_truncated' },
  { label: 'refusal (HTTP 200)', resp: { model: 'claude-opus-5-5', stop_reason: 'refusal',
      stop_details: { category: 'general_harms', explanation: 'SYNTHETIC explanation text' }, content: [], usage: u(900, 0) },
    expect: 'hold_for_admin' },
  { label: 'unknown future stop_reason', resp: { model: 'claude-opus-5-5', stop_reason: 'something_new', stop_details: null,
      content: [], usage: u(10, 0) }, expect: 'fail_unknown_stop_reason' },
];

let passed = 0;
for (const r of recorded) {
  const out = route(r.resp);
  assert.equal(out.action, r.expect, r.label);
  const cost = costUsd(r.resp.model, r.resp.usage, r.resp);
  passed += 1;
  console.log(`PASS [mock] ${r.label.padEnd(36)} model=${r.resp.model.padEnd(17)} action=${out.action.padEnd(24)} cost_usd=${cost.toFixed(6)}`);
}
assert.equal(route(recorded[4].resp).retry_rephrased, false);
assert.equal(costUsd('claude-opus-5-5', recorded[4].resp.usage, recorded[4].resp), 0, 'general_harms refusal before output: not billed');
assert.ok(costUsd('claude-opus-5-5', recorded[4].resp.usage, { ...recorded[4].resp, stop_details: { category: 'bio' } }) > 0, 'bio refusal: billed');

// Streaming: usage in message_delta is cumulative -> keep the last one, never sum.
const sse = [   // SYNTHETIC event sequence
  { type: 'message_start', message: { model: 'claude-opus-5-5', content: [], usage: { input_tokens: 25, output_tokens: 1 } } },
  { type: 'ping' },
  { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
  { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'Hello' } },
  { type: 'content_block_stop', index: 0 },
  { type: 'message_delta', delta: { stop_reason: null }, usage: { output_tokens: 9 } },
  { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 15 } },
  { type: 'message_stop' },
];
let finalOut = 0, summed = 0, stop = null;
for (const ev of sse) if (ev.type === 'message_delta') { finalOut = ev.usage.output_tokens; summed += ev.usage.output_tokens; stop = ev.delta.stop_reason ?? stop; }
assert.equal(finalOut, 15); assert.equal(stop, 'end_turn');
passed += 1;
console.log(`PASS [mock] stream usage: last message_delta output_tokens=${finalOut} (summing would wrongly give ${summed}); stop_reason=${stop}`);
console.log(`summary: ${passed} passed, 0 failed. ALL MOCKED (SYNTHETIC responses; no Claude API call).`);
