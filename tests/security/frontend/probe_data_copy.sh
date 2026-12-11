#!/usr/bin/env bash
# Behaviour probe for finding F1 (docs/security/release1-frontend-review-2026-12-11.md): does `npm run build` copy a symlink's
# TARGET, a dotfile or a non-data file from data/geometry or data/releases into dist/ (the public site)?
# Works on a throwaway copy of the working tree in a temp dir; never touches the repository. No network, no secrets:
# the build runs under `env -i` with placeholder public values only.
# Run from anywhere:  bash tests/security/frontend/probe_data_copy.sh
# Exit 0 = nothing leaked (control holds). Exit 1 = leaked (finding open). Exit 2 = probe could not run.
set -u
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/repo"
(cd "$ROOT" && tar --exclude=./node_modules --exclude=./dist --exclude=./src/_site --exclude=./.git -cf - .) | (cd "$TMP/repo" && tar -xf -) || exit 2
ln -s "$ROOT/node_modules" "$TMP/repo/node_modules"
MARK="PROBE_OUTSIDE_FILE_$$"
echo "$MARK" > "$TMP/outside.txt"
mkdir -p "$TMP/repo/data/geometry/probe" "$TMP/repo/data/releases/probe"
ln -s "$TMP/outside.txt" "$TMP/repo/data/geometry/probe/tracts.json"
ln -s "$TMP/outside.txt" "$TMP/repo/data/releases/probe/layer.json"
echo "x" > "$TMP/repo/data/geometry/probe/.env.local"
echo "x" > "$TMP/repo/data/releases/probe/raw_input.csv"
(cd "$TMP/repo" && env -i PATH="$PATH" HOME="$TMP" VITE_SUPABASE_URL=https://placeholder.supabase.co \
  VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_placeholder npm run build >"$TMP/build.log" 2>&1)
rc=$?
D="$TMP/repo/dist/data"
leaks=0
if [ $rc -ne 0 ]; then
  if grep -qiE "symlink|not allowed|refus" "$TMP/build.log"; then echo "PASS: build refused the planted files (exit $rc)"; exit 0; fi
  echo "PROBE ERROR: build failed for another reason (exit $rc); see the log:"; tail -5 "$TMP/build.log"; exit 2
fi
grep -rl "$MARK" "$D" 2>/dev/null | sed "s#^$TMP/repo/##; s#^#LEAK (symlink target content): #" && leaks=1
[ -e "$D/geometry/probe/.env.local" ] && { echo "LEAK: dotfile copied (dist/data/geometry/probe/.env.local)"; leaks=1; }
[ -e "$D/releases/probe/raw_input.csv" ] && { echo "LEAK: non-data file copied (dist/data/releases/probe/raw_input.csv)"; leaks=1; }
[ $leaks -eq 0 ] && { echo "PASS: nothing planted reached dist/"; exit 0; }
exit 1
