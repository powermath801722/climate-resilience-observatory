/* MapLibre, loaded lazily (dynamic import) after the table and summary exist. CSP build and same-origin worker (worker-src 'self').
   No basemap, own outlines, maxZoom 12, one tab stop, arrow keys pan, +/- zoom, buttons for every drag (2.5.7). Not run in a browser in this session. */
import maplibregl from 'maplibre-gl/dist/maplibre-gl-csp.js';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-csp-worker.js?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import scales from '../styles/scales.json' with { type: 'json' };
import { mapStyle, joinFeatures, bboxOf, MAX_ZOOM, MIN_ZOOM, inkFor, rampColors, NO_DATA_FILL } from './style.js';

const ML = /** @type {any} */ (maplibregl).default ?? maplibregl;
ML.setWorkerUrl?.(workerUrl);

function tile(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x); return { width: w, height: h, data: x.getImageData(0, 0, w, h).data }; }
function addPatterns(map, ramp) {
  const hatch = scales.patterns.suppressed;
  map.addImage('hatch', tile(6, 6, (x) => { x.fillStyle = NO_DATA_FILL; x.fillRect(0, 0, 6, 6); x.strokeStyle = hatch.ink; x.lineWidth = hatch.linePx; x.beginPath(); x.moveTo(0, 6); x.lineTo(6, 0); x.moveTo(-1, 1); x.lineTo(1, -1); x.moveTo(5, 7); x.lineTo(7, 5); x.stroke(); }));
  rampColors(ramp).forEach((fill, i) => map.addImage(`dots-${ramp}-${i}`, tile(8, 8, (x) => { x.fillStyle = fill; x.fillRect(0, 0, 8, 8); x.fillStyle = inkFor(ramp, i); x.beginPath(); x.arc(4, 4, scales.patterns.caution.dotPx / 2, 0, 6.2832); x.fill(); })));
}

/**
 * @param {{container: HTMLElement, geojson: any, rows: Map<string, any>, ramp: string, onSelect: (geoid: string) => void, label: string}} o
 */
export function createAtlasMap(o) {
  const map = new ML.Map({ container: o.container, style: mapStyle(o.ramp), minZoom: MIN_ZOOM, maxZoom: MAX_ZOOM, attributionControl: false, keyboard: false, cooperativeGestures: !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches), dragRotate: false, pitchWithRotate: false, touchPitch: false, bounds: bboxOf(o.geojson) || undefined, fitBoundsOptions: { padding: 20 }, canvasContextAttributes: { antialias: false } });
  map.touchZoomRotate.disableRotation();
  let ramp = o.ramp; let ready = false; let pending = null;
  const ro = new Set();
  const apply = () => { map.getSource('tracts').setData(joinFeatures(o.geojson, o.rows)); };
  map.on('load', () => { addPatterns(map, ramp); ready = true; apply(); if (pending) { map.setFilter('sel-ring', pending); map.setFilter('sel-casing', pending); } });
  o.container.setAttribute('role', 'group'); o.container.setAttribute('tabindex', '0');
  o.container.setAttribute('aria-label', `${o.label}. Map of census tracts. Arrow keys pan, plus and minus zoom, Enter selects the tract at the centre. The table has the same data.`);
  o.container.addEventListener('keydown', (e) => {
    const k = e.key; const d = 120;
    if (k === 'ArrowLeft') map.panBy([-d, 0]); else if (k === 'ArrowRight') map.panBy([d, 0]); else if (k === 'ArrowUp') map.panBy([0, -d]); else if (k === 'ArrowDown') map.panBy([0, d]);
    else if (k === '+' || k === '=') map.zoomIn(); else if (k === '-') map.zoomOut();
    else if (k === 'Enter') { const p = map.project(map.getCenter()); const f = map.queryRenderedFeatures([p.x, p.y], { layers: ['fill-class', 'fill-suppressed', 'fill-nodata'] })[0]; if (f) o.onSelect(f.properties.geoid); }
    else return;
    e.preventDefault();
  });
  map.on('click', (e) => { const f = map.queryRenderedFeatures(e.point, { layers: ['fill-class', 'fill-suppressed', 'fill-nodata'] })[0]; if (f) o.onSelect(f.properties.geoid); });
  return {
    map,
    setRows(rows, newRamp) {
      o.rows = rows;
      if (newRamp !== ramp && ready) { ramp = newRamp; for (const l of ['fill-class']) map.setPaintProperty(l, 'fill-color', mapStyle(ramp).layers.find((x) => x.id === l).paint['fill-color']); rampColors(ramp).forEach((_, i) => { if (!map.hasImage(`dots-${ramp}-${i}`)) addPatterns(map, ramp); map.setLayoutProperty(`pat-caution-${i}`, 'visibility', 'visible'); map.setPaintProperty(`pat-caution-${i}`, 'fill-pattern', `dots-${ramp}-${i}`); }); }
      if (ready) apply();
    },
    select(geoid) { const f = ['==', ['get', 'geoid'], geoid || '']; pending = f; if (ready) { map.setFilter('sel-ring', f); map.setFilter('sel-casing', f); } },
    panBy: (dx, dy) => map.panBy([dx, dy]), zoomIn: () => map.zoomIn(), zoomOut: () => map.zoomOut(),
    atMaxZoom: () => map.getZoom() >= MAX_ZOOM - 0.01, atMinZoom: () => map.getZoom() <= MIN_ZOOM + 0.01,
    view: () => ({ center: map.getCenter(), zoom: map.getZoom() }),
    jump: (v) => map.jumpTo(v),
    onMoveEnd(cb) { map.on('moveend', cb); }, onZoom(cb) { map.on('zoom', cb); },
    destroy: () => map.remove(),
  };
}
