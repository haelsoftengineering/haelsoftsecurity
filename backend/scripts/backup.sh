#!/bin/sh
# Writes one backup file of the database: scripts/backup.sh /path/to/backups
# Reads the same DB_ settings as the service. Keep the files encrypted, and away from the database server.
set -eu
umask 077
file="${1:?Give the folder for backups}/haelsoft-$(date +%Y%m%d-%H%M%S).dump"
PGPASSWORD="${DB_PASSWORD:-}" PGSSLMODE="${DB_SSLMODE:-require}" pg_dump --format=custom --no-owner --host="$DB_HOST" --port="${DB_PORT:-5432}" --username="$DB_USER" --file="$file" "$DB_NAME"
echo "$file"
