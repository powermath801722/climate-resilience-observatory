// Runnable with Node 22: `node 03-authorize-request.mjs`
// MOCKED: Supabase Auth (getUser) and the user_roles lookup are in-memory fakes with SYNTHETIC users.
// It demonstrates the decision table from methods/01-server-role-check.md, not the real network path.
// No network calls. Exit code 1 if any expectation fails.

const MOCK_TOKENS = {             // SYNTHETIC tokens -> user ids, as a fake auth.getUser would resolve them
  'tok-admin': 'u-admin',
  'tok-viewer': 'u-viewer',
  'tok-editor': 'u-editor',
  'tok-norole': 'u-norole',
};
const MOCK_ROLES = {              // SYNTHETIC rows of public.user_roles
  'u-admin': ['super_admin'],
  'u-viewer': ['viewer'],
  'u-editor': ['editor'],
};
let roleLookups = 0;

const mockAuth = {                // stands in for admin.auth.getUser(token)
  async getUser(token) {
    const id = MOCK_TOKENS[token];
    return id ? { data: { user: { id, user_metadata: { role: 'super_admin' } } }, error: null }
              : { data: { user: null }, error: { status: 401, message: 'invalid JWT' } };
  },
};
async function readRolesFromDb(userId) {   // stands in for: select role from public.user_roles where user_id = $1
  roleLookups += 1;
  return MOCK_ROLES[userId] ?? [];
}

export async function authorize(headers, requiredRole, settings) {
  const auth = headers['authorization'] ?? '';
  const m = /^Bearer ([A-Za-z0-9._-]+)$/.exec(auth);
  if (!m) return { status: 401, reason: 'missing or malformed bearer token' };
  const { data, error } = await mockAuth.getUser(m[1]);
  if (error || !data.user) return { status: 401, reason: 'token not accepted by Auth' };
  // Deliberately ignore data.user.user_metadata.role: user-editable, never used for authorization.
  const roles = await readRolesFromDb(data.user.id);  // fresh on every request, no cache
  if (!roles.includes(requiredRole)) return { status: 403, reason: 'role not sufficient' };
  if (settings.agents_enabled === false) return { status: 503, reason: 'kill switch: agents disabled' };
  return { status: 200, reason: 'ok', userId: data.user.id };
}

const cases = [
  { name: 'no Authorization header',           headers: {},                                       expect: 401 },
  { name: 'malformed header',                  headers: { authorization: 'Token abc' },           expect: 401 },
  { name: 'unknown token',                     headers: { authorization: 'Bearer tok-forged' },   expect: 401 },
  { name: 'viewer (metadata claims admin)',    headers: { authorization: 'Bearer tok-viewer' },   expect: 403 },
  { name: 'editor',                            headers: { authorization: 'Bearer tok-editor' },   expect: 403 },
  { name: 'user with no role row',             headers: { authorization: 'Bearer tok-norole' },   expect: 403 },
  { name: 'super_admin',                       headers: { authorization: 'Bearer tok-admin' },    expect: 200 },
  { name: 'super_admin, kill switch on',       headers: { authorization: 'Bearer tok-admin' },    expect: 503, settings: { agents_enabled: false } },
  { name: 'anon probing kill switch',          headers: {},                                       expect: 401, settings: { agents_enabled: false } },
];

let failed = 0;
console.log('[mock] authorize() decision table for required role super_admin');
for (const c of cases) {
  const r = await authorize(c.headers, 'super_admin', c.settings ?? { agents_enabled: true });
  const ok = r.status === c.expect;
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} [mock] ${c.name.padEnd(34)} -> ${r.status} (${r.reason})`);
}

// Revocation is seen on the very next request (no role cache).
delete MOCK_ROLES['u-admin'];
const after = await authorize({ authorization: 'Bearer tok-admin' }, 'super_admin', { agents_enabled: true });
const revOk = after.status === 403;
if (!revOk) failed += 1;
console.log(`${revOk ? 'PASS' : 'FAIL'} [mock] role revoked, next request          -> ${after.status} (${after.reason})`);
console.log(`role lookups performed: ${roleLookups}`);
console.log(`summary: ${cases.length + 1 - failed} passed, ${failed} failed, all MOCKED (no live Supabase call)`);
process.exit(failed ? 1 : 0);
