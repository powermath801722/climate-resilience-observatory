// Runnable with Node 22: `node 03-authorize-request.mjs`
// MOCKED: Supabase Auth (getUser) and the user_roles lookup are in-memory fakes with SYNTHETIC users.
// It demonstrates the decision table from methods/01-server-role-check.md (ADR-0012 order: ENV_OK first, then
// authentication, then role, then database flag), not the real network path.
// No network calls. Exit code 1 if any expectation fails.

const MOCK_TOKENS = {             // SYNTHETIC tokens -> user ids, as a fake auth.getUser would resolve them
  'tok-admin': 'u-admin',
  'tok-user': 'u-user',
  'tok-researcher': 'u-researcher',
  'tok-reviewer': 'u-reviewer',
  'tok-odd': 'u-odd',
  'tok-norole': 'u-norole',
};
const MOCK_ROLES = {              // SYNTHETIC rows of public.user_roles
  'u-admin': ['super_admin'],
  'u-user': ['user'],
  'u-researcher': ['researcher'],
  'u-reviewer': ['reviewer'],
  'u-odd': ['intern'],            // a role string that does not exist: must be denied like any other non-super_admin
};
let roleLookups = 0;
let authCalls = 0;

const mockAuth = {                // stands in for admin.auth.getUser(token)
  async getUser(token) {
    authCalls += 1;
    const id = MOCK_TOKENS[token];
    return id ? { data: { user: { id, user_metadata: { role: 'super_admin' } } }, error: null }
              : { data: { user: null }, error: { status: 401, message: 'invalid JWT' } };
  },
};
async function readRolesFromDb(userId) {   // stands in for: select role from public.user_roles where user_id = $1
  roleLookups += 1;
  return MOCK_ROLES[userId] ?? [];
}

export async function authorize(headers, requiredRole, ctx) {
  // ADR-0012 item 1 and 3: ENV_OK is first, exact match on the four characters "true", before any I/O.
  if (ctx.env !== 'true') return { status: 503, reason: 'unavailable' };
  const auth = headers['authorization'] ?? '';
  const m = /^Bearer ([A-Za-z0-9._-]+)$/.exec(auth);
  if (!m) return { status: 401, reason: 'missing or malformed bearer token' };
  const { data, error } = await mockAuth.getUser(m[1]);
  if (error || !data.user) return { status: 401, reason: 'token not accepted by Auth' };
  // Deliberately ignore data.user.user_metadata.role: user-editable, never used for authorization.
  const roles = await readRolesFromDb(data.user.id);  // fresh on every request, no cache
  if (!roles.includes(requiredRole)) return { status: 403, reason: 'role not sufficient' };
  if (ctx.agents_enabled === false) return { status: 503, reason: 'disabled' };
  return { status: 200, reason: 'ok', userId: data.user.id };
}

const ON = { env: 'true', agents_enabled: true };
const admin = { authorization: 'Bearer tok-admin' };
const cases = [
  { name: 'no Authorization header',           headers: {},                                       expect: 401, ctx: ON },
  { name: 'malformed header',                  headers: { authorization: 'Token abc' },           expect: 401, ctx: ON },
  { name: 'unknown token',                     headers: { authorization: 'Bearer tok-forged' },   expect: 401, ctx: ON },
  { name: 'user (metadata claims admin)',      headers: { authorization: 'Bearer tok-user' },     expect: 403, ctx: ON },
  { name: 'researcher',                        headers: { authorization: 'Bearer tok-researcher' }, expect: 403, ctx: ON },
  { name: 'reviewer',                          headers: { authorization: 'Bearer tok-reviewer' }, expect: 403, ctx: ON },
  { name: 'unknown role string',               headers: { authorization: 'Bearer tok-odd' },      expect: 403, ctx: ON },
  { name: 'authenticated, no role row',        headers: { authorization: 'Bearer tok-norole' },   expect: 403, ctx: ON },
  { name: 'super_admin',                       headers: admin,                                    expect: 200, ctx: ON },
  { name: 'super_admin, kill switch on',       headers: admin,                                    expect: 503, ctx: { env: 'true', agents_enabled: false } },
  { name: 'ENV_OK off, anon',                  headers: {},                                       expect: 503, ctx: { env: 'false', agents_enabled: true }, noIo: true },
  { name: 'ENV_OK off, super_admin',           headers: admin,                                    expect: 503, ctx: { env: 'false', agents_enabled: true }, noIo: true },
  { name: 'ENV_OK TRUE (not exact)',           headers: admin,                                    expect: 503, ctx: { env: 'TRUE', agents_enabled: true }, noIo: true },
  { name: 'ENV_OK missing',                    headers: admin,                                    expect: 503, ctx: { env: undefined, agents_enabled: true }, noIo: true },
];

let failed = 0;
console.log('[mock] authorize() decision table for required role super_admin');
for (const c of cases) {
  const before = authCalls + roleLookups;
  const r = await authorize(c.headers, 'super_admin', c.ctx);
  const noIoOk = !c.noIo || authCalls + roleLookups === before;   // ENV_OK off must cause no Auth or database call
  const ok = r.status === c.expect && noIoOk;
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} [mock] ${c.name.padEnd(34)} -> ${r.status} (${r.reason})`);
}

// Revocation is seen on the very next request (no role cache).
delete MOCK_ROLES['u-admin'];
const after = await authorize(admin, 'super_admin', ON);
const revOk = after.status === 403;
if (!revOk) failed += 1;
console.log(`${revOk ? 'PASS' : 'FAIL'} [mock] role revoked, next request          -> ${after.status} (${after.reason})`);
console.log(`auth calls: ${authCalls}`);
console.log(`role lookups performed: ${roleLookups}`);
console.log(`summary: ${cases.length + 1 - failed} passed, ${failed} failed, all MOCKED (no live Supabase call)`);
process.exit(failed ? 1 : 0);
