import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContext } from '../../src/build/prerender.mjs';
import { buildPages } from '../../src/build/pages.mjs';
import { layout } from '../../src/ui/layout.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const pages = buildPages(loadContext());
const doc = (r) => layout({ ...pages.find((p) => p.route === r), cssHrefs: [], scriptSrc: 'x.js' });

test('F3: credential forms have no name= on email or password, post to #, and start with a disabled submit button', () => {
  for (const r of ['/sign-in', '/sign-up', '/reset-password', '/auth/reset']) {
    const d = doc(r);
    assert.doesNotMatch(d, /<input[^>]*\sname=/); assert.match(d, /<form [^>]*method="post" action="#"/);
    assert.match(d, /<button type="submit" disabled>/);
  }
  assert.match(read('src/client/account.js'), /form button\[type="submit"\][\s\S]{0,120}disabled = false/);
});
test('F2: build validates CURRENT and the manifest with the browser schema; layer ids have no dots', () => {
  const s = read('src/build/prerender.mjs');
  assert.match(s, /validateCurrent\(JSON\.parse/); assert.match(s, /validateManifest\(JSON\.parse/); assert.doesNotMatch(s, /\[a-z0-9_\.-\]\{0,63\}/);
});
test('F1: the data copy uses lstat, refuses symlinks, hardlinks, special files and dotfiles, and allow-lists names', () => {
  const s = read('src/vite.config.mjs'); const fn = /function copyDir[\s\S]*?\n}\n/.exec(s)[0];
  for (const w of ['lstatSync', 'isSymbolicLink', 'nlink', 'startsWith(\'.\')', 'DATA_EXT', 'CURRENT']) assert.ok(fn.includes(w), w);
  assert.doesNotMatch(s.replace(/function copyOwn[\s\S]*?\n}\n/, ''), /fs\.copyFileSync\(path\.join\(ROOT/);
});
test('F4: offline page uses /offline.css (no inline style) and the build precaches it; Plot style is stripped', () => {
  assert.doesNotMatch(read('public/offline.html'), /<style/); assert.match(read('public/offline.html'), /href="\/offline\.css"/); assert.ok(fs.existsSync(path.join(ROOT, 'public/offline.css')));
  assert.match(read('src/vite.config.mjs'), /'\/offline\.css'/);
  assert.equal((read('src/charts/plot.js').match(/querySelectorAll\('style'\)/g) || []).length, 2);
});
test('QA: wide tables scroll in a labelled, focusable region and links in tables are at least 24 px', () => {
  assert.match(doc('/about/resources'), /role="region" aria-label="Table: [^"]+" tabindex="0"/);
  assert.match(read('src/styles/base.css'), /\.data-table a \{ display: inline-flex; align-items: center; min-block-size: var\(--target-min\)/);
  assert.match(read('src/styles/base.css'), /\.stack > \*, \.page > \*, main > \* \{ min-inline-size: 0/);
});
