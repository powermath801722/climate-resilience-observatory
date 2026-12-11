/* Shared by Atlas, table, tract and Explore: load the layers a release lists, verified, and compute rows. A layer that fails a check is
   reported as an error and contributes no numbers. */
import { layerMeta, tractRows, primaryMetric, GROUPS } from '../data/layers.js';

export async function loadMetas(rel) {
  const ids = rel.layerIds();
  const out = []; const problems = [];
  await Promise.all(ids.map(async (id) => {
    const p = await rel.getProvenance(id);
    if (p.state !== 'ok') { problems.push({ id, reason: p.reason }); return; }
    if (p.provenance.layer_type === 'geometry') return;
    out.push(layerMeta(id, p.provenance));
  }));
  const order = [...GROUPS, 'Ungrouped'];
  out.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || a.title.localeCompare(b.title));
  return { metas: out, problems };
}
/** @returns {Promise<any>} */
export async function loadRows(rel, meta, county) {
  const l = await rel.getLayer(meta.id);
  if (l.state !== 'ok') return { error: l.reason };
  const metric = primaryMetric(l.layer, meta);
  if (!metric) return { error: 'no_metric' };
  return { metric, layer: l.layer, ...tractRows(l.layer, meta, metric, county) };
}
