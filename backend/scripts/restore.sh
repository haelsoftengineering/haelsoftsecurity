#!/bin/sh
# Restores a backup into an empty database: scripts/restore.sh file.dump new_database_name
# It never overwrites the live database. Create the new one first, restore, check it, then change DB_NAME.
set -eu
[ "${2:?Give the backup file and the new database name}" != "$DB_NAME" ] || { echo "Choose a database other than the live one." >&2; exit 1; }
PGPASSWORD="${DB_PASSWORD:-}" PGSSLMODE="${DB_SSLMODE:-require}" pg_restore --exit-on-error --single-transaction --no-owner --host="$DB_HOST" --port="${DB_PORT:-5432}" --username="$DB_USER" --dbname="$2" "$1"
echo "Restored into $2"
