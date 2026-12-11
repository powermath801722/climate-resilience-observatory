import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContext, resolveDecisionMarkers, STAFF_TEXT, UNRESOLVED_MARKER, themeColors, citeLabel } from '../../src/build/prerender.mjs';
import { buildPages } from '../../src/build/pages.mjs';
import { layout } from '../../src/ui/layout.js';
import { html } from '../../src/ui/html.js';
import * as C from '../../src/ui/components.js';
import { layerSpecs } from '../../src/map/style.js';
import { alertDisplay, alertHtml } from '../../src/ui/alert-view.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ctx = loadContext();
const pages = buildPages(ctx);
const doc = (p) => layout({ ...p, cssHrefs: [], scriptSrc: 'x.js' });
const by = (r) => pages.find((p) => p.route === r);
const legend = (extra = {}) => String(C.legendCard({ id: 'l', layerName: 'LST', dataType: 'satellite-retrieval', ramp: 'ember', classes: ['a', 'b', 'c', 'd', 'e'], unit: '°C', rangeText: 'a up to e', breaksNote: 'Fixed breaks, °C', isLst: true, canShowStates: true, source: 'src v1', date: 'summer 2024', aboutHref: '/atlas/layers/lst/', scope: 'All counties', uncertainty: null, release: '2026.12.1', ...extra }));

test('schema (revision 1 content): every adaptation card loads with the new fields; unknown fields still fail', () => {
  assert.equal(ctx.adapt.length, 7);
  const be = ctx.adapt.find((a) => a.id === 'building-efficiency');
  assert.ok(be.revision && be.evidence.some((e) => e.owner_decision?.id === 'D1'));
  assert.ok(fs.readFileSync(path.join(ROOT, 'src/build/prerender.mjs'), 'utf8').includes('unknown field'));
});
test('D1 placeholder: never shown raw; the audited grade shows with the contested, pending state', () => {
  const d = doc(by('/adapt/building-efficiency'));
  assert.doesNotMatch(d, /PLACEHOLDER|\[D1/); assert.match(d, /Contested, pending owner decision D1\. Wording not yet decided\./);
  assert.match(d, /Certainty of evidence: Low/); assert.match(doc(by('/adapt')), /Contested, pending owner decision D1\. Wording not yet decided\./);
  const card = { evidence: [{ owner_decision: { id: 'D1' } }], t: '[D1 PLACEHOLDER: x]', u: '[D2 PLACEHOLDER: y]' };
  const r = resolveDecisionMarkers(card);
  assert.match(r.t, /^Contested, pending owner decision D1/); assert.ok(UNRESOLVED_MARKER.test(r.u)); // a marker with no declared decision stays and fails the page check
});
test('staff-text scan: the closed pattern list matches, and no generated public page contains any', () => {
  for (const t of ['[Pending: x]', '(default: y)', 'pending a clinical check', '[D1 PLACEHOLDER', '[WORDING pending]', 'Not yet written', '[set by']) assert.ok(STAFF_TEXT.test(t), t);
  for (const p of pages) assert.doesNotMatch(doc(p), STAFF_TEXT, p.route);
});
test('adapt rows: outcome, grade, framework and Measured/Modelled tag per row, card_text in place of a grade, no audit row ids', () => {
  const d = doc(by('/adapt/cool-pavements'));
  assert.match(d, /Searched: the Observatory&#39;s evidence base, as of 2026-12-10/); assert.doesNotMatch(d, /audit row|row 5d/i);
  assert.match(d, /GRADE-style, project rule/); assert.match(d, /Studies in this row:/);
  assert.match(doc(by('/adapt/tree-canopy')), /Measured and modelled \(mixed\)/);
  assert.doesNotMatch(doc(by('/adapt/cooling-centres')), /\[[a-z0-9]+\d{4}-[a-z0-9-]+\]/); // no raw [source-id] text
  assert.match(doc(by('/adapt/heat-warnings')), /Official guidance \(opens another site\)/); assert.match(doc(by('/adapt/heat-warnings')), /weather\.gov\/safety\/heat-during/);
});
test('adapt index lists every evidence row, not one card-level grade', () => {
  const d = doc(by('/adapt')); const tree = ctx.adapt.find((a) => a.id === 'tree-canopy');
  assert.ok((d.match(/<li><strong>/g) || []).length >= ctx.adapt.reduce((n, a) => n + a.evidence.length, 0));
  assert.ok(tree.evidence.length > 1); assert.doesNotMatch(d, /Audit wording/);
});
test('legend (Sable B-1, B-3, F-3, F-9): no flagged swatch, place/time/uncertainty in the summary, release in the body, chevron, neutral uncertainty words', () => {
  const l = legend();
  assert.match(l, /Flagged data: marked in the table only \(cloud-contaminated scene, small population, no land\)/);
  const flagged = l.slice(l.indexOf('Flagged data')); assert.doesNotMatch(flagged.slice(0, flagged.indexOf('</li>')), /swatch/);
  const summary = l.slice(0, l.indexOf('legend-card__body'));
  assert.match(summary, /All counties · summer 2024/); assert.match(summary, /Uncertainty: not quantified\./); assert.match(l, /release 2026\.12\.1/); assert.match(l, /legend-card__chevron/);
  assert.match(legend({ uncertainty: 'sampling only' }), /Uncertainty: sampling only\./);
});
test('every legend swatch kind has a matching map layer', () => {
  const l = legend(); const kinds = [...l.matchAll(/swatch--([a-z-]+)/g)].map((m) => m[1]);
  const ids = layerSpecs('ember').map((x) => x.id);
  const need = { caution: 'pat-caution-0', suppressed: 'pat-suppressed', 'no-data': 'fill-nodata' };
  for (const k of new Set(kinds)) assert.ok(ids.includes(need[k]), k);
  assert.ok(ids.includes('fill-class'));
});
test('map style (Sable F-1): no-data dashes paint above both tract lines, 2 px', () => {
  const ids = layerSpecs('ember').map((x) => x.id);
  assert.ok(ids.indexOf('line-nodata') > ids.indexOf('tract-light') && ids.indexOf('line-nodata') > ids.indexOf('tract-dark'));
  assert.equal(layerSpecs('ember').find((x) => x.id === 'line-nodata').paint['line-width'], 2);
});
test('F-7: no raw hex colours in JavaScript source; theme-color comes from tokens.css', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (['_site', 'types'].includes(e.name) ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]));
  const offenders = walk(path.join(ROOT, 'src')).filter((f) => /\.(js|mjs)$/.test(f) && !/\/pwa\/|\/auth\//.test(f)).filter((f) => /#[0-9a-fA-F]{6}\b/.test(read(path.relative(ROOT, f)).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/\/#\[0-9a-fA-F\]\{6\}\/|\(#\[0-9a-fA-F\]\{6\}\)/g, '')));
  assert.deepEqual(offenders.map((f) => path.relative(ROOT, f)), []);
  const t = themeColors(); assert.equal(t.light, '#ffffff'); assert.match(t.dark, /^#[0-9a-f]{6}$/);
  const d = layout({ route: '/x', name: 'x', body: html``, cssHrefs: [], scriptSrc: 'x.js', themeColors: t });
  assert.match(d, /name="theme-color" content="#ffffff" media="\(prefers-color-scheme: light\)"/); assert.match(d, /content="#111418" media="\(prefers-color-scheme: dark\)"/);
});
test('CSS (Sable B-2, F-5, F-6, F-8, F-10, F-11; Wren F-01): offline ::before gone, .card, controls, current tab, touch size, canvas class', () => {
  const css = (f) => read('src/styles/' + f);
  assert.doesNotMatch(css('components.css'), /offline-label::before/); assert.match(css('components.css'), /^\.card \{/m);
  assert.match(css('base.css'), /nav a\[aria-current="page"\]/); assert.match(css('base.css'), /ul\.cluster, ol\.cluster/); assert.match(css('base.css'), /pointer: coarse[\s\S]*target-touch/);
  assert.match(css('tokens.css'), /:root:root \{ --text-secondary/); assert.match(css('components.css'), /\.value-card__source \{ font-size: var\(--fs-footnote\)/);
  const atlas = read('src/client/atlas.js'); assert.match(atlas, /map-region map-canvas/); assert.match(read('src/map/atlas-map.js'), /cooperativeGestures/);
  assert.match(css('map.css'), /swatch--caution:not\(\[data-ramp\]\)/);
});
test('maplibre 5.6 declares the cooperativeGestures option that atlas-map.js uses', () => {
  assert.match(read('node_modules/maplibre-gl/dist/maplibre-gl.d.ts'), /cooperativeGestures\?: GestureOptions/);
});
test('F-09: certainty bar says which segments are filled', () => {
  const s = String(C.certainty('Moderate')); assert.equal((s.match(/data-filled="true"/g) || []).length, 3); assert.equal((s.match(/data-filled="false"/g) || []).length, 1);
  assert.equal((String(C.certainty('Very low')).match(/data-filled="true"/g) || []).length, 1);
});
test('F-02: state card heading level is settable; draft banner is not a heading and follows the sources link', () => {
  assert.match(String(C.stateCard('unpublished', 'h', 'b', undefined, 3)), /<h3 class="t-label">h<\/h3>/); assert.match(String(C.stateCard('unpublished', 'h', 'b')), /<h2 /);
  const d = doc(by('/about/limitations')); assert.ok(d.indexOf('Sources and caveats') < d.indexOf('Draft: a person publishes')); assert.doesNotMatch(d, /<h2[^>]*>Not yet published/);
  const c = doc(by('/climate')); assert.match(c, /<h3 class="t-label">Not yet published: current conditions and forecast<\/h3>/);
});
test('Wren B-01: Atlas says tract-ID lookup, links the Census geocoder, states the address is not seen by the Observatory', () => {
  const d = doc(by('/atlas'));
  assert.match(d, /Open a census tract by its 11-digit ID/); assert.match(d, /href="https:\/\/geocoding\.geo\.census\.gov\/geocoder\/geographies\/address\?form"/);
  assert.match(d, /Find your tract ID from an address on the U\.S\. Census Bureau geocoder/); assert.match(d, /The Observatory does not see the address you type there\./); assert.match(d, /offline-slot/);
});
test('Wren B-03: weather.gov is a real link in the shell line and the noscript text on Home and Climate', () => {
  for (const r of ['/', '/climate']) { const p = by(r); assert.match(doc(p), /Official heat alerts: check <a href="https:\/\/www\.weather\.gov\/"/); assert.match(String(p.noscript), /<a href="https:\/\/www\.weather\.gov\//); }
});
test('Wren B-05/F-12: 911 line is the NWS heat-stroke guidance with its link; no clinical-check note', () => {
  const d = doc(by('/climate')); assert.match(d, /Call 911 or get the person to a hospital immediately\./); assert.match(d, /weather\.gov\/safety\/heat-illness/); assert.doesNotMatch(d, /clinical check|seriously ill/);
});
test('alert strip G1 and G2: shown together, once, with their links; the old guidance sentence is gone', () => {
  const d = alertDisplay({ result: { status: 'ok', fetched_at: new Date().toISOString(), stale_after_minutes: 15, all_pilot_zones: true, zones: [], alerts: [] }, lastGood: null, online: true, nowMs: Date.now() });
  const h = String(alertHtml(d)); assert.match(h, /data-guidance="G1"/); assert.match(h, /data-guidance="G2"/); assert.ok(h.indexOf('G1') < h.indexOf('G2'));
  assert.doesNotMatch(h, /Guidance, not evidence/); assert.match(h, /weather\.gov\/safety\/heat"/);
});
test('F-08/F-11: glossary anchors linked from Home exist; source links use author-year text; DOI links name the record; no pipe separators between links', () => {
  const g = doc(by('/about/glossary')); const m = /about\/glossary#([a-z0-9-]+)/.exec(doc(by('/'))); assert.ok(m); assert.ok(g.includes(`id="${m[1]}"`));
  assert.equal(citeLabel({ id: 'x', author: [{ family: 'Benz' }, { family: 'B' }, { family: 'C' }], issued: { 'date-parts': [[2021]] } }), 'Benz et al. 2021');
  assert.match(doc(by('/climate/past')), /McAllister et al\. 2022/); assert.match(doc(by('/evidence')), /aria-label="DOI for .+ \(opens another site\)"/);
  for (const r of ['/sign-in', '/offline']) assert.doesNotMatch(doc(by(r)), /<\/a> \| <a/);
});
test('F-05: header Help link carries the page path via script; Help page shows it and needs-a-GitHub-account note', () => {
  assert.match(read('src/client/common.js'), /\/help\?from=/); const d = doc(by('/help')); assert.match(d, /id="from-line"/); assert.match(d, /needs a free GitHub account/);
});
test('F-12/F-13: error card has Try again and plain next steps; past chart state has its own wording', () => {
  assert.match(read('src/client/lib.js'), /data-retry/); assert.doesNotMatch(read('src/client/lib.js'), /Reason: \$\{/);
  assert.match(read('src/client/past.js'), /station trend chart is not available yet/); assert.doesNotMatch(read('src/client/past.js'), /Fewer than the required years/);
  assert.match(String(C.pager({ page: 1, pageSize: 50, total: 3 })), /id="rows-status" role="status" tabindex="-1"/);
});
test('glossary build: term paragraphs get ids; long first cells are not row headers', async () => {
  const { renderMarkdown } = await import('../../src/build/content.mjs');
  const r = String(renderMarkdown('**Surface heat.** text\n\n| a | b |\n|---|---|\n| ' + 'x'.repeat(80) + ' | y |', { ids: new Set(), errors: [] }).html);
  assert.match(r, /<p id="surface-heat">/); assert.doesNotMatch(r, /<th scope="row">x/);
});
test('content: repo paths become GitHub links; "(default: ...)" never reaches the page', async () => {
  const { renderMarkdown, fillPlaceholders } = await import('../../src/build/content.mjs');
  assert.match(String(renderMarkdown('See `docs/research/x.md` and docs/product/y.md.', { ids: new Set(), errors: [] }).html), /github\.com\/powermath801722\/climate-resilience-observatory\/blob\/main\/docs\/research\/x\.md/);
  assert.doesNotMatch(fillPlaceholders('Status `{{a11y.keyboard.status}}` (default: Not yet tested)', { release: null, sourceCount: 1 }), /`/);
});
test('no-release atlas states and next steps are in the client; table-only layers are handled', () => {
  const a = read('src/client/atlas.js'); assert.match(a, /Meanwhile:/); assert.match(a, /tableOnly/); assert.match(a, /Problem:/);
});
