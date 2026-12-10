#!/usr/bin/env bash
# Local RLS test harness. Throwaway PostgreSQL 16 cluster + pgTAP + a Supabase SHIM (tests/auth/supabase_shim.sql).
# Results are from the shim, NOT from the Supabase project. Needs: /usr/lib/postgresql/16/bin, pg_prove, pgTAP.
# Usage: tests/auth/run_local.sh            (works as root: re-executes itself as the "postgres" OS user)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
if [ "$(id -u)" = 0 ]; then exec runuser -u postgres -- bash "$0" "$@"; fi
PGBIN=/usr/lib/postgresql/16/bin
TMP="$(mktemp -d)"; PORT=54329; export PGHOST="$TMP" PGPORT=$PORT PGUSER=postgres
cleanup() { "$PGBIN/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT

"$PGBIN/initdb" -D "$TMP/data" -U postgres --auth=trust >/dev/null
"$PGBIN/pg_ctl" -D "$TMP/data" -o "-c listen_addresses='' -c unix_socket_directories='$TMP' -c port=$PORT -c fsync=off" -w -l "$TMP/pg.log" start >/dev/null
PSQL=("$PGBIN/psql" -X -q -v ON_ERROR_STOP=1)

build_db() {  # $1 = database name; creates it from scratch (shim, migrations, helpers)
  "$PGBIN/createdb" "$1"
  "${PSQL[@]}" -d "$1" -f "$HERE/supabase_shim.sql" >/dev/null
  for f in "$ROOT"/supabase/migrations/*.sql; do "${PSQL[@]}" -d "$1" -f "$f" >/dev/null; done
  "${PSQL[@]}" -d "$1" -f "$HERE/helpers.sql" >/dev/null
}

echo "== PostgreSQL $("$PGBIN/postgres" --version | awk '{print $3}'), pg_prove $(pg_prove --version | awk '{print $NF}') (SHIM, not Supabase)"
build_db obs_test
echo "== 1. pgTAP suite on the migrated schema"
FAIL=0
pg_prove -d obs_test --ext .sql "$HERE"/[0-9][0-9]_*.sql || FAIL=1
echo "== 1b. owner scripts in supabase/manual/ (run as the owner role on a copy of the migrated schema)"
. "$HERE/manual_scripts.sh"
"$PGBIN/dropdb" --if-exists obs_man >/dev/null 2>&1; "$PGBIN/createdb" -T obs_test obs_man
manual_scripts obs_man || FAIL=1
echo "== schema size (ADR-0010)"
"${PSQL[@]}" -d obs_test -At -c "select format('%-28s %s bytes', c.relname, pg_total_relation_size(c.oid)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' order by 1" 
"${PSQL[@]}" -d obs_test -At -c "select 'TOTAL public tables: '||sum(pg_total_relation_size(c.oid))||' bytes ('||pg_size_pretty(sum(pg_total_relation_size(c.oid)))||')' from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r'"

echo "== 2. Negative controls (mutants): each must turn the named test file RED"
MUT_BAD=0
for m in "$HERE"/mutants/*.sql; do
  name="$(basename "$m" .sql)"
  target="$(sed -n 's/^-- MUST FAIL: //p' "$m" | head -1)"
  "$PGBIN/dropdb" --if-exists obs_mut >/dev/null 2>&1
  "$PGBIN/createdb" -T obs_test obs_mut
  "${PSQL[@]}" -d obs_mut -f "$m" >/dev/null
  if pg_prove -d obs_mut $(for t in $target; do echo "$HERE/$t"; done) >"$TMP/mut.out" 2>&1; then
    echo "  SURVIVED (BAD)  $name  (expected red in: $target)"; MUT_BAD=1
  else
    echo "  killed          $name  (red in: $target)"
    grep -m1 -o 'Failed test[^:]*: *".*"' "$TMP/mut.out" | sed 's/^/                    first red: /' || true
  fi
done
[ "$MUT_BAD" = 0 ] || FAIL=1
echo "== result: $([ $FAIL = 0 ] && echo 'ALL GREEN, all mutants killed' || echo 'FAILURES')"
exit $FAIL
