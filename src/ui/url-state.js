/* View state that carries between pages lives in the query (ADR-0021 item 4): public selectors only. */
export const COUNTIES = Object.freeze({ '12086': 'Miami-Dade', '12011': 'Broward', '12099': 'Palm Beach' });
const LAYER_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/; // no dots: the same rule as the build's layer ids
const GEOID_RE = /^12(086|011|099)\d{6}$/;
const ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

export const isGeoid = (s) => GEOID_RE.test(String(s));
/** @param {string|URLSearchParams} search */
export function parseState(search) {
  const p = typeof search === 'string' ? new URLSearchParams(search) : search;
  const layer = p.get('layer');
  const county = p.get('county');
  const legend = p.get('legend');
  const ids = (p.get('ids') || '').split(',').filter((x) => ID_RE.test(x)).slice(0, 3);
  const page = Number.parseInt(p.get('page') || '1', 10);
  return {
    layer: layer && LAYER_RE.test(layer) ? layer : null,
    layer2: p.get('layer2') && LAYER_RE.test(p.get('layer2')) ? p.get('layer2') : null,
    county: county && Object.hasOwn(COUNTIES, county) ? county : null,
    legend: legend === 'open',
    ids,
    page: Number.isInteger(page) && page > 0 && page < 100000 ? page : 1,
  };
}
export function buildQuery(state) {
  const p = new URLSearchParams();
  if (state.layer) p.set('layer', state.layer);
  if (state.layer2) p.set('layer2', state.layer2);
  if (state.county) p.set('county', state.county);
  if (state.legend) p.set('legend', 'open');
  if (state.ids?.length) p.set('ids', state.ids.join(','));
  if (state.page && state.page > 1) p.set('page', String(state.page));
  const s = p.toString();
  return s ? '?' + s : '';
}
