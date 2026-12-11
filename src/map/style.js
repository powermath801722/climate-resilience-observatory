/* Pure style builders for the Atlas map (no MapLibre import, so they are unit-tested in Node). Colours come from scales.json (standards 2, 4, 5.2, 7.11, 7.14). */
import scales from '../styles/scales.json' with { type: 'json' };

export const MAX_ZOOM = 12; // presentation cap (page-specs P05; fallback 11 if the T5 rule fails; not yet tested)
export const MIN_ZOOM = 6;
export const NO_DATA_FILL = scales.noData.fill;

export const rampColors = (ramp) => scales.ramps[ramp].classes;
export const inkFor = (ramp, i) => (scales.inks.perClass[ramp][i] === 'dark' ? scales.inks.dark : scales.inks.light);

/** Feature properties the style reads. kind: class | suppressed | nodata. */
export function featureProps(row) {
  if (!row) return { kind: 'nodata', cls: -1, state: 'No data', value: null };
  if (row.state === 'Suppressed') return { kind: 'suppressed', cls: -1, state: row.state, value: null };
  if (row.cls === null || row.state === 'No data') return { kind: 'nodata', cls: -1, state: 'No data', value: null };
  return { kind: 'class', cls: row.cls, state: row.state, value: row.value };
}

export function fillColorExpr(ramp) {
  const c = rampColors(ramp);
  /** @type {any[]} */
  return ['match', ['get', 'cls'], ...c.flatMap((hex, i) => [i, hex]), NO_DATA_FILL];
}

/** Layer specs, bottom to top. Patterns are separate layers because a per-class sprite is a fixed name. */
export function layerSpecs(ramp) {
  const src = 'tracts';
  /** @type {any[]} */
  const layers = [
    { id: 'bg', type: 'background', paint: { 'background-color': scales.mapGround } },
    { id: 'fill-class', type: 'fill', source: src, filter: ['==', ['get', 'kind'], 'class'], paint: { 'fill-color': fillColorExpr(ramp) } },
    { id: 'fill-suppressed', type: 'fill', source: src, filter: ['==', ['get', 'kind'], 'suppressed'], paint: { 'fill-color': NO_DATA_FILL } },
    { id: 'pat-suppressed', type: 'fill', source: src, filter: ['==', ['get', 'kind'], 'suppressed'], paint: { 'fill-pattern': 'hatch' } },
    { id: 'fill-nodata', type: 'fill', source: src, filter: ['==', ['get', 'kind'], 'nodata'], paint: { 'fill-color': NO_DATA_FILL } },
  ];
  for (let i = 0; i < 5; i++) layers.push({ id: `pat-caution-${i}`, type: 'fill', source: src, filter: ['all', ['==', ['get', 'kind'], 'class'], ['==', ['get', 'state'], 'Use with caution'], ['==', ['get', 'cls'], i]], paint: { 'fill-pattern': `dots-${ramp}-${i}` } });
  const [a, b] = scales.outline.tractBoundary.strokes;
  layers.push(
    { id: 'tract-dark', type: 'line', source: src, minzoom: 7, paint: { 'line-color': a.color, 'line-width': a.widthPx } },
    { id: 'tract-light', type: 'line', source: src, minzoom: 7, paint: { 'line-color': b.color, 'line-width': b.widthPx, 'line-offset': 1 } },
    { id: 'line-nodata', type: 'line', source: src, filter: ['==', ['get', 'kind'], 'nodata'], paint: { 'line-color': scales.inks.dark, 'line-width': 2, 'line-dasharray': [3, 2] } },
    { id: 'sel-casing', type: 'line', source: src, filter: ['==', ['get', 'geoid'], ''], paint: { 'line-color': scales.selection.casing, 'line-width': scales.selection.ringPx + 2 * scales.selection.casingPx } },
    { id: 'sel-ring', type: 'line', source: src, filter: ['==', ['get', 'geoid'], ''], paint: { 'line-color': scales.selection.ring, 'line-width': scales.selection.ringPx } },
  );
  return layers;
}

export function mapStyle(ramp) {
  return { version: 8, sources: { tracts: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } } }, layers: layerSpecs(ramp) };
}
export function geoidOf(f) { return String(f?.properties?.GEOID ?? f?.properties?.geoid ?? f?.properties?.GEOID20 ?? ''); }
/** Join row states into features without mutating the verified geometry. */
export function joinFeatures(geojson, rowsByGeoid) {
  return { type: 'FeatureCollection', features: (geojson.features || []).map((f) => { const g = geoidOf(f); return { type: 'Feature', geometry: f.geometry, properties: { geoid: g, ...featureProps(rowsByGeoid.get(g)) } }; }) };
}
export function bboxOf(geojson) {
  let w = 180, s = 90, e = -180, n = -90;
  const walk = (c) => { if (typeof c[0] === 'number') { w = Math.min(w, c[0]); e = Math.max(e, c[0]); s = Math.min(s, c[1]); n = Math.max(n, c[1]); } else c.forEach(walk); };
  (geojson.features || []).forEach((f) => f.geometry && walk(f.geometry.coordinates));
  return w > e ? null : [[w, s], [e, n]];
}
