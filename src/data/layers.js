/* Layer model: sidecar -> display metadata, fixed class breaks, row states, counts, table rows and sort rules.
   Pure functions (tested). Rulings applied: no quantiles on a single_season_snapshot layer (ruling 1k); no LST sort control (ruling 1);
   default order tract id; no ordinal rank anywhere. ASSUMPTIONS (flagged in the hand-off): layer rows are {geoid, metric, value, flags?, moe?};
   the sidecar may carry primary_metric and display_group; geometry features carry the GEOID in properties.GEOID or properties.geoid. */
import { classifyFlags, FLAG_TEXT, tableText, SHARED } from './data-states.js';
import { COUNTIES } from '../ui/url-state.js';

export const GROUPS = ['Hazard', 'Exposure', 'Vulnerability', 'Context'];
const TYPE_BY_KIND = { observation: 'station-observation', satellite_retrieval: 'satellite-retrieval', reanalysis_model_estimate: 'reanalysis', projection: 'projection', survey_estimate: 'survey-estimate', model_based_estimate: 'model-estimate' };

export function layerMeta(id, sc) {
  const flags = sc.status_flags || [];
  const lst = sc.quantity_kind === 'land_surface_temperature';
  const heatAir = /air_temperature|heat_index|wbgt|utci/.test(sc.quantity_kind || '');
  return {
    id, title: sc.title || id, group: GROUPS.includes(sc.display_group) ? sc.display_group : 'Ungrouped',
    dataType: TYPE_BY_KIND[sc.variable_kind] || 'model-estimate',
    ramp: lst ? 'ember' : heatAir ? 'plum' : 'teal',
    unit: String(sc.units || '').split(';')[0].trim() || 'unit not stated', isLst: lst, isSnapshot: flags.includes('single_season_snapshot'),
    status: flags.filter((f) => ['experimental', 'model-based', 'archived-unofficial', 'preliminary', 'context only'].includes(f)),
    canShowStates: true, primaryMetric: sc.primary_metric || null, displayBreaks: validBreaks(sc.display_breaks), breaksBasis: typeof sc.display_breaks_basis === 'string' ? sc.display_breaks_basis : null, uncertaintyShort: typeof sc.uncertainty_short === 'string' && sc.uncertainty_short.trim() ? sc.uncertainty_short.trim() : null, sc,
  };
}

/** Breaks the sidecar declares: exactly 4 finite numbers, strictly ascending. Anything else counts as "not declared". */
export function validBreaks(v) {
  if (!Array.isArray(v) || v.length !== 4) return null; // four breaks = the five classes of a ramp
  return v.every((x, i) => Number.isFinite(x) && (i === 0 || x > v[i - 1])) ? [...v] : null;
}
/** Class breaks come only from the layer's sidecar (display_breaks). No default, no per-view fallback, never quantiles:
 *  a layer without declared breaks has no map colour and is shown as a table (visualization-standards 1.4; Sable review 1.1, F-4). */
export function breaksFor(meta) {
  if (!meta.displayBreaks) return null;
  return { breaks: meta.displayBreaks, note: `Fixed breaks, ${meta.unit}${meta.breaksBasis ? '. ' + meta.breaksBasis : ''}`, kind: 'fixed' };
}
export function classIndex(value, breaks) { let i = 0; while (i < breaks.length && value >= breaks[i]) i++; return i; }
export function classLabels(breaks, unit, dec) {
  if (dec === undefined) dec = breaks.every((b) => Number.isInteger(b)) ? 0 : 1; // no more decimals than the breaks have
  const f = (x) => Number(x).toFixed(dec);
    return [`Under ${f(breaks[0])} ${unit}`, ...breaks.slice(1).map((b, i) => `${f(breaks[i])} to under ${f(b)} ${unit}`), `${f(breaks[breaks.length - 1])} ${unit} and above`];
}

export const tractName = (geoid) => `Tract ${geoid}`;
export const countyOf = (geoid) => COUNTIES[geoid.slice(0, 5)] ?? 'Unknown county';

export function primaryMetric(layer, meta) {
  if (meta.primaryMetric) return meta.primaryMetric;
  const counts = new Map();
  for (const r of layer.metrics) counts.set(r.metric, (counts.get(r.metric) || 0) + 1);
  const names = [...counts.keys()].sort();
  return names.find((n) => !/(_sd|_p90|_n|clear_frac|n_valid_px|moe)/.test(n)) ?? names[0] ?? null;
}

/** One row per tract for the metric; state and class computed here, never from colour. */
export function tractRows(layer, meta, metric, county) {
  const picked = layer.metrics.filter((r) => r.metric === metric && (!county || r.geoid.startsWith(county)));
  const b = breaksFor(meta);
  const breaks = b ? b.breaks : null; const note = b ? b.note : null;
  const rows = picked.map((r) => {
    let state = classifyFlags(r.flags);
    if (r.value === null && state !== 'Suppressed') state = 'No data';
    const has = typeof r.value === 'number' && state !== 'Suppressed' && state !== 'No data';
    return { geoid: r.geoid, county: countyOf(r.geoid), value: has ? r.value : null, moe: r.moe ?? null, flags: r.flags || [], state, cls: has && breaks ? classIndex(r.value, breaks) : null };
  }).sort((a, b) => (a.geoid < b.geoid ? -1 : a.geoid > b.geoid ? 1 : 0)); // default order: tract id
  return { rows, breaks, breaksNote: note };
}

export function counts(rows) {
  const c = { total: rows.length, suppressed: 0, flagged: 0, caution: 0, noData: 0 };
  for (const r of rows) {
    if (r.state === 'Suppressed') c.suppressed++;
    else if (r.state === 'No data') c.noData++;
    else if (r.state === 'Use with caution') c.caution++;
    if (r.flags.some((f) => Object.hasOwn(FLAG_TEXT, f))) c.flagged++;
  }
  return c;
}

export function sortPolicy(meta) {
  // Ruling 1: no LST sort control until D15c, V6 and V7; never on a snapshot. Value sorting elsewhere needs rank bands (not available in 12A).
  const note = meta.isLst ? (meta.isSnapshot ? SHARED.lstSortNote : SHARED.lstSortNoteGate) : 'Sorting by value is not offered in this release: rank bands are not yet available.';
  return { sortable: ['geoid', 'county'], valueNote: note };
}
export function sortRows(rows, key, dir) {
  const k = key === 'county' ? 'county' : 'geoid';
  const s = [...rows].sort((a, b) => (a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : a.geoid < b.geoid ? -1 : 1));
  return dir === 'descending' ? s.reverse() : s;
}
export function pageRows(rows, page, size = 50) {
  const last = Math.max(1, Math.ceil(rows.length / size));
  const p = Math.min(Math.max(1, page), last);
  return { page: p, pageSize: size, total: rows.length, rows: rows.slice((p - 1) * size, p * size) };
}
export function tableCells(r, meta) {
  const t = tableText(r.state, { value: r.value === null ? '' : r.value, flags: r.flags });
  return { geoid: r.geoid, county: r.county, value: r.state === 'Suppressed' || r.state === 'No data' ? t.value : `${r.value} ${meta.unit}`, moe: r.moe ?? 'not quantified', state: t.state, flags: r.flags.map((f) => FLAG_TEXT[f] ?? f).join('; ') || 'None' };
}
export function summaryText(meta, metric, scopeLine, release) {
  return `${meta.title}: ${metric}, ${meta.unit}, release ${release}. ${meta.isLst ? 'Land surface temperature is the surface seen by a satellite, not air temperature. ' : ''}Tract averages; not population-weighted unless the layer says so. ${scopeLine}`;
}
export function csvEscape(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // spreadsheet formula guard
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
/** Download carries caveats and labels: never a numbers-only export, never a rank column. */
export function buildCsv(meta, metric, rows, release, scope) {
  const head = [`# ${meta.title}; metric ${metric}; unit ${meta.unit}; release ${release}; scope ${scope}`, `# ${meta.isLst ? 'Land surface temperature (surface, not air temperature). ' : ''}Area estimates, not statements about any resident.`, `# Source and caveats: /atlas/layers/${meta.id}/`];
  const lines = rows.map((r) => { const c = tableCells(r, meta); return [c.geoid, c.county, c.value, c.moe, c.state, c.flags].map(csvEscape).join(','); });
  return [...head, 'tract_id,county,value,margin_or_spread,data_state,flags', ...lines].join('\n') + '\n';
}
