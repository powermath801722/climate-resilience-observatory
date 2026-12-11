/* P06: the full non-map path. Paginated (50, a proposal), default order tract id, county filter, sort buttons only on tract id and county. */
import './common.js';
import { $, $$, say, getRelease, releaseProblem, offlineNote, mount } from './lib.js';
import { loadMetas, loadRows } from './layer-ctx.js';
import { parseState, buildQuery, COUNTIES } from '../ui/url-state.js';
import { dataTable, pager, countLineEl } from '../ui/components.js';
import { html, raw } from '../ui/html.js';
import { counts, tableCells, sortRows, pageRows, sortPolicy, buildCsv } from '../data/layers.js';
import { countLine, SHARED } from '../data/data-states.js';

const root = $('#table-root');
const st = parseState(location.search);
const rel = await getRelease();
const problem = releaseProblem(rel);
if (problem) mount(root, problem);
else {
  const { metas } = await loadMetas(rel);
  if (!metas.length) mount(root, releaseProblem({ state: 'error', reason: 'no_layers' }));
  else {
    let meta = metas.find((m) => m.id === st.layer) ?? metas[0]; let page = st.page; let sort = /** @type {{key: string, dir: 'ascending'|'descending'}} */ ({ key: 'geoid', dir: 'ascending' }); let data = null;
    const off = offlineNote(rel);
    const draw = async (user) => {
      data = await loadRows(rel, meta, st.county);
      if (data.error) { mount($('#table-body'), releaseProblem({ state: 'error', reason: data.error }, { userAction: true })); return; }
      const scope = st.county ? COUNTIES[st.county] : 'All counties';
      const pol = sortPolicy(meta);
      const sorted = sortRows(data.rows, sort.key, sort.dir);
      const pg = pageRows(sorted, page); page = pg.page;
      const cells = pg.rows.map((r) => tableCells(r, meta));
      mount($('#table-body'), html`${countLineEl(countLine(scope, counts(data.rows)))}
${pager({ page: pg.page, pageSize: pg.pageSize, total: pg.total })}
${dataTable({ id: 'tracts', caption: `${meta.title}: ${data.metric} by census tract, ${scope}, release ${rel.version}`, rowHeader: 'geoid', sort,
  columns: [{ key: 'geoid', label: 'Tract ID', sortable: true }, { key: 'county', label: 'County', sortable: true }, { key: 'value', label: `Value (${meta.unit})`, num: true, note: pol.valueNote }, { key: 'moe', label: 'Margin or spread', num: true }, { key: 'state', label: 'Data state' }, { key: 'flags', label: 'Flags' }], rows: cells })}
<p class="t-footnote">Order: tract ID. ${pol.valueNote} Area estimates; not statements about any resident.${meta.isLst ? ' Land surface temperature is surface, not air temperature.' : ''}</p>`);
      history.replaceState(null, '', location.pathname + buildQuery({ layer: meta.id, county: st.county, page }));
      if (user) say.polite(`Showing rows ${pg.total ? (pg.page - 1) * pg.pageSize + 1 : 0} to ${Math.min(pg.total, pg.page * pg.pageSize)} of ${pg.total}`);
    };
    mount(root, html`${off ? html`<p class="offline-notice"><span class="offline-label">${off}</span></p>` : ''}<div class="stack-s"><label for="t-layer">Layer</label><select id="t-layer">${metas.map((m) => html`<option value="${m.id}"${m.id === meta.id ? raw(' selected') : ''}>${m.title}</option>`)}</select>
<label for="t-county">County</label><select id="t-county"><option value="">All counties</option>${Object.entries(COUNTIES).map(([k, v]) => html`<option value="${k}"${st.county === k ? raw(' selected') : ''}>${v}</option>`)}</select><button type="button" id="t-dl">Download with provenance</button></div><div id="table-body">${SHARED.loading('table')}</div>`);
    $('#t-layer').addEventListener('change', (e) => { meta = metas.find((m) => m.id === e.target.value); page = 1; draw(true); });
    $('#t-county').addEventListener('change', (e) => { st.county = e.target.value || null; page = 1; draw(true); });
    $('#t-dl').addEventListener('click', () => { if (!data || data.error) return; const b = new Blob([buildCsv(meta, data.metric, sortRows(data.rows, sort.key, sort.dir), rel.version, st.county ? COUNTIES[st.county] : 'All counties')], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${meta.id}-${rel.version}.csv`; a.click(); URL.revokeObjectURL(a.href); });
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.page) { page = Number(b.dataset.page); draw(true).then(() => $('#rows-status')?.focus?.()); }
      if (b.dataset.sort) { sort = { key: b.dataset.sort, dir: sort.key === b.dataset.sort && sort.dir === 'ascending' ? 'descending' : 'ascending' }; draw(true).then(() => $(`[data-sort="${sort.key}"]`)?.focus()); say.polite(`Sorted by ${b.dataset.sort === 'geoid' ? 'tract ID' : 'county'}, ${sort.dir}`); }
    });
    await draw(false);
  }
}
