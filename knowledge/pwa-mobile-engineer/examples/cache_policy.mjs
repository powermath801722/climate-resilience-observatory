// Service-worker caching policy as a pure, testable function, plus the offline release label.
//
// Worked example for knowledge/pwa-mobile-engineer (step 8). Node 22, no dependencies, no network.
// Run from the repo root:  node knowledge/pwa-mobile-engineer/examples/cache_policy.mjs
//
// The real sw.js would call decide(request) inside its fetch handler. Keeping the decision pure lets CI test the rule
// that matters most: authenticated or agent responses are NEVER written to Cache Storage.
//
// Sources: MDN "Caching" guide (fetched 2026-12-10): cache first for precached shell, stale-while-revalidate,
// network first, network only; POST never cached; delete old caches on activate.
// Project rules: deployment-architecture.md section 4; pwa-development skill steps 2-4; data-quality-and-provenance.md
// section 5 (freshness limits: alerts 15 min, forecast 6 h).
// ALL URLs AND DATES BELOW ARE ILLUSTRATIVE.

const ORIGIN = 'https://observatory.example';
const SUPABASE = 'https://project-ref.supabase.co'; // placeholder host
const SHELL = new Set(['/', '/map', '/evidence', '/methods', '/offline', '/app.js', '/app.css', '/manifest.webmanifest']);

export function decide(req) {
  const url = new URL(req.url, ORIGIN);
  const h = Object.fromEntries(Object.entries(req.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  // 1. Hard exclusions first: nothing below may ever be stored.
  if (req.method !== 'GET') return { strategy: 'network-only', store: false, why: 'non-GET (MDN: POST never cached)' };
  if (h.authorization) return { strategy: 'network-only', store: false, why: 'Authorization header present' };
  // Caution: in browsers "Cookie" is normally not exposed on Request.headers, so a real SW probably cannot see it
  // (not verified in this research). The origin and route rules below are the guard that must hold on their own.
  if (h.cookie) return { strategy: 'network-only', store: false, why: 'cookie present (possible session)' };
  if (url.origin === SUPABASE) return { strategy: 'network-only', store: false, why: 'Supabase Auth/REST: never cache' };
  if (url.origin !== ORIGIN) return { strategy: 'passthrough', store: false, why: 'third-party origin: not handled' };
  if (url.pathname.startsWith('/agents') || url.pathname.startsWith('/admin'))
    return { strategy: 'network-only', store: false, why: 'authenticated route' };
  if (h.range) return { strategy: 'network-only', store: false, why: 'Range request (PMTiles): partial responses not cached until researched' };
  // 2. Live public data via our caching function: network-only in the SW; the function caches server-side.
  if (url.pathname.startsWith('/api/'))
    return { strategy: 'network-only', store: false, why: '/api/* may carry agent output or live alerts' };
  // 3. Versioned data release: immutable per version, so cache first under a per-version cache name.
  const rel = url.pathname.match(/^\/data\/releases\/([^/]+)\//);
  if (rel && rel[1] !== 'CURRENT') return { strategy: 'cache-first', store: true, cache: `release-${rel[1]}`, why: 'immutable release file' };
  if (url.pathname === '/data/releases/CURRENT') return { strategy: 'network-first', store: true, cache: 'release-pointer', why: 'pointer to current release' };
  // 4. App shell: precached at install, cache first.
  if (SHELL.has(url.pathname)) return { strategy: 'cache-first', store: true, cache: 'shell-<build>', why: 'precached app shell' };
  return { strategy: 'network-first', store: false, why: 'default: do not grow the cache with unknown URLs' };
}

export function offlineLabel({ online, release, builtAt, now, layer }) {
  if (online) return null;
  const ageDays = Math.floor((Date.parse(now) - Date.parse(builtAt)) / 86400000);
  if (layer?.live) {
    // Live layers (alerts, forecasts) are never shown from cache as current (pwa-development skill step 4).
    return `Offline. ${layer.name} needs a connection and is not shown. Last checked ${layer.lastChecked}.`;
  }
  return `Offline. Showing saved data release ${release}, built ${builtAt.slice(0, 10)} (${ageDays} days ago). `
       + 'Newer data may exist.';
}

// ---- Tests -------------------------------------------------------------------------------------------------
const cases = [
  [{ url: '/map', method: 'GET' }, 'cache-first', true],
  [{ url: '/data/releases/2026.12.1/tracts.geojson', method: 'GET' }, 'cache-first', true],
  [{ url: '/data/releases/2026.12.1/manifest.json', method: 'GET' }, 'cache-first', true],
  [{ url: '/data/releases/CURRENT', method: 'GET' }, 'network-first', true],
  [{ url: '/api/alerts?zone=FLZ173', method: 'GET' }, 'network-only', false],
  [{ url: '/api/agents/jobs/42', method: 'GET', headers: { Authorization: 'Bearer <redacted>' } }, 'network-only', false],
  [{ url: '/agents', method: 'GET' }, 'network-only', false],
  [{ url: `${SUPABASE}/auth/v1/token`, method: 'POST' }, 'network-only', false],
  [{ url: `${SUPABASE}/rest/v1/projects?select=*`, method: 'GET' }, 'network-only', false],
  [{ url: '/map', method: 'GET', headers: { Cookie: 'sb-session=<redacted>' } }, 'network-only', false],
  [{ url: '/data/releases/2026.12.1/tracts.pmtiles', method: 'GET', headers: { Range: 'bytes=0-16383' } }, 'network-only', false],
  [{ url: '/api/proposals', method: 'POST' }, 'network-only', false],
  [{ url: 'https://unpkg.com/x.js', method: 'GET' }, 'passthrough', false],
];
let fails = 0;
for (const [req, strat, store] of cases) {
  const d = decide(req);
  const ok = d.strategy === strat && d.store === store;
  if (!ok) fails += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${req.method.padEnd(4)} ${req.url.padEnd(48)} -> ${d.strategy.padEnd(13)} store=${String(d.store).padEnd(5)} (${d.why})`);
}
// Invariant: no request carrying credentials is ever stored.
const credentialed = cases.filter(([r]) => r.headers && (r.headers.Authorization || r.headers.Cookie));
const invariant = credentialed.every(([r]) => decide(r).store === false);
console.log(`\nINVARIANT credentialed requests never stored: ${invariant ? 'PASS' : 'FAIL'} (${credentialed.length} cases)`);
console.log(`${cases.length - fails}/${cases.length} routing cases passed`);

console.log('\n--- offline labels (illustrative dates) ---');
console.log(offlineLabel({ online: false, release: '2026.12.1', builtAt: '2026-12-01T04:10:00Z', now: '2026-12-10T15:00:00Z' }));
console.log(offlineLabel({ online: false, release: '2026.12.1', builtAt: '2026-12-01T04:10:00Z', now: '2026-12-10T15:00:00Z',
  layer: { live: true, name: 'NWS heat alerts', lastChecked: '2026-12-10 09:58 local' } }));
console.log(String(offlineLabel({ online: true })));
process.exitCode = fails || !invariant ? 1 : 0;
