#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
if [ $# -gt 0 ]; then
  docker compose --env-file "$ROOT_DIR/deploy/.env" -f "$ROOT_DIR/deploy/docker-compose.yml" logs -f --tail=160 "$1"
else
  docker compose --env-file "$ROOT_DIR/deploy/.env" -f "$ROOT_DIR/deploy/docker-compose.yml" logs -f --tail=160
fi
