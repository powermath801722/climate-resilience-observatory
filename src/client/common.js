/* Loaded on every page: service worker, release line in the footer, offline banner. No Supabase here (ADR-0021 item 9). */
import { initPwa } from '../pwa/register.js';
import { getRelease, offlineNote, say } from './lib.js';
import { STATES } from '../data/release.js';

if (import.meta.env?.PROD && 'serviceWorker' in navigator) initPwa(window).catch(() => {});
const rel = getRelease().then((r) => {
  const el = document.querySelector('[data-release-version]');
  if (el) el.textContent = r.state === STATES.NO_RELEASE ? 'no data release yet' : r.state === STATES.ERROR ? 'could not be checked' : r.version;
  return r;
}).catch(() => null);
export { rel };

// Report a problem keeps the page you were on (page-specs C7): the header link carries the path and /help shows it.
const hl = document.getElementById('help-link');
if (hl && location.pathname !== '/help') hl.setAttribute('href', '/help?from=' + encodeURIComponent(location.pathname));
