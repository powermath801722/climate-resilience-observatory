// Pilot NWS forecast zones and their county zones (no imports; safe for `public` functions and the front end).
// Source: docs/research/dataset-inventory.md lines 97-99 (zone ids and short names) and
// docs/research/heat-stress-step10-answers.md §1.3 (ten pilot zones; county ids as a safety net in the query).
// The short names ("Metropolitan", "Coastal", ...) come from dataset-inventory.md and are NOT verified against the
// official NWS zone list this session (weather.gov was not reachable). Display form: "<County> <name> (<id>)".

export const COUNTY_ZONES = Object.freeze({
  FLC099: 'Palm Beach',
  FLC011: 'Broward',
  FLC086: 'Miami-Dade',
});

/** id -> { county (FLC id), name (short label) } for the ten pilot public forecast zones. */
export const PILOT_ZONES = Object.freeze({
  FLZ067: Object.freeze({ county: 'FLC099', name: 'Palm Beach Inland' }),
  FLZ068: Object.freeze({ county: 'FLC099', name: 'Palm Beach Metro' }),
  FLZ168: Object.freeze({ county: 'FLC099', name: 'Palm Beach Coastal' }),
  FLZ071: Object.freeze({ county: 'FLC011', name: 'Broward Inland' }),
  FLZ072: Object.freeze({ county: 'FLC011', name: 'Broward Metro' }),
  FLZ172: Object.freeze({ county: 'FLC011', name: 'Broward Coastal' }),
  FLZ073: Object.freeze({ county: 'FLC086', name: 'Miami-Dade Inland' }),
  FLZ074: Object.freeze({ county: 'FLC086', name: 'Miami-Dade Metropolitan' }),
  FLZ173: Object.freeze({ county: 'FLC086', name: 'Miami-Dade Coastal' }),
  FLZ174: Object.freeze({ county: 'FLC086', name: 'Miami-Dade Far South' }),
});

export const PILOT_ZONE_IDS = Object.freeze(Object.keys(PILOT_ZONES));

/** The 13 ids sent upstream, in the order of the recorded sample request (nws-alerts-pilot-zones.json). */
export const UPSTREAM_ZONE_QUERY_IDS = Object.freeze([
  'FLZ067', 'FLZ068', 'FLZ168', 'FLZ071', 'FLZ072', 'FLZ172', 'FLZ073', 'FLZ074', 'FLZ173', 'FLZ174',
  'FLC086', 'FLC011', 'FLC099',
]);

/** "Miami-Dade Metropolitan (FLZ074)" */
export function zoneLabel(id) {
  const z = PILOT_ZONES[id];
  return z ? `${z.name} (${id})` : id;
}
