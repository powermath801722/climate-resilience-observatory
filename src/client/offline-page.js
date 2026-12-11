import './common.js';
import { $ } from './lib.js';
import { setHtml } from '../ui/render.js';
import { html } from '../ui/html.js';
(async () => {
  const el = $('#saved'); if (!el || !window.caches) return;
  const names = (await caches.keys()).filter((n) => n.startsWith('shell-') || n.startsWith('pages'));
  const seen = new Map();
  for (const n of names) {
    const c = await caches.open(n);
    for (const rq of await c.keys()) {
      const u = new URL(rq.url);
      if (u.origin !== location.origin || /\.(js|css|json|png|svg|webmanifest)$/.test(u.pathname)) continue;
      const d = (await c.match(rq))?.headers.get('date');
      seen.set(u.pathname, d ? new Date(d).toLocaleDateString() : 'date not recorded');
    }
  }
  const nameOf = (p) => (p === '/' ? 'Home' : p.split('/').filter(Boolean).join(' ').split('-').join(' '));
  setHtml(el, seen.size ? html`${[...seen].sort().map(([p, d]) => html`<li><a href="${p}">${nameOf(p)}</a>, saved ${d}</li>`)}` : html`<li>No pages are saved on this device yet.</li>`);
})();
