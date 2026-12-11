// Unit tests for netlify/functions/_lib/alert-state.mjs (pure logic; no network, no mocks needed).
// Alert objects below are SYNTHETIC proxy bodies, shaped like alerts.mjs output.
// Includes drift tests: every fixed string, guidance line and link must appear verbatim in the right part of
// docs/research/heat-stress-step10-answers.md §1.2 (revision of 2026-12-11), and link URLs must match bibliography.json.
// Run: node --test tests/agents/public/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEXT, LINE, LINKS, GUIDANCE, STALE_AFTER_MINUTES, isStale, deriveDisplay, heatEventKind, isHeatEvent, formatTime } from '../../../netlify/functions/_lib/alert-state.mjs';
import { zoneLabel } from '../../../netlify/functions/_lib/nws-zones.mjs';

const DOC = readFileSync(new URL('../../../docs/research/heat-stress-step10-answers.md', import.meta.url), 'utf8');
const BIB = JSON.parse(readFileSync(new URL('../../../docs/research/bibliography.json', import.meta.url), 'utf8'));
const MODULE_SRC = readFileSync(new URL('../../../netlify/functions/_lib/alert-state.mjs', import.meta.url), 'utf8');
/** The §1.2 table row whose first cell is exactly `id` (e.g. 'N1', 'A1-w, A1-a, A1-x'). */
const row = (id) => {
  const r = DOC.split('\n').filter((l) => l.startsWith(`| ${id} |`));
  assert.equal(r.length, 1, `expected exactly one §1.2 row for ${id}`);
  return r[0];
};
/** The blockquote paragraph(s) of §1.2 that start with the given heading. */
const quote = (heading) => {
  const lines = DOC.split('\n');
  const i = lines.findIndex((l) => l.startsWith(`> **${heading}**`));
  assert.ok(i >= 0, `no blockquote headed ${heading}`);
  const out = [];
  for (let j = i; j < lines.length && lines[j].startsWith('>'); j++) out.push(lines[j]);
  return out;
};
const MIN = 60_000;
const FETCHED = '2026-07-15T18:00:00.000Z';            // 2:00 PM EDT
const T = Date.parse(FETCHED);

const alert = (over = {}) => ({
  id: 'urn:oid:mock.1', event: 'Heat Advisory', kind: 'advisory', known: true, sender_name: 'NWS Miami FL',
  sent: null, effective: null, onset: null, expires: '2026-07-15T23:00:00Z', ends: '2026-07-15T23:00:00Z',
  instruction: 'MOCK instruction.', official_url: 'https://api.weather.gov/alerts/urn:oid:mock.1', zones: ['FLZ074'], ...over,
});
const okBody = (alerts = [], zones = ['FLZ074']) => ({
  status: 'ok', fetched_at: FETCHED, stale_after_minutes: 15, alerts, zones: zones.map((id) => ({ id, label: zoneLabel(id) })),
});
const show = (args) => deriveDisplay({ online: true, lastGood: null, zoneLabel, ...args });

test('drift: every fixed string is verbatim in heat-stress-step10-answers.md', () => {
  for (const [k, v] of Object.entries(TEXT)) assert.ok(DOC.includes(v), `TEXT.${k} not found verbatim`);
  // templated lines: the fixed fragments around each placeholder
  const fragments = [
    ' for ', ', until ', '. Official National Weather Service alert, issued by ', '. Official NWS alert.',
    'message expires ', '; may be extended', 'No active NWS heat alert for ', ' as of ',
    "Can't check alerts now. The alert service did not respond. Last checked ", "; may be out of date.",
    "Can't check alerts now. You are offline. Last checked ", 'Alert status is from ', ', more than ',
    ' minutes ago. It may be out of date.', 'Alert shown was current at ', '. It may have changed or ended.',
    'Check again. The ', ' text above is the last NWS text we received.', 'The ', ' shown ended or expired at ',
    '. Check again for a new or extended alert.',
  ];
  for (const f of fragments) assert.ok(DOC.includes(f), `fragment not in doc: ${f}`);
  assert.equal(LINE.C1('X'), "Can't check alerts now. The alert service did not respond. Last checked X; may be out of date.");
  assert.equal(STALE_AFTER_MINUTES, 15);
  assert.ok(DOC.includes('**N = 15 minutes for alerts.**'));
});

test('drift: each fixed string sits in its own §1.2 row, quoted in full', () => {
  const inRow = (id, text) => assert.ok(row(id).includes(`"${text}"`), `"${text}" not quoted in row ${id}`);
  inRow('A1-w, A1-a, A1-x', TEXT.A1_FALLBACK);
  inRow('A1-o', TEXT.A1_O_NO_INSTRUCTION);
  inRow('N1', TEXT.N1_LINE2);
  inRow('C1', TEXT.C1_LINE2);
  inRow('C2', TEXT.C2_LINE2);
  inRow('C3', TEXT.C3_LINE1);
  inRow('C3', TEXT.C3_LINE2);
  inRow('T1', TEXT.T1_LINE2);
  inRow('S0', TEXT.S0_LINE1);
  inRow('S0', TEXT.S0_LINE2);
  // Observatory text is marked as such in the table (attribution rule).
  assert.ok(row('A1-w, A1-a, A1-x').includes('**Observatory text:**'));
  assert.ok(row('N1').includes('**Observatory text:**'));
});

test('drift: G1 and G2 match the §1.2 blockquotes verbatim (heading, every line, nothing extra)', () => {
  const g1 = quote(GUIDANCE.G1.heading);
  assert.deepEqual(g1.slice(1).map((l) => l.replace(/^> - /, '')), [...GUIDANCE.G1.items], 'G1 lines differ from §1.2');
  const g2 = quote(GUIDANCE.G2.heading);
  assert.equal(g2.length, 1);
  assert.equal(g2[0], `> **${GUIDANCE.G2.heading}** ${GUIDANCE.G2.text}`, 'G2 differs from §1.2');
  // RC6 / ruling Q4: both headings say the NWS wording was shortened and simplified.
  for (const g of [GUIDANCE.G1, GUIDANCE.G2]) assert.match(g.heading, /\(shortened; some words simplified\):$/);
  assert.equal(GUIDANCE.G1.source, 'nws-heat-during');
  assert.equal(GUIDANCE.G2.source, 'nws-heat-illness');
  assert.equal(GUIDANCE.G1.link, LINKS.heatDuring);
  assert.equal(GUIDANCE.G2.link, LINKS.heatIllness);
});

test('G2 sentence order (clinical condition): 911, then cooling, then fluids; nothing else in between', () => {
  const sentences = GUIDANCE.G2.text.split(/(?<=\.) /);
  const i911 = sentences.indexOf('Call 911 or get the person to a hospital immediately.');
  const iCool = sentences.indexOf('Move the person to a cooler place, preferably air-conditioned, and cool them with cool cloths.');
  const iFluids = sentences.indexOf('Do not give fluids to someone with heat stroke.');
  assert.ok(i911 >= 0 && iCool >= 0 && iFluids >= 0, 'G2 is missing the 911, cooling or fluids sentence');
  assert.equal(iCool, i911 + 1, 'the cooling sentence must come directly after the 911 sentence');
  assert.equal(iFluids, iCool + 1, 'the fluids sentence must come directly after the cooling sentence');
  assert.equal(iFluids, sentences.length - 1, 'the fluids sentence is the last sentence of G2');
});

test('RC6 attribution rule: no Observatory framing or sequencing words inside the NWS-attributed blocks', () => {
  const inside = [...GUIDANCE.G1.items, GUIDANCE.G2.text].join(' ');
  for (const w of [/while you wait/i, /\bbath\b/i, /drowning/i, /\bObservatory\b/, /\bthen\b/i, /\bafter that\b/i, /\buntil help\b/i]) {
    assert.ok(!w.test(inside), `guidance block contains ${w}`);
  }
});

test('drift: NWS links match §1.2 rows and bibliography.json', () => {
  const cite = (l) => `"${l.label}" (${l.href}, \`${l.source}\`)`;
  for (const l of [LINKS.heatDuring, LINKS.heatIllness]) {
    assert.ok(row('A1-w, A1-a, A1-x').includes(cite(l)), `fallback row lacks ${l.label}`);
    assert.ok(row('N1').includes(cite(l)), `N1 row lacks ${l.label}`);
  }
  assert.ok(row('N1').includes(cite(LINKS.heatSafety)));
  assert.ok(row('A1').includes(cite(LINKS.heatSafety)));
  assert.ok(row('A1').includes(`"${LINKS.readFullAlert}"`));
  for (const l of [LINKS.heatSafety, LINKS.heatDuring, LINKS.heatIllness]) {
    const src = BIB.find((b) => b.id === l.source);
    assert.ok(src, `bibliography has no ${l.source}`);
    assert.equal(src.URL, l.href, `${l.source}: href differs from bibliography URL`);
  }
  for (const id of ['C1', 'C2', 'C3']) assert.ok(row(id).includes('weather.gov (static link)'));
});

test('removed strings are gone: no NWS-attributed fallback, no generic 911 clause, no unsourced advice', () => {
  const exported = JSON.stringify({ TEXT, LINKS, GUIDANCE });
  for (const gone of [
    'Extremely dangerous heat', 'Dangerous heat is expected', 'Dangerous heat is possible', 'This is the time to prepare',
    'search summary', 'seems seriously ill', 'While you wait', 'rest in shade', 'Limit hard activity', 'NWS heat safety guidance',
  ]) {
    assert.ok(!exported.includes(gone), `exported strings still contain "${gone}"`);
    assert.ok(!MODULE_SRC.includes(gone), `alert-state.mjs still contains "${gone}"`);
  }
  for (const k of ['A1_W', 'A1_A', 'A1_X']) assert.ok(!(k in TEXT), `TEXT.${k} should be removed`);
  assert.ok(!('heatSafetyGuidance' in LINKS));
  // The display links are https on www.weather.gov only, and the module never fetches.
  for (const l of [LINKS.weatherGov, LINKS.heatSafety, LINKS.heatDuring, LINKS.heatIllness]) {
    assert.equal(new URL(l.href).origin, 'https://www.weather.gov');
  }
  assert.ok(!/\bfetch\s*\(/.test(MODULE_SRC));
});

test('event filter: any "heat" (case-insensitive); known names classified; others are "other"', () => {
  assert.ok(isHeatEvent('Extreme Heat Warning') && isHeatEvent('HEAT ADVISORY') && !isHeatEvent('Flood Warning') && !isHeatEvent(null));
  assert.equal(heatEventKind('Excessive Heat Warning'), 'warning');
  assert.equal(heatEventKind('Extreme Heat Warning'), 'warning');
  assert.equal(heatEventKind('Heat Advisory'), 'advisory');
  assert.equal(heatEventKind('Extreme Heat Watch'), 'watch');
  assert.equal(heatEventKind('Extreme Heat Emergency'), 'other');
});

test('time carries the America/New_York zone abbreviation', () => {
  assert.equal(formatTime(FETCHED), '2:00 PM EDT');
  assert.equal(formatTime('2026-12-11T19:05:00Z'), '2:05 PM EST');
});

test('stale rule: more than 15 min from fetched_at; bad or far-future fetched_at is stale', () => {
  assert.equal(isStale(FETCHED, T + 15 * MIN - 1), false);
  assert.equal(isStale(FETCHED, T + 15 * MIN), false);         // "more than N minutes"
  assert.equal(isStale(FETCHED, T + 15 * MIN + 1), true);
  assert.equal(isStale('garbage', T), true);
  assert.equal(isStale(null, T), true);
  assert.equal(isStale(FETCHED, T - 6 * MIN), true);           // fetched_at 6 min in the device's future
  assert.equal(isStale(FETCHED, T - 4 * MIN), false);
});

test('fresh none -> N1 with line 2 and named zone; all-zones wording for the default', () => {
  const d = show({ result: okBody(), nowMs: T + MIN });
  assert.equal(d.state, 'N1');
  assert.equal(d.entries[0].line1, 'No active NWS heat alert for Miami-Dade Metropolitan (FLZ074) as of 2:00 PM EDT.');
  assert.equal(d.entries[0].line2, TEXT.N1_LINE2);
  assert.deepEqual(d.entries[0].links, [LINKS.heatDuring, LINKS.heatIllness, LINKS.heatSafety]);
  assert.deepEqual(d.entries[0].guidance, [GUIDANCE.G1, GUIDANCE.G2]);
  assert.deepEqual(d.guidance, [GUIDANCE.G1, GUIDANCE.G2]);
  const all = show({ result: okBody([], ['FLZ067', 'FLZ074']), nowMs: T, allZones: true });
  assert.equal(all.entries[0].line1, 'No active NWS heat alert for the Miami-Dade, Broward or Palm Beach forecast zones as of 2:00 PM EDT.');
});

test('stale none -> T1, never N1', () => {
  const d = show({ result: okBody(), nowMs: T + 16 * MIN });
  assert.equal(d.state, 'T1');
  assert.equal(d.entries[0].line1, 'Alert status is from 2:00 PM EDT, more than 15 minutes ago. It may be out of date.');
  assert.equal(d.entries[0].line2, TEXT.T1_LINE2);
  assert.deepEqual(d.guidance, []);
});

test('fresh active -> A1 with NWS instruction verbatim; fallbacks by kind; A1-o for unknown heat names', () => {
  const d = show({ result: okBody([alert()]), nowMs: T + MIN });
  assert.equal(d.state, 'A1');
  assert.equal(d.entries[0].line1, 'Heat Advisory for Miami-Dade Metropolitan (FLZ074), until Jul 15, 7:00 PM EDT. Official National Weather Service alert, issued by NWS Miami FL.');
  assert.equal(d.entries[0].line2, 'MOCK instruction.');
  assert.deepEqual(d.entries[0].links.map((l) => l.label ?? l), ['Read the full NWS alert', LINKS.heatSafety.label]);
  assert.deepEqual(d.entries[0].guidance, []);
  assert.deepEqual(d.guidance, []);
  const fb = (kind, event) => show({ result: okBody([alert({ kind, event, instruction: null })]), nowMs: T });
  for (const [kind, event, id] of [['warning', 'Extreme Heat Warning', 'A1-w'], ['advisory', 'Heat Advisory', 'A1-a'], ['watch', 'Extreme Heat Watch', 'A1-x']]) {
    const r = fb(kind, event);
    const e = r.entries[0];
    assert.deepEqual([e.id, e.line2], [id, TEXT.A1_FALLBACK], `${kind}: one Observatory fallback`);
    assert.deepEqual(e.guidance, [GUIDANCE.G1, GUIDANCE.G2], `${kind}: G1 then G2`);
    assert.deepEqual(r.guidance, [GUIDANCE.G1, GUIDANCE.G2]);
    assert.deepEqual(e.links.slice(1), [LINKS.heatDuring, LINKS.heatIllness]);
    assert.equal(e.links[0].label, 'Read the full NWS alert');
  }
  const o = fb('other', 'Extreme Heat Emergency').entries[0];
  assert.equal(o.id, 'A1-o');
  assert.equal(o.line1, 'Extreme Heat Emergency for Miami-Dade Metropolitan (FLZ074), until Jul 15, 7:00 PM EDT. Official NWS alert.');
  assert.equal(o.line2, TEXT.A1_O_NO_INSTRUCTION);
  assert.deepEqual(o.guidance, []);
});

test('two fallback alerts: G1 and G2 once in display.guidance; G1 never without G2 in any state', () => {
  const two = show({ result: okBody([alert({ kind: 'warning', event: 'Extreme Heat Warning', instruction: null }), alert({ id: 'urn:oid:mock.2', instruction: null })]), nowMs: T });
  assert.equal(two.entries.length, 2);
  assert.deepEqual(two.guidance, [GUIDANCE.G1, GUIDANCE.G2]);
  const states = [
    two, show({ result: okBody(), nowMs: T }), show({ result: okBody([alert()]), nowMs: T }),
    show({ result: okBody([alert({ instruction: null })]), nowMs: T + 20 * MIN }), show({ result: null, nowMs: T }),
    show({ result: okBody(), nowMs: T + 16 * MIN }), show({ result: null, lastGood: okBody(), nowMs: T }),
  ];
  for (const d of states) {
    for (const g of [d.guidance, ...d.entries.map((e) => e.guidance)]) {
      const ids = g.map((x) => x.id);
      assert.ok(ids.length === 0 || (ids.length === 2 && ids[0] === 'G1' && ids[1] === 'G2'), `${d.state}: guidance ${ids}`);
    }
  }
});

test('ends null -> "message expires <expires>; may be extended"; two zones are both named', () => {
  const d = show({ result: okBody([alert({ ends: null, zones: ['FLZ074', 'FLZ173'] })]), nowMs: T });
  assert.match(d.entries[0].line1, /^Heat Advisory for Miami-Dade Metropolitan \(FLZ074\) and Miami-Dade Coastal \(FLZ173\), message expires Jul 15, 7:00 PM EDT; may be extended\. /);
});

test('stale active -> T2 keeps the alert text and adds the T2 line', () => {
  const d = show({ result: okBody([alert()]), nowMs: T + 20 * MIN });
  assert.equal(d.state, 'T2');
  const t2 = d.entries.find((e) => e.id === 'T2');
  assert.equal(t2.line1, 'Alert shown was current at 2:00 PM EDT. It may have changed or ended.');
  assert.equal(t2.line2, 'Check again. The Heat Advisory text above is the last NWS text we received.');
  assert.ok(d.entries.some((e) => e.id === 'A1'));
});

test('alert past its end -> T3 immediately even when fresh; never N1', () => {
  const ended = alert({ ends: '2026-07-15T18:05:00Z' });
  const d = show({ result: okBody([ended]), nowMs: T + 6 * MIN });
  assert.equal(d.state, 'T3');
  assert.equal(d.entries[0].line1, 'The Heat Advisory shown ended or expired at Jul 15, 2:05 PM EDT. Check again for a new or extended alert.');
  assert.ok(!d.entries.some((e) => e.id === 'N1'));
  const noEnds = show({ result: okBody([alert({ ends: null, expires: '2026-07-15T18:01:00Z' })]), nowMs: T + 2 * MIN });
  assert.equal(noEnds.state, 'T3');
});

test('cannot check: never reveals the old "none"; online C1, offline C2, never checked C3', () => {
  const lastGood = okBody();
  const c1 = show({ result: { status: 'cannot_check' }, lastGood, nowMs: T + MIN });
  assert.equal(c1.state, 'C1');
  assert.equal(c1.entries[0].line1, "Can't check alerts now. The alert service did not respond. Last checked 2:00 PM EDT; may be out of date.");
  assert.equal(c1.entries[0].line2, TEXT.C1_LINE2);
  const c2 = show({ result: null, lastGood, online: false, nowMs: T + MIN });
  assert.equal(c2.state, 'C2');
  assert.equal(c2.entries[0].line2, TEXT.C2_LINE2);
  const c3 = show({ result: null, lastGood: null, nowMs: T });
  assert.deepEqual([c3.state, c3.entries[0].line1, c3.entries[0].line2], ['C3', TEXT.C3_LINE1, TEXT.C3_LINE2]);
  for (const d of [c1, c2, c3]) {
    assert.ok(!JSON.stringify(d).includes('No active NWS heat alert'));
    assert.deepEqual(d.guidance, []);
    assert.deepEqual(d.entries[0].links, [LINKS.weatherGov]);
  }
});

test('cannot check after an active alert whose end is still ahead -> T2 (alert does not vanish)', () => {
  const d = show({ result: null, lastGood: okBody([alert()]), nowMs: T + 2 * MIN });
  assert.equal(d.state, 'T2');
  assert.ok(d.entries.some((e) => e.line1.startsWith('Heat Advisory for')));
});

test('a malformed proxy body is treated as cannot-check, not as none', () => {
  for (const result of [{}, { status: 'ok' }, { status: 'ok', alerts: 'none' }, { status: 'weird', alerts: [] }]) {
    const d = show({ result, lastGood: null, nowMs: T });
    assert.equal(d.state, 'C3');
  }
});
