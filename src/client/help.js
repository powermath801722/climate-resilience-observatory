import './common.js';
import { $ } from './lib.js';
let deferred;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; const b = $('#install-btn'); if (b) b.hidden = false; });
$('#install-btn')?.addEventListener('click', async () => { if (deferred) { deferred.prompt(); deferred = null; $('#install-btn').hidden = true; } });

// Show where the reader came from and pre-fill the issue title with the public path only (no query, nothing personal).
const from = new URLSearchParams(location.search).get('from');
if (from && /^\/[A-Za-z0-9\/_.-]{0,200}$/.test(from)) {
  const w = $('#from-line'); if (w) { w.hidden = false; w.textContent = `You were on: ${from}`; }
  const a = $('#report-link'); if (a) a.setAttribute('href', 'https://github.com/powermath801722/climate-resilience-observatory/issues/new?title=' + encodeURIComponent(`Problem on ${from}`));
}
