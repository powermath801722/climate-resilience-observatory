// Runnable with Node 22: `node 01-test-report-formatter.mjs`
// A tiny test-report formatter that classifies results as live / mocked / skipped / not_run / flaky / failed
// (methods/01-honest-test-reporting.md) and REFUSES to count mocked tests as live passes.
// Input below is SYNTHETIC (no real test run). The built-in test cases at the end run with node:assert.
import assert from 'node:assert/strict';

const MOCK_MARKERS = [/\[mock\]/i, /@mock\b/i];
const isMocked = (r) => MOCK_MARKERS.some(rx => rx.test(r.title)) || (r.tags ?? []).includes('@mock') ||
  /(^|\/)mock_[^/]*$/.test(r.fixture ?? '') || r.mocked === true;

export function classify(r) {
  if (r.status === 'not_run' || r.status === undefined) return 'not_run';
  if (r.status === 'skipped') return 'skipped';
  if (r.status === 'failed') return 'failed';
  if (r.status === 'passed' && (r.retries ?? 0) > 0) return 'flaky';      // failed at least once, passed on retry
  if (r.status === 'passed') return isMocked(r) ? 'mocked' : 'live';
  return 'not_run';                                                        // unknown status: never optimistic
}

export function buildReport(meta, results, requiredChecks) {
  const counts = { live: 0, mocked: 0, skipped: 0, not_run: 0, flaky: 0, failed: 0 };
  const warnings = [];
  const rows = results.map(r => {
    const cls = classify(r);
    counts[cls] += 1;
    if (r.claimedLive && isMocked(r)) warnings.push(`"${r.title}" claims live but carries a mock marker: counted as mocked`);
    if (cls === 'skipped' && !r.reason) warnings.push(`"${r.title}" skipped without a reason`);
    return { ...r, cls };
  });
  const checkStatus = requiredChecks.map(check => {
    const mine = rows.filter(r => r.check === check);
    const live = mine.filter(r => r.cls === 'live').length;
    const bad = mine.filter(r => r.cls === 'failed' || r.cls === 'flaky').length;
    const status = bad ? 'FAILED or FLAKY' : live ? 'met (live)'
      : mine.some(r => r.cls === 'mocked') ? 'NOT MET (mocked only)'
      : mine.length ? 'NOT MET (not run or skipped)' : 'NOT MET (no results)';
    return { check, status, live, total: mine.length };
  });
  const gate = counts.failed === 0 && counts.flaky === 0 && checkStatus.every(c => c.status === 'met (live)');
  return { meta, counts, rows, warnings, checkStatus, gate };
}

export function format(rep) {
  const L = [];
  L.push(`TEST REPORT  commit ${rep.meta.commit}  ${rep.meta.date}  env: ${rep.meta.env}`);
  L.push(`command: ${rep.meta.command}   projects: ${rep.meta.projects.join(', ')}`);
  L.push(`passed (live): ${rep.counts.live} | passed (MOCKED, not counted as live): ${rep.counts.mocked} | failed: ${rep.counts.failed} | flaky: ${rep.counts.flaky} | skipped: ${rep.counts.skipped} | not run: ${rep.counts.not_run}`);
  L.push('required checks (ADR-0008):');
  for (const c of rep.checkStatus) L.push(`  - ${c.check.padEnd(22)} ${c.status} (${c.live}/${c.total} live)`);
  const list = (cls, label) => { const xs = rep.rows.filter(r => r.cls === cls); if (xs.length) { L.push(`${label}:`); xs.forEach(r => L.push(`  - ${r.title}${r.reason ? ` (reason: ${r.reason})` : ''}`)); } };
  list('mocked', 'mocked tests'); list('failed', 'FAILED'); list('flaky', 'FLAKY (failed then passed on retry)');
  list('skipped', 'skipped'); list('not_run', 'not run');
  for (const w of rep.warnings) L.push(`WARNING: ${w}`);
  L.push(`gate: ${rep.gate ? 'PASS' : 'BLOCKED'}`);
  return L.join('\n');
}

// ---------- SYNTHETIC example run ----------
const meta = { commit: 'SYNTHETIC0', date: '2026-12-10 (synthetic data, no real run)', env: 'example only',
               command: 'npx playwright test (illustrative)', projects: ['chromium', 'webkit'] };
const required = ['unit', 'pgtap-rls', 'e2e-chromium', 'e2e-webkit', 'axe-all-routes'];
const results = [
  { title: 'allowlist rejects ../ paths', check: 'unit', status: 'passed' },
  { title: '[mock] git data call order', check: 'unit', status: 'passed', claimedLive: true },
  { title: 'user_roles: viewer sees 0 rows', check: 'pgtap-rls', status: 'not_run', reason: 'local Supabase stack not started' },
  { title: 'sign-in with magic link', check: 'e2e-chromium', status: 'passed' },
  { title: 'sign-in with magic link', check: 'e2e-webkit', status: 'passed', retries: 1 },
  { title: '[mock] agents page streams reply', check: 'e2e-chromium', status: 'passed' },
  { title: 'axe / (signed out) wcag2a..wcag22aa', check: 'axe-all-routes', status: 'passed' },
  { title: 'axe /agents (super_admin)', check: 'axe-all-routes', status: 'failed' },
  { title: 'offline shell loads', check: 'e2e-chromium', status: 'skipped' },
];
const rep = buildReport(meta, results, required);
console.log(format(rep));
console.log('---');

// ---------- test cases for the formatter itself ----------
let passed = 0;
const t = (name, fn) => { fn(); passed += 1; console.log(`PASS ${name}`); };
t('mocked pass is never counted as live', () => {
  const r = buildReport(meta, [{ title: '[mock] x', check: 'unit', status: 'passed', claimedLive: true }], ['unit']);
  assert.equal(r.counts.live, 0); assert.equal(r.counts.mocked, 1);
  assert.equal(r.checkStatus[0].status, 'NOT MET (mocked only)'); assert.equal(r.gate, false);
  assert.match(r.warnings[0], /claims live but carries a mock marker/);
});
t('mock detected via @mock tag and mock_ fixture name too', () => {
  assert.equal(classify({ title: 'a', status: 'passed', tags: ['@mock'] }), 'mocked');
  assert.equal(classify({ title: 'b', status: 'passed', fixture: 'tests/fixtures/mock_claude_refusal.json' }), 'mocked');
  assert.equal(classify({ title: 'c', status: 'passed', fixture: 'tests/fixtures/claude_refusal.json' }), 'live');
});
t('pass after retry is flaky, and flaky blocks the gate', () => {
  const r = buildReport(meta, [{ title: 'x', check: 'unit', status: 'passed', retries: 1 }], ['unit']);
  assert.equal(r.counts.flaky, 1); assert.equal(r.gate, false);
});
t('missing or unknown status is not_run, never passed', () => {
  assert.equal(classify({ title: 'x' }), 'not_run');
  assert.equal(classify({ title: 'y', status: 'typechecked' }), 'not_run');
});
t('required check with no results is NOT MET', () => {
  const r = buildReport(meta, [{ title: 'x', check: 'unit', status: 'passed' }], ['unit', 'axe-all-routes']);
  assert.equal(r.checkStatus[1].status, 'NOT MET (no results)'); assert.equal(r.gate, false);
});
t('all live and green passes the gate', () => {
  const r = buildReport(meta, [{ title: 'u', check: 'unit', status: 'passed' }, { title: 'a', check: 'axe', status: 'passed' }], ['unit', 'axe']);
  assert.equal(r.gate, true);
});
t('skip without reason raises a warning', () => {
  const r = buildReport(meta, [{ title: 's', check: 'unit', status: 'skipped' }], ['unit']);
  assert.match(r.warnings.join(), /skipped without a reason/);
});
t('the synthetic report above is BLOCKED for the right reasons', () => {
  assert.equal(rep.gate, false);
  assert.equal(rep.counts.live, 3); assert.equal(rep.counts.mocked, 2);
  assert.deepEqual(rep.checkStatus.map(c => c.status), ['met (live)', 'NOT MET (not run or skipped)', 'met (live)', 'FAILED or FLAKY', 'FAILED or FLAKY']);
});
console.log(`formatter self-tests: ${passed} passed, 0 failed (these ran for real; the report data above is SYNTHETIC)`);
