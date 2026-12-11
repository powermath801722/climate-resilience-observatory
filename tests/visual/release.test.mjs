import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { loadRelease, validateCurrent, validateManifest, validateLayer, STATES } from '../../src/data/release.js';

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const V = '2026.12.1';
function fixture({ tamper = null } = {}) {
  const layer = JSON.stringify({ layer_id: 'mock_lst', release_version: V, metrics: [{ geoid: '12086000107', metric: 'lst_mean_degC', value: 33.2, flags: [] }] });
  const prov = JSON.stringify({ layer_id: 'mock_lst', title: 'mock layer' });
  const manifest = JSON.stringify({ release_version: V, finished_at: '2026-12-01T00:00:00Z', outputs: [{ path: 'layers/mock_lst.json', sha256: sha(layer) }, { path: 'layers/mock_lst.provenance.json', sha256: sha(prov) }] });
  const cur = JSON.stringify({ version: V, manifest_sha256: sha(manifest) });
  const files = { '/data/releases/CURRENT': cur, [`/data/releases/${V}/manifest.json`]: tamper === 'manifest' ? manifest + ' ' : manifest, [`/data/releases/${V}/layers/mock_lst.json`]: tamper === 'layer' ? layer.replace('33.2', '99.9') : layer, [`/data/releases/${V}/layers/mock_lst.provenance.json`]: prov };
  return files;
}
const mkFetch = (files, { status = {} } = {}) => async (url) => {
  if (status[url]) return new Response('x', { status: status[url] });
  if (!(url in files)) return new Response('not found', { status: 404 });
  return new Response(files[url], { status: 200 });
};

test('[mock] CURRENT 404 gives no_release and no fetch of anything else', async () => {
  const seen = [];
  const r = await loadRelease({ fetch: async (u) => { seen.push(u); return new Response('', { status: 404 }); } });
  assert.equal(r.state, STATES.NO_RELEASE); assert.deepEqual(seen, ['/data/releases/CURRENT']);
});
test('[mock] valid release gives ok; layer values come back only after hash and schema checks', async () => {
  const r = await loadRelease({ fetch: mkFetch(fixture()) });
  assert.equal(r.state, 'ok'); assert.equal(r.version, V);
  const l = await r.getLayer('mock_lst'); assert.equal(l.state, 'ok'); assert.equal(l.layer.metrics[0].value, 33.2);
  assert.deepEqual(r.layerIds(), ['mock_lst']);
});
test('[mock] tampered manifest gives error hash_mismatch and no manifest content', async () => {
  const r = await loadRelease({ fetch: mkFetch(fixture({ tamper: 'manifest' })) });
  assert.equal(r.state, 'error'); assert.equal(r.reason, 'hash_mismatch'); assert.equal(r.manifest, undefined);
});
test('[mock] tampered layer file gives error and no numbers', async () => {
  const r = await loadRelease({ fetch: mkFetch(fixture({ tamper: 'layer' })) });
  const l = await r.getLayer('mock_lst'); assert.equal(l.state, 'error'); assert.equal(l.reason, 'hash_mismatch'); assert.equal(l.layer, undefined);
});
test('[mock] HTML with status 200 (a catch-all rewrite) is error non_json, never no_release or data', async () => {
  const r = await loadRelease({ fetch: async () => new Response('<!doctype html>', { status: 200 }) });
  assert.equal(r.state, 'error'); assert.equal(r.reason, 'non_json');
});
test('[mock] 500 and 503 are error, not no_release', async () => {
  for (const s of [500, 503, 403]) assert.equal((await loadRelease({ fetch: async () => new Response('', { status: s }) })).reason, 'http_' + s);
});
test('[mock] network failure with a saved copy gives offline_cached; without one gives error offline_no_copy', async () => {
  const files = fixture();
  const down = async () => { throw new TypeError('network'); };
  const cacheMatch = async (u) => (u in files ? new Response(files[u]) : undefined);
  const r = await loadRelease({ fetch: down, cacheMatch });
  assert.equal(r.state, STATES.OFFLINE); assert.equal(r.version, V);
  assert.equal((await loadRelease({ fetch: down, cacheMatch: async () => undefined })).reason, 'offline_no_copy');
  assert.equal((await loadRelease({ fetch: down })).reason, 'offline_no_copy');
});
test('[mock] timeout is error timeout', async () => {
  const r = await loadRelease({ fetch: async () => { throw Object.assign(new Error('t'), { name: 'TimeoutError' }); } });
  assert.equal(r.reason, 'timeout');
});
test('schema: CURRENT rejects unknown fields, bad version, bad hash', () => {
  const h = 'a'.repeat(64);
  assert.ok(validateCurrent({ version: V, manifest_sha256: h }).ok);
  for (const bad of [{ version: V, manifest_sha256: h, extra: 1 }, { version: '1.0', manifest_sha256: h }, { version: V, manifest_sha256: 'zz' }, null, [], 'x']) assert.equal(validateCurrent(bad).ok, false);
});
test('schema: manifest needs matching version, outputs with safe paths and hashes', () => {
  const h = 'b'.repeat(64);
  assert.ok(validateManifest({ release_version: V, outputs: [{ path: 'layers/a.json', sha256: h }] }, V).ok);
  assert.equal(validateManifest({ release_version: '2026.12.2', outputs: [{ path: 'a.json', sha256: h }] }, V).reason, 'version_mismatch');
  for (const p of ['../x.json', '/etc/passwd', 'a b.json']) assert.equal(validateManifest({ release_version: V, outputs: [{ path: p, sha256: h }] }, V).ok, false, p);
  assert.equal(validateManifest({ release_version: V, outputs: [] }, V).ok, false);
  assert.equal(validateManifest({ release_version: V, outputs: [{ path: 'a.json', sha256: h }], geometry: { path: 'x' } }, V).ok, false);
});
test('schema: layer rejects bad GEOID, string values, wrong id', () => {
  const ok = { layer_id: 'a', release_version: V, metrics: [{ geoid: '12086000107', metric: 'm', value: 1 }, { geoid: '12086000108', metric: 'm', value: null, flags: ['no_land'] }] };
  assert.ok(validateLayer(ok, V, 'a').ok);
  assert.equal(validateLayer({ ...ok, metrics: [{ geoid: 'x', metric: 'm', value: 1 }] }, V, 'a').ok, false);
  assert.equal(validateLayer({ ...ok, metrics: [{ geoid: '12086000107', metric: 'm', value: '1' }] }, V, 'a').ok, false);
  assert.equal(validateLayer(ok, V, 'b').ok, false);
});
