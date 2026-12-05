#!/usr/bin/env sh
set -eu

mkdir -p /opt/deepoperation-honeypot /var/log/deepoperation-honeypot /www/server/panel/vhost/nginx/extension/token.aikna.cn
chmod 700 /var/log/deepoperation-honeypot
chmod +x /opt/deepoperation-honeypot/report.mjs

cp /opt/deepoperation-honeypot/deepoperation-honeypot.service /etc/systemd/system/deepoperation-honeypot.service
systemctl daemon-reload
systemctl enable --now deepoperation-honeypot.service
systemctl restart deepoperation-honeypot.service

# Wait for local honeypot health
ok=0
for i in 1 2 3 4 5; do
  if curl -fsS http://127.0.0.1:14099/__honeypot/health >/dev/null 2>&1; then
    ok=1
    break
  fi
  sleep 1
done
if [ "$ok" -ne 1 ]; then
  echo "ERROR: honeypot service failed to start on 127.0.0.1:14099" >&2
  systemctl status deepoperation-honeypot.service --no-pager >&2 || true
  exit 1
fi

# Install Nginx shared dicts & per-IP honeypot diversion rules safely
cp /opt/deepoperation-honeypot/nginx/0.honeypot_zones.conf /www/server/panel/vhost/nginx/0.honeypot_zones.conf
cp /opt/deepoperation-honeypot/nginx/token.aikna.cn.honeypot.conf /www/server/panel/vhost/nginx/extension/token.aikna.cn/honeypot.conf

if ! nginx -t; then
  echo "ERROR: nginx -t failed, rolling back honeypot nginx configs" >&2
  rm -f /www/server/panel/vhost/nginx/0.honeypot_zones.conf /www/server/panel/vhost/nginx/extension/token.aikna.cn/honeypot.conf
  exit 1
fi

nginx -s reload
echo "OK: honeypot deployed, nginx reloaded"
curl -fsS http://127.0.0.1:14099/__honeypot/health
echo ""
curl -fsS -o /dev/null -w "token.aikna.cn /api/status HTTP %{http_code}\n" https://token.aikna.cn/api/status
