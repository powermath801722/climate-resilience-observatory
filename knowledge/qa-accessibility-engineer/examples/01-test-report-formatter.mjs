// Runnable with Node 22: `node 01-test-report-formatter.mjs`
// A tiny test-report formatter (methods/01-honest-test-reporting.md; docs/qa/test-strategy.md sections 9.1-9.2, security review M7).
// Classification is by WHAT THE CLAIM DEPENDS ON, not by whether some dependency was replaced:
//   [mock] / @mock / mock_ fixture   -> the claim depends on the replaced behaviour: class "mocked", never counted as live.
//   [mock-dep: <what>]               -> a dependency is replaced but the claim is about our code: stays "live", the
//                                       dependency is listed in the report.
//   a stub with no marker            -> class "unmarked_stub": flagged, not counted as live, blocks the gate. A stub is
//                                       detected from test source: page.route, a fetch spy, msw, a stubbed getUser.
// The gate is per control (each security control needs at least one live test) as well as per required check, so one
// unrelated live test cannot hide a control that only has mocked coverage. Nothing here is relabelled to get green.
// In CI this file must run from the base branch, not from the pull request under test (test-strategy 9.2).
// Input below is SYNTHETIC (no real test run). The built-in test cases at the end run with node:assert.
import assert from 'node:assert/strict';

const MOCK_MARKERS = [/\[mock\]/i, /@mock\b/i];
const isMocked = (r) => MOCK_MARKERS.some(rx => rx.test(r.title)) || (r.tags ?? []).includes('@mock') ||
  /(^|\/)mock_[^/]*$/.test(r.fixture ?? '') || r.mocked === true;
// [mock] wins over [mock-dep]; an empty "[mock-dep:]" is not a valid marker.
const depOf = (r) => (/\[mock-dep:\s*([^\]]+?)\s*\]/i.exec(r.title) ?? [])[1];

const STUB_PATTERNS = [
  ['page.route', /\b(?:page|context)\.route\s*\(/],
  ['fetch spy', /spyOn\([^)]*['"]fetch['"]|\b(?:globalThis|window|global)\.fetch\s*=(?!=)/],
  ['msw', /from\s+['"]msw(?:\/[\w-]+)?['"]|\bsetup(?:Server|Worker)\s*\(/],
  ['stubbed getUser', /spyOn\([^)]*['"]getUser['"]|getUser\s*[:=]\s*(?:async\b|\(|(?:vi|jest)\.fn)/],
];
export const detectStubs = (src) => STUB_PATTERNS.filter(([, rx]) => rx.test(src)).map(([name]) => name);
const stubsOf = (r) => r.uses ?? (r.source ? detectStubs(r.source) : []);

export function classify(r) {
  if (r.status === 'not_run' || r.status === undefined) return 'not_run';
  if (r.status === 'skipped') return 'skipped';
  if (r.status === 'failed') return 'failed';
  if (r.status === 'passed' && (r.retries ?? 0) > 0) return 'flaky';      // failed at least once, passed on retry
  if (r.status === 'passed') {
    if (isMocked(r)) return 'mocked';                                      // claim depends on replaced behaviour
    if (stubsOf(r).length && !depOf(r)) return 'unmarked_stub';            // stub with no marker: never counted as live
    return 'live';
  }
  return 'not_run';                                                        // unknown status: never optimistic
}

const statusOf = (mine) => {
  const live = mine.filter(r => r.cls === 'live').length;
  const bad = mine.filter(r => r.cls === 'failed' || r.cls === 'flaky').length;
  const status = bad ? 'FAILED or FLAKY' : live ? 'met (live)'
    : mine.some(r => r.cls === 'mocked') ? 'NOT MET (mocked only)'
    : mine.some(r => r.cls === 'unmarked_stub') ? 'NOT MET (unmarked stub)'
    : mine.length ? 'NOT MET (not run or skipped)' : 'NOT MET (no results)';
  return { status, live, total: mine.length };
};

export function buildReport(meta, results, requiredChecks, requiredControls = []) {
  const counts = { live: 0, mocked: 0, unmarked_stub: 0, skipped: 0, not_run: 0, flaky: 0, failed: 0 };
  const warnings = [];
  const rows = results.map(r => {
    const cls = classify(r);
    const stubs = stubsOf(r);
    counts[cls] += 1;
    if (r.claimedLive && isMocked(r)) warnings.push(`"${r.title}" claims live but carries a mock marker: counted as mocked`);
    if (cls === 'unmarked_stub') warnings.push(`"${r.title}" uses ${stubs.join(', ')} without [mock] or [mock-dep: ...]: not counted as live`);
    if (cls === 'skipped' && !r.reason) warnings.push(`"${r.title}" skipped without a reason`);
    return { ...r, cls, stubs, dep: isMocked(r) ? undefined : depOf(r) };
  });
  const checkStatus = requiredChecks.map(check => ({ check, ...statusOf(rows.filter(r => r.check === check)) }));
  const controlStatus = requiredControls.map(control => ({ control, ...statusOf(rows.filter(r => r.control === control)) }));
  const gate = counts.failed === 0 && counts.flaky === 0 && counts.unmarked_stub === 0 &&
    checkStatus.every(c => c.status === 'met (live)') && controlStatus.every(c => c.status === 'met (live)');
  return { meta, counts, rows, warnings, checkStatus, controlStatus, gate };
}

export function format(rep) {
  const L = [];
  L.push(`TEST REPORT  commit ${rep.meta.commit}  ${rep.meta.date}  env: ${rep.meta.env}`);
  L.push(`command: ${rep.meta.command}   projects: ${rep.meta.projects.join(', ')}`);
  L.push(`passed (live): ${rep.counts.live} | passed (MOCKED, not counted as live): ${rep.counts.mocked} | unmarked stub (not counted as live): ${rep.counts.unmarked_stub} | failed: ${rep.counts.failed} | flaky: ${rep.counts.flaky} | skipped: ${rep.counts.skipped} | not run: ${rep.counts.not_run}`);
  L.push('required checks (ADR-0008):');
  for (const c of rep.checkStatus) L.push(`  - ${c.check.padEnd(22)} ${c.status} (${c.live}/${c.total} live)`);
  if (rep.controlStatus.length) {
    L.push('required security controls (at least one live test each):');
    for (const c of rep.controlStatus) L.push(`  - ${c.control.padEnd(22)} ${c.status} (${c.live}/${c.total} live)`);
  }
  const list = (cls, label, extra = () => '') => {
    const xs = rep.rows.filter(r => r.cls === cls);
    if (xs.length) { L.push(`${label}:`); xs.forEach(r => L.push(`  - ${r.title}${r.reason ? ` (reason: ${r.reason})` : ''}${extra(r)}`)); }
  };
  list('mocked', 'mocked tests');
  const deps = rep.rows.filter(r => r.cls === 'live' && r.dep);
  if (deps.length) { L.push('live tests with a replaced dependency (claim is about our code):'); deps.forEach(r => L.push(`  - ${r.title} (replaced: ${r.dep})`)); }
  list('unmarked_stub', 'UNMARKED STUBS (not counted as live; add [mock] or [mock-dep: ...])', r => ` (uses: ${r.stubs.join(', ')})`);
  list('failed', 'FAILED'); list('flaky', 'FLAKY (failed then passed on retry)');
  list('skipped', 'skipped'); list('not_run', 'not run');
  for (const w of rep.warnings) L.push(`WARNING: ${w}`);
  L.push(`gate: ${rep.gate ? 'PASS' : 'BLOCKED'}`);
  return L.join('\n');
}

// ---------- SYNTHETIC example run ----------
const meta = { commit: 'SYNTHETIC0', date: '2026-12-10 (synthetic data, no real run)', env: 'example only',
               command: 'npx playwright test (illustrative)', projects: ['chromium', 'webkit'] };
const required = ['unit', 'pgtap-rls', 'e2e-chromium', 'e2e-webkit', 'axe-all-routes'];
const controls = ['T1-kill-switch', 'TM-J2-422-stop', 'path-allowlist', 'rls-user-roles'];
const results = [
  { title: 'allowlist rejects ../ paths', check: 'unit', control: 'path-allowlist', status: 'passed' },
  { title: '[mock] git data call order', check: 'unit', status: 'passed', claimedLive: true },
  { title: 'user_roles: viewer sees 0 rows', check: 'pgtap-rls', control: 'rls-user-roles', status: 'not_run', reason: 'local Supabase stack not started' },
  { title: 'sign-in with magic link', check: 'e2e-chromium', status: 'passed' },
  { title: 'sign-in with magic link', check: 'e2e-webkit', status: 'passed', retries: 1 },
  { title: '[mock] agents page streams reply', check: 'e2e-chromium', status: 'passed' },
  { title: 'axe / (signed out) wcag2a..wcag22aa', check: 'axe-all-routes', status: 'passed' },
  { title: 'axe /agents (super_admin)', check: 'axe-all-routes', status: 'failed' },
  { title: 'offline shell loads', check: 'e2e-chromium', status: 'skipped' },
  { title: '[mock-dep: Anthropic] kill switch off: zero Anthropic calls', check: 'unit', control: 'T1-kill-switch', status: 'passed',
    source: "const spy = vi.spyOn(globalThis, 'fetch');" },
  { title: '[mock] GitHub 422 stops the job', check: 'unit', control: 'TM-J2-422-stop', status: 'passed' },
  { title: 'agents page replies from fixture', check: 'e2e-chromium', status: 'passed',
    source: "await page.route('**/api/agents', r => r.fulfill({ json: fixture }));" },
];
const rep = buildReport(meta, results, required, controls);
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
t('[mock-dep: x] keeps a test live and lists the dependency', () => {
  const r = buildReport(meta, [{ title: '[mock-dep: Anthropic] zero calls', check: 'unit', status: 'passed', source: "vi.spyOn(globalThis, 'fetch')" }], ['unit']);
  assert.equal(r.counts.live, 1); assert.equal(r.counts.mocked, 0);
  assert.equal(r.rows[0].dep, 'Anthropic'); assert.equal(r.gate, true);
});
t('[mock] wins over [mock-dep] on the same test', () => {
  assert.equal(classify({ title: '[mock] [mock-dep: x] y', status: 'passed' }), 'mocked');
});
t('stub detection: page.route, fetch spy, msw, stubbed getUser', () => {
  assert.deepEqual(detectStubs("await page.route('**/x', h)"), ['page.route']);
  assert.deepEqual(detectStubs("vi.spyOn(globalThis, 'fetch')"), ['fetch spy']);
  assert.deepEqual(detectStubs("import { setupServer } from 'msw/node'"), ['msw']);
  assert.deepEqual(detectStubs("vi.spyOn(supabase.auth, 'getUser')"), ['stubbed getUser']);
  assert.deepEqual(detectStubs("expect(await page.title()).toBe('x')"), []);
});
t('an unmarked stub is flagged, not live, and blocks the gate', () => {
  const r = buildReport(meta, [{ title: 'x', check: 'unit', status: 'passed', source: "await page.route('**/a', h)" }], ['unit']);
  assert.equal(r.counts.live, 0); assert.equal(r.counts.unmarked_stub, 1);
  assert.equal(r.checkStatus[0].status, 'NOT MET (unmarked stub)'); assert.equal(r.gate, false);
  assert.match(r.warnings[0], /uses page\.route without/);
});
t('the gate is per control: a live test in the same check does not hide a mocked-only control', () => {
  const rs = [{ title: 'u', check: 'unit', status: 'passed' }, { title: '[mock] gh 422', check: 'unit', status: 'passed', control: 'TM-J2' }];
  const r = buildReport(meta, rs, ['unit'], ['TM-J2']);
  assert.equal(r.checkStatus[0].status, 'met (live)');
  assert.equal(r.controlStatus[0].status, 'NOT MET (mocked only)'); assert.equal(r.gate, false);
});
t('fixture-network e2e marked [mock-dep: ...] is not automatically NOT MET', () => {
  const r = buildReport(meta, [{ title: '[mock-dep: basemap tiles] map renders', check: 'e2e', status: 'passed', source: "await page.route('**/tiles/**', h)" }], ['e2e']);
  assert.equal(r.checkStatus[0].status, 'met (live)'); assert.equal(r.gate, true);
});
t('the synthetic report above is BLOCKED for the right reasons', () => {
  assert.equal(rep.gate, false);
  assert.equal(rep.counts.live, 4); assert.equal(rep.counts.mocked, 3); assert.equal(rep.counts.unmarked_stub, 1);
  assert.deepEqual(rep.checkStatus.map(c => c.status), ['met (live)', 'NOT MET (not run or skipped)', 'met (live)', 'FAILED or FLAKY', 'FAILED or FLAKY']);
  assert.deepEqual(rep.controlStatus.map(c => c.status), ['met (live)', 'NOT MET (mocked only)', 'met (live)', 'NOT MET (not run or skipped)']);
});
console.log(`formatter self-tests: ${passed} passed, 0 failed (these ran for real; the report data above is SYNTHETIC)`);
