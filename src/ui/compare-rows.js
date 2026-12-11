/* Rows of the Adapt compare table (page-specs P16), shared by the no-JavaScript table (build) and the interactive one (browser).
   Never a bare grade: each item is "<outcome>: <grade or state>[, contested]"; the framework label appears once per column. No totals, scores or winner. */
import { html, raw, esc } from './html.js';

/** Text with [source-id] tokens as evidence links; labels (author-year) come with the data so the browser needs no bibliography. */
export function linked(text, labels = {}) {
  return html`${String(text ?? '').split(/(\[[a-z0-9][a-z0-9._-]*\])/).map((p) => { const m = /^\[([a-z0-9][a-z0-9._-]*)\]$/.exec(p); return m ? raw(`<a href="/evidence/${esc(m[1])}/">${esc(labels[m[1]] ?? m[1])}</a>`) : p; })}`;
}

const items = (d, f) => html`<ul class="stack-s" role="list">${d.evidence.map(f)}</ul>`;
/** @type {[string, (d: any) => any][]} */
export const COMPARE_ROWS = [
  ['Mechanism', (d) => linked(d.mechanism, d.labels)],
  ['Certainty of evidence, by outcome', (d) => html`${items(d, (e) => html`<li><strong>${e.outcome}:</strong> ${e.graded ? e.token : e.token}${e.contested ? ', contested' : ''}</li>`)}${d.evidence.some((e) => e.graded) ? html`<p class="t-footnote">${d.framework}</p>` : ''}`],
  ['Measured or modelled, and place', (d) => items(d, (e) => html`<li>${e.mm} (${e.place})</li>`)],
  ['Costs', (d) => (d.costs ? 'See the intervention page' : 'No sourced cost')],
  ['Uncertainty', (d) => linked(d.uncertainty, d.labels)],
];
