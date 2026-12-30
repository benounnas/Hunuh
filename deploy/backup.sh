#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
STAMP="$(date +%Y%m%d-%H%M)"
mkdir -p backups
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > "backups/hunah-${STAMP}.sql.gz"
echo "Backup written to deploy/backups/hunah-${STAMP}.sql.gz"
