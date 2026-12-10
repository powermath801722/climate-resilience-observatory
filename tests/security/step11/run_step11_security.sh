#!/usr/bin/env bash
# Vera's independent step-11 security probes (2026-12-10). Throwaway PostgreSQL 16 + pgTAP + the auth engineer's SHIM.
# Results are from the shim, NOT from the Supabase project. Reuses tests/auth/supabase_shim.sql and helpers.sql unchanged.
# Each probe file states the finding it demonstrates. A probe that PASSES means the behaviour described in its title holds.
# probe_01-03 assert FIXED behaviour (re-check 2026-12-10); probe_05 asserts a CURRENT residual gap (V10).
# Usage: bash tests/security/step11/run_step11_security.sh
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
if [ "$(id -u)" = 0 ]; then exec runuser -u postgres -- bash "$0" "$@"; fi
PGBIN=/usr/lib/postgresql/16/bin
TMP="$(mktemp -d)"; PORT=54339; export PGHOST="$TMP" PGPORT=$PORT PGUSER=postgres
cleanup() { "$PGBIN/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
"$PGBIN/initdb" -D "$TMP/data" -U postgres --auth=trust >/dev/null
"$PGBIN/pg_ctl" -D "$TMP/data" -o "-c listen_addresses='' -c unix_socket_directories='$TMP' -c port=$PORT -c fsync=off" -w -l "$TMP/pg.log" start >/dev/null
PSQL=("$PGBIN/psql" -X -q -v ON_ERROR_STOP=1)
"$PGBIN/createdb" sec
"${PSQL[@]}" -d sec -f "$ROOT/tests/auth/supabase_shim.sql" >/dev/null
for f in "$ROOT"/supabase/migrations/*.sql; do "${PSQL[@]}" -d sec -f "$f" >/dev/null; done
"${PSQL[@]}" -d sec -f "$ROOT/tests/auth/helpers.sql" >/dev/null
echo "== Vera step-11 probes (SHIM, not Supabase). Re-check 2026-12-10: B1-B3, V6, V7 assertions flipped to FIXED behaviour"
FAIL=0
pg_prove -d sec --ext .sql "$HERE"/probe_*.sql || FAIL=1
echo "== P2: the owner's committed promote script, run as the owner after one confirmed sign-up (expect success)"
"${PSQL[@]}" -d sec -c "insert into auth.users (email, email_confirmed_at) values ('owner@example.invalid', now())" >/dev/null
if "$PGBIN/psql" -X -q -v ON_ERROR_STOP=1 -d sec -f "$ROOT/supabase/manual/promote-super-admin.sql" 2>"$TMP/p2.err"; then
  echo "  ok - promote script SUCCEEDED as committed"
else
  echo "  not ok - promote script FAILED -> $(tr '\n' ' ' <"$TMP/p2.err")"; FAIL=1
fi
ROLE="$("${PSQL[@]}" -d sec -At -c "select r.role from public.user_roles r join auth.users u on u.id=r.user_id where u.email='owner@example.invalid'")"
AUD="$("${PSQL[@]}" -d sec -At -c "select count(*) from public.audit_log a join auth.users u on a.target_id=u.id::text where u.email='owner@example.invalid' and a.action like 'role.%'")"
[ "$ROLE" = super_admin ] && echo "  ok - role is super_admin" || { echo "  not ok - role is '$ROLE'"; FAIL=1; }
[ "$AUD" = 1 ] && echo "  ok - exactly one role audit row" || { echo "  not ok - $AUD role audit rows"; FAIL=1; }
echo "== P2c: the same committed script run as service_role must fail and change nothing"
"${PSQL[@]}" -d sec -c "insert into auth.users (email, email_confirmed_at) values ('second@example.invalid', now())" >/dev/null
sed "s|'owner@example.invalid'|'second@example.invalid'|" "$ROOT/supabase/manual/promote-super-admin.sql" >"$TMP/p2c.sql"
if "$PGBIN/psql" -X -q -v ON_ERROR_STOP=1 -d sec -c "set role service_role" -f "$TMP/p2c.sql" 2>"$TMP/p2c.err"; then
  echo "  not ok - promote script SUCCEEDED as service_role"; FAIL=1
else
  echo "  ok - refused as service_role: $(tr '\n' ' ' <"$TMP/p2c.err" | cut -c1-140)"
fi
ROLE2="$("${PSQL[@]}" -d sec -At -c "select r.role from public.user_roles r join auth.users u on u.id=r.user_id where u.email='second@example.invalid'")"
[ "$ROLE2" = user ] && echo "  ok - second user is still user" || { echo "  not ok - second user is '$ROLE2'"; FAIL=1; }
echo "== result: $([ $FAIL = 0 ] && echo 'ALL PROBES AS EXPECTED' || echo 'FAILURES')"
exit $FAIL
