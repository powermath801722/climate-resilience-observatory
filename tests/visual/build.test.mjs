import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderContentPage, renderMarkdown, resolvePlaceholder, BuildError } from '../../src/build/content.mjs';
import { mapStyle, layerSpecs, MAX_ZOOM, featureProps, fillColorExpr, joinFeatures } from '../../src/map/style.js';
import { SHARED } from '../../src/data/data-states.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const base = { ids: new Set(['good-source1']), release: null, sourceCount: 407 };

test('content: unknown [source-id] fails the build', () => {
  assert.throws(() => renderContentPage('---\nroute: /x\n---\n# T\nA claim [no-such-id].', 'x.md', base), /unknown \[source-id\] no-such-id/);
  assert.match(String(renderContentPage('---\nroute: /x\n---\n# T\nA claim [good-source1].', 'x.md', base).html), /href="\/evidence\/good-source1\/"/);
});
test('content: unknown placeholder fails; unreplaced braces fail; no release renders the honest wording', () => {
  assert.throws(() => renderContentPage('# T\n{{nope.thing}}', 'x.md', base), BuildError);
  assert.match(String(renderContentPage('# T\nRelease {{release.version}}.', 'x.md', base).html), /Release no data release yet\./);
  assert.equal(resolvePlaceholder('release.source_count', base), '407');
  assert.equal(resolvePlaceholder('site.contact', base), 'https://github.com/powermath801722/climate-resilience-observatory/issues');
  assert.equal(resolvePlaceholder('a11y.keyboard.status', base), 'Not yet tested');
});
test('content: with a release present an unresolved release placeholder fails (never blank)', () => {
  const withRel = { ...base, release: { version: '2026.12.1', manifest_sha256: 'a'.repeat(64), manifest: { finished_at: '2026-12-01', pipeline_commit: 'abc' }, sidecars: { lst: { source_version: 'v1' } } } };
  assert.equal(resolvePlaceholder('release.version', withRel), '2026.12.1');
  assert.equal(resolvePlaceholder('release.layers.lst.source_version', withRel), 'v1');
  assert.throws(() => resolvePlaceholder('release.layers.canopy.source_version', withRel), BuildError);
  assert.throws(() => resolvePlaceholder('release.gates.scientific.date', withRel), BuildError);
});
test('markdown: raw HTML is disabled and hostile links are neutralised (T12)', () => {
  const h = String(renderMarkdown('<script>alert(1)</script>\n\n[x](javascript:alert(1)) **b** `<img onerror=1>`\n\n| a | b |\n|---|---|\n| <i> | 2 |', { ids: new Set(), errors: [] }).html);
  assert.ok(!h.includes('<script') && !h.includes('<img') && !h.includes('<i>'));
  assert.match(h, /href="#"/); assert.match(h, /<table/);
});
test('markdown: the source h1 becomes the page title and headings start at h2', () => {
  const r = renderMarkdown('# Title\n\n## Sec\n\n### Sub', { ids: new Set(), errors: [] });
  assert.equal(r.title, 'Title'); assert.doesNotMatch(String(r.html), /<h1/); assert.match(String(r.html), /<h2 id="sec">/);
});
test('real content pages in docs/research/app-content all render with the real bibliography (no release)', () => {
  const bib = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/research/bibliography.json'), 'utf8'));
  const ids = new Set(bib.map((r) => r.id));
  const dir = path.join(ROOT, 'docs/research/app-content/pages');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
  assert.ok(files.length >= 11);
  for (const f of files) assert.doesNotThrow(() => renderContentPage(fs.readFileSync(path.join(dir, f), 'utf8'), f, { ids, release: null, sourceCount: bib.length }), f);
});
test('map style: no basemap source, no text layers, maxZoom 12, patterns by name, selection filter starts empty', () => {
  assert.equal(MAX_ZOOM, 12);
  const s = mapStyle('ember');
  assert.deepEqual(Object.keys(s.sources), ['tracts']); assert.equal(s.glyphs, undefined);
  assert.ok(!layerSpecs('ember').some((l) => l.type === 'symbol' || l.type === 'raster'));
  assert.equal(layerSpecs('plum').filter((l) => l.id.startsWith('pat-caution-')).length, 5);
  assert.ok(layerSpecs('teal').find((l) => l.id === 'pat-suppressed').paint['fill-pattern'] === 'hatch');
  assert.deepEqual(layerSpecs('teal').find((l) => l.id === 'sel-ring').filter, ['==', ['get', 'geoid'], '']);
  assert.equal(fillColorExpr('ember').at(-1), '#a7adb5');
});
test('map features: suppressed and no-data never take a class colour; join does not mutate geometry', () => {
  assert.equal(featureProps({ state: 'Suppressed', cls: null }).kind, 'suppressed'); assert.equal(featureProps(undefined).kind, 'nodata');
  assert.equal(featureProps({ state: 'Normal', cls: 2, value: 31 }).kind, 'class');
  const geo = { features: [{ type: 'Feature', properties: { GEOID: '12086000107', secret: 'x' }, geometry: { type: 'Polygon', coordinates: [] } }] };
  const j = joinFeatures(geo, new Map([['12086000107', { state: 'Normal', cls: 1, value: 3 }]]));
  assert.deepEqual(Object.keys(j.features[0].properties).sort(), ['cls', 'geoid', 'kind', 'state', 'value']); assert.equal(geo.features[0].properties.secret, 'x');
});
test('shared strings: zoom note and map error are exact', () => {
  assert.equal(SHARED.tractNote, 'Tract averages are not shown at finer scales.');
  assert.equal(SHARED.mapError, 'The map could not load. The table has the same data');
  assert.equal(SHARED.noRelease, 'No data release has been published yet.');
});
test('security: only src/ui/render.js assigns innerHTML; no eval, document.write or new Function in browser source', () => {
  const bad = /\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML|document\.write|new Function|\beval\(/;
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (['_site', 'build', 'types'].includes(e.name) ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]));
  const offenders = walk(path.join(ROOT, 'src')).filter((f) => /\.(js|mjs)$/.test(f) && !f.endsWith('src/ui/render.js') && !f.includes('/pwa/sw.js')).filter((f) => bad.test(fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));
  assert.deepEqual(offenders.map((f) => path.relative(ROOT, f)), []);
});
test('security: the browser bundle source never names a secret variable', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === '_site' ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]));
  const hits = walk(path.join(ROOT, 'src')).filter((f) => /\.(js|mjs)$/.test(f)).filter((f) => /sb_secret_|ANTHROPIC_API_KEY|GITHUB_TOKEN|SUPABASE_SECRET/.test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(hits, []);
});
