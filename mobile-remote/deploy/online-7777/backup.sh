#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")"
output=${1:-"backups/remote-$(date -u +%Y%m%dT%H%M%SZ).dump"}
mkdir -p "$(dirname "$output")"
./compose.sh exec -T database pg_dump -U remote -d remote -Fc > "$output.tmp"
mv "$output.tmp" "$output"
cp .env "$output.env"
chmod 600 "$output.env"
printf '%s\n' "Saved $output"
