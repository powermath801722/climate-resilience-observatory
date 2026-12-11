// [MOCKED] Unit tests for netlify/functions/alerts.mjs. Every upstream response below is a SYNTHETIC fixture served by a
// mock fetch; no request reaches api.weather.gov. Feature shapes follow the recorded samples in
// docs/research/samples/data-sources/nws-alerts-fl.json and nws-alerts-pilot-zones.json (properties only); the heat
// alerts are invented (no real heat alert has been recorded yet). This proves the proxy's logic, not NWS behaviour.
// Run: node --test tests/agents/public/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler, parseZones, UPSTREAM, config, killSwitch } from '../../../netlify/functions/alerts.mjs';

const T0 = Date.parse('2026-07-15T18:00:00Z');
const BASE = 'https://example.netlify.app/api/alerts';

function mockFetch(responder) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    return responder(url, init, calls.length);
  };
  fn.calls = calls;
  return fn;
}

const geojson = (features, extra = {}) =>
  new Response(JSON.stringify({ type: 'FeatureCollection', title: 'Current watches, warnings, and advisories', updated: '2026-07-15T17:58:00+00:00', features, ...extra }), {
    status: 200,
    headers: { 'content-type': 'application/geo+json' },
  });

let seq = 0;
function feature(over = {}) {
  seq += 1;
  return {
    id: `https://api.weather.gov/alerts/urn:oid:2.49.0.1.840.0.mock${seq}.001.1`,
    type: 'Feature',
    geometry: null,
    properties: {
      id: `urn:oid:2.49.0.1.840.0.abc${seq}.001.1`,
      event: 'Heat Advisory',
      severity: 'Moderate',
      urgency: 'Expected',
      certainty: 'Likely',
      areaDesc: 'Metropolitan Miami-Dade',
      sent: '2026-07-15T10:00:00-04:00',
      effective: '2026-07-15T10:00:00-04:00',
      onset: '2026-07-15T11:00:00-04:00',
      expires: '2026-07-15T19:00:00-04:00',
      ends: '2026-07-15T19:00:00-04:00',
      senderName: 'NWS Miami FL',
      headline: 'Heat Advisory issued July 15 by NWS Miami FL',
      description: 'MOCK description that the page does not need.',
      instruction: 'MOCK instruction text.',
      geocode: { SAME: ['012086'], UGC: ['FLZ074'] },
      ...over,
    },
  };
}

const get = (h, qs = '', headers = {}) => h(new Request(BASE + qs, { method: 'GET', headers }));
const body = async (res) => JSON.parse(await res.text());

function handlerWith(responder, extra = {}) {
  const fetchImpl = mockFetch(responder);
  const logs = [];
  let clock = T0;
  const h = createHandler({ fetchImpl, now: () => clock, readUserAgent: () => 'mock-agent/1.0 (contact: placeholder)', log: (m) => logs.push(m), ...extra });
  return { h, fetchImpl, logs, tick: (ms) => (clock += ms) };
}

// ---- declarations -----------------------------------------------------------------------------------------------------
test('[static] declares scope public, a fixed path and a rate limit (rate-limit shape UNVERIFIED against Netlify docs)', () => {
  assert.equal(killSwitch, 'public');
  assert.equal(config.path, '/api/alerts');
  assert.deepEqual(Object.keys(config.rateLimit).sort(), ['aggregateBy', 'windowLimit', 'windowSize']);
  assert.ok(config.rateLimit.windowLimit > 0 && config.rateLimit.windowSize > 0);
  assert.equal(new URL(UPSTREAM.url).host, 'api.weather.gov');
});

// ---- success paths ----------------------------------------------------------------------------------------------------
test('[mock] empty FeatureCollection -> 200 N1 with fetched_at = upstream fetch time and 60 s cache', async () => {
  const { h, fetchImpl } = handlerWith(() => geojson([]));
  const res = await get(h);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'public, max-age=60');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  const b = await body(res);
  assert.equal(b.status, 'ok');
  assert.equal(b.state, 'N1');
  assert.equal(b.fetched_at, new Date(T0).toISOString());
  assert.equal(b.stale_after_minutes, 15);
  assert.equal(b.all_pilot_zones, true);
  assert.equal(b.zones.length, 10);
  assert.deepEqual(b.alerts, []);
  assert.equal(fetchImpl.calls.length, 1);
});

test('[mock] heat alert for the requested zone -> A1 with only the whitelisted fields', async () => {
  const { h } = handlerWith(() => geojson([feature()]));
  const b = await body(await get(h, '?zones=FLZ074'));
  assert.equal(b.state, 'A1');
  assert.equal(b.alerts.length, 1);
  const a = b.alerts[0];
  assert.deepEqual(Object.keys(a).sort(), ['effective', 'ends', 'event', 'expires', 'id', 'instruction', 'kind', 'known', 'official_url', 'onset', 'sender_name', 'sent', 'zones'].sort());
  assert.equal(a.kind, 'advisory');
  assert.equal(a.known, true);
  assert.deepEqual(a.zones, ['FLZ074']);
  assert.equal(a.official_url, `https://api.weather.gov/alerts/${a.id}`);
  const raw = JSON.stringify(b);
  for (const dropped of ['description', 'headline', 'geometry', 'areaDesc', 'geocode', 'severity', 'ugc']) assert.ok(!raw.includes(`"${dropped}"`), dropped);
});

test('[mock] alert for zone X is not shown for a user in zone Y (heat-stress §1.3 test 3) -> N1', async () => {
  const { h } = handlerWith(() => geojson([feature({ geocode: { UGC: ['FLZ074'] } })]));
  const b = await body(await get(h, '?zones=FLZ067'));
  assert.equal(b.state, 'N1');
  assert.deepEqual(b.alerts, []);
  assert.equal(b.all_pilot_zones, false);
});

test('[mock] county-keyed alert (FLC086) covers the requested Miami-Dade zones only', async () => {
  const { h } = handlerWith(() => geojson([feature({ geocode: { UGC: ['FLC086'] } })]));
  const b = await body(await get(h, '?zones=FLZ074,FLZ173,FLZ067'));
  assert.equal(b.state, 'A1');
  assert.deepEqual(b.alerts[0].zones, ['FLZ074', 'FLZ173']);
});

test('[mock] non-heat alerts are ignored; known and unknown heat names; unknown one is logged', async () => {
  const feats = [
    feature({ event: 'Flood Warning' }),
    feature({ event: 'Extreme Heat Warning' }),
    feature({ event: 'Excessive Heat Watch' }),
    feature({ event: 'Extreme Heat Emergency' }),
  ];
  const { h, logs } = handlerWith(() => geojson(feats));
  const b = await body(await get(h));
  assert.deepEqual(b.alerts.map((a) => [a.event, a.kind, a.known]), [
    ['Extreme Heat Warning', 'warning', true],
    ['Excessive Heat Watch', 'watch', true],
    ['Extreme Heat Emergency', 'other', false],
  ]);
  assert.equal(logs.filter((l) => l.includes('unknown heat event')).length, 1);
});

// ---- upstream failures: always "cannot check", never "no alerts" -----------------------------------------------------
async function assertCannotCheck(responder, extra) {
  const { h } = handlerWith(responder, extra);
  const res = await get(h);
  assert.equal(res.status, 502);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const b = await body(res);
  assert.equal(b.status, 'cannot_check');
  assert.equal(b.state, 'C1');
  assert.equal(b.fetched_at, null);
  assert.ok(!('alerts' in b), 'cannot_check must not carry an alerts list');
  assert.notEqual(b.state, 'N1');
}

test('[mock] upstream network error -> cannot_check', () => assertCannotCheck(() => { throw new TypeError('fetch failed'); }));
test('[mock] upstream 503 -> cannot_check', () => assertCannotCheck(() => new Response('{"title":"down"}', { status: 503, headers: { 'content-type': 'application/problem+json' } })));
test('[mock] upstream 403 HTML (no User-Agent case) -> cannot_check', () => assertCannotCheck(() => new Response('<HTML><TITLE>Access Denied</TITLE></HTML>', { status: 403, headers: { 'content-type': 'text/html' } })));
test('[mock] upstream 200 but HTML -> cannot_check', () => assertCannotCheck(() => new Response('<html></html>', { status: 200, headers: { 'content-type': 'text/html' } })));
test('[mock] upstream truncated JSON -> cannot_check', () => assertCannotCheck(() => new Response('{"features":[', { status: 200, headers: { 'content-type': 'application/geo+json' } })));
test('[mock] upstream JSON without features -> cannot_check', () => assertCannotCheck(() => new Response('{"type":"FeatureCollection"}', { status: 200, headers: { 'content-type': 'application/geo+json' } })));
test('[mock] feature without event -> cannot_check (cannot tell whether it is heat)', () => assertCannotCheck(() => geojson([{ properties: { id: 'x' } }])));
test('[mock] heat alert missing expires -> cannot_check, not silently dropped', () => assertCannotCheck(() => geojson([feature({ expires: null })])));
test('[mock] heat alert with bad UGC -> cannot_check', () => assertCannotCheck(() => geojson([feature({ geocode: { UGC: ['https://evil.example'] } })])));
test('[mock] oversized declared body -> cannot_check', () => assertCannotCheck(() => new Response('{}', { status: 200, headers: { 'content-type': 'application/geo+json', 'content-length': '5000000' } })));
test('[mock] upstream timeout -> cannot_check', () =>
  assertCannotCheck(
    // A never-answering upstream. AbortSignal.timeout's timer is unref'd, so a ref'd keep-alive timer stands in for
    // the open socket a real fetch would hold; it is cleared on abort.
    (_u, init) => new Promise((_res, rej) => {
      const keepAlive = setTimeout(() => {}, 5000);
      init.signal.addEventListener('abort', () => { clearTimeout(keepAlive); rej(init.signal.reason); });
    }),
    { timeoutMs: 20 },
  ));

// ---- parameter validation ---------------------------------------------------------------------------------------------
test('[mock] malformed or unexpected parameters -> 400 with zero upstream calls', async () => {
  const bad = [
    '?zones=', '?zones=FLZ999', '?zones=flz074', '?zones=FLZ074,FLZ074', '?zones=FLZ074&zones=FLZ073',
    '?zones=FLZ074,', '?zones=FLZ074%3BDROP', '?zones=FLC086', '?zones=FLZ074%20', '?point=25.76,-80.19',
    '?zone=FLZ074', '?url=https://evil.example/', '?zones=FLZ074&host=evil.example', '?zones[]=FLZ074',
    '?zones=' + 'FLZ074,'.repeat(20) + 'FLZ073',
  ];
  const { h, fetchImpl } = handlerWith(() => geojson([]));
  for (const qs of bad) {
    const res = await get(h, qs);
    assert.equal(res.status, 400, qs);
    assert.deepEqual(await body(res), { error: 'bad_request' }, qs);
    assert.equal(res.headers.get('cache-control'), 'no-store');
  }
  assert.equal(fetchImpl.calls.length, 0);
});

test('parseZones accepts the documented forms', () => {
  assert.equal(parseZones(BASE).length, 10);
  assert.deepEqual(parseZones(BASE + '?zones=FLZ074'), ['FLZ074']);
  assert.deepEqual(parseZones(BASE + '?zones=FLZ074%2CFLZ173'), ['FLZ074', 'FLZ173']);
  assert.equal(parseZones('not a url'), null);
});

test('[mock] non-GET -> 405 with zero upstream calls', async () => {
  const { h, fetchImpl } = handlerWith(() => geojson([]));
  for (const method of ['POST', 'PUT', 'DELETE', 'HEAD']) {
    const res = await h(new Request(BASE, { method }));
    assert.equal(res.status, 405, method);
    assert.equal(res.headers.get('allow'), 'GET');
  }
  assert.equal(fetchImpl.calls.length, 0);
});

// ---- upstream request hygiene -----------------------------------------------------------------------------------------
test('[mock] upstream URL is fixed; no user token, cookie or header is forwarded; redirects refused', async () => {
  const { h, fetchImpl } = handlerWith(() => geojson([]));
  await get(h, '?zones=FLZ067', {
    Authorization: 'Bearer user.jwt.token', Cookie: 'sb-access-token=secret', 'X-Forwarded-Host': 'evil.example', Host: 'evil.example',
  });
  assert.equal(fetchImpl.calls.length, 1);
  const { url, init } = fetchImpl.calls[0];
  assert.equal(url, UPSTREAM.url);
  assert.equal(url, 'https://api.weather.gov/alerts/active?zone=FLZ067,FLZ068,FLZ168,FLZ071,FLZ072,FLZ172,FLZ073,FLZ074,FLZ173,FLZ174,FLC086,FLC011,FLC099');
  assert.deepEqual(Object.keys(init.headers).sort(), ['Accept', 'User-Agent']);
  assert.equal(init.headers['User-Agent'], 'mock-agent/1.0 (contact: placeholder)');
  assert.equal(init.redirect, 'error');
  assert.equal(init.method, 'GET');
  assert.ok(init.signal instanceof AbortSignal);
  assert.ok(!JSON.stringify(init).includes('user.jwt.token'));
});

test('[mock] invalid or missing NWS_USER_AGENT falls back to the generic placeholder (never empty: NWS 403s)', async () => {
  for (const ua of [undefined, '', '   ', 'x\r\nInjected: 1', 'é-agent', 'a'.repeat(201)]) {
    const { h, fetchImpl } = handlerWith(() => geojson([]), { readUserAgent: () => ua });
    await get(h);
    assert.equal(fetchImpl.calls[0].init.headers['User-Agent'], 'climate-observatory-heat-alerts/0.1 (contact: placeholder)', String(ua));
  }
});

test('[mock] default handler reads only NWS_USER_AGENT from process.env (no secret names)', async () => {
  const seen = new Set();
  const realEnv = process.env;
  const realFetch = globalThis.fetch;
  process.env = new Proxy({ ...realEnv, NWS_USER_AGENT: 'mock-agent/1.0' }, {
    get(t, k) { if (typeof k === 'string') seen.add(k); return t[k]; },
    has(t, k) { if (typeof k === 'string') seen.add(k); return k in t; },
    ownKeys(t) { seen.add('<enumerate>'); return Reflect.ownKeys(t); },
  });
  let mode = 'ok';
  globalThis.fetch = async () => (mode === 'ok' ? geojson([feature()]) : new Response('x', { status: 500 }));
  let loadSeen;
  try {
    // 1) Module load under the probe. Node's own ESM loader reads env too (e.g. WATCH_REPORT_DEPENDENCIES), so here we
    //    only assert that no secret-looking name is touched; the static test covers the source text.
    const { default: handler } = await import('../../../netlify/functions/alerts.mjs?env-probe');
    loadSeen = [...seen];
    seen.clear();
    // 2) Handler calls under the probe: strictly NWS_USER_AGENT and nothing else.
    await get(handler);                 // success path
    await get(handler, '?zones=bad');   // 400 path
    const h2 = createHandler();         // fresh cache, failure path, default env reader
    mode = 'fail';
    await get(h2);
  } finally {
    process.env = realEnv;
    globalThis.fetch = realFetch;
  }
  for (const k of loadSeen) assert.ok(!/SECRET|KEY|TOKEN|ANTHROPIC|GITHUB|SUPABASE|AGENTS|PASSWORD|PAT/i.test(k), `module load read ${k}`);
  assert.deepEqual([...seen], ['NWS_USER_AGENT']);
});

// ---- cache ------------------------------------------------------------------------------------------------------------
test('[mock] 60 s in-memory cache: one upstream call, fetched_at unchanged; refetch after expiry', async () => {
  const { h, fetchImpl, tick } = handlerWith(() => geojson([]));
  const a = await body(await get(h));
  tick(30_000);
  const b = await body(await get(h, '?zones=FLZ074'));
  assert.equal(fetchImpl.calls.length, 1);
  assert.equal(b.fetched_at, a.fetched_at);
  tick(31_000);
  const c = await body(await get(h));
  assert.equal(fetchImpl.calls.length, 2);
  assert.equal(c.fetched_at, new Date(T0 + 61_000).toISOString());
});

test('[mock] after the cache expires, an upstream failure gives cannot_check, not the old "none"', async () => {
  let up = true;
  const { h, tick } = handlerWith(() => (up ? geojson([]) : new Response('', { status: 500 })));
  assert.equal((await body(await get(h))).state, 'N1');
  up = false;
  tick(61_000);
  const res = await get(h);
  assert.equal(res.status, 502);
  assert.equal((await body(res)).status, 'cannot_check');
});

test('[mock] failures are briefly negative-cached (no upstream hammering), then retried', async () => {
  let n = 0;
  const { h, fetchImpl, tick } = handlerWith(() => (++n === 1 ? new Response('', { status: 500 }) : geojson([])));
  assert.equal((await get(h)).status, 502);
  assert.equal((await get(h)).status, 502);
  assert.equal(fetchImpl.calls.length, 1);
  tick(16_000);
  assert.equal((await get(h)).status, 200);
  assert.equal(fetchImpl.calls.length, 2);
});
