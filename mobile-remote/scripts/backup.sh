#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")/../deploy"
output=${1:-"backups/remote-$(date -u +%Y%m%dT%H%M%SZ).dump"}
mkdir -p "$(dirname "$output")"
docker compose --env-file .env -f compose.yml exec -T database pg_dump -U remote -d remote -Fc > "$output.tmp"
mv "$output.tmp" "$output"
printf '%s\n' "Saved $output"
