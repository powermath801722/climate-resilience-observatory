/* Components C1 to C10 (page-specs 1.1) as pure functions props -> SafeHtml. Same code at build time and in the browser.
   Closed vocabularies throw on an unknown value, so a typo fails the build instead of shipping an invented label. */
import { html, join, safeUrl, esc, raw } from './html.js';

export const DATA_TYPES = Object.freeze({
  'station-observation': 'Station observation', 'satellite-retrieval': 'Satellite retrieval', reanalysis: 'Reanalysis',
  forecast: 'Forecast', projection: 'Projection', 'model-estimate': 'Model estimate', 'survey-estimate': 'Survey estimate',
  'official-statistic': 'Official statistic',
});
export const GRADES = Object.freeze(['High', 'Moderate', 'Low', 'Very low', 'Not graded']);
export const STATUSES = Object.freeze(['experimental', 'model-based', 'archived-unofficial', 'preliminary', 'not yet published', 'context only']);
export const LST_CAUTION = 'Surface, not air temperature. Not a statement about any resident.';
export const LST_RETRIEVAL = 'Retrieval accuracy: RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7); error over urban and humid-subtropical surfaces not quantified [malakar2018-landsat-lst]. A sensor-validation figure, not an interval for this tract.';

const ICON = raw('<svg class="chip__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>');

/** C4(a): exactly eight data types. */
export function chip(type) {
  if (!Object.hasOwn(DATA_TYPES, type)) throw new Error(`unknown data type: ${type}`);
  return html`<span class="chip" data-type="${type}">${ICON}<span>${DATA_TYPES[type]}</span></span>`;
}
/** C4(b): Measured / Modelled plus place; not a ninth data type. */
export function measuredTag(kind, place) {
  if (kind !== 'Measured' && kind !== 'Modelled') throw new Error('measured tag must be Measured or Modelled');
  return html`<span class="tag">${kind}${place ? html`: ${place}` : ''}</span>`;
}
/** C4(c): "Certainty of evidence: <grade>". The words Evidence grade, Quality, Strength, Confidence never label it. */
export function certainty(grade, question, framework) {
  if (!GRADES.includes(grade)) throw new Error(`unknown grade: ${grade}`);
  if (grade === 'Not graded') return html`<span class="t-footnote">Certainty of evidence: Not graded</span>`; // plain text: no bar, no framework label
  const n = { High: 4, Moderate: 3, Low: 2, 'Very low': 1, 'Not graded': 0 }[grade];
  const segs = [1, 2, 3, 4].map((i) => html`<span class="certainty__seg" data-filled="${String(i <= n)}"></span>`);
  return html`<span class="certainty"><span>Certainty of evidence: ${grade}${question ? html` that ${question}` : ''}</span><span class="certainty__bar" aria-hidden="true">${segs}</span><span class="certainty__framework">${framework ?? 'GRADE-style, project rule'}</span></span>`;
}
export function statusBadge(status) {
  if (!STATUSES.includes(status)) throw new Error(`unknown status: ${status}`);
  return html`<span class="status-badge">${status}</span>`;
}
export function flagBadge(text) { return html`<span class="flag">${text}</span>`; }
export function methodWarning(href = '/explore/method') {
  return html`<a class="method-warning" href="${safeUrl(href)}">Association, area-level, not about individuals</a>`;
}

const INFO = raw('<svg class="caveat-strip__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 9v5M10 6v1.5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>');
/** C2: not dismissible, never role="banner". */
export function caveatStrip(text) { return html`<p class="caveat-strip" role="note">${INFO}<span>${text}</span></p>`; }
/** C3: same position on every page (directly after the title and C2). */
export function sourcesLink(href, release, label = 'Sources and caveats') {
  return html`<p class="t-body-s"><a href="${safeUrl(href)}">${label}</a>${release ? html` <span class="t-secondary">(data release ${release})</span>` : html` <span class="t-secondary">(no data release yet)</span>`}</p>`;
}
export function helpReport() { return html`<a href="/help">Help and report a problem</a>`; }

/** Five labels (VD 6.2). Every label is required; uncertainty may be the words "not quantified". */
export function fiveLabel({ metric, dataType, place, time, uncertainty }) {
  for (const [k, v] of Object.entries({ metric, dataType, place, time, uncertainty })) if (!v) throw new Error(`five-label field missing: ${k}`);
  return html`<dl class="five-label"><dt>Metric</dt><dd>${metric}</dd><dt>Data type</dt><dd>${DATA_TYPES[dataType] ?? dataType}</dd><dt>Place and scale</dt><dd>${place}</dd><dt>Time</dt><dd>${time}</dd><dt>Uncertainty</dt><dd>${uncertainty}</dd></dl>`;
}

/**
 * C1 value card (VD 6.1). LST cards carry the two uncertainty statements of ruling 5 (never "±") and the fixed caution line.
 * @param {{metric:string, value:string|number|null, unit:string, dataType:string, place:string, time:string,
 *   sampling?:{low:number,high:number,n:number}|null, nDates?:number, kind?:'lst'|'acs'|'places'|'other', moe?:string, interval?:string,
 *   source:string, release?:string, methodHref?:string, state?:string, stateReason?:string, status?:string}} p
 */
export function numberCard(p) {
  const kind = p.kind ?? 'other';
  const lines = [];
  if (kind === 'lst') {
    lines.push(p.sampling
      ? html`<p class="value-card__unc" aria-label="from ${p.sampling.low} to ${p.sampling.high} degrees Celsius, 95 percent scene-bootstrap interval, sampling only">${p.sampling.low} to ${p.sampling.high} °C: 95% scene-bootstrap interval over ${p.sampling.n} clear-sky dates (sampling only).</p>`
      : html`<p class="value-card__unc" aria-label="sampling uncertainty not quantified">Sampling uncertainty not quantified (${p.nDates ?? 'unknown number of'} clear-sky dates).</p>`);
    lines.push(html`<p class="value-card__unc">${LST_RETRIEVAL}</p>`);
  } else if (kind === 'acs') lines.push(html`<p class="value-card__unc">± ${p.moe} (90% margin of error, ACS)</p>`);
  else if (kind === 'places') lines.push(html`<p class="value-card__unc">${p.interval}, 95% interval (model-based)</p>`);
  else lines.push(html`<p class="value-card__unc">Uncertainty: ${p.interval ?? 'not quantified'}</p>`);

  const shown = p.state && p.state !== 'Normal' && p.state !== 'Flagged data' && p.state !== 'Use with caution'
    ? html`<p class="value-card__figure">${p.state === 'Suppressed' ? 'Suppressed' : 'No data'}</p>`
    : html`<p class="value-card__figure">${p.value ?? 'No data'} <span class="value-card__unit">${p.unit}</span></p>`;
  return html`<article class="value-card"><h3 class="value-card__metric">${p.metric}</h3>
<p>${chip(p.dataType)}${p.status ? html` ${statusBadge(p.status)}` : ''}</p>${shown}
${p.state && p.state !== 'Normal' ? html`<p class="value-card__caution">${p.state}${p.stateReason ? html`: ${p.stateReason}` : ''}</p>` : ''}
${lines}
<p class="value-card__scope">${p.place} · ${p.time}</p>
${kind === 'lst' ? html`<p class="value-card__caution">${LST_CAUTION}</p>` : ''}
<p class="value-card__source">Source: ${p.source}${p.release ? html`, release ${p.release}` : ''}${p.methodHref ? html` · <a href="${safeUrl(p.methodHref)}">Method and limits</a>` : ''}</p></article>`;
}

/**
 * C6 data table. Sort controls only for columns marked sortable; a column with `note` gets plain-text header and aria-describedby.
 * @param {{id:string, caption:string, columns:{key:string,label:string,num?:boolean,sortable?:boolean,note?:string}[], rows:Record<string,any>[], rowHeader?:string, sort?:{key:string,dir:'ascending'|'descending'}|null}} p
 */
export function dataTable(p) {
  const head = p.columns.map((c) => {
    const noteId = c.note ? `${p.id}-note-${c.key}` : null;
    const aria = p.sort?.key === c.key ? p.sort.dir : 'none';
    const inner = c.sortable
      ? html`<button type="button" data-sort="${c.key}">${c.label}<span class="visually-hidden">, ${aria === 'none' ? 'not sorted, activate to sort' : aria}</span></button>`
      : html`${c.label}`;
    return html`<th scope="col"${c.num ? raw(' class="num"') : ''}${c.sortable ? html` aria-sort="${aria}"` : ''}${noteId ? html` aria-describedby="${noteId}"` : ''}>${inner}${noteId ? html`<span id="${noteId}" class="visually-hidden">${c.note}</span>` : ''}</th>`;
  });
  const body = p.rows.map((r) => html`<tr>${p.columns.map((c, i) => {
    const cell = r[c.key]; const tag = c.key === (p.rowHeader ?? p.columns[0].key);
    return tag ? html`<th scope="row">${cell}</th>` : html`<td${c.num ? raw(' class="num"') : ''}>${cell}</td>`;
  })}</tr>`);
  return html`<div class="table-scroll" role="region" aria-labelledby="${p.id}-cap" tabindex="0"><table class="data-table" id="${p.id}"><caption id="${p.id}-cap">${p.caption}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** Pagination text and buttons for P06 (pagination, not virtualisation). */
export function pager({ page, pageSize, total }) {
  const a = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const b = Math.min(total, page * pageSize);
  const last = Math.max(1, Math.ceil(total / pageSize));
  return html`<nav class="cluster" aria-label="Table pages"><p id="rows-status" role="status" tabindex="-1">Showing rows ${a} to ${b} of ${total}</p>
<button type="button" data-page="${page - 1}"${page <= 1 ? raw(' disabled') : ''}>Previous page</button>
<button type="button" data-page="${page + 1}"${page >= last ? raw(' disabled') : ''}>Next page</button></nav>`;
}

/**
 * Legend card (standards 7): opaque, in flow above the map, collapsed on phones with a 44 px button, states always listed.
 * Place, time and uncertainty sit in the always-visible summary (Sable B-3); the release version sits in the body.
 * "Flagged data" has no swatch because the map draws no mark for it yet: it is marked in the table only (Sable B-1).
 * @param {{id:string, layerName:string, dataType:string, ramp:'ember'|'plum'|'teal', classes:string[], unit:string, rangeText:string, breaksNote:string, isLst:boolean, canShowStates:boolean, source:string, date:string, aboutHref:string, scope:string, uncertainty?:string|null, release:string, open?:boolean}} p
 */
export function legendCard(p) {
  const items = p.classes.map((label, i) => html`<li class="legend-item"><span class="swatch" data-ramp="${p.ramp}" data-class="${i + 1}" aria-hidden="true"></span><span>${label}</span></li>`);
  const states = [['caution', 'Dots: estimate unreliable, use with caution'], ['suppressed', 'Hatch: suppressed, insufficient data'], ['no-data', 'No data']]
    .map(([k, t]) => html`<li class="legend-item"><span class="swatch swatch--${k}" aria-hidden="true"></span><span>${t}</span></li>`);
  const chevron = raw('<svg class="legend-card__chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false" width="16" height="16"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>');
  return html`<section class="legend-card" aria-labelledby="${p.id}-h"><div class="legend-card__summary"><h3 id="${p.id}-h" class="t-label">${p.layerName} (${p.unit})</h3>
<p>${chip(p.dataType)} <span class="t-footnote">${p.rangeText}</span></p>${p.isLst ? html`<p class="t-footnote">Surface, not air temperature</p>` : ''}
<p class="t-footnote">${p.scope} · ${p.date}</p><p class="t-footnote">Uncertainty: ${p.uncertainty ?? 'not quantified'}. <a href="${safeUrl(p.aboutHref)}">About this layer</a></p>
${p.canShowStates ? html`<p class="t-footnote">Includes suppressed and unreliable areas</p>` : ''}
<button type="button" class="legend-card__toggle" aria-expanded="${p.open ? 'true' : 'false'}" aria-controls="${p.id}-body">Legend and caveats ${chevron}</button></div>
<div class="legend-card__body" id="${p.id}-body"${p.open ? '' : raw(' hidden')}><ul class="legend-list">${items}${states}<li class="legend-item"><span>Flagged data: marked in the table only (cloud-contaminated scene, small population, no land)</span></li></ul>
<p class="t-footnote">${p.breaksNote}</p><p class="t-footnote">Source: ${p.source}; ${p.date}; release ${p.release}.</p></div></section>`;
}
/** Offline notice above the legend (Sable B-2): the saved release date must stay visible. */
export function offlineNotice(text) { return html`<p class="offline-notice" role="status"><span class="offline-label">${text}</span></p>`; }
export function countLineEl(text) { return html`<p class="count-line" id="count-line" role="status">${text}</p>`; }

/** C10 sheet: Close button plus Escape; the client module restores focus to the trigger. */
export function sheet({ id, title, body }) {
  return html`<section class="map-sheet" id="${id}" role="dialog" aria-labelledby="${id}-t" aria-modal="false" tabindex="-1" hidden><div class="cluster"><h2 id="${id}-t" class="t-label">${title}</h2><button type="button" data-close="${id}">Close</button></div>${body}</section>`;
}
/** C8 */
export function citeDownload({ citation, downloadable }) {
  return html`<p class="cluster"><button type="button" data-copy="${citation}">Copy citation</button>${downloadable ? html`<button type="button" data-download>Download with provenance</button>` : ''}</p>`;
}
/** C9: two positions side by side with the reason they differ; no blended answer. */
export function disagreement({ title, a, b, reason }) {
  return html`<section class="disagreement"><h3 class="disagreement__title">${title}</h3><div class="disagreement__cards"><div>${a}</div><div>${b}</div></div><p class="t-body-s">Why they differ: ${reason}</p></section>`;
}
/** S-unpublished / S-empty / S-error cards. */
export function stateCard(kind, heading, body, extra, level = 2) {
  const role = kind === 'error' ? ' role="alert"' : kind === 'status' ? ' role="status"' : '';
  const h = level === 3 ? 'h3' : 'h2'; // inside a section that already has an h2, use level 3 (no skipped or doubled levels)
  return html`<section class="card-state" data-state="${kind}"${raw(role)}>${raw(`<${h} class="t-label">`)}${heading}${raw(`</${h}>`)}${typeof body === 'string' ? html`<p>${body}</p>` : body}${extra ?? ''}</section>`;
}
/** C5 chart frame: title with unit, subtitle labels, summary, table; the plot mounts into [data-plot] after the table exists. */
export function chartFigure(/** @type {any} */ p0) {
  const { id, title, unit, labels, summary, tableHtml, plotDescription } = p0;
  return html`<figure class="stack" id="${id}"><figcaption><h3>${title} (${unit})</h3></figcaption>
${fiveLabel(labels)}<p class="t-body-s" id="${id}-summary"><strong>Summary.</strong> ${summary}</p>
<div data-plot data-description="${plotDescription ?? summary}" aria-hidden="true"></div>
<details open><summary>Data table for this chart</summary>${tableHtml}</details></figure>`;
}
export { join, esc };
