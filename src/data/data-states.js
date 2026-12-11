/* The six data states of page-specs 1.3 (exact names and strings; Sable's legend text verbatim from standards 5.2) and the
   shared strings of 1.2 and 1.2.1. Tests match these strings. One list; change in one commit with Wren and Sable. */

export const STATE_NAMES = Object.freeze(['Normal', 'Use with caution', 'Suppressed', 'Flagged data', 'No data', 'Water']);

export const FLAG_TEXT = Object.freeze({
  cloud_contaminated: 'Cloud-contaminated scene',
  small_population: 'Small population',
  no_land: 'No land',
});

/** Pipeline flag -> data state. Suppression flag names follow the pipeline (suppressed_insufficient_data). */
export function classifyFlags(flags) {
  const f = new Set(flags || []);
  if ([...f].some((x) => x.startsWith('suppressed'))) return 'Suppressed';
  if (f.has('outside_coverage') || f.has('no_data')) return 'No data';
  if (f.has('unreliable') || f.has('use_with_caution')) return 'Use with caution';
  if ([...f].some((x) => Object.hasOwn(FLAG_TEXT, x))) return 'Flagged data';
  return 'Normal';
}

export const LEGEND_TEXT = Object.freeze({
  'Use with caution': 'Dots: estimate unreliable, use with caution',
  Suppressed: 'Hatch: suppressed, insufficient data',
  'Flagged data': 'Cloud-contaminated scene; Small population; No land',
  'No data': 'No data',
});

/** Table text for the value cell and the state cell. `reason` comes from the statistician's closed list; absent means none given. */
/** @param {string} state @param {{value?: any, reason?: string, flags?: string[]}} [o] */
export function tableText(state, o = {}) {
  const { value, reason, flags } = o;
  const why = reason ? `: ${reason}` : '';
  switch (state) {
    case 'Use with caution': return { value: String(value), state: `Use with caution${why}` };
    case 'Suppressed': return { value: 'Suppressed', state: `Suppressed${why}` };
    case 'No data': return { value: 'No data', state: 'No data: outside coverage' };
    case 'Flagged data': return { value: String(value), state: (flags || []).map((x) => FLAG_TEXT[x]).filter(Boolean).join('; ') || 'Flagged data' };
    default: return { value: String(value), state: 'Normal' };
  }
}

export function ariaText(state, { tract, value, unit, range, reason, flags }) {
  switch (state) {
    case 'Use with caution': return `${tract}, ${value} ${unit}, use with caution, estimate unreliable${reason ? ': ' + reason : ''}`;
    case 'Suppressed': return `${tract}, suppressed, insufficient data${reason ? ': ' + reason : ''}`;
    case 'No data': return `${tract}, no data, outside coverage, not a measured zero`;
    case 'Flagged data': return `${tract}, ${value} ${unit}, flagged: ${(flags || []).map((x) => FLAG_TEXT[x]).filter(Boolean).join(', ')}`;
    default: return `${tract}, ${value} ${unit}${range ? ', ' + range : ''}`;
  }
}

/** Count line (standards 5.2): layer and place filter, never the viewport. Zero counts omitted. */
export function countLine(scope, c) {
  const parts = [];
  if (c.suppressed) parts.push(`${c.suppressed} tracts suppressed`);
  if (c.flagged) parts.push(`${c.flagged} flagged`);
  if (c.caution) parts.push(`${c.caution} use with caution`);
  if (c.noData) parts.push(`${c.noData} no data`);
  if (!parts.length) return `${scope}: all ${c.total} tracts have values and no flags.`;
  return `${scope}: ${parts.join(', ')}, ${c.total} tracts in total.`;
}

/** Shared page states (1.2). */
export const SHARED = Object.freeze({
  loading: (name) => `Loading ${name}`,
  noRelease: 'No data release has been published yet.',
  noReleasePending: 'The first release is pending: the data pipeline has not yet produced a release that a person has reviewed and published. No map, count or table is shown until it does.',
  releaseError: 'We could not use the data release. A check failed, so no numbers are shown.',
  offlineBanner: (date) => `You are offline. Showing a saved copy from ${date}.`,
  mapError: 'The map could not load. The table has the same data',
  tractNote: 'Tract averages are not shown at finer scales.',
  lstSortNote: 'Sorting is not offered for this layer: one summer of satellite data is not enough to put tracts in order.',
  lstSortNoteGate: 'Sorting is not offered for this layer: the ranking has not yet passed its stability check.',
  healthSortNote: 'Sorting is not offered on health measures',
  unpublished: 'Not yet published, and why',
  libraryMeta: 'Citation metadata verified (finding not checked)',
});
