/* The only module allowed to assign innerHTML (ADR-0021 item 3). Accepts SafeHtml only. tests/visual/innerhtml-grep.test.mjs enforces this. */
import { SafeHtml } from './html.js';

/** @param {Element} el @param {SafeHtml} safe */
export function setHtml(el, safe) {
  if (!(safe instanceof SafeHtml)) throw new TypeError('setHtml needs SafeHtml');
  el.innerHTML = safe.value;
}
/** @param {Element} el @param {string} text */
export function setText(el, text) { el.textContent = text; }
