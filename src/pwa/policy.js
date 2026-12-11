/* Pure caching policy for the service worker. Loaded by sw.js with importScripts and by node:test with require.
   Default deny: only allow-listed public GETs are ever stored (design-review.md section 7, rows in pwa plan section 2). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PwaPolicy = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MAX_RELEASE_BYTES = 25 * 1024 * 1024; // proposal, unmeasured (plan section 10)
  const NET = (reason) => ({ strategy: 'network-only', cache: null, reason });

  const PRIVATE_PREFIXES = ['/api/', '/.netlify/functions/', '/agents', '/admin', '/auth/', '/workspace', '/account', '/sign-in', '/sign-up', '/reset-password'];
  const TOKEN_PARAMS = ['access_token', 'refresh_token', 'token_hash', 'code', 'token', 'id_token'];
  /* Real routes only (from src/_site). Exact paths, then section prefixes (a prefix matches the section root and everything below it). */
  const PUBLIC_PAGES = ['/', '/offline', '/offline.html'];
  const PUBLIC_SECTIONS = ['/atlas', '/evidence', '/about', '/adapt', '/climate', '/explore', '/help'];
  const isPublicPage = (path) => PUBLIC_PAGES.includes(path) || PUBLIC_SECTIONS.some((p) => startsWithPath(path, p));
  const SHELL_FILES = ['/offline.css', '/offline.js']; // offline page assets, precached with the shell
  const VERSION_RE = /^[A-Za-z0-9._-]+$/;
  const LIVE_PREFIXES = ['/data/live/', '/api/alerts', '/api/forecast'];

  function startsWithPath(path, prefix) {
    if (prefix.endsWith('/')) return path.startsWith(prefix);
    return path === prefix || path.startsWith(prefix + '/');
  }
  function header(h, name) {
    if (!h) return null;
    if (typeof h.get === 'function') return h.get(name);
    const k = Object.keys(h).find((x) => x.toLowerCase() === name.toLowerCase());
    return k ? h[k] : null;
  }

  /* decide(request, ctx) -> { strategy, cache, reason, timeoutMs? }
     request: { method, url, headers, mode? }. ctx: { origin, supabaseOrigin?, build } */
  function decide(request, ctx) {
    const method = String(request.method || 'GET').toUpperCase();
    if (method !== 'GET') return NET('non-GET');
    if (header(request.headers, 'authorization')) return NET('authorization header');
    if (header(request.headers, 'range')) return NET('range request');
    let u;
    try { u = new URL(request.url); } catch (e) { return NET('unparseable url'); }
    if (ctx.supabaseOrigin && u.origin === new URL(ctx.supabaseOrigin).origin) return NET('supabase origin');
    if (/supabase\.(co|in)$/.test(u.hostname)) return NET('supabase origin');
    if (u.origin !== ctx.origin) return NET('cross-origin');
    for (const p of TOKEN_PARAMS) if (u.searchParams.has(p)) return NET('token in query');
    if (/(^|[#&])(access_token|refresh_token|token_hash)=/.test(u.hash)) return NET('token in fragment');
    const path = u.pathname;
    if (path.split('/').includes('..')) return NET('path traversal');
    for (const p of PRIVATE_PREFIXES) if (startsWithPath(path, p)) return NET('private route');
    for (const p of LIVE_PREFIXES) if (startsWithPath(path, p)) return NET('live feed');
    const b = ctx.build;

    if (path === '/data/releases/CURRENT') return { strategy: 'network-first', cache: 'meta', timeoutMs: 3000, reason: 'release pointer' };
    let m = path.match(/^\/data\/releases\/([A-Za-z0-9._-]+)\/(.+)$/);
    if (m) return { strategy: 'cache-first', cache: 'release-' + m[1], reason: 'release file' };
    m = path.match(/^\/data\/geometry\/([A-Za-z0-9._-]+)\/(.+)$/);
    if (m) return { strategy: 'cache-first', cache: 'geo-' + m[1], reason: 'geometry file' };
    if (startsWithPath(path, '/data/evidence/')) return { strategy: 'stale-while-revalidate', cache: 'public-content-' + b, maxAgeDays: 30, reason: 'evidence library' };
    if (startsWithPath(path, '/assets/')) return { strategy: 'cache-first', cache: 'shell-' + b, reason: 'hashed asset' };
    if (SHELL_FILES.includes(path)) return { strategy: 'cache-first', cache: 'shell-' + b, reason: 'shell asset' };
    if (startsWithPath(path, '/fonts/') || startsWithPath(path, '/icons/') || path === '/manifest.webmanifest')
      return { strategy: 'stale-while-revalidate', cache: 'static-' + b, reason: 'static' };
    if (request.mode === 'navigate' || isPublicPage(path)) {
      if (isPublicPage(path)) return { strategy: 'network-first', cache: 'shell-' + b, reason: 'public page', offlineFallback: '/offline.html' };
      return { strategy: 'network-first', cache: null, reason: 'unknown navigation, not stored', offlineFallback: '/offline.html' };
    }
    return { strategy: 'network-first', cache: null, reason: 'unknown url, not stored' };
  }

  /* shouldStore(response) -> { store, reason }. Checked explicitly; we do not rely on the Cache API. */
  function shouldStore(res) {
    if (!res) return { store: false, reason: 'no response' };
    if (res.type === 'opaque' || res.type === 'opaqueredirect') return { store: false, reason: 'opaque' };
    if (res.status !== 200) return { store: false, reason: 'status ' + res.status };
    const cc = (header(res.headers, 'cache-control') || '').toLowerCase();
    if (/(^|[\s,])(no-store|private)([\s,=]|$)/.test(cc)) return { store: false, reason: 'cache-control' };
    if (header(res.headers, 'set-cookie')) return { store: false, reason: 'set-cookie' };
    const vary = (header(res.headers, 'vary') || '').toLowerCase().split(',').map((s) => s.trim());
    if (vary.some((v) => v === '*' || v === 'authorization' || v === 'cookie')) return { store: false, reason: 'vary' };
    return { store: true, reason: 'ok' };
  }

  /* Cache names to delete on activate. keep: { build, releases:[current,pending], geoVintages:[named by kept releases] }.
     Unknown names are deleted (default deny). */
  function cachesToDelete(names, keep) {
    const rel = new Set(keep.releases || []);
    const geo = new Set(keep.geoVintages || []);
    return names.filter((n) => {
      if (n === 'meta') return false;
      let m;
      if ((m = n.match(/^(shell|static|public-content)-(.+)$/))) return m[2] !== keep.build;
      if ((m = n.match(/^release-(.+)$/))) return !rel.has(m[1]);
      if ((m = n.match(/^geo-(.+)$/))) return !geo.has(m[1]);
      return true;
    });
  }

  /* Sign-out: everything outside the known public set goes; `unexpected` are names that should never have existed. */
  function purgePrivate(names) {
    const known = /^(shell|static|public-content|release|geo)-.+$|^meta$/;
    const del = names.filter((n) => !known.test(n));
    return { delete: del, unexpected: del };
  }

  /* Which geometry vintages do the cached releases name? manifests: [{ geometry_vintage }] */
  function vintagesNamedBy(manifests) {
    return Array.from(new Set(manifests.map((m) => m && m.geometry_vintage).filter(Boolean)));
  }

  /* Validate a SAVE_RELEASE message: version must match VERSION_RE and every file must be a same-origin URL that decide()
     maps to exactly release-<version>. Returns { ok, files (absolute URLs) } or { ok:false, error, url? }. */
  function validateSaveRelease(d, ctx) {
    if (!d || typeof d.version !== 'string' || !VERSION_RE.test(d.version)) return { ok: false, error: 'bad version' };
    if (!Array.isArray(d.files) || d.files.length === 0) return { ok: false, error: 'bad files' };
    const files = [];
    for (const f of d.files) {
      if (typeof f !== 'string') return { ok: false, error: 'bad file' };
      let abs;
      try { abs = new URL(f, ctx.origin).href; } catch (e) { return { ok: false, error: 'bad file', url: f }; }
      const plan = decide({ method: 'GET', url: abs, headers: {}, mode: 'cors' }, ctx);
      if (plan.cache !== 'release-' + d.version || plan.strategy !== 'cache-first') return { ok: false, error: 'not a release file for this version', url: f };
      files.push(abs);
    }
    return { ok: true, files };
  }

  /* Save a release atomically: fetch everything first, store only if all succeeded, then move the pointer.
     deps: { fetch(url), caches: { open(name) }, now() }. files: [urls]. */
  async function saveRelease(deps, o) {
    const max = o.maxBytes || MAX_RELEASE_BYTES;
    const got = [];
    let bytes = 0;
    try {
      for (const url of o.files) {
        const r = await deps.fetch(url);
        const s = shouldStore(r);
        if (!s.store) return { ok: false, error: 'refused', url, reason: s.reason };
        const buf = await r.clone().arrayBuffer();
        bytes += buf.byteLength;
        got.push([url, r]);
      }
    } catch (e) { return { ok: false, error: 'network' }; }
    if (bytes > max && !o.confirmed) return { ok: false, needsConfirm: true, bytes };
    try {
      const c = await deps.caches.open('release-' + o.version);
      for (const [url, r] of got) await c.put(url, r);
      const meta = await deps.caches.open('meta');
      await meta.put('/__meta/saved-release', new Response(JSON.stringify({ version: o.version, saved: o.manifestDate || null })));
    } catch (e) {
      if (e && e.name === 'QuotaExceededError') return { ok: false, error: 'quota' };
      return { ok: false, error: 'store' };
    }
    return { ok: true, bytes };
  }

  return { decide, validateSaveRelease, shouldStore, cachesToDelete, purgePrivate, vintagesNamedBy, saveRelease, MAX_RELEASE_BYTES };
});
