#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
ENV_FILE="$ROOT_DIR/deploy/.env"
BACKUP_DIR="$ROOT_DIR/deploy/backups"
mkdir -p "$BACKUP_DIR"
set -a
source "$ENV_FILE"
set +a
OUT="$BACKUP_DIR/cellular_$(date +%Y%m%d_%H%M%S).sql"
docker compose --env-file "$ENV_FILE" -f "$ROOT_DIR/deploy/docker-compose.yml" exec -T mysql \
  mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE" > "$OUT"
echo "Backup written to $OUT"
