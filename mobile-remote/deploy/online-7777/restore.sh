#!/bin/sh
set -eu
cd "$(dirname "$0")"
: "${1:?Usage: restore.sh /absolute/path/backup.dump}"
./compose.sh stop relay
./compose.sh exec -T database pg_restore -U remote -d remote --clean --if-exists --exit-on-error < "$1"
# A rollback must not resurrect previously revoked device access.
./compose.sh exec -T database psql -U remote -d remote -v ON_ERROR_STOP=1 -c "UPDATE deepoperation_remote_state SET state = jsonb_set(jsonb_set(jsonb_set(state, '{tokens}', '{}'::jsonb), '{grants}', '[]'::jsonb), '{pairs}', '{}'::jsonb) WHERE id = 1;"
./compose.sh up -d relay
