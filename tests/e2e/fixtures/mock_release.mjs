// [mock] Fake data release. lst_mock declares NO display_breaks (table-only layer); canopy_mock declares them (map layer).
//  for e2e tests. NOT real data: every value, tract and hash here is invented by the QA suite.
// Built in memory so that SHA-256 values always match the bytes (the "wrong hash" variants alter one value on purpose).
import crypto from 'node:crypto';

export const MOCK_VERSION = '2099.01.1';
export const TRACT_OK = '12086000100';        // has a value in both layers
export const TRACT_NULL = '12086000200';      // value null in the LST layer ([mock] missing data)
export const TRACT_SUPPRESSED = '12011000100';
export const TRACT_LOW = '12099000100';
export const VALUE_OK = 37.4;                 // distinctive number, used to prove numbers are absent in the error state

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const j = (o) => JSON.stringify(o);

function prov(id, title, extra) {
  return { layer_id: id, title, layer_type: 'data', units: extra.units, quantity_kind: extra.quantity_kind, variable_kind: extra.variable_kind,
    temporal_coverage: '2099-06-01 to 2099-08-31 [mock]', source_version: '[mock] fake source v0', attribution: '[mock] invented data', n_unique_dates: 12,
    geography_vintage: '2020 [mock]', status_flags: extra.flags ?? [], display_group: extra.group, primary_metric: extra.metric, ...(extra.breaks ? { display_breaks: extra.breaks, display_breaks_basis: '[mock] fixed breaks invented for tests' } : {}) };
}
const sq = (x, y) => ({ type: 'Polygon', coordinates: [[[x, y], [x + 0.01, y], [x + 0.01, y + 0.01], [x, y + 0.01], [x, y]]] });

export function buildMockRelease({ wrongManifestSha = false, wrongLayerSha = false } = {}) {
  const lstRows = [
    { geoid: TRACT_OK, metric: 'lst_mean_c', value: VALUE_OK },
    { geoid: TRACT_NULL, metric: 'lst_mean_c', value: null },
    { geoid: TRACT_SUPPRESSED, metric: 'lst_mean_c', value: null, flags: ['suppressed_insufficient_data'] },
    { geoid: TRACT_LOW, metric: 'lst_mean_c', value: 31.2 },
  ];
  const canRows = [
    { geoid: TRACT_OK, metric: 'canopy_pct', value: 22 }, { geoid: TRACT_NULL, metric: 'canopy_pct', value: 41 },
    { geoid: TRACT_SUPPRESSED, metric: 'canopy_pct', value: 18 }, { geoid: TRACT_LOW, metric: 'canopy_pct', value: 55 },
  ];
  const files = {
    'layers/lst_mock.json': j({ layer_id: 'lst_mock', release_version: MOCK_VERSION, metrics: lstRows }),
    'layers/lst_mock.provenance.json': j(prov('lst_mock', '[mock] Land surface temperature', { units: 'degC', quantity_kind: 'land_surface_temperature', variable_kind: 'satellite_retrieval', group: 'Hazard', metric: 'lst_mean_c', flags: ['single_season_snapshot'] })),
    'layers/canopy_mock.json': j({ layer_id: 'canopy_mock', release_version: MOCK_VERSION, metrics: canRows }),
    'layers/canopy_mock.provenance.json': j(prov('canopy_mock', '[mock] Tree canopy', { units: 'percent', quantity_kind: 'tree_canopy_cover', variable_kind: 'model_based_estimate', group: 'Context', metric: 'canopy_pct', breaks: [20, 40, 60, 80] })),
  };
  const geometry = j({ type: 'FeatureCollection', features: [[TRACT_OK, -80.30, 25.70], [TRACT_NULL, -80.29, 25.70], [TRACT_SUPPRESSED, -80.20, 26.10], [TRACT_LOW, -80.10, 26.70]].map(([g, x, y]) => ({ type: 'Feature', properties: { GEOID: g }, geometry: sq(x, y) })) });
  const geoPath = 'data/geometry/mock_tracts.geojson';
  const outputs = Object.entries(files).map(([path, body]) => ({ path, sha256: sha(body), bytes: body.length, rows: 4 }));
  if (wrongLayerSha) outputs.find((o) => o.path === 'layers/lst_mock.json').sha256 = sha('tampered');
  const manifest = j({ release_version: MOCK_VERSION, finished_at: '2099-09-01T00:00:00Z', outputs, geometry: { path: geoPath, sha256: sha(geometry) } });
  const current = j({ version: MOCK_VERSION, manifest_sha256: wrongManifestSha ? sha('not the manifest') : sha(manifest) });
  const byUrl = { '/data/releases/CURRENT': current, [`/data/releases/${MOCK_VERSION}/manifest.json`]: manifest, ['/' + geoPath]: geometry };
  for (const [p, b] of Object.entries(files)) byUrl[`/data/releases/${MOCK_VERSION}/${p}`] = b;
  return byUrl; // url path -> body
}

// [mock] alert responses for /api/alerts (shape read from src/ui/alert-view.js)
export function mockAlerts(kind, now = Date.now()) {
  const base = { status: 'ok', fetched_at: new Date(now - 60_000).toISOString(), stale_after_minutes: 15, all_pilot_zones: true, zones: [] };
  if (kind === 'empty') return { ...base, alerts: [] };
  if (kind === 'active') return { ...base, alerts: [{ event: 'Heat Advisory [mock]', zones: [], ends: new Date(now + 3 * 3600_000).toISOString(), expires: new Date(now + 3 * 3600_000).toISOString(), sender_name: 'NWS Miami [mock]', instruction: 'Drink water [mock].', official_url: 'https://www.weather.gov/mfl/', known: true }] };
  throw new Error('unknown mock alert kind ' + kind);
}
