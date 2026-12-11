/* P01 and P02: alert strip. Fetch on load and on "Check again" only (no polling, page-specs 1.2.1). Alerts only via /api/alerts. */
import './common.js';
import { $, say, getRelease } from './lib.js';
import { alertDisplay, alertHtml } from '../ui/alert-view.js';
import { setHtml } from '../ui/render.js';
import { html } from '../ui/html.js';

const strip = $('#alert-strip');
let lastGood = null; let lastCheckedIso = null; let previousKind = null;

async function check(userAction) {
  let result = null;
  try {
    const r = await fetch('/api/alerts', { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(10000) });
    if (r.ok && /json/.test(r.headers.get('content-type') || '')) result = await r.json();
  } catch { result = null; }
  const ok = result && result.status === 'ok';
  if (ok) { lastGood = result; lastCheckedIso = result.fetched_at; } else if (!lastCheckedIso) lastCheckedIso = null;
  const v = alertDisplay({ result: ok ? result : null, lastGood, online: navigator.onLine, nowMs: Date.now(), allZones: true });
  setHtml($('#alert-text').parentElement, html`<div id="alert-text">${alertHtml(v)}</div>`);
  const he = document.getElementById('heat-emergency'); if (he) he.hidden = !!document.querySelector('#alert-strip [data-guidance="G2"]'); // show G2 once: in the strip when it is there
  $('#alert-last').textContent = lastCheckedIso ? `Last checked ${new Date(lastCheckedIso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Last checked: not yet on this device';
  if (userAction && previousKind !== null && previousKind !== v.state) say.polite(`Alert status changed: ${v.entries[0]?.line1 ?? ''}`);
  previousKind = v.state;
}
if (strip) {
  check(false);
  $('#alert-check')?.addEventListener('click', () => check(true));
}
// Latest release line on the home page.
const rl = $('[data-island="release-line"]');
if (rl) getRelease().then((r) => { if (r.state === 'ok' || r.state === 'offline_cached') rl.textContent = `Release ${r.version}, built ${r.builtAt ? r.builtAt.slice(0, 10) : 'date not stated'}.`; else if (r.state === 'error') rl.textContent = 'The data release could not be checked, so no release details are shown.'; });
