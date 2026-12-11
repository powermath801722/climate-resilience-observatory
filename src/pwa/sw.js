/* Service worker. Deployed at the site root (/sw.js) together with policy.js (build copies both; see README.md).
   __BUILD_ID__ and __PRECACHE__ are replaced at build time. Never caches authenticated, Supabase, /api or agent traffic. */
importScripts('/pwa/policy.js');
/* global PwaPolicy */
const BUILD = '__BUILD_ID__';
const BUILD_PRECACHE = []; // __PRECACHE__: build replaces [] with the hashed asset and route list
const PRECACHE = ['/offline.html', '/offline.css', '/offline.js', '/manifest.webmanifest'].concat(BUILD_PRECACHE);
const CTX = { origin: self.location.origin, supabaseOrigin: null, build: BUILD };
let firstInstall = false;

self.addEventListener('install', (event) => {
  // Atomic: if any item fails, install fails and the old worker stays. No skipWaiting here (update waits for consent).
  firstInstall = !self.registration.active;
  event.waitUntil((async () => {
    const c = await caches.open('shell-' + BUILD);
    await c.addAll(PRECACHE);
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const meta = await caches.open('meta');
    let saved = null;
    try { const r = await meta.match('/__meta/saved-release'); saved = r && (await r.json()).version; } catch (e) { /* none */ }
    const manifests = [];
    if (saved) {
      const rc = await caches.open('release-' + saved);
      const r = await rc.match('/data/releases/' + saved + '/manifest.json');
      if (r) { try { manifests.push(await r.json()); } catch (e) { /* ignore */ } }
    }
    const del = PwaPolicy.cachesToDelete(names, { build: BUILD, releases: saved ? [saved] : [], geoVintages: PwaPolicy.vintagesNamedBy(manifests) });
    await Promise.all(del.map((n) => caches.delete(n)));
    // clients.claim() only on first install (no older worker to mix with)
    if (firstInstall) await self.clients.claim();
  })());
});

self.addEventListener('message', async (event) => {
  const d = event.data || {};
  const reply = (m) => event.source && event.source.postMessage(m);
  if (d.type === 'SKIP_WAITING') { self.skipWaiting(); return; }
  if (d.type === 'PURGE_PRIVATE') {
    event.waitUntil((async () => {
      const p = PwaPolicy.purgePrivate(await caches.keys());
      await Promise.all(p.delete.map((n) => caches.delete(n)));
      reply({ type: 'PURGE_DONE', unexpected: p.unexpected });
    })());
  }
  if (d.type === 'SAVE_RELEASE') {
    // Validate first: version must match the pattern and every file must be a release file for that version.
    const okVersion = typeof d.version === 'string' && /^[A-Za-z0-9._-]+$/.test(d.version);
    const v = okVersion ? PwaPolicy.validateSaveRelease(d, CTX) : { ok: false, error: 'bad version' };
    if (!v.ok) { reply({ type: 'SAVE_RELEASE_RESULT', version: okVersion ? d.version : null, ok: false, error: 'rejected', reason: v.error }); return; }
    event.waitUntil((async () => {
      const res = await PwaPolicy.saveRelease({ fetch: (u) => fetch(u, { credentials: 'omit' }), caches }, { ...d, files: v.files });
      reply({ type: 'SAVE_RELEASE_RESULT', version: d.version, ...res });
    })());
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const plan = PwaPolicy.decide({ method: req.method, url: req.url, headers: req.headers, mode: req.mode }, CTX);
  if (plan.strategy === 'network-only') return; // let the browser handle it; nothing stored
  event.respondWith(handle(req, plan));
});

async function put(cacheName, req, res) {
  if (!cacheName || !PwaPolicy.shouldStore(res).store) return;
  try { await (await caches.open(cacheName)).put(req, res.clone()); } catch (e) { /* quota or other: disposable cache */ }
}

async function handle(req, plan) {
  const cache = plan.cache ? await caches.open(plan.cache) : null;
  const cached = cache ? await cache.match(req) : undefined;
  if (plan.strategy === 'cache-first') {
    if (cached) return cached;
    const res = await fetch(req); await put(plan.cache, req, res); return res;
  }
  if (plan.strategy === 'stale-while-revalidate') {
    const net = fetch(req).then(async (r) => { await put(plan.cache, req, r); return r; }).catch(() => null);
    return cached || (await net) || Response.error();
  }
  // network-first (with optional timeout and offline fallback)
  try {
    const res = plan.timeoutMs
      ? await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), plan.timeoutMs))])
      : await fetch(req);
    await put(plan.cache, req, res);
    return res;
  } catch (e) {
    if (cached) return cached;
    if (plan.offlineFallback && req.mode === 'navigate') {
      const off = await caches.match(plan.offlineFallback);
      if (off) return off;
    }
    return new Response('{"error":"offline"}', { status: 503, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  }
}
