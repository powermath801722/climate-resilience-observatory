/* P11 Explore: two indicators, association with a naive interval first, table of plotted tracts, excluded counts in the 1.3 state names.
   The chart is an enhancement that mounts after the summary and table exist. */
import './common.js';
import { $, say, getRelease, releaseProblem, mount } from './lib.js';
import { loadMetas, loadRows } from './layer-ctx.js';
import { chartFigure, dataTable, stateCard, methodWarning } from '../ui/components.js';
import { html, raw } from '../ui/html.js';
import { pearson, associationText } from '../data/stats.js';

const root = $('#explore-root');
const rel = await getRelease(); const p = releaseProblem(rel);
if (p) mount(root, html`${p}${stateCard('status', 'Choose two indicators', 'Indicator choices appear once a data release is published.')}`);
else {
  const { metas } = await loadMetas(rel);
  if (metas.length < 2) mount(root, stateCard('status', 'Choose two indicators', 'This release has fewer than two indicators, so no comparison is possible.'));
  else {
    const opt = (cur) => metas.map((m) => html`<option value="${m.id}"${m.id === cur ? raw(' selected') : ''}>${m.title}</option>`);
    mount(root, html`<form class="stack-s" id="ex-form"><label for="ex-x">Indicator on the horizontal axis</label><select id="ex-x">${opt(metas[0].id)}</select><label for="ex-y">Indicator on the vertical axis</label><select id="ex-y">${opt(metas[1].id)}</select></form><div id="ex-out" aria-live="polite"></div>`);
    const draw = async () => {
      const mx = metas.find((m) => m.id === $('#ex-x').value), my = metas.find((m) => m.id === $('#ex-y').value);
      if (mx.id === my.id) { mount($('#ex-out'), stateCard('status', 'Choose two indicators', 'Pick two different indicators.')); return; }
      const [a, b] = await Promise.all([loadRows(rel, mx, null), loadRows(rel, my, null)]);
      if (a.error || b.error) { mount($('#ex-out'), releaseProblem({ state: 'error', reason: a.error || b.error }, { userAction: true })); return; }
      const bm = new Map(b.rows.map((r) => [r.geoid, r]));
      const pts = []; const ex = { suppressed: 0, noData: 0 };
      for (const r of a.rows) { const q = bm.get(r.geoid); if (!q) { ex.noData++; continue; } if (r.value === null || q.value === null) { (r.state === 'Suppressed' || q.state === 'Suppressed' ? (ex.suppressed++) : (ex.noData++)); continue; } pts.push({ id: r.geoid, x: r.value, y: q.value }); }
      const s = pearson(pts.map((d) => d.x), pts.map((d) => d.y));
      const summary = associationText(`${mx.title} (${mx.unit})`, `${my.title} (${my.unit})`, s);
      const tbl = dataTable({ id: 'ex-table', caption: 'Tracts plotted', rowHeader: 'id', columns: [{ key: 'id', label: 'Tract ID' }, { key: 'x', label: `${mx.title} (${mx.unit})`, num: true }, { key: 'y', label: `${my.title} (${my.unit})`, num: true }], rows: pts.slice(0, 500) });
      mount($('#ex-out'), html`<p>${methodWarning()}</p><p><strong>${summary}</strong></p><p>${ex.suppressed + ex.noData} tracts excluded: ${ex.suppressed} suppressed, ${ex.noData} no data. Intervals shown are naive.</p>
${chartFigure({ id: 'ex-chart', title: `${my.title} against ${mx.title}`, unit: `${my.unit} against ${mx.unit}`, labels: { metric: `${mx.title} and ${my.title}`, dataType: mx.dataType, place: 'Census tracts, three counties; not population-weighted', time: `${mx.sc.temporal_coverage}; ${my.sc.temporal_coverage}`, uncertainty: 'naive interval only; spatial autocorrelation not accounted for' }, summary, tableHtml: html`${tbl}${pts.length > 500 ? html`<p class="t-footnote">First 500 of ${pts.length} tracts shown; the Atlas table has all rows.</p>` : ''}` })}`);
      say.polite(summary);
      const chart = $('#ex-chart [data-plot]');
      if (chart && pts.length) (await import('../charts/plot.js')).scatter({ el: chart, data: pts, xLabel: `${mx.title} (${mx.unit})`, yLabel: `${my.title} (${my.unit})`, label: `Scatter of ${my.title} against ${mx.title} by tract`, description: summary }).catch(() => {});
    };
    $('#ex-x').addEventListener('change', draw); $('#ex-y').addEventListener('change', draw); await draw();
  }
}
