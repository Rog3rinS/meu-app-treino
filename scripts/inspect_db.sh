#!/usr/bin/env bash
set -euo pipefail

# Usage: ./scripts/inspect_db.sh [android_package] [db_file]
# If no package is provided, tries to read from app.json
# If no db_file is provided, picks the first file under the app databases folder

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

PACKAGE=${1:-}
if [ -z "$PACKAGE" ]; then
  PACKAGE=$(node -e "try{ const p=require('./app.json'); console.log(p.expo && p.expo.android && p.expo.android.package ? p.expo.android.package : '') }catch(e){console.log('')}")
fi

if [ -z "$PACKAGE" ]; then
  echo "Android package not provided and not found in app.json. Usage: $0 <package> [db_file]"
  exit 1
fi

echo "Using package: $PACKAGE"

DB_FILE=${2:-}

# list files
FILES=$(adb shell "run-as $PACKAGE ls -1 /data/data/$PACKAGE/databases" 2>/dev/null | tr -d '\r') || true
if [ -z "$FILES" ]; then
  echo "No database files found or adb/run-as failed. Ensure device/emulator is connected and app is installed under this package." >&2
  exit 1
fi

if [ -z "$DB_FILE" ]; then
  # choose first file that looks like sqlite
  DB_FILE=$(echo "$FILES" | egrep -i '\.(db|sqlite|sqlite3)$' | head -n1 || true)
  if [ -z "$DB_FILE" ]; then
    # fallback to first file
    DB_FILE=$(echo "$FILES" | head -n1)
  fi
fi

if [ -z "$DB_FILE" ]; then
  echo "No DB file chosen." >&2
  echo "Available files:"; echo "$FILES"
  exit 1
fi

echo "Using DB file: $DB_FILE"

TMP_DB="/tmp/meuapp-db.sqlite"
rm -f "$TMP_DB"

echo "Downloading DB to $TMP_DB ..."
adb exec-out run-as "$PACKAGE" cat "/data/data/$PACKAGE/databases/$DB_FILE" > "$TMP_DB"

if [ ! -f "$TMP_DB" ]; then
  echo "Failed to download DB." >&2
  exit 1
fi

if command -v sqlite3 >/dev/null 2>&1; then
  echo "\n--- workout_sessions (most recent 20) ---"
  sqlite3 "$TMP_DB" "SELECT id, routine_id, status, datetime(start_time/1000,'unixepoch') AS start_at FROM workout_sessions ORDER BY start_time DESC LIMIT 20;"

  echo "\n--- performed_sets (last 50 by updated_at) ---"
  sqlite3 "$TMP_DB" "SELECT id, exercise_name, set_index, reps_count, weight_kg, is_done, datetime(created_at/1000,'unixepoch') AS created, datetime(updated_at/1000,'unixepoch') AS updated FROM performed_sets ORDER BY updated_at DESC LIMIT 50;"

  echo "\n--- duplicates (exercise_name + set_index) ---"
  sqlite3 "$TMP_DB" "SELECT exercise_name, set_index, COUNT(*) AS cnt FROM performed_sets GROUP BY exercise_name, set_index HAVING cnt > 1;"

  echo "\n--- Done. Local DB copied to $TMP_DB ---"
else
  echo "sqlite3 not found locally. DB saved to $TMP_DB. Open it with DB Browser for SQLite or install sqlite3 to run automated queries."
fi

exit 0
