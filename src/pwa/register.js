/* Registration, update prompt and offline/online notices. ES module. Strings are exact copies from
   docs/product/page-specs.md sections 1.2 and 1.2.1; tests match them. */
export const STRINGS = Object.freeze({
  offline: (date) => `You are offline. Showing a saved copy from ${date}.`,
  offlineNoCopy: 'You are offline. No saved copy on this device. Connect to download.',
  backOnline: 'You are back online. Updating.',
  updated: (time) => `Updated ${time}`,
  release: (version, built) => `Saved data release ${version}, built ${built}. Newer data may exist.`,
  alertsOffline: (time) => `Can't check alerts now. You are offline. Last checked ${time}; may be out of date.`,
  alertsNever: "Can't check alerts now.",
  authOffline: 'Sign in again when online.',
  updateReady: 'A new version is ready.',
  updateButton: 'Reload to update',
  saveTooBig: (mb) => `This release is ${mb} MB. Save it for offline use?`,
  quota: 'There is not enough space on this device to save the data. Free some space and try again.',
});

export async function savedRelease(cachesApi) {
  try {
    const meta = await cachesApi.open('meta');
    const r = await meta.match('/__meta/saved-release');
    if (!r) return null;
    const { version } = await r.json();
    const rc = await cachesApi.open('release-' + version);
    const m = await rc.match(`/data/releases/${version}/manifest.json`);
    if (!m) return null;
    const j = await m.json();
    return { version, built: j.build_date || j.built || null };
  } catch (e) { return null; }
}

function statusEl(doc) {
  let el = doc.getElementById('pwa-status');
  if (!el) {
    el = doc.createElement('div');
    el.id = 'pwa-status';
    el.setAttribute('role', 'status'); // present in the DOM at load, updated not inserted
    el.setAttribute('aria-live', 'polite');
    doc.body.prepend(el);
  }
  return el;
}

export async function showOffline(doc, cachesApi) {
  const el = statusEl(doc);
  const rel = await savedRelease(cachesApi);
  el.textContent = rel && rel.built ? STRINGS.offline(rel.built) + ' ' + STRINGS.release(rel.version, rel.built) : STRINGS.offlineNoCopy;
}
export function showOnline(doc, refreshed) {
  const el = statusEl(doc);
  el.textContent = STRINGS.backOnline;
  if (refreshed) refreshed.then((t) => { el.textContent = STRINGS.updated(t); }).catch(() => {});
}

export function promptUpdate(doc, registration, win) {
  const el = doc.getElementById('pwa-update') || Object.assign(doc.createElement('div'), { id: 'pwa-update' });
  el.setAttribute('role', 'status');
  el.textContent = STRINGS.updateReady + ' ';
  const b = doc.createElement('button');
  b.type = 'button';
  b.textContent = STRINGS.updateButton;
  b.addEventListener('click', () => {
    let reloaded = false;
    win.navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; win.location.reload(); } });
    registration.waiting && registration.waiting.postMessage({ type: 'SKIP_WAITING' });
  });
  el.appendChild(b);
  doc.body.appendChild(el);
}

/* App calls this on sign-out (supabase-auth-engineer wires it). */
export async function purgePrivate(win) {
  const reg = await win.navigator.serviceWorker.getRegistration();
  const sw = reg && (reg.active || reg.waiting);
  if (sw) sw.postMessage({ type: 'PURGE_PRIVATE' });
}

export async function initPwa(win = window) {
  const doc = win.document;
  if (!('serviceWorker' in win.navigator)) return null;
  const registration = await win.navigator.serviceWorker.register('/sw.js', { scope: '/' });
  if (registration.waiting && win.navigator.serviceWorker.controller) promptUpdate(doc, registration, win);
  registration.addEventListener('updatefound', () => {
    const nw = registration.installing;
    nw && nw.addEventListener('statechange', () => {
      if (nw.state === 'installed' && win.navigator.serviceWorker.controller) promptUpdate(doc, registration, win);
    });
  });
  statusEl(doc);
  win.addEventListener('offline', () => showOffline(doc, win.caches));
  win.addEventListener('online', () => showOnline(doc));
  if (!win.navigator.onLine) showOffline(doc, win.caches);
  return registration;
}
