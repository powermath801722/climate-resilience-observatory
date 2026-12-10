// Negative controls for netlify/functions/_auth/authorize.mjs (MOCKED tests). Each mutant is a text change applied to a
// COPY of the module; the same unit tests then run against it and the named test must be red.
// Run: node tests/auth/node_mutants.mjs   (exit 1 if a mutant survives or the wrong test goes red)
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const src = readFileSync(new URL('../../netlify/functions/_auth/authorize.mjs', import.meta.url), 'utf8');
const testFile = new URL('./authorize.test.mjs', import.meta.url).pathname;
// (Dropping the KNOWN_ROLES filter is an equivalent mutant: allowedRoles is validated against KNOWN_ROLES, so it is not listed.)
const MUTANTS = [
  { name: 'aal2 default removed (K3)', from: "const needAal2 = requireAal2 ?? matched.includes('super_admin');", to: 'const needAal2 = requireAal2 ?? false;',
    red: '[MOCKED] K3: super_admin routes require aal2 by default; explicit opt-out allowed; other routes do not' },
  { name: 'role check removed', from: "if (!roles.some((r) => allowedRoles.includes(r))) return deny(403, 'forbidden');", to: '',
    red: '[MOCKED] user role -> 403' },
  { name: 'negative check (any role other than "user" passes)', from: "if (!roles.some((r) => allowedRoles.includes(r))) return deny(403, 'forbidden');",
    to: "if (roles.length === 0 || roles.every((r) => r === 'user')) return deny(403, 'forbidden');",
    red: '[MOCKED] researcher -> 403 on a super_admin route (ADR-0017 item 2)' },
  { name: 'role taken from user_metadata', from: "const roles = rows.map((r) => r.role)", to: "const roles = [user.user_metadata?.role, ...rows.map((r) => r.role)]",
    red: '[MOCKED] metadata claiming super_admin is ignored -> 403' },
  { name: 'issuer check removed', from: "if (supabaseUrl && claims.iss", to: "if (false && claims.iss",
    red: '[MOCKED] wrong-project token (other iss) is refused -> 401' },
  { name: 'audience check removed', from: "claims.aud !== 'authenticated'", to: 'false',
    red: '[MOCKED] token with another audience (service_role / anon) is refused -> 401' },
];
const dir = mkdtempSync(join(tmpdir(), 'authz-mut-'));
let bad = 0;
for (const m of MUTANTS) {
  if (!src.includes(m.from)) { console.log(`  BROKEN MUTANT (pattern not found): ${m.name}`); bad++; continue; }
  const file = join(dir, 'authorize.mjs'); writeFileSync(file, src.replace(m.from, m.to));
  const r = spawnSync('node', ['--test', testFile], { env: { ...process.env, AUTHORIZE_MODULE: file }, encoding: 'utf8' });
  const reds = [...r.stdout.matchAll(/^not ok \d+ - (.+)$/gm)].map((x) => x[1]);
  const ok = reds.includes(m.red);
  console.log(`  ${ok ? 'killed  ' : 'SURVIVED/WRONG'} ${m.name}  (named test red: "${m.red}"; ${reds.length} red total)`);
  if (!ok) bad++;
}
rmSync(dir, { recursive: true });
console.log(bad === 0 ? `all ${MUTANTS.length} node mutants killed by their named test` : `${bad} node mutant problem(s)`);
process.exit(bad ? 1 : 0);
