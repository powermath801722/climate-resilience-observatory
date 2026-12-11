/* Observable Plot, loaded lazily after the table and text summary exist (ADR-0021 item 7). Sets ariaLabel and ariaDescription. */
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export async function scatter({ el, data, xLabel, yLabel, label, description }) {
  const Plot = /** @type {any} */ (await import('@observablehq/plot'));
  const chart = Plot.plot({
    ariaLabel: label, ariaDescription: description, width: Math.min(720, el.clientWidth || 640), height: 420, marginLeft: 56, marginBottom: 48,
    x: { label: xLabel, grid: true }, y: { label: yLabel, grid: true },
    marks: [Plot.dot(data, { x: 'x', y: 'y', r: 3, stroke: css('--ink-outline'), fill: css('--surface'), strokeWidth: 1.5, title: (d) => `Tract ${d.id}: ${d.x}, ${d.y}`, ariaLabel: (d) => `Tract ${d.id}`, ariaDescription: (d) => `${xLabel} ${d.x}; ${yLabel} ${d.y}` }), Plot.frame({ stroke: css('--border-strong') })],
  });
  chart.querySelectorAll('style').forEach((x) => x.remove()); // Plot appends a <style>; CSP style-src 'self' blocks it, so its rules ship in components.css
  el.replaceChildren(chart);
  el.removeAttribute('aria-hidden');
}
export async function line({ el, data, xLabel, yLabel, label, description, observed = true }) {
  const Plot = /** @type {any} */ (await import('@observablehq/plot'));
  const chart = Plot.plot({ ariaLabel: label, ariaDescription: description, width: Math.min(720, el.clientWidth || 640), height: 360, marginLeft: 56, x: { label: xLabel, tickFormat: 'd' }, y: { label: yLabel, grid: true },
    marks: [Plot.lineY(data, { x: 'x', y: 'y', strokeWidth: 2, strokeDasharray: observed ? null : '6 4' }), Plot.dot(data, { x: 'x', y: 'y', r: 4 })] });
  chart.querySelectorAll('style').forEach((x) => x.remove()); // Plot appends a <style>; CSP style-src 'self' blocks it, so its rules ship in components.css
  el.replaceChildren(chart); el.removeAttribute('aria-hidden');
}
