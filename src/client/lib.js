/* Browser helpers shared by the page islands. Every DOM write goes through ui/render.js (setHtml) or textContent. */
import { loadRelease, STATES } from '../data/release.js';
import { SHARED } from '../data/data-states.js';
import { setHtml } from '../ui/render.js';
import { stateCard } from '../ui/components.js';
import { html } from '../ui/html.js';
import { announcer } from '../ui/announce.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const say = announcer(document);

let relPromise;
/** One release load per page (CURRENT, then manifest, hash-checked). */
export function getRelease() {
  relPromise ??= loadRelease({ fetch: window.fetch.bind(window), cacheMatch: (u) => (window.caches ? window.caches.match(u) : Promise.resolve(undefined)) });
  return relPromise;
}
/** SafeHtml for a release that cannot show data, or null when data may be shown. No number accompanies an error. */
export function releaseProblem(rel, { userAction = false } = {}) {
  if (rel.state === STATES.NO_RELEASE) return stateCard('unpublished', SHARED.noRelease, SHARED.noReleasePending);
  if (rel.state === STATES.ERROR) {
    return stateCard(userAction ? 'error' : 'status', SHARED.releaseError, html`<p>Reload the page, or read about the data on <a href="/about/data-sources">Data sources</a>. If it keeps happening, <a href="/help">report a problem</a>.</p><p><button type="button" data-retry>Try again</button></p>`);
  }
  return null;
}
export function offlineNote(rel) {
  if (rel.state !== STATES.OFFLINE) return null;
  return SHARED.offlineBanner(rel.builtAt ? rel.builtAt.slice(0, 10) : 'an earlier visit');
}
/** In-page view change (sheet, layer switch, filter): move focus and announce, per page-specs 1.4 as rewritten by ADR-0021. */
export function focusHeading(el) { if (el) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: false }); } }
export function mount(el, safe) { setHtml(el, safe); }

// "Try again" on a release error card re-runs the check by reloading (CURRENT is fetched again; nothing is kept as good).
document.addEventListener('click', (e) => { if (e.target instanceof Element && e.target.closest('[data-retry]')) location.reload(); });
