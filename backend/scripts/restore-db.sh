#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/.."
if [ -f .env ]; then set -a; . ./.env; set +a; fi
DUMP="${1:?Pemakaian: sh scripts/restore-db.sh backups/ibb-YYYYMMDDTHHMMSSZ.dump}"
if [ ! -f "$DUMP" ]; then echo "Berkas dump tidak ditemukan: $DUMP" >&2; exit 1; fi
: "${DATABASE_URL:?DATABASE_URL belum diatur di environment atau backend/.env}"
case "$DATABASE_URL" in
  *supabase.co*|*supabase.com*) export PGSSLMODE="${PGSSLMODE:-require}" ;;
esac
if [ "${PGSSL:-}" = "true" ] || [ "${PGSSL:-}" = "1" ]; then
  export PGSSLMODE="${PGSSLMODE:-require}"
fi
printf 'Peringatan: restore akan menimpa isi database %s. Lanjutkan? [ya/Tidak] ' "$(printf '%s' "$DATABASE_URL" | sed 's/:[^:@]*@/:***@/')"
read -r jawaban
[ "$jawaban" = "ya" ] || { echo 'Restore dibatalkan.'; exit 1; }
pg_restore --clean --if-exists --no-owner --no-privileges --dbname="$DATABASE_URL" "$DUMP"
DATA_DIR="${DATA_DIR:-./data}"
UPLOADS_TAR="${DUMP%.dump}-uploads.tar.gz"
if [ -f "$UPLOADS_TAR" ]; then
  mkdir -p "$DATA_DIR"
  tar -xzf "$UPLOADS_TAR" -C "$DATA_DIR"
fi
echo 'Restore selesai. Jalankan npm run db:migrate bila riwayat migrasi belum ikut pulih.'
