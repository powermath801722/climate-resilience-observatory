import test from 'node:test';
import assert from 'node:assert/strict';
import { layerMeta, breaksFor, classIndex, classLabels, tractRows, counts, sortPolicy, sortRows, pageRows, tableCells, buildCsv, csvEscape, validBreaks } from '../../src/data/layers.js';
import { classifyFlags, tableText, ariaText, countLine, LEGEND_TEXT, SHARED, STATE_NAMES } from '../../src/data/data-states.js';
import { alertDisplay, alertHtml, TEXT, LINE, LINKS, GUIDANCE } from '../../src/ui/alert-view.js';
import { pearson, associationText } from '../../src/data/stats.js';

const lstSc = { title: 'mock LST', quantity_kind: 'land_surface_temperature', units: 'degC (surface, not air temperature)', variable_kind: 'satellite_retrieval', status_flags: ['single_season_snapshot'], display_breaks: [30, 33, 36, 39], display_breaks_basis: 'Provisional summer midday breaks (mock).', temporal_coverage: 'summer 2024', source_version: 'mock' };
const meta = layerMeta('mock_lst', lstSc);
const layer = { metrics: [
  { geoid: '12011000100', metric: 'lst_mean_degC', value: 34.5, flags: [] },
  { geoid: '12086000107', metric: 'lst_mean_degC', value: 29.9, flags: [] },
  { geoid: '12086000108', metric: 'lst_mean_degC', value: null, flags: ['suppressed_insufficient_data'] },
  { geoid: '12099000200', metric: 'lst_mean_degC', value: 31, flags: ['cloud_contaminated'] },
  { geoid: '12099000300', metric: 'lst_mean_degC', value: null, flags: ['outside_coverage'] },
  { geoid: '12099000400', metric: 'lst_mean_degC', value: 38, flags: ['unreliable'] },
] };

test('LST ramp is ember; breaks come only from the sidecar display_breaks, never quantiles or a default', () => {
  assert.equal(meta.ramp, 'ember'); assert.ok(meta.isSnapshot);
  const b = breaksFor(meta);
  assert.deepEqual(b.breaks, [30, 33, 36, 39]); assert.match(b.note, /^Fixed breaks, degC/); assert.match(b.note, /Provisional summer midday breaks/); assert.equal(b.kind, 'fixed');
  // a layer with no declared breaks (LST or percent) has none: table only, no summer default, no equal-interval fallback
  for (const sc of [{ ...lstSc, display_breaks: undefined }, { ...lstSc, quantity_kind: 'share', units: '%', display_breaks: undefined }, { ...lstSc, display_breaks: [1, 2, 3] }, { ...lstSc, display_breaks: [3, 2, 1, 0] }, { ...lstSc, display_breaks: [1, 2, 3, 'x'] }]) assert.equal(breaksFor(layerMeta('x', sc)), null);
  const none = tractRows(layer, layerMeta('x', { ...lstSc, display_breaks: undefined }), 'lst_mean_degC', null);
  assert.equal(none.breaks, null); assert.ok(none.rows.every((r) => r.cls === null)); assert.equal(none.rows.length, 6);
  assert.equal(validBreaks([20, 40, 60, 80]).length, 4);
});
test('class index and labels use closed-below ranges', () => {
  assert.equal(classIndex(29.99, [30, 33, 36, 39]), 0); assert.equal(classIndex(30, [30, 33, 36, 39]), 1); assert.equal(classIndex(41, [30, 33, 36, 39]), 4);
  assert.deepEqual(classLabels([30, 33], '°C'), ['Under 30 °C', '30 to under 33 °C', '33 °C and above']);
  assert.deepEqual(classLabels([0.5, 1], 'x'), ['Under 0.5 x', '0.5 to under 1.0 x', '1.0 x and above']);
});
test('rows: default order is tract id; states from flags; suppressed and no-data carry no value', () => {
  const r = tractRows(layer, meta, 'lst_mean_degC', null);
  assert.deepEqual(r.rows.map((x) => x.geoid), [...r.rows.map((x) => x.geoid)].sort());
  const by = Object.fromEntries(r.rows.map((x) => [x.geoid, x]));
  assert.equal(by['12086000108'].state, 'Suppressed'); assert.equal(by['12086000108'].value, null);
  assert.equal(by['12099000300'].state, 'No data'); assert.equal(by['12099000200'].state, 'Flagged data'); assert.equal(by['12099000400'].state, 'Use with caution');
  assert.equal(by['12011000100'].cls, 2); assert.equal(by['12086000107'].cls, 0);
  assert.equal(tractRows(layer, meta, 'lst_mean_degC', '12099').rows.length, 3);
});
test('counts follow layer and place filter and use the 1.3 state names', () => {
  const c = counts(tractRows(layer, meta, 'lst_mean_degC', null).rows);
  assert.deepEqual(c, { total: 6, suppressed: 1, flagged: 1, caution: 1, noData: 1 });
  assert.equal(countLine('All counties', c), 'All counties: 1 tracts suppressed, 1 flagged, 1 use with caution, 1 no data, 6 tracts in total.');
  assert.equal(countLine('Broward', { total: 4, suppressed: 0, flagged: 0, caution: 0, noData: 0 }), 'Broward: all 4 tracts have values and no flags.');
});
test('sort policy: LST value is never sortable, snapshot note is the ruling text; no rank column anywhere', () => {
  const p = sortPolicy(meta); assert.deepEqual(p.sortable, ['geoid', 'county']);
  assert.equal(p.valueNote, 'Sorting is not offered for this layer: one summer of satellite data is not enough to put tracts in order.');
  assert.equal(sortPolicy(layerMeta('x', { ...lstSc, status_flags: [] })).valueNote, SHARED.lstSortNoteGate);
  const rows = tractRows(layer, meta, 'lst_mean_degC', null).rows;
  assert.deepEqual(sortRows(rows, 'value', 'ascending').map((r) => r.geoid), sortRows(rows, 'geoid', 'ascending').map((r) => r.geoid)); // a "value" request falls back to tract id
  const csv = buildCsv(meta, 'lst_mean_degC', rows, '2026.12.1', 'All counties');
  assert.doesNotMatch(csv, /\brank\b/i); assert.match(csv, /surface, not air temperature/i); assert.match(csv, /^# /);
});
test('pagination: 50 per page, clamps, rows stay whole', () => {
  const rows = Array.from({ length: 120 }, (_, i) => i);
  assert.equal(pageRows(rows, 1).rows.length, 50); assert.equal(pageRows(rows, 3).rows.length, 20); assert.equal(pageRows(rows, 99).page, 3); assert.equal(pageRows([], 1).total, 0);
});
test('table cells: suppressed value cell says Suppressed, never blank or zero', () => {
  const c = tableCells(tractRows(layer, meta, 'lst_mean_degC', null).rows.find((r) => r.state === 'Suppressed'), meta);
  assert.equal(c.value, 'Suppressed'); assert.match(c.state, /^Suppressed/); assert.equal(c.moe, 'not quantified');
});
test('csv: formula injection guarded, quotes escaped', () => { assert.equal(csvEscape('=1+1'), "'=1+1"); assert.equal(csvEscape('a,"b"'), '"a,""b"""'); });
test('data states: names, flags, legend and aria text', () => {
  assert.deepEqual(STATE_NAMES, ['Normal', 'Use with caution', 'Suppressed', 'Flagged data', 'No data', 'Water']);
  assert.equal(classifyFlags(['small_population']), 'Flagged data'); assert.equal(classifyFlags([]), 'Normal');
  assert.equal(LEGEND_TEXT.Suppressed, 'Hatch: suppressed, insufficient data'); assert.equal(LEGEND_TEXT['Use with caution'], 'Dots: estimate unreliable, use with caution');
  assert.equal(tableText('No data').state, 'No data: outside coverage');
  assert.equal(ariaText('No data', { tract: 'T1' }), 'T1, no data, outside coverage, not a measured zero');
});
const NOW = Date.parse('2026-07-01T16:00:00Z');
const ok = (alerts, extra = {}) => ({ status: 'ok', fetched_at: '2026-07-01T15:55:00Z', stale_after_minutes: 15, all_pilot_zones: true, zones: [{ id: 'FLZ074', label: 'Miami-Dade Metropolitan (FLZ074)' }], alerts, ...extra });
const heat = { event: 'Heat Advisory', kind: 'advisory', known: true, sender_name: 'NWS Miami FL', ends: '2026-07-01T23:00:00Z', expires: '2026-07-01T23:00:00Z', zones: ['FLZ074'], instruction: 'Drink water.', official_url: 'https://api.weather.gov/alerts/urn:oid:1' };
const view = (o) => alertDisplay({ lastGood: null, online: true, nowMs: NOW, ...o });
test('alert strings come from the shared module (no copy that can drift)', () => {
  assert.equal(TEXT.S0_LINE1, 'Official heat alerts: check weather.gov.'); assert.match(TEXT.N1_LINE2, /^No alert does not mean safe\./);
  assert.doesNotMatch(TEXT.N1_LINE2, /Limit hard activity|drink water|911/i);
  assert.equal(LINE.C2('9:00 AM'), "Can't check alerts now. You are offline. Last checked 9:00 AM; may be out of date.");
  assert.equal(TEXT.C3_LINE1, "Can't check alerts now.");
});
test('[mock] alert view: active alert with instruction is A1; none is N1 with G1 then G2; links shown once', () => {
  const a = view({ result: ok([heat]) }); assert.equal(a.state, 'A1'); assert.match(a.entries[0].line1, /^Heat Advisory for Miami-Dade Metropolitan \(FLZ074\), until .*Official National Weather Service alert, issued by NWS Miami FL\.$/);
  const n = view({ result: ok([]) }); assert.equal(n.state, 'N1');
  assert.deepEqual(n.guidance.map((g) => g.id), ['G1', 'G2']);
  const h = String(alertHtml(n));
  assert.ok(h.indexOf('During a Heat Wave') < h.indexOf('Heat Cramps, Exhaustion, Stroke'));
  assert.match(h, /Do not give fluids to someone with heat stroke\./); assert.match(h, /Call 911 or get the person to a hospital immediately\./);
  assert.equal((h.match(/weather\.gov\/safety\/heat-during/g) || []).length, 1); assert.equal((h.match(/weather\.gov\/safety\/heat-illness/g) || []).length, 1);
  assert.match(h, /weather\.gov\/safety\/heat"/); assert.doesNotMatch(h, /not evidence that following it reduces harm|use the button/);
});
test('[mock] alert view: advisory without instruction gets the fallback plus G1 and G2, never G1 alone', () => {
  const a = view({ result: ok([{ ...heat, instruction: null }]) }); assert.equal(a.entries[0].id, 'A1-a'); assert.equal(a.entries[0].line2, TEXT.A1_FALLBACK);
  assert.deepEqual(a.guidance.map((g) => g.id), ['G1', 'G2']);
});
test('[mock] alert view: failures never say none; unexpired alert survives a failed refresh; expired is T3; stale none is T1; unknown heat name is A1-o', () => {
  assert.equal(view({ result: null }).state, 'C3');
  const c1 = view({ result: null, lastGood: ok([]) }); assert.equal(c1.state, 'C1'); assert.doesNotMatch(JSON.stringify(c1), /No active NWS/);
  assert.equal(view({ result: null, online: false, lastGood: ok([]) }).state, 'C2');
  assert.ok(view({ result: null, lastGood: ok([heat]) }).entries.some((e) => e.id === 'T2'));
  const expired = { ...heat, ends: '2026-07-01T10:00:00Z', expires: '2026-07-01T10:00:00Z' };
  assert.equal(view({ result: ok([expired]) }).state, 'T3');
  assert.equal(view({ result: ok([], { fetched_at: '2026-07-01T14:00:00Z' }) }).state, 'T1');
  const o = view({ result: ok([{ ...heat, event: 'Extreme Heat Statement', kind: 'other', known: false, instruction: null }]) });
  assert.equal(o.entries[0].id, 'A1-o'); assert.equal(o.entries[0].line2, TEXT.A1_O_NO_INSTRUCTION);
});
test('alert links and guidance exist in the module and point at weather.gov over https', () => {
  for (const l of [LINKS.heatSafety, LINKS.heatDuring, LINKS.heatIllness]) assert.match(l.href, /^https:\/\/www\.weather\.gov\/safety\//);
  assert.deepEqual(Object.keys(GUIDANCE), ['G1', 'G2']);
});
test('stats: association wording has no causal or effect words and labels the interval naive', () => {
  const xs = Array.from({ length: 30 }, (_, i) => i), ys = xs.map((x) => 2 * x + (x % 3));
  const s = pearson(xs, ys); assert.ok(s.r > 0.99 && s.low <= s.r && s.high >= s.r);
  const t = associationText('A', 'B', s); assert.match(t, /naive 95% interval/); assert.doesNotMatch(t, /\b(effect|impact|because|due to|driven)\b/i);
  assert.equal(pearson([1, 2], [1, 2]), null); assert.match(associationText('A', 'B', null), /Too few tracts/);
});
