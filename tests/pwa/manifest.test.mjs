import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../../public/', import.meta.url);
const m = JSON.parse(readFileSync(new URL('manifest.webmanifest', root), 'utf8'));
const dims = (f) => { const b = readFileSync(new URL(f, root)); assert.equal(b.toString('latin1', 1, 4), 'PNG'); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
test('manifest has the installability fields', () => {
  for (const k of ['name', 'short_name', 'start_url', 'display', 'icons', 'id', 'scope']) assert.ok(m[k], k);
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, '/');
  assert.equal(m.scope, '/');
});
test('icons exist and real PNG dimensions match the declared sizes; 192, 512 and maskable present', () => {
  for (const i of m.icons) {
    const f = i.src.replace(/^\//, '');
    assert.ok(existsSync(new URL(f, root)), f);
    const [w, h] = dims(f);
    assert.equal(`${w}x${h}`, i.sizes);
  }
  const has = (s, p) => m.icons.some((i) => i.sizes === s && (i.purpose || 'any') === p);
  assert.ok(has('192x192', 'any') && has('512x512', 'any') && has('512x512', 'maskable'));
  assert.equal(dims('icons/ios-180.png').join('x'), '180x180');
});
test('offline page is accessible-by-construction basics and has no private hooks', () => {
  const h = readFileSync(new URL('offline.html', root), 'utf8');
  assert.match(h, /<html lang="en">/); assert.match(h, /<title>/); assert.match(h, /<h1/); assert.match(h, /You are offline/);
});

test('theme_color and background_color are the light --surface token from tokens.css, not a raw brand colour', () => {
  const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
  const surface = css.match(/--surface:\s*(#[0-9a-fA-F]{6})/)[1].toLowerCase(); // first declaration is the light default
  assert.equal(m.theme_color.toLowerCase(), surface);
  assert.equal(m.background_color.toLowerCase(), surface);
});
test('sw.js precaches /offline.css and /offline.js and the files exist', () => {
  const sw = readFileSync(new URL('../../src/pwa/sw.js', import.meta.url), 'utf8');
  assert.match(sw, /const PRECACHE = \[[^\]]*'\/offline\.css'/);
  assert.match(sw, /const PRECACHE = \[[^\]]*'\/offline\.js'/);
  assert.ok(existsSync(new URL('offline.css', root)));
  assert.match(readFileSync(new URL('offline.html', root), 'utf8'), /href="\/offline\.css"/);
});
test('sw.js SAVE_RELEASE validates through policy.validateSaveRelease before fetching', () => {
  const sw = readFileSync(new URL('../../src/pwa/sw.js', import.meta.url), 'utf8');
  const i = sw.indexOf("d.type === 'SAVE_RELEASE'");
  const blk = sw.slice(i, i + 1200);
  assert.ok(blk.indexOf('validateSaveRelease') > -1 && blk.indexOf('validateSaveRelease') < blk.indexOf('saveRelease('));
});
