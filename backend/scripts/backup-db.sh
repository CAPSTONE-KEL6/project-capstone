#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/.."
if [ -f .env ]; then set -a; . ./.env; set +a; fi
: "${DATABASE_URL:?DATABASE_URL belum diatur di environment atau backend/.env}"
case "$DATABASE_URL" in
  *supabase.co*|*supabase.com*) export PGSSLMODE="${PGSSLMODE:-require}" ;;
esac
if [ "${PGSSL:-}" = "true" ] || [ "${PGSSL:-}" = "1" ]; then
  export PGSSLMODE="${PGSSLMODE:-require}"
fi
DATA_DIR="${DATA_DIR:-./data}"
OUT="${BACKUP_DIR:-./backups}"
mkdir -p "$OUT"
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
BASE="$OUT/ibb-$STAMP"
pg_dump --format=custom --no-owner --no-privileges --dbname="$DATABASE_URL" --file="$BASE.dump"
if [ -d "$DATA_DIR/uploads" ]; then
  tar -czf "$BASE-uploads.tar.gz" -C "$DATA_DIR" uploads
fi
if command -v sha256sum >/dev/null 2>&1; then
  sha256sum "$BASE.dump" "$BASE-uploads.tar.gz" > "$BASE.sha256" 2>/dev/null || sha256sum "$BASE.dump" > "$BASE.sha256"
elif command -v shasum >/dev/null 2>&1; then
  shasum -a 256 "$BASE.dump" "$BASE-uploads.tar.gz" > "$BASE.sha256" 2>/dev/null || shasum -a 256 "$BASE.dump" > "$BASE.sha256"
fi
echo "Backup selesai: $BASE.dump (dan $BASE-uploads.tar.gz bila ada lampiran)"
