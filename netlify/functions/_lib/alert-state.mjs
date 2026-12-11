// Heat-alert strip: exact strings, event classification, the stale rule and the display-state classifier.
// No imports, no I/O, no environment reads: usable by the `public` alerts function and by the front end.
//
// Source of every string: docs/research/heat-stress-step10-answers.md §1.2 (table A1..S0, guidance blocks G1 and G2,
// revision of 2026-12-11 after content audit C10) and §1.3 item 4 (N1 for all pilot zones). Stale rule: same file §1.4
// (N = 15 minutes, age from the proxy's `fetched_at`, T3 regardless of age).
// tests/agents/public/alert-state.test.mjs checks every fixed string, guidance line, link label and link URL below
// verbatim against that file, and each link URL against docs/research/bibliography.json (drift test).
//
// Attribution rule (§1.2): text under a "From NWS guidance" heading (G1, G2) and the NWS `instruction` are NWS wording.
// Every other fixed string here is Observatory text and must never be shown as an NWS quotation.
//
// Placeholders: <zone> = zoneLabel(...) e.g. "Miami-Dade Metropolitan (FLZ074)"; <time> carries the time zone and is
// shown in America/New_York. The owner has not yet approved N = 15 (heat-stress §3 "Decisions"); it is a constant here.

export const STALE_AFTER_MINUTES = 15;
const STALE_AFTER_MS = STALE_AFTER_MINUTES * 60 * 1000;
/** A fetched_at further than this in the future (device clock wrong) is treated as stale: fail toward "check again". */
const FUTURE_SKEW_MS = 5 * 60 * 1000;

// Display links only. Nothing in this module fetches; the browser opens these as ordinary external links.
// `source` is the bibliography id; the drift test checks href against bibliography.json for that id.
export const LINKS = Object.freeze({
  // "weather.gov (static link)" in the table (C1, C2, C3, S0). The exact landing URL is an assumption (site root).
  weatherGov: Object.freeze({ label: 'weather.gov', href: 'https://www.weather.gov/' }),
  heatSafety: Object.freeze({ label: 'NWS: Heat Safety Tips and Resources', href: 'https://www.weather.gov/safety/heat', source: 'nws-heat-safety' }),
  heatDuring: Object.freeze({ label: 'NWS: During a Heat Wave', href: 'https://www.weather.gov/safety/heat-during', source: 'nws-heat-during' }),
  heatIllness: Object.freeze({ label: 'NWS: Heat Cramps, Exhaustion, Stroke', href: 'https://www.weather.gov/safety/heat-illness', source: 'nws-heat-illness' }),
  readFullAlert: 'Read the full NWS alert',
  checkAgain: 'Check again',
});

// Fixed (non-templated) text, verbatim from the table. All of it is Observatory text except where noted.
export const TEXT = Object.freeze({
  // One fallback for A1-w, A1-a and A1-x (by design; the event name is already in line 1). Followed by G1 and G2.
  A1_FALLBACK: 'No instructions came with this alert. Open the full NWS alert for what to do.',
  A1_O_NO_INSTRUCTION: 'Open the official alert for what to do.',
  // Followed by G1 and G2. Keep this line visible even if the front end collapses G1/G2 behind a disclosure.
  N1_LINE2: 'No alert does not mean safe. Heat can harm people before an alert is issued, and an alert covers a whole forecast zone, not your street or home.',
  C1_LINE2: 'This is not a sign of no alert. Check weather.gov for current heat alerts.',
  C2_LINE2: 'This is not a sign of no alert. Check weather.gov for current heat alerts when you are online.',
  C3_LINE1: "Can't check alerts now.",
  C3_LINE2: 'Check weather.gov for current heat alerts.',
  T1_LINE2: 'Check again. Until then, treat it as unknown. No alert does not mean safe.',
  S0_LINE1: 'Official heat alerts: check weather.gov.',
  S0_LINE2: 'We cannot show alerts right now. Not seeing an alert here does not mean it is safe.',
  N1_ALL_ZONES: 'the Miami-Dade, Broward or Palm Beach forecast zones',
});

// Guidance blocks (§1.2 "G1 and G2"). NWS wording, shortened, each rendered as its own element with its heading
// (attribution) and its link. Used by N1 and by the A1-w/A1-a/A1-x fallback, always G1 then G2, never G1 without G2
// (G1's drinking line must not appear without G2's "Do not give fluids"). Guidance, not evidence that it reduces harm.
const G1 = Object.freeze({
  id: 'G1',
  heading: 'From NWS guidance, "During a Heat Wave" (shortened; some words simplified):',
  items: Object.freeze([
    'Reduce, eliminate or reschedule strenuous activities until the coolest time of the day.',
    "Drink plenty of water, non-alcoholic and decaffeinated fluids, even if you don't feel thirsty. If you are on a fluid-restrictive diet or have a problem with fluid retention, ask a doctor before drinking more.",
    'Use air conditioners or spend time in air-conditioned locations such as malls and libraries.',
    'Check on older, sick, or frail people who may need help responding to the heat.',
  ]),
  text: null,
  source: 'nws-heat-during',
  link: LINKS.heatDuring,
});
// G2 as in §1.2 after auditor re-check RC6 / ruling Q4 (2026-12-11): order is 911 sentence, then cooling sentence, then
// fluids sentence; "or bath" is cut; the earlier waiting-for-help lead-in was removed. Attribution rule: inside a "From NWS guidance" block
// only cuts and simplified words are allowed, never Observatory words (framing, sequencing, reasons). Change it only
// with a revised §1.2.
const G2 = Object.freeze({
  id: 'G2',
  heading: 'From NWS guidance, "Heat Cramps, Exhaustion, Stroke" (shortened; some words simplified):',
  items: null,
  text: 'Heat stroke is a severe medical emergency. Signs include confusion, slurred speech, fainting or loss of consciousness, and hot, red, dry or damp skin. Call 911 or get the person to a hospital immediately. Move the person to a cooler place, preferably air-conditioned, and cool them with cool cloths. Do not give fluids to someone with heat stroke.',
  source: 'nws-heat-illness',
  link: LINKS.heatIllness,
});
export const GUIDANCE = Object.freeze({ G1, G2 });
const GUIDANCE_BLOCKS = Object.freeze([G1, G2]);

// Templated lines. Each returns the exact table text with placeholders filled.
export const LINE = Object.freeze({
  A1: (event, zone, untilClause, sender) => `${event} for ${zone}, ${untilClause}. Official National Weather Service alert, issued by ${sender}.`,
  A1_O: (event, zone, untilClause) => `${event} for ${zone}, ${untilClause}. Official NWS alert.`,
  // §1.2 note: "If `ends` is null, show "message expires <expires>; may be extended" instead of "until"".
  UNTIL: (ends) => `until ${ends}`,
  EXPIRES: (expires) => `message expires ${expires}; may be extended`,
  N1: (zone, time) => `No active NWS heat alert for ${zone} as of ${time}.`,
  C1: (time) => `Can't check alerts now. The alert service did not respond. Last checked ${time}; may be out of date.`,
  C2: (time) => `Can't check alerts now. You are offline. Last checked ${time}; may be out of date.`,
  T1: (time, n) => `Alert status is from ${time}, more than ${n} minutes ago. It may be out of date.`,
  T2: (time) => `Alert shown was current at ${time}. It may have changed or ended.`,
  T2_LINE2: (event) => `Check again. The ${event} text above is the last NWS text we received.`,
  T3: (event, ends) => `The ${event} shown ended or expired at ${ends}. Check again for a new or extended alert.`,
});

// ---------------------------------------------------------------------------------------------------------------------
// Event classification. §1.2 "Event filter": any event containing "heat" (case-insensitive); known names get a fallback;
// any other "heat" name is A1-o and is logged so a future rename can never silently produce N1.
const KNOWN_EVENTS = Object.freeze({
  'excessive heat warning': 'warning',
  'extreme heat warning': 'warning',
  'heat advisory': 'advisory',
  'excessive heat watch': 'watch',
  'extreme heat watch': 'watch',
});

export function isHeatEvent(event) {
  return typeof event === 'string' && /heat/i.test(event);
}

/** 'warning' | 'advisory' | 'watch' | 'other' (other = contains "heat" but not a known name). */
export function heatEventKind(event) {
  return KNOWN_EVENTS[String(event).trim().toLowerCase()] ?? 'other';
}

// ---------------------------------------------------------------------------------------------------------------------
// Time formatting: America/New_York with the zone abbreviation ("2:05 PM EST"). ICU may insert U+202F before AM/PM;
// it is normalised to a plain space. Date is added for alert end times (layout and wording of dates: Wren decides).
const fmtTime = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
const fmtDateTime = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
const clean = (s) => s.replace(/[  ]/g, ' ');
export const formatTime = (iso) => clean(fmtTime.format(new Date(iso)));
export const formatDateTime = (iso) => clean(fmtDateTime.format(new Date(iso)));

function joinLabels(labels) {
  if (labels.length <= 1) return labels[0] ?? '';
  return `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`;
}

// ---------------------------------------------------------------------------------------------------------------------
/**
 * Stale rule (§1.4): stale when now - fetched_at is MORE than 15 minutes. fetched_at is the proxy's upstream fetch time.
 * Unparseable fetched_at, or one more than 5 minutes in the future, counts as stale (fail toward "check again").
 */
export function isStale(fetchedAt, nowMs) {
  const t = typeof fetchedAt === 'string' ? Date.parse(fetchedAt) : NaN;
  if (!Number.isFinite(t) || !Number.isFinite(nowMs)) return true;
  if (t - nowMs > FUTURE_SKEW_MS) return true;
  return nowMs - t > STALE_AFTER_MS;
}

/** End of an alert for T3: `ends` when present, else `expires`. */
function endOf(alert) {
  return alert.ends ?? alert.expires;
}

function hasEnded(alert, nowMs) {
  const t = Date.parse(endOf(alert));
  return Number.isFinite(t) && t <= nowMs;
}

function untilClause(alert) {
  return alert.ends ? LINE.UNTIL(formatDateTime(alert.ends)) : LINE.EXPIRES(formatDateTime(alert.expires));
}

function activeEntry(alert, zoneLabelFn) {
  const zone = joinLabels(alert.zones.map(zoneLabelFn));
  const link = { label: LINKS.readFullAlert, href: alert.official_url ?? null };
  if (alert.kind === 'other') {
    return entry('A1-o', LINE.A1_O(alert.event, zone, untilClause(alert)), alert.instruction || TEXT.A1_O_NO_INSTRUCTION, [link]);
  }
  const line1 = LINE.A1(alert.event, zone, untilClause(alert), alert.sender_name);
  if (alert.instruction) return entry('A1', line1, alert.instruction, [link, LINKS.heatSafety]);
  // A1-w / A1-a / A1-x: one Observatory fallback for all three kinds (§1.2), then G1 and G2. The ids stay distinct so
  // tests and logs show which product had no instruction.
  const id = { warning: 'A1-w', advisory: 'A1-a', watch: 'A1-x' }[alert.kind];
  return entry(id, line1, TEXT.A1_FALLBACK, [link, LINKS.heatDuring, LINKS.heatIllness], GUIDANCE_BLOCKS);
}

/**
 * Decide what the strip shows. Pure; the caller supplies the clock and connectivity.
 * @param {object} a
 * @param {object|null} a.result   latest proxy body ({status:'ok'|'cannot_check', ...}) or null if the request failed
 * @param {object|null} a.lastGood last body with status 'ok' seen in THIS page session (memory only, never the SW cache)
 * @param {boolean} a.online       navigator.onLine or equivalent
 * @param {number} a.nowMs         Date.now()
 * @param {boolean} [a.allZones]   true when the request covered all ten pilot zones (Climate > Now default)
 * @param {(id:string)=>string} a.zoneLabel
 * @returns {{ state: string,
 *             entries: Array<{id:string,line1:string,line2:string|null,links:Array,guidance:Array}>,
 *             guidance: Array }}
 *   `entries[i].guidance` lists the blocks that row calls for; `guidance` is the de-duplicated union in G1, G2 order, so
 *   the front end can render the blocks once below all entries (layout: ux-designer). Never render G1 without G2.
 */
export function deriveDisplay({ result, lastGood, online, nowMs, allZones = false, zoneLabel }) {
  const ok = result && result.status === 'ok' && Array.isArray(result.alerts) ? result : null;

  if (!ok) {
    // Cannot check. Never reveal an old "none" (§1.2 notes). An old active alert whose end is still in the future stays
    // visible as T2 so that an alert does not disappear because the network failed.
    const prev = lastGood && lastGood.status === 'ok' && Array.isArray(lastGood.alerts) ? lastGood : null;
    const stillActive = prev ? prev.alerts.filter((x) => !hasEnded(x, nowMs)) : [];
    if (stillActive.length) return staleActive(stillActive, prev.fetched_at, zoneLabel);
    if (!prev) return one('C3', TEXT.C3_LINE1, TEXT.C3_LINE2, [LINKS.weatherGov]);
    const t = formatTime(prev.fetched_at);
    return online
      ? one('C1', LINE.C1(t), TEXT.C1_LINE2, [LINKS.weatherGov])
      : one('C2', LINE.C2(t), TEXT.C2_LINE2, [LINKS.weatherGov]);
  }

  const ended = ok.alerts.filter((x) => hasEnded(x, nowMs));
  const current = ok.alerts.filter((x) => !hasEnded(x, nowMs));
  const stale = isStale(ok.fetched_at, nowMs);

  // T3 applies immediately regardless of age, and never converts to N1.
  const endedEntries = ended.map((x) => entry('T3', LINE.T3(x.event, formatDateTime(endOf(x))), null, [LINKS.checkAgain]));

  if (current.length === 0 && ended.length > 0) return display('T3', endedEntries);

  if (stale) {
    if (current.length) {
      const s = staleActive(current, ok.fetched_at, zoneLabel);
      return display('T2', [...s.entries, ...endedEntries]);
    }
    return one('T1', LINE.T1(formatTime(ok.fetched_at), STALE_AFTER_MINUTES), TEXT.T1_LINE2, [LINKS.checkAgain]);
  }

  if (current.length === 0) {
    const zone = allZones ? TEXT.N1_ALL_ZONES : joinLabels((ok.zones ?? []).map((z) => zoneLabel(z.id ?? z)));
    return one('N1', LINE.N1(zone, formatTime(ok.fetched_at)), TEXT.N1_LINE2,
      [LINKS.heatDuring, LINKS.heatIllness, LINKS.heatSafety], GUIDANCE_BLOCKS);
  }
  return display('A1', [...current.map((x) => activeEntry(x, zoneLabel)), ...endedEntries]);
}

function staleActive(alerts, fetchedAt, zoneLabelFn) {
  const events = joinLabels([...new Set(alerts.map((x) => x.event))]);
  return display('T2', [
    ...alerts.map((x) => activeEntry(x, zoneLabelFn)),
    entry('T2', LINE.T2(formatTime(fetchedAt)), LINE.T2_LINE2(events), [LINKS.checkAgain]),
  ]);
}

/** @typedef {typeof G1 | typeof G2} GuidanceBlock */

/**
 * @param {string} id
 * @param {string} line1
 * @param {string|null} line2
 * @param {ReadonlyArray<any>} links
 * @param {ReadonlyArray<GuidanceBlock>} [guidance]
 */
function entry(id, line1, line2, links, guidance = []) {
  return { id, line1, line2, links, guidance };
}

function display(state, entries) {
  const used = new Set(entries.flatMap((e) => e.guidance));
  return { state, entries, guidance: GUIDANCE_BLOCKS.filter((g) => used.has(g)) };
}

/**
 * @param {string} id
 * @param {string} line1
 * @param {string|null} line2
 * @param {ReadonlyArray<any>} links
 * @param {ReadonlyArray<GuidanceBlock>} [guidance]
 */
function one(id, line1, line2, links, guidance = []) {
  return display(id, [entry(id, line1, line2, links, guidance)]);
}
