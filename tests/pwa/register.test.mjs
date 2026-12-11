import test from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, savedRelease } from '../../src/pwa/register.js';
test('strings match page-specs 1.2 and 1.2.1 exactly', () => {
  assert.equal(STRINGS.offline('2026-12-01'), 'You are offline. Showing a saved copy from 2026-12-01.');
  assert.equal(STRINGS.backOnline, 'You are back online. Updating.');
  assert.equal(STRINGS.updated('10:05'), 'Updated 10:05');
  assert.equal(STRINGS.alertsOffline('09:00'), "Can't check alerts now. You are offline. Last checked 09:00; may be out of date.");
  assert.equal(STRINGS.alertsNever, "Can't check alerts now.");
  assert.equal(STRINGS.authOffline, 'Sign in again when online.');
});
test('[mock] savedRelease reads version and build date from cached manifest; null when evicted (F1, F4)', async () => {
  const mk = (map) => ({ open: async (n) => ({ match: async (u) => (map[n + '|' + u] ? new Response(JSON.stringify(map[n + '|' + u])) : undefined) }) });
  const ok = mk({ 'meta|/__meta/saved-release': { version: 'v1' }, 'release-v1|/data/releases/v1/manifest.json': { build_date: '2026-11-30' } });
  assert.deepEqual(await savedRelease(ok), { version: 'v1', built: '2026-11-30' });
  const gone = mk({ 'meta|/__meta/saved-release': { version: 'v1' } });
  assert.equal(await savedRelease(gone), null);
});
