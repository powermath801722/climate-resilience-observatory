/* The one escaping template (ADR-0021 item 3). Pure; runs in Node at build time and in the browser.
   Every interpolated value is escaped unless it is already SafeHtml. URLs go through safeUrl(). */

export class SafeHtml {
  /** @param {string} value */
  constructor(value) { this.value = value; Object.freeze(this); }
  toString() { return this.value; }
}

const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
/** @param {unknown} v @returns {string} */
export function esc(v) {
  return String(v ?? '').replace(/[&<>"'`]/g, (c) => MAP[c]);
}

/** Mark a string as already-safe markup. Only for strings built by this module's own helpers or build-time constants. */
export const raw = (s) => new SafeHtml(String(s));
export const isSafe = (v) => v instanceof SafeHtml;

function part(v) {
  if (v === null || v === undefined || v === false || v === true) return '';
  if (v instanceof SafeHtml) return v.value;
  if (Array.isArray(v)) return v.map(part).join('');
  return esc(v);
}

/** Tagged template: html`<p>${userText}</p>` escapes userText; nested html`` values and arrays of them pass through. */
export function html(strings, ...vals) {
  let out = strings[0];
  for (let i = 0; i < vals.length; i++) out += part(vals[i]) + strings[i + 1];
  return new SafeHtml(out);
}

export const join = (items, sep = '') => new SafeHtml(items.map(part).join(sep));

/** Allow https:, http: and same-site absolute paths only. Anything else (javascript:, data:, //host) becomes "#". */
export function safeUrl(u) {
  const s = String(u ?? '').trim();
  if (/^\/(?![/\\])/.test(s)) return s;
  if (/^https?:\/\/[^\s"'<>`]+$/i.test(s)) return s;
  return '#';
}
/** External link: new-tab-free, noopener, labelled "opens another site" via visually hidden text. */
export function extLink(url, label) {
  const external = /^https?:/i.test(safeUrl(url));
  return external
    ? html`<a href="${safeUrl(url)}" rel="noopener noreferrer">${label}<span class="visually-hidden"> (opens another site)</span></a>`
    : html`<a href="${safeUrl(url)}">${label}</a>`;
}
/** A DOI link is built only from a DOI that matches the registry pattern. */
export function doiUrl(doi) {
  const d = String(doi ?? '').trim();
  return /^10\.\d{4,9}\/[^\s]+$/.test(d) ? 'https://doi.org/' + encodeURI(d).replace(/[#?]/g, encodeURIComponent) : null;
}
