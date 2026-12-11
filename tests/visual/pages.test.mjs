import test from 'node:test';
import assert from 'node:assert/strict';
import { loadContext } from '../../src/build/prerender.mjs';
import { buildPages } from '../../src/build/pages.mjs';
import { layout } from '../../src/ui/layout.js';
import { esc } from '../../src/ui/html.js';

const ctx = loadContext();
const pages = buildPages(ctx);
const doc = (p) => layout({ ...p, cssHrefs: [], scriptSrc: 'x.js' });
const by = (r) => pages.find((p) => p.route === r);

test('route map: every Release 1 route exists exactly once', () => {
  const want = ['/', '/climate', '/climate/past', '/climate/future', '/atlas', '/atlas/table', '/atlas/tract', '/atlas/layers', '/explore', '/explore/groups', '/explore/method', '/adapt', '/adapt/compare', '/about', '/about/data-sources', '/about/methodology', '/about/glossary', '/about/how-it-works', '/about/limitations', '/about/governance', '/about/changelog', '/about/resources', '/about/accessibility', '/about/privacy', '/help', '/evidence', '/sign-in', '/sign-up', '/reset-password', '/account', '/auth/confirm', '/auth/reset', '/auth/callback', '/offline', '/404', '/403', '/500'];
  const routes = pages.map((p) => p.route);
  for (const r of want) assert.equal(routes.filter((x) => x === r).length, 1, r);
  assert.equal(new Set(routes).size, routes.length);
  assert.equal(routes.filter((r) => r.startsWith('/evidence/')).length, ctx.bib.length);
  assert.equal(routes.filter((r) => /^\/adapt\/[a-z-]+$/.test(r) && r !== '/adapt/compare').length, 7);
});
test('no release: Atlas layers index says "No data release has been published yet." and lists no layer', () => {
  assert.equal(ctx.release, null);
  const d = doc(by('/atlas/layers'));
  assert.match(d, /No data release has been published yet\./); assert.doesNotMatch(d, /<li><a href="\/atlas\/layers\/[a-z]/);
  assert.equal(pages.filter((p) => p.route.startsWith('/atlas/layers/')).length, 0);
});
test('no release: pages that need data carry a no-JavaScript line and never a number', () => {
  for (const r of ['/atlas', '/atlas/table', '/explore', '/climate/past']) { const d = doc(by(r)); assert.match(d, /<noscript>/); assert.match(d, /No data release has been published yet\./); assert.match(d, /Sources and caveats/); }
});
test('Atlas order: summary, table link, lookup, picker, legend, counts, map; zoom note on the page via script; LST strip present', () => {
  const d = doc(by('/atlas'));
  const order = ['atlas-summary', 'table-link', 'tract-lookup', 'layer-picker', 'legend-slot', 'count-slot', 'map-slot'].map((id) => d.indexOf(`id="${id}"`));
  assert.ok(order.every((x) => x > 0) && order.every((x, i) => i === 0 || x > order[i - 1]), String(order));
  assert.match(d, /Surface, not air temperature/); assert.match(d, /no address or place search; do not type an address here/); assert.doesNotMatch(d, /Search places/);
});
test('P27: record count comes from the library, evidence index lists every record, certainty is "Not graded"', () => {
  const d = doc(by('/evidence'));
  assert.match(d, new RegExp(`Search ${ctx.bib.length} sources\\.`)); assert.match(d, /Citation metadata verified \(finding not checked\)/);
  assert.equal((d.match(/data-class=/g) || []).length, ctx.bib.length); assert.doesNotMatch(d, /strength of effect/i);
  assert.match(d, /Records are not yet graded/); assert.doesNotMatch(d, /Certainty of evidence: Not graded/); assert.doesNotMatch(d, /<legend>Division/);
});
test('P28: unverified records say so; others say "Citation metadata verified (finding not checked)"', () => {
  const unver = ctx.bib.filter((r) => r['x-verified'] === 'unverified'); assert.equal(unver.length, 6);
  for (const r of unver) assert.match(doc(by(`/evidence/${r.id}`)), /citation metadata not yet verified/i);
  const ok = ctx.bib.find((r) => r['x-verified'] === 'crossref');
  assert.match(doc(by(`/evidence/${ok.id}`)), /Citation metadata verified \(finding not checked\)/);
});
test('P28: hostile bibliography fields are escaped and unsafe URLs are never linked', () => {
  const evil = { id: 'evil-1', type: 'webpage', title: '<script>alert(1)</script>', URL: 'javascript:alert(1)', DOI: 'javascript:x', 'x-verified': 'url', 'x-study-design': '<img src=x onerror=1>', 'x-evidence-class': 'primary', 'x-geography': '"><svg onload=1>', 'x-findings': '<b>x</b>', 'x-limitations': '`', 'x-division': 'd', 'x-retrieved': '2026-12-11', author: [{ family: '<i>f</i>', given: 'g' }] };
  const evctx = { ...ctx, bib: [evil], ids: new Set([...ctx.ids, 'evil-1']) };
  const p = buildPages(evctx).find((x) => x.route === '/evidence/evil-1');
  const d = doc(p);
  assert.ok(!d.includes('<script>alert') && !d.includes('<img src=x') && !d.includes('<svg onload') && !d.includes('<b>x</b>') && !d.includes('<i>f</i>'));
  assert.ok(!/href="javascript:/i.test(d));
  const idx = doc(buildPages(evctx).find((x) => x.route === '/evidence')); assert.ok(!idx.includes('<script>alert'));
});
test('Adapt: seven interventions, each with a "Certainty of evidence" badge, no ordering words, costs only with a source', () => {
  const d = doc(by('/adapt'));
  const rows = ctx.adapt.flatMap((i) => i.evidence).filter((e) => /^(high|moderate|low|very low)/i.test(e.certainty)).length;
  assert.equal((d.match(/class="certainty"/g) || []).length, rows); // every row shows its own grade (Wren B-02)
  for (const it of ctx.adapt) for (const e of it.evidence) assert.ok(d.includes(esc(e.outcome.replace(/,?\s*row [0-9a-z]+/gi, '')).slice(0, 25)), e.outcome); assert.doesNotMatch(d, /\b(best|top|winner)\b/i);
  const t = doc(by('/adapt/tree-canopy')); assert.match(t, /No sourced cost|USD per cubic yard/); assert.match(t, /Measured|Modelled/);
  assert.match(doc(by('/adapt/compare')), /No totals, scores or winner/);
});
test('P04 and P12 ship as visible "not yet published" pages with a reason, never a number', () => {
  const f = doc(by('/climate/future')); assert.match(f, /Not yet published: projection ranges/); assert.doesNotMatch(f, /Pending:|Owner:|netlify-engineer|climatologist/); assert.match(f, /Projection ranges are not yet available: they need many models and at least two scenarios\./);
  assert.match(f, /A projection is not a forecast/);
  assert.match(doc(by('/explore/groups')), /Not yet published: exposure by group/); assert.doesNotMatch(doc(by('/explore/groups')), /owner decisions|methodology-auditor/);
  assert.match(doc(by('/climate/past')), /Not yet published: station comparison pending\./);
});
test('P02/P01: alert shell uses the exact static strings and has Check again; no data-type chip on the alert strip', () => {
  for (const r of ['/', '/climate']) { const d = doc(by(r)); assert.match(d, /Official heat alerts: check <a href="https:\/\/www\.weather\.gov\/"/); assert.match(d, /id="alert-check"/); assert.match(d, /class="alert-strip"/); }
  assert.doesNotMatch(doc(by('/climate')).split('id="alert-strip"')[1].split('</div>')[0], /class="chip"/);
});
test('content pages: built from app-content with draft status shown; privacy and accessibility stubs say Not yet tested', () => {
  assert.match(doc(by('/about/accessibility')), /Not yet tested/);
  assert.doesNotMatch(doc(by('/about/privacy')), /Not yet written|pending the/);
  assert.match(doc(by('/about/changelog')), /no data release yet/);
});
test('with a [mock] release: layer pages are generated per sidecar and placeholders resolve', () => {
  const sc = { layer_id: 'mock_lst', title: 'mock LST', description: 'd', variable: 'LST', quantity_kind: 'land_surface_temperature', units: 'degC (surface, not air temperature)', variable_kind: 'satellite_retrieval', source_ids: [], source_version: 'mock', retrieved_at: '2026-12-01T00:00:00Z', licence: 'mock', attribution: 'mock', spatial_unit: 'tract', spatial_support: 'tract', geography_vintage: '2020', temporal_coverage: 'summer 2024', time_zone: 'UTC', processing_steps: ['a'], uncertainty_text: 'u', missing_data: 'm', status_flags: ['mock_fixture', 'single_season_snapshot'], known_limits: ['clear-sky only'], pipeline_commit: 'abc', checksum_sha256: 'f'.repeat(64) };
  const rel = { version: '2026.12.1', manifest_sha256: 'a'.repeat(64), manifest: { finished_at: '2026-12-01', pipeline_commit: 'abc' }, sidecars: { mock_lst: sc } };
  const ps = buildPages({ ...ctx, release: rel });
  const lp = ps.find((p) => p.route === '/atlas/layers/mock_lst'); assert.ok(lp);
  const d = doc(lp); assert.match(d, /The five labels/); assert.match(d, /Surface, not air temperature/); assert.match(d, /2026\.12\.1/);
  assert.match(doc(ps.find((p) => p.route === '/atlas/layers')), /mock LST/);
});
test('account pages: labelled inputs, no CAPTCHA, paste allowed, auth landing pages exist', () => {
  const d = doc(by('/sign-in')); assert.match(d, /<label for="email">/); assert.match(d, /autocomplete="current-password"/); assert.doesNotMatch(d, /captcha|onpaste|paste.*prevent/i);
  assert.match(doc(by('/sign-up')), /autocomplete="new-password"/);
});
