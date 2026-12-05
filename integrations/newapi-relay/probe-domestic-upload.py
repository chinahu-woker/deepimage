#!/usr/bin/env python3
"""No-inference upload probe using new-api's real network namespace.

The model is deliberately invalid. Credentials stay in process memory and
worker stdin, never command arguments or output. No retries are performed.
"""
import concurrent.futures
import http.client
import json
import socket
import ssl
import subprocess
import sys
import time


def probe(row):
    body = json.dumps({'model': '__deepoperation_transport_probe__',
                       'messages': [{'role': 'user', 'content': 'network diagnostic. ' * 50000}],
                       'max_tokens': 1}).encode()
    for trial in range(3):
        started = time.monotonic()
        conn = http.client.HTTPSConnection(row['host'], timeout=45)
        try:
            raw = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            raw.settimeout(45)
            raw.connect((row['ip'], 443))
            conn.sock = ssl.create_default_context().wrap_socket(raw, server_hostname=row['host'])
            connected = time.monotonic()
            mss = conn.sock.getsockopt(socket.IPPROTO_TCP, socket.TCP_MAXSEG)
            path = '/chat/completions' if row['id'] == 1 else '/compatible-mode/v1/chat/completions'
            conn.request('POST', path, body, {'Authorization': 'Bearer ' + row['key'].splitlines()[0],
                                            'Content-Type': 'application/json'})
            response = conn.getresponse()
            payload = json.loads(response.read())
            error = payload.get('error', {})
            print(json.dumps({'channel': row['id'], 'trial': trial, 'bytes': len(body), 'mss': mss,
                              'connect_s': round(connected - started, 3), 'status': response.status,
                              'error_code': error.get('code'),
                              'total_s': round(time.monotonic() - started, 3)}), flush=True)
        except Exception as error:
            print(json.dumps({'channel': row['id'], 'trial': trial, 'error': type(error).__name__,
                              'elapsed_s': round(time.monotonic() - started, 3)}), flush=True)
        finally:
            conn.close()


if __name__ == '__main__':
    if '--worker' in sys.argv:
        rows = json.load(sys.stdin)
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            list(pool.map(probe, rows))
    else:
        query = "SELECT json_build_object('id',id,'key',key) FROM channels WHERE id IN(1,24);"
        result = subprocess.run(['docker', 'exec', '-i', 'postgres', 'sh', '-c',
                                 'psql -X -q -U "$POSTGRES_USER" -d new-api -At'],
                                input=query, text=True, capture_output=True, check=True)
        rows = [json.loads(line) for line in result.stdout.splitlines()]
        for row in rows:
            row['host'] = 'api.deepseek.com' if row['id'] == 1 else 'dashscope.aliyuncs.com'
            row['ip'] = socket.getaddrinfo(row['host'], 443, socket.AF_INET, socket.SOCK_STREAM)[0][4][0]
        pid = json.loads(subprocess.check_output(['docker', 'inspect', 'new-api']))[0]['State']['Pid']
        subprocess.run(['nsenter', '-t', str(pid), '-n', sys.executable, __file__, '--worker'],
                       input=json.dumps(rows), text=True, check=True)
