/* P18: layer table from the current release's sidecars; known missing data are listed as missing, never left out. */
import './common.js';
import { $, getRelease, releaseProblem, mount } from './lib.js';
import { loadMetas } from './layer-ctx.js';
import { dataTable, chip, statusBadge } from '../ui/components.js';
import { html } from '../ui/html.js';
const rel = await getRelease(); const p = releaseProblem(rel);
const missing = html`<h2>Known missing data</h2><ul><li>Air-conditioning ownership: not in any layer.</li><li>Power-outage exposure: not in any layer.</li><li>Tract-level night-time heat: not in any layer.</li></ul>`;
const slot = $('[data-island="data-sources"]');
if (p) mount(slot, html`${p}${missing}`);
else {
  const { metas } = await loadMetas(rel);
  mount(slot, html`<h2>Layers in release ${rel.version}</h2>${dataTable({ id: 'layers', caption: `Layers in release ${rel.version}`, rowHeader: 'title', columns: [{ key: 'title', label: 'Layer' }, { key: 'src', label: 'Source and version' }, { key: 'ret', label: 'Retrieved' }, { key: 'lic', label: 'Licence' }, { key: 'sum', label: 'Checksum (SHA-256)' }, { key: 'st', label: 'Status' }],
    rows: metas.map((m) => ({ title: html`<a href="/atlas/layers/${m.id}/">${m.title}</a>`, src: `${m.sc.source_version}`, ret: m.sc.retrieved_at, lic: m.sc.licence, sum: m.sc.checksum_sha256, st: m.status.length ? html`${m.status.map((s) => html`${statusBadge(s)} `)}` : 'None' })) })}${missing}`);
}
