/* Alert strip: the display logic is the server team's pure module (netlify/functions/_lib/alert-state.mjs, page-specs 1.2.1 and
   heat-stress-step10-answers 1.2), imported as-is so the strings cannot drift. This file only renders its result.
   A failed check never shows "none"; an unexpired alert stays visible; an expired alert is never turned into "none"; G1 is never shown without G2. */
import { deriveDisplay, TEXT, LINE, LINKS, GUIDANCE } from '../../netlify/functions/_lib/alert-state.mjs';
import { zoneLabel } from '../../netlify/functions/_lib/nws-zones.mjs';
import { html, safeUrl } from './html.js';

export { TEXT, LINE, LINKS, GUIDANCE };

/** @param {{result: any|null, lastGood: any|null, online: boolean, nowMs: number, allZones?: boolean}} s */
export function alertDisplay(s) {
  return deriveDisplay({ result: s.result, lastGood: s.lastGood, online: s.online, nowMs: s.nowMs, allZones: s.allZones ?? true, zoneLabel });
}

function linkHtml(l) {
  if (typeof l === 'string') return html`<span class="t-footnote">${l}</span>`; // the "Check again" label; the button beside the strip does the check
  if (!l.href) return '';
  return html`<a href="${safeUrl(l.href)}" rel="noopener noreferrer">${l.label}<span class="visually-hidden"> (opens another site)</span></a>`;
}
function guidanceHtml(g) {
  return html`<div class="notice" data-guidance="${g.id}"><div><p><strong>${g.heading}</strong></p>${g.items ? html`<ul>${g.items.map((i) => html`<li>${i}</li>`)}</ul>` : html`<p>${g.text}</p>`}<p class="t-footnote">${linkHtml(g.link)}</p></div></div>`;
}
/** @param {ReturnType<typeof deriveDisplay>} d */
export function alertHtml(d) {
  const inBlock = new Set(d.guidance.map((g) => g.link.href)); // each guidance link is shown once, with its block
  return html`${d.entries.map((e) => { const links = (e.links ?? []).filter((l) => typeof l === 'string' || !inBlock.has(l.href)); return html`<div data-alert="${e.id}"><p><strong>${e.line1}</strong></p>${e.line2 ? html`<p>${e.line2}</p>` : ''}${links.length ? html`<p class="t-footnote cluster">${links.map(linkHtml)}</p>` : ''}</div>`; })}${d.guidance.map(guidanceHtml)}`;
}
