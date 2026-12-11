import test from 'node:test';
import assert from 'node:assert/strict';
import { html, esc, raw, safeUrl, doiUrl, extLink } from '../../src/ui/html.js';
import * as C from '../../src/ui/components.js';
import { layout } from '../../src/ui/layout.js';
import { parseState, buildQuery, isGeoid } from '../../src/ui/url-state.js';

const HOSTILE = '<img src=x onerror=alert(1)>"\'`&<script>alert(1)</script>';

test('html`` escapes every interpolated string and passes SafeHtml through', () => {
  const s = String(html`<p>${HOSTILE}</p>`);
  assert.ok(!s.includes('<img') && !s.includes('<script'));
  assert.ok(s.includes('&lt;img'));
  assert.equal(String(html`<b>${html`<i>${'<'}</i>`}</b>`), '<b><i>&lt;</i></b>');
  assert.equal(String(html`${[1, '<', null, false]}`), '1&lt;');
});
test('esc handles all five dangerous characters plus backtick', () => assert.equal(esc(`<>&"'\``), '&lt;&gt;&amp;&quot;&#39;&#96;'));
test('safeUrl allows https, http, site paths only', () => {
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', '//evil.example/x', '\\\\evil', 'vbscript:x', ' JaVaScRiPt:x', 'https://a b']) assert.equal(safeUrl(bad), '#', bad);
  assert.equal(safeUrl('/atlas'), '/atlas'); assert.equal(safeUrl('https://doi.org/10.1/x'), 'https://doi.org/10.1/x');
});
test('doiUrl only builds from a registry-shaped DOI', () => {
  assert.equal(doiUrl('10.1257/pol.20190414'), 'https://doi.org/10.1257/pol.20190414');
  assert.equal(doiUrl('javascript:alert(1)'), null); assert.equal(doiUrl('10.1/x'), null);
  assert.ok(!String(doiUrl('10.1234/a#b?c')).includes('#'));
});
test('external links get rel=noopener noreferrer and an "opens another site" label', () => {
  const s = String(extLink('https://example.org/', 'Example'));
  assert.match(s, /rel="noopener noreferrer"/); assert.match(s, /opens another site/);
  assert.match(String(extLink('javascript:x', 'bad')), /href="#"/);
});
test('data-type chip: exactly eight types, unknown throws', () => {
  assert.equal(Object.keys(C.DATA_TYPES).length, 8);
  for (const k of Object.keys(C.DATA_TYPES)) assert.match(String(C.chip(k)), new RegExp(C.DATA_TYPES[k]));
  assert.throws(() => C.chip('nws-alert')); assert.throws(() => C.chip('heatrisk'));
});
test('certainty badge says "Certainty of evidence" and never the retired words', () => {
  for (const g of C.GRADES) { const s = String(C.certainty(g)); assert.match(s, /Certainty of evidence: /); assert.doesNotMatch(s, /Evidence grade|Quality|Strength|Confidence/); }
  assert.throws(() => C.certainty('Certain'));
  assert.match(String(C.certainty('Low', 'tree cover cools')), /Certainty of evidence: Low that tree cover cools/);
});
test('measured tag is Measured or Modelled only', () => { assert.throws(() => C.measuredTag('Mixed')); assert.match(String(C.measuredTag('Modelled', 'Phoenix')), /Modelled: Phoenix/); });
test('caveat strip has no dismiss control and is never a banner', () => {
  const s = String(C.caveatStrip('Surface, not air temperature.'));
  assert.doesNotMatch(s, /banner|button|close/i); assert.match(s, /role="note"/);
});
test('five-label strip requires all five labels', () => {
  const ok = { metric: 'm', dataType: 'forecast', place: 'p', time: 't', uncertainty: 'not quantified' };
  assert.match(String(C.fiveLabel(ok)), /Uncertainty/);
  for (const k of Object.keys(ok)) assert.throws(() => C.fiveLabel({ ...ok, [k]: '' }), new RegExp(k));
});
test('LST value card: two uncertainty statements, no plus-minus, fixed caution line, label LST', () => {
  const s = String(C.numberCard({ metric: 'Land surface temperature (LST)', value: 34.1, unit: '°C', dataType: 'satellite-retrieval', place: 'Tract X; area mean; not population-weighted', time: 'summer 2024, late morning', kind: 'lst', nDates: 7, source: 'Landsat', release: '2026.12.1' }));
  assert.match(s, /Sampling uncertainty not quantified \(7 clear-sky dates\)/);
  assert.match(s, /Retrieval accuracy: RMSE about 2\.2-2\.3 K/); assert.match(s, /Surface, not air temperature\. Not a statement about any resident\./);
  assert.doesNotMatch(s, /±/);
  const iv = String(C.numberCard({ metric: 'LST', value: 30, unit: '°C', dataType: 'satellite-retrieval', place: 'p', time: 't', kind: 'lst', sampling: { low: 29, high: 31, n: 9 }, source: 's' }));
  assert.match(iv, /29 to 31 °C: 95% scene-bootstrap interval over 9 clear-sky dates \(sampling only\)/);
  assert.match(iv, /aria-label="from 29 to 31 degrees Celsius, 95 percent scene-bootstrap interval, sampling only"/);
});
test('number card escapes hostile text and shows suppressed as a word, not a number', () => {
  const s = String(C.numberCard({ metric: HOSTILE, value: 1, unit: 'u', dataType: 'forecast', place: HOSTILE, time: 't', source: HOSTILE }));
  assert.ok(!s.includes('<img') && !s.includes('<script'));
  assert.match(String(C.numberCard({ metric: 'm', value: 5, unit: 'u', dataType: 'forecast', place: 'p', time: 't', source: 's', state: 'Suppressed' })), /Suppressed/);
});
test('data table: sort button only where allowed; noted column is plain text with aria-describedby, never aria-disabled', () => {
  const s = String(C.dataTable({ id: 't', caption: 'c', rowHeader: 'a', columns: [{ key: 'a', label: 'Tract', sortable: true }, { key: 'v', label: 'Value', note: 'Sorting is not offered for this layer: one summer of satellite data is not enough to put tracts in order.' }], rows: [{ a: '1', v: HOSTILE }] }));
  assert.match(s, /data-sort="a"/); assert.doesNotMatch(s, /data-sort="v"/); assert.doesNotMatch(s, /aria-disabled/);
  assert.match(s, /aria-describedby="t-note-v"/); assert.ok(!s.includes('<img'));
});
test('pager text is exact and Previous is disabled on page one', () => {
  const s = String(C.pager({ page: 1, pageSize: 50, total: 120 }));
  assert.match(s, /Showing rows 1 to 50 of 120/); assert.match(s, /data-page="0" disabled/); assert.doesNotMatch(s, /Next page<\/button>.*disabled/s);
});
test('legend: no colour names, every data state always listed, patterns by text', () => {
  const s = String(C.legendCard({ id: 'l', layerName: 'LST', dataType: 'satellite-retrieval', ramp: 'ember', classes: ['a', 'b', 'c', 'd', 'e'], unit: '°C', rangeText: 'low to high', breaksNote: 'Fixed breaks, °C', isLst: true, canShowStates: true, source: 's', date: 'd', aboutHref: '/atlas/layers/lst/' }));
  for (const t of ['Dots: estimate unreliable, use with caution', 'Hatch: suppressed, insufficient data', 'No data', 'Includes suppressed and unreliable areas', 'Fixed breaks, °C', 'Surface, not air temperature']) assert.ok(s.includes(t), t);
  assert.match(s, /aria-expanded="false"/); assert.match(s, /hidden/); assert.doesNotMatch(s, /\b(red|orange|grey|gray|green|blue)\b/i);
});
test('state card: error uses role=alert; unpublished carries the heading', () => {
  assert.match(String(C.stateCard('error', 'h', 'b')), /role="alert"/);
  assert.match(String(C.stateCard('unpublished', 'Not yet published, and why', 'b')), /Not yet published, and why/);
});
test('layout: one h1, skip link, live regions at load, 13 footer links, title pattern, Help in the top bar', () => {
  const d = layout({ route: '/atlas/table', name: 'Atlas table', section: 'Atlas', body: html`<p>x</p>`, cssHrefs: [], scriptSrc: 'x.js' });
  assert.equal((d.match(/<h1/g) || []).length, 1);
  assert.match(d, /<title>Atlas table - Atlas - Climate Resilience Observatory<\/title>/);
  assert.match(d, /class="skip-link" href="#main"/); assert.match(d, /id="live-polite"/); assert.match(d, /id="live-assertive"/);
  const foot = d.slice(d.indexOf('aria-label="Footer"'), d.indexOf('</footer>'));
  assert.equal((foot.match(/<li>/g) || []).length, 13);
  assert.match(d, /id="help-link"/); assert.doesNotMatch(d, /role="banner"/); assert.match(d, /<html lang="en">/);
});
test('layout escapes a hostile page name in title and h1', () => {
  const d = layout({ route: '/x', name: HOSTILE, body: html``, cssHrefs: [], scriptSrc: 'x.js' });
  assert.ok(!d.includes('<img') && !d.includes('<script>alert'));
});
test('url state: only public selectors, unknown values dropped, round trip', () => {
  const s = parseState('?layer=lst&county=12086&ids=a,b,../x,c,d&page=3&evil=1&legend=open');
  assert.deepEqual([s.layer, s.county, s.ids, s.page, s.legend], ['lst', '12086', ['a', 'b', 'c'], 3, true]);
  assert.equal(parseState('?layer=<script>&county=99').layer, null); assert.equal(parseState('?county=99').county, null);
  assert.equal(buildQuery({ layer: 'lst', county: '12011' }), '?layer=lst&county=12011'); assert.equal(buildQuery({}), '');
  assert.ok(isGeoid('12086000107') && !isGeoid('12999000107') && !isGeoid('1208600010'));
});
