// GET /api/alerts  -  NWS active heat alerts for the three pilot counties' forecast zones.
// Scope `public` (kill-switch decision Amendment A1; ADR-0017 item 4; Vera S6). Anonymous by design.
//
// Rules this file keeps (each has a test in tests/agents/public/):
// - Upstream host fixed in code (api.weather.gov); the URL is a constant; nothing from the request reaches it.
// - Only query parameter: `zones` = comma-separated subset of the ten pilot FLZ ids, uppercase, no duplicates. Anything
//   else (unknown parameter, `point`, lowercase, repeats, other ids, extra characters) -> 400 before any upstream call.
// - Upstream headers are built from scratch (User-Agent, Accept); request headers, cookies and tokens are never
//   forwarded. Redirects are refused. Timeout 8 s. Body capped at 2 MB.
// - Upstream failure of ANY kind (network, timeout, non-200, non-JSON, wrong shape, a heat alert that fails validation)
//   -> 502 {status:"cannot_check"} with no `alerts` key. Never an empty list, never "none".
// - Response carries only the fields the strip needs, and `fetched_at` = time of the upstream fetch (heat-stress §1.2,
//   §1.4), which the client uses for the 15-minute stale rule.
// - Reads exactly one environment variable, NWS_USER_AGENT (a generic client name with a contact placeholder; no
//   personal data). Imports no secret client, no Supabase, no Anthropic, no GitHub. No database write.
// - Kill switch: does NOT read AGENTS_ENABLED (public scope keeps the heat-alert feed up during an agent incident).
//
// UNVERIFIED (Netlify docs host unreachable this session; shape taken from knowledge/netlify-engineer/docs/01 and
// docs/architecture/platform-limits.md, read 2026-12-10 by others): `config.path`, `config.rateLimit` field names
// (windowSize, windowLimit, aggregateBy), and that extra named exports (killSwitch, createHandler) are allowed beside
// the default export. The limit values (30 per 60 s per IP+domain) are a proposal for netlify-engineer (Nico).

import { PILOT_ZONES, PILOT_ZONE_IDS, UPSTREAM_ZONE_QUERY_IDS, zoneLabel } from './_lib/nws-zones.mjs';
import { isHeatEvent, heatEventKind, STALE_AFTER_MINUTES } from './_lib/alert-state.mjs';

export const killSwitch = 'public';

export const config = {
  path: '/api/alerts',   // sole route definition (security review B2): no _redirects rule; must equal PUBLIC_ROUTES.alerts
  rateLimit: {
    windowSize: 60,
    windowLimit: 30,
    aggregateBy: ['ip', 'domain'],
  },
};

const UPSTREAM_URL = `https://api.weather.gov/alerts/active?zone=${UPSTREAM_ZONE_QUERY_IDS.join(',')}`;
export const UPSTREAM = Object.freeze({ url: UPSTREAM_URL, host: 'api.weather.gov' });

const DEFAULT_USER_AGENT = 'climate-observatory-heat-alerts/0.1 (contact: placeholder)';
const TIMEOUT_MS = 8000;
const CACHE_TTL_MS = 60_000;        // alerts 60 s (ADR-0017 item 4; api-inventory.md §3, a recommendation, not measured)
const FAILURE_TTL_MS = 15_000;      // brief negative cache so a down upstream is not hammered (credits, TM-J8)
const MAX_BODY_BYTES = 2_000_000;
const MAX_QUERY_LENGTH = 100;

const ZONES_PARAM = /^FLZ\d{3}(?:,FLZ\d{3}){0,9}$/;
const ALERT_URN = /^urn:oid:[0-9A-Za-z.]{1,200}$/;
const UGC = /^[A-Z]{2}[CZ]\d{3}$/;
const ISO_TS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

class UpstreamError extends Error {}

const baseHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
};

function json(status, body, cacheControl, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...baseHeaders, 'Cache-Control': cacheControl, ...extra } });
}

const badRequest = () => json(400, { error: 'bad_request' }, 'no-store');

/** Returns the validated list of requested FLZ ids, or null if the query is not acceptable. */
export function parseZones(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (url.search.length > MAX_QUERY_LENGTH) return null;
  const keys = [...url.searchParams.keys()];
  if (keys.some((k) => k !== 'zones')) return null;
  const values = url.searchParams.getAll('zones');
  if (values.length === 0) return [...PILOT_ZONE_IDS];
  if (values.length > 1) return null;
  const v = values[0];
  if (!ZONES_PARAM.test(v)) return null;
  const ids = v.split(',');
  if (new Set(ids).size !== ids.length) return null;
  if (!ids.every((id) => Object.hasOwn(PILOT_ZONES, id))) return null;
  return ids;
}

function userAgent(raw) {
  if (typeof raw !== 'string') return DEFAULT_USER_AGENT;
  const v = raw.trim();
  return v.length > 0 && v.length <= 200 && /^[\x20-\x7e]+$/.test(v) ? v : DEFAULT_USER_AGENT;
}

const isTs = (v) => typeof v === 'string' && ISO_TS.test(v) && Number.isFinite(Date.parse(v));
const optTs = (v) => v === null || v === undefined || isTs(v);
const str = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;

/** Validate one heat feature strictly; throws UpstreamError (-> cannot_check) rather than dropping a heat alert. */
function toHeatAlert(p) {
  const ugc = p.geocode?.UGC;
  const ok =
    str(p.id, 220) && ALERT_URN.test(p.id) &&
    str(p.event, 100) &&
    str(p.senderName, 200) &&
    isTs(p.expires) && optTs(p.ends) && optTs(p.sent) && optTs(p.effective) && optTs(p.onset) &&
    (p.instruction === null || p.instruction === undefined || (typeof p.instruction === 'string' && p.instruction.length <= 10_000)) &&
    Array.isArray(ugc) && ugc.length > 0 && ugc.length <= 500 && ugc.every((u) => typeof u === 'string' && UGC.test(u));
  if (!ok) throw new UpstreamError('heat alert failed validation');
  const kind = heatEventKind(p.event);
  return {
    id: p.id,
    event: p.event.replace(CONTROL, ''),
    kind,
    known: kind !== 'other',
    sender_name: p.senderName.replace(CONTROL, ''),
    sent: p.sent ?? null,
    effective: p.effective ?? null,
    onset: p.onset ?? null,
    expires: p.expires,
    ends: p.ends ?? null,
    instruction: typeof p.instruction === 'string' && p.instruction.trim() ? p.instruction.replace(CONTROL, '') : null,
    // API record of the alert, built from the validated URN only (never a URL taken from upstream). Whether a
    // human-readable product page exists at a stable URL is unverified; the front end owner decides the link target.
    official_url: `https://api.weather.gov/alerts/${p.id}`,
    ugc: [...ugc],
  };
}

async function readCapped(res) {
  const declared = Number(res.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) throw new UpstreamError('body too large');
  const text = await res.text();
  if (text.length > MAX_BODY_BYTES) throw new UpstreamError('body too large');
  return text;
}

/**
 * Factory so tests can inject fetch, clock and env reader. The default export uses the real ones.
 * @param {{fetchImpl?: Function, now?: () => number, readUserAgent?: () => any, timeoutMs?: number, log?: (m:string)=>void}} deps
 */
export function createHandler(deps = {}) {
  const fetchImpl = deps.fetchImpl ?? ((...a) => globalThis.fetch(...a));
  const now = deps.now ?? (() => Date.now());
  const readUserAgent = deps.readUserAgent ?? (() => process.env.NWS_USER_AGENT);
  const timeoutMs = deps.timeoutMs ?? TIMEOUT_MS;
  const log = deps.log ?? ((m) => console.warn(m));

  let cache = null;      // { atMs, fetchedAt, alerts } | { atMs, failed: true }
  let inflight = null;

  async function fetchUpstream() {
    const startedMs = now();
    let res;
    try {
      res = await fetchImpl(UPSTREAM_URL, {
        method: 'GET',
        headers: { 'User-Agent': userAgent(readUserAgent()), Accept: 'application/geo+json' },
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (e) {
      throw new UpstreamError(e?.name === 'TimeoutError' || e?.name === 'AbortError' ? 'timeout' : 'network');
    }
    if (!res || res.status !== 200) throw new UpstreamError(`status ${res?.status}`);
    const ctype = res.headers.get('content-type') ?? '';
    if (!/json/i.test(ctype)) throw new UpstreamError('not json');
    let body;
    try {
      body = JSON.parse(await readCapped(res));
    } catch (e) {
      throw e instanceof UpstreamError ? e : new UpstreamError('bad json');
    }
    if (!body || typeof body !== 'object' || !Array.isArray(body.features)) throw new UpstreamError('no features');
    if (body.type !== undefined && body.type !== 'FeatureCollection') throw new UpstreamError('not a FeatureCollection');
    const alerts = [];
    for (const f of body.features) {
      const p = f?.properties;
      if (!p || typeof p !== 'object' || typeof p.event !== 'string') throw new UpstreamError('feature without event');
      if (!isHeatEvent(p.event)) continue;
      const a = toHeatAlert(p);
      if (!a.known) log(`nws-alerts: unknown heat event name "${a.event.slice(0, 100)}" shown as A1-o`);
      alerts.push(a);
    }
    return { atMs: startedMs, fetchedAt: new Date(startedMs).toISOString(), alerts };
  }

  async function getAlerts() {
    const t = now();
    if (cache && !cache.failed && t - cache.atMs < CACHE_TTL_MS) return cache;
    if (cache && cache.failed && t - cache.atMs < FAILURE_TTL_MS) throw new UpstreamError('recent failure');
    if (!inflight) {
      inflight = fetchUpstream()
        .then((r) => (cache = r))
        .catch((e) => {
          cache = { atMs: now(), failed: true };
          throw e;
        })
        .finally(() => {
          inflight = null;
        });
    }
    return inflight;
  }

  return async function handler(req) {
    if (req.method !== 'GET') return json(405, { error: 'method_not_allowed' }, 'no-store', { Allow: 'GET' });
    const zones = parseZones(req.url);
    if (!zones) return badRequest();

    let data;
    try {
      data = await getAlerts();
    } catch (e) {
      log(`nws-alerts: upstream unavailable (${e instanceof UpstreamError ? e.message : 'error'})`);
      return json(
        502,
        { status: 'cannot_check', state: 'C1', fetched_at: null, stale_after_minutes: STALE_AFTER_MINUTES },
        'no-store',
      );
    }

    const wanted = new Set(zones);
    const counties = new Set(zones.map((z) => PILOT_ZONES[z].county));
    const alerts = [];
    for (const a of data.alerts) {
      const ugc = new Set(a.ugc);
      if (!a.ugc.some((u) => wanted.has(u) || counties.has(u))) continue;
      const matched = zones.filter((z) => ugc.has(z) || ugc.has(PILOT_ZONES[z].county));
      const { ugc: _drop, ...rest } = a;
      alerts.push({ ...rest, zones: matched });
    }

    return json(
      200,
      {
        status: 'ok',
        state: alerts.length ? 'A1' : 'N1',
        fetched_at: data.fetchedAt,
        stale_after_minutes: STALE_AFTER_MINUTES,
        all_pilot_zones: zones.length === PILOT_ZONE_IDS.length,
        zones: zones.map((id) => ({ id, label: zoneLabel(id) })),
        alerts,
      },
      'public, max-age=60',
    );
  };
}

export default createHandler();
