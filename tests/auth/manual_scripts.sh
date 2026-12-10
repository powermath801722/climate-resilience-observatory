#!/usr/bin/env bash
# Runs the committed owner scripts in supabase/manual/ against a migrated database, as the owner role, and as the roles
# that must NOT be able to use them. Sourced by run_local.sh (needs PGBIN, PSQL, ROOT, TMP, and database $1).
# The only difference between a tested copy and the committed file is the EDIT lines (checked below).
# SHIM, not Supabase. Prints "ok N - ..." / "not ok N - ..."; returns non-zero if any assertion failed.
manual_scripts() {
  local db="$1" n=0 bad=0
  local P="$ROOT/supabase/manual/promote-super-admin.sql" S="$ROOT/supabase/manual/set-role.sql"
  q() { "${PSQL[@]}" -d "$db" -At -c "$1"; }
  check() { n=$((n+1)); if [ "$2" = "$3" ]; then echo "ok $n - $1"; else echo "not ok $n - $1 (got '$2', want '$3')"; bad=$((bad+1)); fi; }
  # run_script <file> <email> <role|-> <as_role|->  -> prints exit code
  run_script() {
    local f="$1" email="$2" role="$3" as="$4" tmp="$TMP/manual_copy.sql" edits=1
    sed "s|'[a-z0-9@._-]*@example.invalid'|'$email'|" "$f" >"$tmp"
    if [ "$role" != "-" ]; then sed -i "s|:= 'reviewer';|:= '$role';|" "$tmp"; edits=2; fi
    local changed; changed=$(diff "$f" "$tmp" | grep -c '^>' || true)
    [ "$changed" -le "$edits" ] || { echo "99"; return; }            # the copy may differ only on the EDIT lines
    local pre=(); [ "$as" != "-" ] && pre=(-c "set role $as")
    "$PGBIN/psql" -X -q -v ON_ERROR_STOP=1 -d "$db" "${pre[@]}" -f "$tmp" >/dev/null 2>"$TMP/manual.err"; echo $?
  }
  nz() { [ "$1" != "0" ] && echo nonzero || echo zero; }
  role_of() { q "select r.role from public.user_roles r join auth.users u on u.id=r.user_id where u.email='$1'"; }
  audits() { q "select count(*) from public.audit_log where target_id = (select id::text from auth.users where email='$1') and action like 'role.%'"; }

  q "insert into auth.users (email, email_confirmed_at) values ('owner@example.invalid', now()), ('person@example.invalid', now()),
       ('Dup@example.invalid', now()), ('dup@example.invalid', now())"
  q "insert into auth.users (email) values ('unconfirmed@example.invalid')"
  echo "== manual scripts (run as the owner role; SHIM)"
  check "promote: committed script runs as owner" "$(run_script "$P" owner@example.invalid - -)" 0
  check "promote: role is super_admin" "$(role_of owner@example.invalid)" super_admin
  check "promote: exactly one audit row" "$(audits owner@example.invalid)" 1
  check "promote: re-run is harmless" "$(run_script "$P" owner@example.invalid - -)" 0
  check "promote: re-run adds no audit row" "$(audits owner@example.invalid)" 1
  check "promote: unconfirmed email is refused" "$(nz "$(run_script "$P" unconfirmed@example.invalid - -)")" nonzero
  check "promote: unconfirmed user stays user" "$(role_of unconfirmed@example.invalid)" user
  check "promote: no match is refused" "$(nz "$(run_script "$P" nobody@example.invalid - -)")" nonzero
  check "promote: two case-variant matches are refused" "$(nz "$(run_script "$P" dup@example.invalid - -)")" nonzero
  check "promote: as service_role is refused" "$(nz "$(run_script "$P" person@example.invalid - service_role)")" nonzero
  check "promote: as authenticated is refused" "$(nz "$(run_script "$P" person@example.invalid - authenticated)")" nonzero
  check "promote: refused runs left person as user" "$(role_of person@example.invalid)" user
  check "set-role: reviewer, as owner" "$(run_script "$S" person@example.invalid reviewer -)" 0
  check "set-role: role is reviewer" "$(role_of person@example.invalid)" reviewer
  check "set-role: audited once" "$(audits person@example.invalid)" 1
  check "set-role: super_admin is refused by the script" "$(nz "$(run_script "$S" person@example.invalid super_admin -)")" nonzero
  check "set-role: a super_admin target is refused" "$(nz "$(run_script "$S" owner@example.invalid researcher -)")" nonzero
  check "set-role: super_admin target unchanged" "$(role_of owner@example.invalid)" super_admin
  check "set-role: as service_role is refused" "$(nz "$(run_script "$S" person@example.invalid researcher service_role)")" nonzero
  check "set-role: role unchanged after the refused run" "$(role_of person@example.invalid)" reviewer
  check "set-role: revoke back to user" "$(run_script "$S" person@example.invalid user -)" 0
  check "set-role: role is user again" "$(role_of person@example.invalid)" user
  echo "manual scripts: $((n-bad)) passed, $bad failed of $n"
  [ "$bad" = 0 ]
}
