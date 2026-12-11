/* Data release read path (ADR-0014 item 7, ADR-0021 item 6). States: no_release, ok, offline_cached, error.
   No number is ever returned from a release that failed a check. Same-origin fetches only. Pure apart from injected fetch/caches.
   ASSUMPTION (flagged in the hand-off): manifest field names follow pipeline/src/observatory_pipeline/release.py
   (release_version, outputs[{path, sha256, bytes, rows}], geometry, parameters, pipeline_commit, finished_at); ADR-0014 does not
   fix the geometry entry's keys, so geometry needs {path, sha256}. CURRENT is validated strictly (unknown fields rejected). */

const VERSION_RE = /^\d{4}\.\d{2}\.\d+$/;
const SHA_RE = /^[a-f0-9]{64}$/;
const REL_PATH_RE = /^(?!\/)(?!.*\.\.)[A-Za-z0-9_./-]+$/;

export const STATES = Object.freeze({ NO_RELEASE: 'no_release', OK: 'ok', OFFLINE: 'offline_cached', ERROR: 'error' });

/** @returns {{ok: true, value: {version: string, manifest_sha256: string}} | {ok: false, reason: string}} */
export function validateCurrent(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { ok: false, reason: 'schema' };
  const keys = Object.keys(o).sort().join(',');
  if (keys !== 'manifest_sha256,version') return { ok: false, reason: 'schema' };
  if (typeof o.version !== 'string' || !VERSION_RE.test(o.version)) return { ok: false, reason: 'schema' };
  if (typeof o.manifest_sha256 !== 'string' || !SHA_RE.test(o.manifest_sha256)) return { ok: false, reason: 'schema' };
  return { ok: true, value: { version: o.version, manifest_sha256: o.manifest_sha256 } };
}

export function validateManifest(m, version) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return { ok: false, reason: 'schema' };
  if (m.release_version !== version) return { ok: false, reason: 'version_mismatch' };
  if (!Array.isArray(m.outputs) || m.outputs.length === 0) return { ok: false, reason: 'schema' };
  for (const f of m.outputs) {
    if (!f || typeof f.path !== 'string' || !REL_PATH_RE.test(f.path) || typeof f.sha256 !== 'string' || !SHA_RE.test(f.sha256)) return { ok: false, reason: 'schema' };
  }
  if (m.geometry != null) {
    const g = m.geometry;
    if (typeof g !== 'object' || typeof g.path !== 'string' || !REL_PATH_RE.test(g.path) || typeof g.sha256 !== 'string' || !SHA_RE.test(g.sha256)) return { ok: false, reason: 'schema' };
  }
  return { ok: true, value: m };
}

/** Layer file: {layer_id, release_version, metrics:[{geoid, metric, value, flags?}]} */
export function validateLayer(l, version, layerId) {
  if (!l || typeof l !== 'object' || l.layer_id !== layerId || l.release_version !== version || !Array.isArray(l.metrics)) return { ok: false, reason: 'schema' };
  for (const r of l.metrics) {
    if (!r || typeof r.geoid !== 'string' || !/^12\d{9}$/.test(r.geoid) || typeof r.metric !== 'string') return { ok: false, reason: 'schema' };
    if (r.value !== null && typeof r.value !== 'number') return { ok: false, reason: 'schema' };
    if (r.flags !== undefined && !Array.isArray(r.flags)) return { ok: false, reason: 'schema' };
  }
  return { ok: true, value: l };
}

export async function sha256Hex(bytes, subtle = globalThis.crypto?.subtle) {
  if (!subtle) throw new Error('no_webcrypto');
  const d = new Uint8Array(await subtle.digest('SHA-256', bytes));
  return [...d].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const err = (reason, extra = {}) => ({ state: STATES.ERROR, reason, ...extra });

/**
 * @param {{fetch: typeof fetch, cacheMatch?: (url: string) => Promise<Response|undefined>, timeoutMs?: number, subtle?: SubtleCrypto}} deps
 */
export async function loadRelease(deps) {
  const { fetch: f, cacheMatch, timeoutMs = 15000, subtle } = deps;
  let offline = false;
  const get = async (url, init = {}) => {
    if (offline) { const r = cacheMatch && (await cacheMatch(url)); if (!r) throw Object.assign(new Error('not cached'), { code: 'not_cached' }); return r; }
    const signal = typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : undefined;
    return f(url, { ...init, signal, credentials: 'omit' });
  };

  let cur;
  try {
    cur = await get('/data/releases/CURRENT', { cache: 'no-cache' });
  } catch (e) {
    if (e?.name === 'TimeoutError' || e?.name === 'AbortError') return err('timeout');
    offline = true; // network failure: try the saved copy
    try { cur = await get('/data/releases/CURRENT'); } catch { return err('offline_no_copy'); }
  }
  if (cur.status === 404) return { state: STATES.NO_RELEASE };
  if (!cur.ok) return err('http_' + cur.status);
  let curJson;
  try { curJson = JSON.parse(await cur.text()); } catch { return err('non_json'); }
  const cv = validateCurrent(curJson);
  if (!cv.ok) return err(/** @type {any} */ (cv).reason);
  const { version, manifest_sha256 } = cv.value;

  const fetchVerified = async (path, expectedSha) => {
    let r;
    try { r = await get(path); } catch (e) { return { reason: e?.name === 'TimeoutError' ? 'timeout' : (offline ? 'offline_no_copy' : 'network') }; }
    if (!r.ok) return { reason: 'http_' + r.status };
    const bytes = new Uint8Array(await r.arrayBuffer());
    let h;
    try { h = await sha256Hex(bytes, subtle); } catch { return { reason: 'no_webcrypto' }; }
    if (h !== expectedSha) return { reason: 'hash_mismatch' };
    return { bytes };
  };
  const parse = (bytes) => { try { return { json: JSON.parse(new TextDecoder().decode(bytes)) }; } catch { return { reason: 'non_json' }; } };

  const mf = await fetchVerified(`/data/releases/${version}/manifest.json`, manifest_sha256);
  if (!mf.bytes) return err(mf.reason);
  const mp = parse(mf.bytes);
  if (!mp.json) return err(mp.reason);
  const mv = validateManifest(mp.json, version);
  if (!mv.ok) return err(/** @type {any} */ (mv).reason);
  const manifest = mv.value;

  const fileSha = (path) => manifest.outputs.find((o) => o.path === path)?.sha256;
  return {
    state: offline ? STATES.OFFLINE : STATES.OK,
    version,
    manifest,
    builtAt: manifest.finished_at || null,
    /** Layer metrics, verified against the manifest hash and schema. */
    async getLayer(layerId) {
      const path = `layers/${layerId}.json`;
      const sha = fileSha(path);
      if (!sha) return err('not_in_manifest');
      const r = await fetchVerified(`/data/releases/${version}/${path}`, sha);
      if (!r.bytes) return err(r.reason);
      const p = parse(r.bytes); if (!p.json) return err(p.reason);
      const v = validateLayer(p.json, version, layerId); if (!v.ok) return err(/** @type {any} */ (v).reason);
      return { state: 'ok', layer: v.value };
    },
    async getProvenance(layerId) {
      const path = `layers/${layerId}.provenance.json`;
      const sha = fileSha(path);
      if (!sha) return err('not_in_manifest');
      const r = await fetchVerified(`/data/releases/${version}/${path}`, sha);
      if (!r.bytes) return err(r.reason);
      const p = parse(r.bytes); if (!p.json) return err(p.reason);
      if (!p.json || p.json.layer_id !== layerId) return err('schema');
      return { state: 'ok', provenance: p.json };
    },
    /** Geometry by the name and hash the manifest gives, never a constructed name. */
    async getGeometry() {
      if (!manifest.geometry) return err('not_in_manifest');
      const r = await fetchVerified('/' + manifest.geometry.path.replace(/^\/+/, ''), manifest.geometry.sha256);
      if (!r.bytes) return err(r.reason);
      const p = parse(r.bytes); if (!p.json) return err(p.reason);
      return { state: 'ok', geojson: p.json };
    },
    layerIds() {
      return manifest.outputs.map((o) => /^layers\/([a-z0-9_.-]+)\.json$/.exec(o.path)?.[1]).filter((x) => x && !x.endsWith('.provenance'));
    },
  };
}
