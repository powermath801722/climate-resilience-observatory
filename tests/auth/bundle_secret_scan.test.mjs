// Tests for the K8 scanner. Fixtures are synthetic strings built in memory; nothing real. Not MOCKED (pure function).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanText, scanDir } from './bundle_secret_scan.mjs';

test('scanner flags each secret-looking pattern', () => {
  for (const s of ['sb_' + 'secret_abc', 'sk-' + 'ant-api03-x', 'github_' + 'pat_11AAA', 'ghp_' + 'abc']) assert.ok(scanText(`x=${s}`).length >= 1, s);
});
test('scanner passes a publishable key and ordinary text', () => assert.deepEqual(scanText('sb_publishable_abc https://x.supabase.co'), []));
test('scanDir finds a planted secret in a nested file and is clean without it', () => {
  const d = mkdtempSync(join(tmpdir(), 'scan-'));
  writeFileSync(join(d, 'a.js'), 'const k="sb_publishable_ok"');
  assert.deepEqual(scanDir(d), []);
  writeFileSync(join(d, 'b.js'), 'const k="' + 'sb_' + 'secret_zzz"');
  assert.equal(scanDir(d).length, 1);
  rmSync(d, { recursive: true });
});
test('src/ contains no secret-looking strings', () => {
  const root = new URL('../../', import.meta.url).pathname;
  assert.deepEqual(scanDir(join(root, 'src')), []);
});
