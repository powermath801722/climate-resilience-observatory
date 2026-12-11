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
  assert.doesNotMatch(d, /PLACEHOLDER|\[D1/); assert.match(d, /Working home AC vs individual heat-wave death: wording not yet decided \(owner decision D1\)\./);
  assert.match(d, /Certainty of evidence: Low/); assert.match(doc(by('/adapt')), /Contested, pending owner decision D1/);
  const card = { evidence: [{ owner_decision: { id: 'D1' } }], t: '[D1 PLACEHOLDER: x]', u: '[D2 PLACEHOLDER: y]' };
  const r = resolveDecisionMarkers(card);
  assert.match(r.t, /wording not yet decided \(owner decision D1\)/); assert.ok(UNRESOLVED_MARKER.test(r.u)); // a marker with no declared decision stays and fails the page check
});
test('staff-text scan: the closed pattern list matches, and no generated public page contains any', () => {
  for (const t of ['[Pending: x]', '(default: y)', 'pending a clinical check', '[D1 PLACEHOLDER', '[WORDING pending]', 'Not yet written', '[set by']) assert.ok(STAFF_TEXT.test(t), t);
  for (const p of pages) assert.doesNotMatch(doc(p), STAFF_TEXT, p.route);
});
test('adapt rows: outcome, grade, framework and Measured/Modelled tag per row, card_text in place of a grade, no audit row ids', () => {
  const d = doc(by('/adapt/cool-pavements'));
  assert.match(d, /Searched: the Observatory&#39;s evidence base, as of 2026-12-10/); assert.doesNotMatch(d, /audit row|row 5d/i);
  assert.match(d, /GRADE-style, project rule/); assert.doesNotMatch(d, /Studies in this row:|Sources used for this grade|auditor has not/); // counts show only when the card marks them verified
  assert.match(doc(by('/adapt/tree-canopy')), /Measured and modelled \(mixed\)/);
  assert.doesNotMatch(doc(by('/adapt/cooling-centres')), /\[[a-z0-9]+\d{4}-[a-z0-9-]+\]/); // no raw [source-id] text
  assert.match(doc(by('/adapt/heat-warnings')), /Official guidance: [^<]+ \(opens another site\)/); assert.match(doc(by('/adapt/heat-warnings')), /weather\.gov\/safety\/heat-during/);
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

test('RC1: no-evaluation and process-evidence rows show the state itself, card_text and display_sentence; no bar, no framework label, no "Not graded"', () => {
  const pav = doc(by('/adapt/cool-pavements'));
  const row = pav.slice(pav.indexOf('No outcome evaluation found'), pav.indexOf('</article>', pav.indexOf('No outcome evaluation found')));
  assert.ok(row.length > 30); assert.doesNotMatch(row, /certainty__bar|certainty__framework|Not graded/); assert.match(row, /Searched: the Observatory/);
  const heat = doc(by('/adapt/heat-warnings'));
  assert.match(heat, /Process evidence only \(not an outcome grade\)/); assert.doesNotMatch(heat, /Certainty of evidence: Not graded/);
  for (const r of ['/adapt', '/adapt/cooling-centres', '/adapt/building-efficiency']) assert.doesNotMatch(doc(by(r)), /Certainty of evidence: Not graded/);
});
test('RC2: every contested row shows "Contested" on the index', () => {
  const n = ctx.adapt.flatMap((i) => i.evidence).filter((e) => e.contested).length;
  assert.ok(n >= 10); assert.ok((doc(by('/adapt')).match(/class="flag"/g) || []).length >= n);
});
test('RC3: compare lists outcome, grade or state, contested flag and the framework label per column, never a bare grade list', async () => {
  const { COMPARE_ROWS } = await import('../../src/ui/compare-rows.js');
  const d = doc(by('/adapt/compare'));
  assert.match(d, /Certainty of evidence, by outcome/); assert.match(d, /<strong>[^<]+:<\/strong> (Moderate|Low|Very low)/); assert.match(d, /, contested/); assert.match(d, /GRADE-style, project rule/);
  assert.doesNotMatch(d, /Moderate; Very low|Very low; Very low/); assert.equal(COMPARE_ROWS.length, 5);
});
test('RC4: no source count and no staff note on screen while no card marks its count verified; the label comes from the card when verified', () => {
  assert.ok(ctx.adapt.flatMap((i) => i.evidence).every((e) => e.n_studies_verified === false)); // true today (auditor verifies after A1)
  for (const it of ctx.adapt) assert.doesNotMatch(doc(by(`/adapt/${it.id}`)), /Sources used for this grade|auditor has not confirmed/);
  const fake = structuredClone(ctx); fake.adapt.find((a) => a.id === 'cooling-centres').evidence[0].n_studies_verified = true;
  assert.match(doc(buildPages(fake).find((p) => p.route === '/adapt/cooling-centres')), /Sources used for this grade: \d/);
});
test('grade notes: errata and audit-row notes are left out; context sources have their own label; review and revision never render', () => {
  const tree = doc(by('/adapt/tree-canopy')); assert.doesNotMatch(tree, /Erratum|erratum/); assert.doesNotMatch(tree, /Methodology auditor review|Revision 1/);
  assert.match(doc(by('/adapt/building-efficiency')) + doc(by('/adapt/tree-canopy')) + doc(by('/adapt/cool-roofs')), /Context, not used for this grade|Modelled sources not used for the grade/);
});
test('RC7: placeholder carries its subject; RC8: /climate/past reads dashboard.json (citation, no old attribution sentence); RC10: no raw ids; RC17: full stop; RC19: generic caveat', () => {
  assert.match(doc(by('/adapt/building-efficiency')), /wording not yet decided \(owner decision D1\)\. Audited grade for that claim/); // the subject comes before "that claim"
  const past = doc(by('/climate/past')); assert.doesNotMatch(past, /No attribution study of a South Florida year is on record/); assert.match(past, /NOAA|normals period/); assert.match(past, /no attribution study of a South Florida heat event is in this library/i);
  for (const r of ['/adapt/tree-canopy', '/adapt/heat-warnings', '/climate/future']) { const d = doc(by(r)); assert.doesNotMatch(d.replace(/<a [^>]*>[^<]*<\/a>|href="[^"]*"|title="[^"]*"/g, ''), /\[[a-z0-9]+\d{4}[a-z0-9-]*\]|\bjones2023-phoenix-energy-burden\b/); assert.doesNotMatch(d, /\.\.(?!\.)/); }
  assert.match(doc(by('/climate')), /It is not a statement about your personal risk\.<\/li><li>An alert covers a whole forecast zone\.<\/li>/);
  assert.doesNotMatch(doc(by('/adapt/heat-warnings')), /land-cover association/); assert.match(doc(by('/adapt/heat-warnings')), /An association is not an intervention effect\./);
});
test('RC16: no-release About text says "not quantified" in the uncertainty slot and does not say "Release no data release yet"', () => {
  const d = doc(by('/about')); assert.doesNotMatch(d, /Release no data release yet/); assert.match(d, /Sampling: not quantified/);
});
test('QA: no visible "(opens another site)" is paired with a hidden duplicate in one link', () => {
  for (const r of ['/adapt/heat-warnings', '/adapt/cooling-centres', '/about/resources']) assert.doesNotMatch(doc(by(r)), /\(opens another site\)[^<]*<span class="visually-hidden"> \(opens another site\)/);
  assert.match(doc(by('/adapt/heat-warnings')), /<h2>Official heat guidance<\/h2>/);
});
test('F1-a and F2-a: README.md only inside a release folder; browser layer ids and URL layer selector disallow dots', async () => {
  assert.match(read('src/vite.config.mjs'), /name === 'README\.md' && releasesRoot && depth === 1/);
  const { loadRelease } = await import('../../src/data/release.js'); assert.equal(typeof loadRelease, 'function');
  assert.match(read('src/data/release.js'), /layers\\\/\(\[a-z0-9\]\[a-z0-9_-\]\{0,63\}\)/); assert.match(read('src/ui/url-state.js'), /LAYER_RE = \/\^\[a-z0-9\]\[a-z0-9_-\]\{0,63\}\$\//);
  const { parseState } = await import('../../src/ui/url-state.js'); assert.equal(parseState('?layer=a.b').layer, null); assert.equal(parseState('?layer=ab_c').layer, 'ab_c');
});

test('RC10 compare: [id] citations are links in the no-JavaScript table too', () => {
  const d = doc(by('/adapt/compare')); const noscript = d.slice(d.indexOf('<noscript>', d.indexOf('cmp-nojs') - 2000));
  assert.doesNotMatch(d.replace(/<a [^>]*>[^<]*<\/a>/g, ''), /\[[a-z0-9]+\d{4}[a-z0-9-]*\]/); assert.ok(noscript.includes('href="/evidence/'));
});
test('RC16: About before a release has no "no data release yet" inside a sentence', () => {
  const d = doc(by('/about')); const main = d.slice(d.indexOf('<main'), d.indexOf('</main>'));
  assert.doesNotMatch(main.replace(/<span class="t-secondary">\(no data release yet\)<\/span>/, ''), /no data release yet/);
  assert.match(main, /using the tract boundaries named in the release/); assert.match(main, /once a release exists/);
});
test('RC21: Atlas help matches privacy revision 4', () => {
  const d = doc(by('/atlas')); assert.match(d, /This site has no address or place search; do not type an address here\./); assert.doesNotMatch(d, /ever typed here or stored/);
});
test('RC1 evidence: "Not graded" is plain text with no bar and no framework label', () => {
  const ok = ctx.bib.find((r) => r['x-verified'] === 'crossref'); const d = doc(by(`/evidence/${ok.id}`));
  assert.match(d, /Certainty of evidence: Not graded/); assert.doesNotMatch(d, /certainty__bar|certainty__framework|GRADE-style/);
});
test('RC17: the Heat emergency block is hidden by script while the strip shows G2, so G2 is shown once', () => {
  assert.match(doc(by('/climate')), /<section id="heat-emergency"/); assert.match(read('src/client/home.js'), /heat-emergency[\s\S]{0,160}data-guidance=\\?"G2/);
});

test('chart a11y: no element without a role keeps an aria-label after tidy; the plot frame is hidden from assistive technology; both charts tidy', async () => {
  const { stripProhibitedAria } = await import('../../src/charts/plot.js');
  const mk = (tag, attrs) => ({ tag, attrs: { ...attrs }, hasAttribute(k) { return k in this.attrs; }, removeAttribute(k) { delete this.attrs[k]; } });
  const els = [mk('svg', { role: 'img', 'aria-label': 'Scatter' }), mk('rect', { 'aria-label': 'frame', 'aria-hidden': 'true' }), mk('g', { 'aria-label': 'dot' }), mk('circle', { 'aria-label': 'Tract 12086000107' }), mk('g', { 'aria-label': 'x-axis', role: 'presentation' })];
  const root = { querySelectorAll: () => els.filter((e) => 'aria-label' in e.attrs) };
  assert.equal(stripProhibitedAria(root), 3);
  for (const e of els) assert.ok(!('aria-label' in e.attrs) || 'role' in e.attrs, e.tag);
  assert.equal(els[0].attrs['aria-label'], 'Scatter'); // the chart itself keeps its name
  const src = read('src/charts/plot.js');
  assert.match(src, /Plot\.frame\(\{[^}]*ariaHidden: 'true'/); assert.equal((src.match(/stripProhibitedAria\(chart\)/g) || []).length, 2);
  assert.match(read('node_modules/@observablehq/plot/src/style.js'), /mark\.ariaHidden = string\(ariaHidden\)/); // installed Plot 0.6.17 supports the option
});
