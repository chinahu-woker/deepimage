#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")"
python3 -c 'import hashlib,json,pathlib; m=json.loads(pathlib.Path("manifest.json").read_text()); assert hashlib.sha256(pathlib.Path("relay-amd64.tar.gz").read_bytes()).hexdigest()==m["imageArchiveSha256"], "image checksum mismatch"'
docker load -i relay-amd64.tar.gz
python3 -c 'import json,pathlib,secrets; p=pathlib.Path(".env"); m=json.loads(pathlib.Path("manifest.json").read_text()); p.exists() or p.write_text("POSTGRES_PASSWORD="+secrets.token_urlsafe(32)+"\nREMOTE_IMAGE="+m["image"]+"\nTRUSTED_PROXY_IP=\n"); p.chmod(0o600)'
./compose.sh up -d database
proxy_ip=$(docker inspect "$(./compose.sh ps -q database)" --format '{{range .NetworkSettings.Networks}}{{.Gateway}}{{end}}')
case "$proxy_ip" in
    ''|*[!0-9.]*) printf '%s\n' 'Could not determine proxy address' >&2; exit 1;;
esac
sed -i "s/^TRUSTED_PROXY_IP=.*/TRUSTED_PROXY_IP=$proxy_ip/" .env
./compose.sh up -d relay
./compose.sh ps
