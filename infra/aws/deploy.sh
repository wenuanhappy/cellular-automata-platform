#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
ENV_FILE="$ROOT_DIR/deploy/.env"
COMPOSE_FILE="$ROOT_DIR/deploy/docker-compose.yml"

if [ ! -f "$ENV_FILE" ]; then
  cp "$ROOT_DIR/deploy/.env.example" "$ENV_FILE"
  MYSQL_PASSWORD="$(openssl rand -hex 16)"
  MYSQL_ROOT_PASSWORD="$(openssl rand -hex 16)"
  PUBLIC_HOST="$(curl -fsS --max-time 2 http://169.254.169.254/latest/meta-data/public-ipv4 || echo localhost)"
  sed -i "s/change_me_cellular/$MYSQL_PASSWORD/" "$ENV_FILE"
  sed -i "s/change_me_root/$MYSQL_ROOT_PASSWORD/" "$ENV_FILE"
  sed -i "s/PUBLIC_HOST=localhost/PUBLIC_HOST=$PUBLIC_HOST/" "$ENV_FILE"
  sed -i "s#APP_CORS_ALLOWED_ORIGINS=.*#APP_CORS_ALLOWED_ORIGINS=http://localhost,http://127.0.0.1,http://$PUBLIC_HOST#" "$ENV_FILE"
fi

docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" up -d --build
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" ps

echo "Application URL: http://$(grep '^PUBLIC_HOST=' "$ENV_FILE" | cut -d= -f2)"
