#!/usr/bin/env python3
"""Receive nginx errors locally; discard query strings before writing to disk."""
import os
import re
import socket
from pathlib import Path

SOCKET = '/run/newapi-private-logs/error.sock'
LOG = '/www/wwwlogs/token.aikna.cn.error.log'

def redact(text):
    text = re.sub(r'\?[^\s"<>]+', '?[redacted]', text)
    text = re.sub(r'(?i)(authorization\s*[:=]\s*(?:bearer\s+)?)[^\s",;]+', r'\1[redacted]', text)
    return re.sub(r'\bsk-[A-Za-z0-9_-]{16,}', '[redacted]', text)

def main():
    Path(SOCKET).unlink(missing_ok=True)
    sock = socket.socket(socket.AF_UNIX, socket.SOCK_DGRAM)
    sock.bind(SOCKET)
    os.chmod(SOCKET, 0o622)
    while True:
        message = sock.recv(65536).decode('utf-8', 'replace')
        line = redact(message).replace('\n', ' ') + '\n'
        fd = os.open(LOG, os.O_WRONLY | os.O_CREAT | os.O_APPEND | os.O_NOFOLLOW, 0o600)
        with os.fdopen(fd, 'a') as output:
            output.write(line)

if __name__ == '__main__':
    main()
