import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// policy.js is a classic script (importScripts in sw.js). Load it with vm so the package "type" setting cannot break it.
const mod = { exports: {} };
vm.runInNewContext(readFileSync(new URL('../../src/pwa/policy.js', import.meta.url), 'utf8'), { module: mod, URL, Response }, { filename: 'policy.js' });
const P = mod.exports;
const ctx = { origin: 'https://obs.example', supabaseOrigin: 'https://abc.supabase.co', build: 'b1' };
const d = (url, o = {}) => P.decide({ method: 'GET', url, headers: {}, ...o }, ctx);
const never = (r) => assert.equal(r.strategy, 'network-only', JSON.stringify(r));

test('non-GET, Authorization, Range are network-only', () => {
  never(d('https://obs.example/map', { method: 'POST' }));
  never(d('https://obs.example/data/releases/v1/a.json', { headers: { Authorization: 'Bearer x' } }));
  never(d('https://obs.example/data/releases/v1/a.pmtiles', { headers: { Range: 'bytes=0-9' } }));
});
test('Supabase, cross-origin, auth callbacks, tokens never stored', () => {
  never(d('https://abc.supabase.co/rest/v1/x'));
  never(d('https://other.supabase.co/auth/v1/user'));
  never(d('https://cdn.example/lib.js'));
  never(d('https://obs.example/auth/callback?code=1'));
  never(d('https://obs.example/map?access_token=zz'));
  never(d('https://obs.example/map#access_token=zz'));
});
test('private routes and live feeds never stored (F2, F7)', () => {
  for (const p of ['/api/jobs', '/.netlify/functions/chat', '/agents', '/agents/run', '/admin', '/admin/x', '/workspace/a', '/data/live/nws', '/api/alerts'])
    never(d('https://obs.example' + p, { mode: 'navigate' }));
});
test('allow-list maps to the right caches', () => {
  assert.equal(d('https://obs.example/data/releases/2026.1/tracts.json').cache, 'release-2026.1');
  assert.equal(d('https://obs.example/data/geometry/2020/tracts.fgb').cache, 'geo-2020');
  assert.equal(d('https://obs.example/data/releases/CURRENT').cache, 'meta');
  assert.equal(d('https://obs.example/data/releases/CURRENT').timeoutMs, 3000);
  assert.equal(d('https://obs.example/assets/app.abc.js').cache, 'shell-b1');
  assert.equal(d('https://obs.example/data/evidence/lib.json').cache, 'public-content-b1');
  assert.equal(d('https://obs.example/icons/icon-192.png').cache, 'static-b1');
  assert.equal(d('https://obs.example/about/methodology', { mode: 'navigate' }).cache, 'shell-b1');
});
test('real public routes are cacheable pages (shell cache, offline fallback)', () => {
  for (const p of ['/', '/atlas', '/atlas/table', '/atlas/layers', '/atlas/tract/12086000100', '/evidence/bao2015-hvi', '/about', '/about/limitations',
    '/about/methodology', '/about/data-sources', '/about/changelog', '/about/privacy', '/adapt/cool-roofs', '/climate/past', '/explore', '/explore/method', '/help', '/offline', '/offline.html']) {
    const r = d('https://obs.example' + p, { mode: 'navigate' });
    assert.equal(r.strategy, 'network-first', p);
    assert.equal(r.cache, 'shell-b1', p);
    assert.equal(r.reason, 'public page', p);
    assert.equal(r.offlineFallback, '/offline.html', p);
  }
  assert.equal(d('https://obs.example/about/limitations').cache, 'shell-b1'); // non-navigate fetch of the same page
});
test('retired placeholder paths (/map, /methods, /data-sources, /limitations, /changelog) get no special treatment', () => {
  for (const p of ['/map', '/methods', '/data-sources', '/limitations', '/changelog']) {
    const r = d('https://obs.example' + p, { mode: 'navigate' });
    assert.equal(r.cache, null, p);
    assert.equal(r.reason, 'unknown navigation, not stored', p);
    assert.equal(d('https://obs.example' + p).reason, 'unknown url, not stored', p);
  }
});
test('section prefixes do not match look-alike paths', () => {
  for (const p of ['/aboutx', '/atlasx/y', '/helpdesk', '/evidencex']) assert.equal(d('https://obs.example' + p, { mode: 'navigate' }).cache, null, p);
});
test('sign-in, sign-up, reset-password, account and auth pages are network-only', () => {
  for (const p of ['/sign-in', '/sign-in/', '/sign-up', '/reset-password', '/account', '/account/settings', '/auth/callback', '/auth/confirm', '/auth/reset'])
    never(d('https://obs.example' + p, { mode: 'navigate' }));
  never(d('https://obs.example/sign-in'));
});
test('F7: unknown URLs are not stored (default deny), fuzz', () => {
  for (let i = 0; i < 200; i++) {
    const p = '/' + Math.random().toString(36).slice(2) + '/' + Math.random().toString(36).slice(2);
    assert.equal(d('https://obs.example/zz' + p).cache, null);
    assert.equal(d('https://obs.example/zz' + p, { mode: 'navigate' }).cache, null);
  }
  assert.equal(d('https://obs.example/data/releases/../../agents/x').strategy, 'network-only');
});
test('response filter refuses no-store, private, cookies, Vary, non-200, opaque', () => {
  const r = (status, h = {}, type = 'basic') => P.shouldStore({ status, headers: h, type }).store;
  assert.equal(r(200), true);
  assert.equal(r(206), false);
  assert.equal(r(404), false);
  assert.equal(r(200, {}, 'opaque'), false);
  assert.equal(r(200, { 'Cache-Control': 'no-store' }), false);
  assert.equal(r(200, { 'Cache-Control': 'private, max-age=0' }), false);
  assert.equal(r(200, { 'Set-Cookie': 'a=b' }), false);
  assert.equal(r(200, { Vary: 'Accept, Authorization' }), false);
  assert.equal(r(200, { Vary: '*' }), false);
  assert.equal(r(200, { 'Cache-Control': 'public, max-age=60' }), true);
});
test('F10: activate keeps current build, current/pending release, geo named by a kept release', () => {
  const names = ['shell-b0', 'shell-b1', 'static-b0', 'public-content-b0', 'release-v1', 'release-v0', 'geo-2020', 'geo-2010', 'meta', 'agent-cache'];
  const del = P.cachesToDelete(names, { build: 'b1', releases: ['v1'], geoVintages: ['2020'] });
  assert.deepEqual([...del].sort(), ['agent-cache', 'geo-2010', 'public-content-b0', 'release-v0', 'shell-b0', 'static-b0']);
});
test('geo-<vintage> kept only while a cached release names it', () => {
  const m = [{ geometry_vintage: '2020' }];
  assert.deepEqual([...P.vintagesNamedBy(m)], ['2020']);
  assert.ok(P.cachesToDelete(['geo-2020'], { build: 'b1', releases: [], geoVintages: P.vintagesNamedBy([]) }).includes('geo-2020'));
  assert.ok(!P.cachesToDelete(['geo-2020'], { build: 'b1', releases: ['v1'], geoVintages: P.vintagesNamedBy(m) }).includes('geo-2020'));
});
test('sign-out purge deletes every non-public cache name and reports it', () => {
  const p = P.purgePrivate(['shell-b1', 'meta', 'geo-2020', 'api-cache', 'user-42']);
  assert.deepEqual([...p.delete], ['api-cache', 'user-42']);
});

// [mock] fake fetch and Cache Storage; no browser involved
function fakeCaches(failOn) {
  const store = new Map();
  return { store, open: async (n) => ({ put: async (u, r) => { if (failOn === 'quota') { const e = new Error('q'); e.name = 'QuotaExceededError'; throw e; } store.set(n + '|' + u, r); } }) };
}
const resp = (body, h) => new Response(body, { status: 200, headers: h });
test('[mock] saveRelease: halfway failure stores nothing and moves no pointer', async () => {
  const c = fakeCaches();
  const fetch = async (u) => { if (u.endsWith('b')) throw new Error('net'); return resp('x'); };
  const r = await P.saveRelease({ fetch, caches: c }, { version: 'v2', files: ['a', 'b'] });
  assert.equal(r.ok, false);
  assert.equal(c.store.size, 0);
});
test('[mock] saveRelease: refuses no-store file, asks to confirm over budget, reports quota', async () => {
  let c = fakeCaches();
  let r = await P.saveRelease({ fetch: async () => resp('x', { 'Cache-Control': 'no-store' }), caches: c }, { version: 'v2', files: ['a'] });
  assert.equal(r.error, 'refused');
  r = await P.saveRelease({ fetch: async () => resp('xxxx'), caches: c }, { version: 'v2', files: ['a'], maxBytes: 2 });
  assert.equal(r.needsConfirm, true); assert.equal(c.store.size, 0);
  r = await P.saveRelease({ fetch: async () => resp('xxxx'), caches: c }, { version: 'v2', files: ['a'], maxBytes: 2, confirmed: true });
  assert.equal(r.ok, true); assert.equal(c.store.size, 2); // file + pointer
  r = await P.saveRelease({ fetch: async () => resp('x'), caches: fakeCaches('quota') }, { version: 'v3', files: ['a'] });
  assert.equal(r.error, 'quota');
});

test('offline page assets are shell assets (/offline.css, /offline.js)', () => {
  for (const p of ['/offline.css', '/offline.js']) {
    const r = d('https://obs.example' + p);
    assert.equal(r.cache, 'shell-b1', p);
    assert.equal(r.strategy, 'cache-first', p);
  }
});
test('[M3] validateSaveRelease accepts only release files for the stated version', () => {
  const v = (m) => P.validateSaveRelease(m, ctx);
  const ok = v({ version: '2026.1', files: ['/data/releases/2026.1/manifest.json', 'https://obs.example/data/releases/2026.1/tracts.json'] });
  assert.equal(ok.ok, true);
  assert.deepEqual(Array.from(ok.files), ['https://obs.example/data/releases/2026.1/manifest.json', 'https://obs.example/data/releases/2026.1/tracts.json']);
  for (const bad of ['', '../x', 'a/b', 'a b', 'v1?x', null, 5, undefined]) assert.equal(v({ version: bad, files: ['/data/releases/v1/a.json'] }).ok, false, String(bad));
  const f = (files) => v({ version: '2026.1', files }).ok;
  assert.equal(f(['/data/releases/2026.2/a.json']), false, 'other version');
  assert.equal(f(['/data/geometry/2020/t.fgb']), false, 'geometry is not a release file');
  assert.equal(f(['/api/jobs']), false);
  assert.equal(f(['/agents/x']), false);
  assert.equal(f(['https://evil.example/data/releases/2026.1/a.json']), false, 'cross-origin');
  assert.equal(f(['https://abc.supabase.co/data/releases/2026.1/a.json']), false);
  assert.equal(f(['/data/releases/2026.1/../../../agents/x']), false, 'traversal');
  assert.equal(f(['/data/releases/2026.1/a.json?access_token=z']), false, 'token');
  assert.equal(f(['/data/releases/2026.1/a.json', '/account']), false, 'one bad entry rejects all');
  assert.equal(f([]), false);
  assert.equal(f('/data/releases/2026.1/a.json'), false, 'not an array');
  assert.equal(f([42]), false);
});
