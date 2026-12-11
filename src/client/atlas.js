/* P05 Atlas. Order in the document: summary, table link, lookup, picker, legend, counts, map. The table is reachable before the map and is
   the fallback if WebGL or the map module fails. The map loads lazily and never carries a finding that the table does not. */
import './common.js';
import { $, $$, say, getRelease, releaseProblem, offlineNote, mount } from './lib.js';
import { loadMetas, loadRows } from './layer-ctx.js';
import { parseState, buildQuery, COUNTIES, isGeoid } from '../ui/url-state.js';
import { legendCard, countLineEl, sheet, numberCard, caveatStrip, offlineNotice, stateCard } from '../ui/components.js';
import { html, raw, safeUrl } from '../ui/html.js';
import { classLabels, counts, summaryText, buildCsv, tableCells } from '../data/layers.js';
import { countLine, SHARED } from '../data/data-states.js';
import { setHtml } from '../ui/render.js';

const root = $('#atlas-root');
const state = parseState(location.search);

$('#tract-lookup')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#geoid').value.trim();
  if (!isGeoid(v)) { const n = v.replace(/\D/g, '').length; $('#geoid-err').textContent = `Problem: ${n === 11 ? 'that ID does not start with 12086, 12011 or 12099' : `that is ${n} digits; a tract ID has 11`}. Use an 11-digit ID that starts with 12086, 12011 or 12099.`; return; }
  $('#geoid-err').textContent = '';
  location.href = `/atlas/tract/${v}/${buildQuery({ layer: state.layer })}`;
});

const rel = await getRelease();
const problem = releaseProblem(rel);
if (problem) {
  $('#atlas-summary').textContent = rel.state === 'no_release' ? SHARED.noRelease : SHARED.releaseError;
  mount($('#layer-picker'), problem);
  $('#map-note').textContent = 'No map is shown.';
  mount($('#count-slot'), html`<p>Meanwhile: <a href="/evidence">Evidence library</a>, <a href="/about/limitations">Limitations</a>, <a href="/climate">Climate: Now</a>.</p>`);
  root.dataset.state = rel.state;
} else {
  const banner = offlineNote(rel);
  if (banner) mount($('#offline-slot'), offlineNotice(banner));
  const { metas, problems } = await loadMetas(rel);
  if (!metas.length) { mount($('#layer-picker'), releaseProblem({ state: 'error', reason: 'no_layers' })); $('#atlas-summary').textContent = SHARED.releaseError; }
  else await run(metas);
}

async function run(metas) {
  let active = metas.find((m) => m.id === state.layer) ?? metas[0];
  let second = state.layer2 ? metas.find((m) => m.id === state.layer2) : null;
  let geo = null; const maps = []; let legendOpen = state.legend; let lastTrigger = null; let selected = null;

  const options = (cur) => ['Hazard', 'Exposure', 'Vulnerability', 'Context', 'Ungrouped'].map((g) => { const ms = metas.filter((m) => m.group === g); return ms.length ? html`<optgroup label="${g}">${ms.map((m) => html`<option value="${m.id}"${m.id === cur?.id ? raw(' selected') : ''}>${m.title} (${m.dataType.replace('-', ' ')}; ${m.sc.temporal_coverage})</option>`)}</optgroup>` : ''; });
  mount($('#layer-picker'), html`<div class="stack-s"><label for="layer-select">Layer</label><select id="layer-select">${options(active)}</select>
<label for="county-select">Place filter</label><select id="county-select"><option value="">All counties</option>${Object.entries(COUNTIES).map(([k, v]) => html`<option value="${k}"${state.county === k ? raw(' selected') : ''}>${v}</option>`)}</select>
<label><input type="checkbox" id="compare-on"${second ? raw(' checked') : ''}> Compare two layers</label><div id="second-wrap"${second ? '' : raw(' hidden')}><label for="layer-select-2">Second layer</label><select id="layer-select-2">${options(second ?? active)}</select></div></div>`);

  const scopeName = () => (state.county ? COUNTIES[state.county] : 'All counties');
  const setUrl = () => history.replaceState(null, '', location.pathname + buildQuery({ layer: active.id, layer2: second?.id ?? null, county: state.county, legend: legendOpen }));
  const tableHref = () => '/atlas/table' + buildQuery({ layer: active.id, county: state.county });

  async function renderOne(meta, slot, idx) {
    const r = await loadRows(rel, meta, state.county);
    if (r.error) { mount(slot, releaseProblem({ state: 'error', reason: r.error }, { userAction: true })); return null; }
    const c = counts(r.rows);
    if (!r.breaks) { // no breaks declared in the sidecar: table only, no map colour (never a default scale)
      mount(slot, html`<section class="stack-s" aria-labelledby="lh-${idx}"><h2 id="lh-${idx}">${meta.title}</h2>${meta.isLst ? caveatStrip('Land surface temperature (LST): surface, not air temperature.') : ''}${countLineEl(countLine(scopeName(), c))}${stateCard('status', 'No map colours for this layer', html`<p>This release does not declare class breaks for this layer, so it is shown as a table only.</p><p><a href="${tableHref()}">Open the table</a></p>`, undefined, 3)}</section>`);
      return { meta, ...r, counts: c, tableOnly: true };
    }
    const labels = classLabels(r.breaks, meta.unit);
    mount(slot, html`<section class="stack-s" aria-labelledby="lh-${idx}"><h2 id="lh-${idx}">${meta.title}</h2>
${meta.isLst ? caveatStrip('Land surface temperature (LST): surface, not air temperature.') : ''}
${legendCard({ id: `legend-${idx}`, layerName: meta.title, dataType: meta.dataType, ramp: meta.ramp, classes: labels, unit: meta.unit, rangeText: `${labels[0]} up to ${labels[labels.length - 1]}`, breaksNote: r.breaksNote, isLst: meta.isLst, canShowStates: meta.canShowStates, source: meta.sc.source_version, date: meta.sc.temporal_coverage, aboutHref: `/atlas/layers/${meta.id}/`, scope: scopeName(), uncertainty: meta.uncertaintyShort, release: rel.version, open: legendOpen })}
${countLineEl(countLine(scopeName(), c))}<p class="t-footnote">Not a risk score. Area estimates; not population-weighted unless the layer says so.</p><div class="map-region map-canvas" id="map-${idx}" hidden></div></section>`);
    $$('.legend-card__toggle', slot).forEach((b) => b.addEventListener('click', () => { legendOpen = b.getAttribute('aria-expanded') !== 'true'; $$('.legend-card__toggle').forEach((x) => { x.setAttribute('aria-expanded', String(legendOpen)); document.getElementById(x.getAttribute('aria-controls')).hidden = !legendOpen; }); setUrl(); }));
    return { meta, ...r, counts: c };
  }

  async function render(userAction) {
    $('#table-link-a').setAttribute('href', tableHref());
    const slotA = $('#legend-slot'); const slotB = $('#map-compare-slot');
    $('#count-slot').textContent = '';
    const A = await renderOne(active, slotA, 'a');
    const B = second ? await renderOne(second, slotB, 'b') : (mount(slotB, html``), null);
    if (!A) return;
    if (A.tableOnly) { maps.splice(0).forEach((m) => m.destroy()); mount($('#map-note'), html`No map is drawn for this layer. <a href="${tableHref()}">Open the table</a>.`); $('#atlas-summary').textContent = summaryText(A.meta, A.metric, countLine(scopeName(), A.counts), rel.version); setUrl(); $('#atlas-download').hidden = false; return; }
    $('#atlas-summary').textContent = summaryText(A.meta, A.metric, countLine(scopeName(), A.counts), rel.version);
    setUrl();
    if (userAction) say.polite(`Legend updated: ${active.title}`);
    $('#atlas-download').hidden = false;
    await drawMaps(A, B?.tableOnly ? null : B);
  }

  async function drawMaps(A, B) {
    maps.splice(0).forEach((m) => m.destroy());
    const note = $('#map-note');
    const wgl = (await import('../map/webgl-check.js')).webglAvailable();
    if (!wgl) { mount(note, html`${SHARED.mapError}: <a href="${tableHref()}">open the table</a>.`); return; }
    if (!geo) { const g = await rel.getGeometry(); if (g.state !== 'ok') { mount(note, html`${SHARED.mapError} (geometry check failed): <a href="${tableHref()}">open the table</a>.`); return; } geo = g.geojson; }
    let lib;
    try { lib = await import('../map/atlas-map.js'); } catch { mount(note, html`${SHARED.mapError}: <a href="${tableHref()}">open the table</a>.`); return; }
    const mk = (R, idx) => { const el = $(`#map-${idx}`); el.hidden = false; const rows = new Map(R.rows.map((x) => [x.geoid, x])); return lib.createAtlasMap({ container: el, geojson: geo, rows, ramp: R.meta.ramp, label: R.meta.title, onSelect: (g) => openSheet(g, [A, B].filter(Boolean)) }); };
    maps.push(mk(A, 'a')); if (B) maps.push(mk(B, 'b'));
    if (maps.length === 2) { let busy = false; maps.forEach((m, i) => m.onMoveEnd(() => { if (busy) return; busy = true; maps[1 - i].jump(m.view()); busy = false; })); }
    mount(note, html`${SHARED.tractNote} Zoom stops at level 12. Data: ${A.meta.sc.attribution}. No basemap is used.
<span class="cluster"><button type="button" data-pan="-1,0">Pan left</button><button type="button" data-pan="1,0">Pan right</button><button type="button" data-pan="0,-1">Pan up</button><button type="button" data-pan="0,1">Pan down</button><button type="button" id="zin">Zoom in</button><button type="button" id="zout">Zoom out</button></span><span id="zoom-note" class="t-footnote"></span>`);
    const upd = () => { const max = maps[0].atMaxZoom(); $('#zin').disabled = max; $('#zoom-note').textContent = max ? SHARED.tractNote : ''; };
    $$('[data-pan]', note).forEach((b) => b.addEventListener('click', () => { const [x, y] = b.dataset.pan.split(',').map(Number); maps.forEach((m) => m.panBy(x * 150, y * 150)); }));
    $('#zin').addEventListener('click', () => { maps.forEach((m) => m.zoomIn()); setTimeout(upd, 400); }); $('#zout').addEventListener('click', () => { maps.forEach((m) => m.zoomOut()); setTimeout(upd, 400); });
    maps[0].onZoom(upd); upd();
  }

  function openSheet(geoid, Rs) {
    selected = geoid; maps.forEach((m) => m.select(geoid));
    lastTrigger = document.activeElement;
    const cards = Rs.map((R) => { const r = R.rows.find((x) => x.geoid === geoid); const c = r ? tableCells(r, R.meta) : null; return r ? numberCard({ metric: R.meta.title, value: r.value, unit: R.meta.unit, dataType: R.meta.dataType, place: `Census tract ${geoid}, ${r.county}; area mean, not population-weighted`, time: R.meta.sc.temporal_coverage, kind: R.meta.isLst ? 'lst' : 'other', nDates: R.meta.sc.n_unique_dates, interval: 'not quantified', state: r.state, source: R.meta.sc.source_version, release: rel.version, methodHref: `/atlas/layers/${R.meta.id}/` }) : html`<p>No row for this tract in ${R.meta.title}.</p>`; });
    const slot = $('#sheet-slot') ?? Object.assign(document.createElement('div'), { id: 'sheet-slot' });
    if (!slot.parentNode) $('#atlas-root').append(slot);
    setHtml(slot, sheet({ id: 'tract-sheet', title: `Tract ${geoid}`, body: html`<p>An area estimate, not a statement about any resident.</p>${cards}<p><a href="/atlas/tract/${geoid}/${buildQuery({ layer: active.id })}">Open the full tract page</a></p>` }));
    const sh = $('#tract-sheet'); sh.hidden = false; sh.focus();
    say.polite(`Selected: tract ${geoid}`);
    const close = () => { sh.hidden = true; selected = null; maps.forEach((m) => m.select('')); lastTrigger?.focus?.(); };
    $('[data-close]', sh).addEventListener('click', close);
    sh.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  $('#layer-select').addEventListener('change', (e) => { active = metas.find((m) => m.id === e.target.value); render(true); });
  $('#layer-select-2').addEventListener('change', (e) => { second = metas.find((m) => m.id === e.target.value); render(true); });
  $('#county-select').addEventListener('change', (e) => { state.county = e.target.value || null; render(true); });
  $('#compare-on').addEventListener('change', (e) => { $('#second-wrap').hidden = !e.target.checked; second = e.target.checked ? metas.find((m) => m.id !== active.id) ?? metas[0] : null; render(true); });
  $('#atlas-download').addEventListener('click', async () => { const r = await loadRows(rel, active, state.county); if (r.error) return; const blob = new Blob([buildCsv(active, r.metric, r.rows, rel.version, scopeName())], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${active.id}-${rel.version}.csv`; a.click(); URL.revokeObjectURL(a.href); });
  await render(false);
}
