// Server-side authorisation for privileged Netlify functions (ADR-0007, ADR-0017, step 11).
// Rules: the browser's claims are never trusted. The bearer token is verified by Supabase Auth on the server
// (auth.getUser), then the role is read from public.user_roles on EVERY request. No cache, no user_metadata, no JWT
// role claim. Deny by default: an unknown role, a missing row or an unexpected error never yields access.
//
// Environment variable NAMES only (values live in Netlify settings, never in code or the browser bundle):
//   SUPABASE_URL, SUPABASE_SECRET_KEY   (the sb_secret_ key; bypasses RLS; server only)
// Kill-switch ordering (ADR-0012: environment switch before authentication) is the caller's job and is not done here.
//
// Result: { ok: true, userId, role, roles, aal } or { ok: false, status: 401 | 403 | 503, body: { error } }.
// 401 = no, malformed or rejected token. 403 = authenticated but role not in the route's explicit allow-set.
// 503 = Auth or the database could not answer (fail closed; reveals nothing about the user).

export const KNOWN_ROLES = Object.freeze(['user', 'researcher', 'reviewer', 'super_admin']);
const MAX_TOKEN_LENGTH = 4096;
const JWT_SHAPE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

const deny = (status, error) => ({ ok: false, status, body: { error } });

/** Read "Authorization: Bearer <jwt>" from a Headers-like object or a plain object. Never reads query strings. */
export function readBearer(headers) {
  const raw = typeof headers?.get === 'function' ? headers.get('authorization') : headers?.authorization ?? headers?.Authorization;
  if (typeof raw !== 'string') return null;
  const m = /^Bearer (\S+)$/.exec(raw);
  if (!m || m[1].length > MAX_TOKEN_LENGTH || !JWT_SHAPE.test(m[1])) return null;
  return m[1];
}

/** Payload of a token that Auth has ALREADY verified (never use this to trust an unverified token). */
function claimsOf(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
    return payload && typeof payload === 'object' ? payload : null;
  } catch {
    return null;
  }
}

/**
 * @param {{ headers: any, allowedRoles: string[], requireAal2?: boolean, client: any }} args
 *   supabaseUrl: this project's URL (SUPABASE_URL). When given, a token whose iss is not `${supabaseUrl}/auth/v1` is
 *     refused even if the verifier accepted it (defence in depth against a token from another project). aud must be
 *     'authenticated' always.
 *   requireAal2: default true when the caller matches as super_admin, else false; pass false to opt out.
 *   client: a Supabase client built with the secret key (see createAdminClient). Injected so tests can mock it.
 *   allowedRoles: explicit, non-empty, every entry a known role (never "not viewer").
 */
export async function authorize({ headers, allowedRoles, requireAal2, client, supabaseUrl }) {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0 || !allowedRoles.every((r) => KNOWN_ROLES.includes(r))) {
    throw new Error('authorize: allowedRoles must be a non-empty list of known roles');   // programmer error: fail closed
  }
  const token = readBearer(headers);
  if (!token) return deny(401, 'unauthorized');

  let user;
  try {
    const { data, error } = await client.auth.getUser(token);
    if (error) return deny(error.status && error.status >= 500 ? 503 : 401, error.status >= 500 ? 'unavailable' : 'unauthorized');
    user = data?.user;
  } catch {
    return deny(503, 'unavailable');
  }
  if (!user?.id) return deny(401, 'unauthorized');

  const claims = claimsOf(token);
  if (!claims || claims.aud !== 'authenticated') return deny(401, 'unauthorized');
  if (supabaseUrl && claims.iss !== `${String(supabaseUrl).replace(/\/+$/, '')}/auth/v1`) return deny(401, 'unauthorized');

  // The role comes from the database, now. user.user_metadata and user.app_metadata are deliberately ignored.
  let rows;
  try {
    const res = await client.from('user_roles').select('role').eq('user_id', user.id);
    if (res.error) return deny(503, 'unavailable');
    rows = res.data ?? [];
  } catch {
    return deny(503, 'unavailable');
  }
  const roles = rows.map((r) => r.role).filter((r) => KNOWN_ROLES.includes(r));   // unknown strings are dropped
  if (!roles.some((r) => allowedRoles.includes(r))) return deny(403, 'forbidden');

  // K3/V8: a caller acting as super_admin needs MFA (aal2) unless the route opts out explicitly with false.
  const matched = roles.filter((r) => allowedRoles.includes(r));
  const needAal2 = requireAal2 ?? matched.includes('super_admin');
  const aal = typeof claims.aal === 'string' ? claims.aal : null;
  if (needAal2 && aal !== 'aal2') return deny(403, 'forbidden');
  return { ok: true, userId: user.id, role: roles.find((r) => allowedRoles.includes(r)), roles, aal };
}

/** Build the server client from environment variable names. Never import this from browser code. */
export async function createAdminClient(env = process.env) {
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set in the Netlify environment');
  const { createClient } = await import('@supabase/supabase-js');   // dependency added when the app scaffold exists
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Convenience for functions: turn a denial into a Response. Bodies are generic on purpose. */
export function denialResponse(result) {
  return new Response(JSON.stringify(result.body), { status: result.status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}
