/* Descriptive association for Explore. NAIVE interval: assumes independent tracts, which spatial autocorrelation violates, so the interval is
   too narrow and is labelled "naive" on screen until the statistician supplies a spatially robust one (page-specs P11). Pure, tested. */
export function pearson(xs, ys) {
  const n = xs.length;
  if (n < 4 || n !== ys.length) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { const dx = xs[i] - mx, dy = ys[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
  if (sxx === 0 || syy === 0) return null;
  const r = Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)));
  if (Math.abs(r) === 1 || n < 4) return { r, n, low: r, high: r };
  const z = Math.atanh(r), se = 1 / Math.sqrt(n - 3);
  return { r, n, low: Math.tanh(z - 1.96 * se), high: Math.tanh(z + 1.96 * se) };
}
export function strengthWord(r) {
  const a = Math.abs(r);
  return a < 0.1 ? 'almost no' : a < 0.3 ? 'a weak' : a < 0.5 ? 'a moderate' : 'a strong';
}
/** Plain-language direction and strength, association wording only (no "effect", "impact", "because"). */
export function associationText(nameX, nameY, s) {
  if (!s) return 'Too few tracts with values in both indicators to describe an association.';
  const dir = s.r > 0 ? 'positive' : 'negative';
  return `Across ${s.n} tracts, ${nameX} and ${nameY} have ${strengthWord(s.r)} ${Math.abs(s.r) < 0.1 ? '' : dir + ' '}association: correlation ${s.r.toFixed(2)}, naive 95% interval ${s.low.toFixed(2)} to ${s.high.toFixed(2)} (ignores spatial autocorrelation, so too narrow). This describes areas, not individuals, and is not evidence of cause.`.replace('  ', ' ');
}
