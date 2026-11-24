#!/bin/sh
set -eu
cd "$(dirname "$0")/../deploy"
: "${1:?Usage: restore.sh /absolute/path/backup.dump}"
# Explicit operator command. Relay is stopped before replacing authorization state.
docker compose --env-file .env -f compose.yml stop relay
docker compose --env-file .env -f compose.yml exec -T database pg_restore -U remote -d remote --clean --if-exists --exit-on-error < "$1"
docker compose --env-file .env -f compose.yml exec -T database psql -U remote -d remote -v ON_ERROR_STOP=1 -c "UPDATE deepoperation_remote_state SET state = jsonb_set(jsonb_set(jsonb_set(state, '{tokens}', '{}'::jsonb), '{grants}', '[]'::jsonb), '{pairs}', '{}'::jsonb) WHERE id = 1;"
docker compose --env-file .env -f compose.yml up -d relay
