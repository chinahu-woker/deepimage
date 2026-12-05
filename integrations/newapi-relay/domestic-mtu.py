#!/usr/bin/env python3
"""IPv4 path-MTU workaround limited to the two domestic chat API origins.

Run as root on the relay host. Existing custom host routes are never replaced.
Use --restore to remove only routes recorded by this script.
"""
import ipaddress
import json
import pathlib
import socket
import subprocess
import sys

STATE = pathlib.Path('/opt/deepoperation-relay-transport/domestic-mtu.json')
HOSTS = ('api.deepseek.com', 'dashscope.aliyuncs.com')
CHAIN = 'DOP_DOMESTIC_MSS'


def forwarding_rules(addresses):
    lines = ['*mangle', ':' + CHAIN + ' - [0:0]', '-F ' + CHAIN]
    for address in sorted(addresses):
        if not ipaddress.ip_address(address).is_global:
            raise RuntimeError('Refusing a non-public upstream address')
        for direction in ['-d ' + address + '/32 --dport 443', '-s ' + address + '/32 --sport 443']:
            lines.append('-A ' + CHAIN + ' -p tcp ' + direction
                         + ' --tcp-flags SYN,RST SYN -m tcpmss --mss 1201:65535 -j TCPMSS --set-mss 1200')
    return '\n'.join(lines + ['COMMIT', ''])


def forwarding_mss(addresses):
    # Clamp the SYN-ACK before it enters the container. A host route alone
    # otherwise makes a new container socket discover PMTU during its TLS upload.
    check = ['iptables', '-w', '5', '-t', 'mangle']
    if addresses:
        subprocess.run(['iptables-restore', '-w', '5', '--noflush'], input=forwarding_rules(addresses), text=True, check=True)
        if subprocess.run(check + ['-C', 'FORWARD', '-j', CHAIN], capture_output=True).returncode:
            subprocess.run(check + ['-I', 'FORWARD', '1', '-j', CHAIN], check=True)
    elif subprocess.run(check + ['-S', CHAIN], capture_output=True).returncode == 0:
        if subprocess.run(check + ['-C', 'FORWARD', '-j', CHAIN], capture_output=True).returncode == 0:
            subprocess.run(check + ['-D', 'FORWARD', '-j', CHAIN], check=True)
        subprocess.run(check + ['-F', CHAIN], check=True)
        subprocess.run(check + ['-X', CHAIN], check=True)


def metrics(route):
    value = route.get('metrics', {})
    if isinstance(value, list):
        return {key: item for part in value for key, item in part.items()}
    return value


def command(*args):
    return subprocess.check_output(args, text=True)


def main():
    owned = json.loads(STATE.read_text()) if STATE.exists() else {}
    if '--restore' in sys.argv:
        forwarding_mss(set())
        for address, route in list(owned.items()):
            current = json.loads(command('ip', '-j', 'route', 'show', address + '/32'))
            if len(current) == 1 and current[0].get('gateway') == route['gateway'] and metrics(current[0]).get('mtu') == 1240:
                command('ip', 'route', 'del', address + '/32', 'via', route['gateway'], 'dev', route['dev'])
            del owned[address]
    else:
        addresses = {row[4][0] for host in HOSTS for row in socket.getaddrinfo(host, 443, socket.AF_INET, socket.SOCK_STREAM)}
        forwarding_mss(addresses | set(owned))
        for address in sorted(addresses):
            if not ipaddress.ip_address(address).is_global:
                raise RuntimeError('Refusing a non-public upstream address')
            existing = json.loads(command('ip', '-j', 'route', 'show', address + '/32'))
            if existing:
                continue
            route = json.loads(command('ip', '-j', 'route', 'get', address))[0]
            if 'gateway' not in route:
                raise RuntimeError('Expected an IPv4 gateway for ' + address)
            command('ip', 'route', 'add', address + '/32', 'via', route['gateway'], 'dev', route['dev'], 'mtu', '1240', 'advmss', '1200')
            owned[address] = {key: route[key] for key in ['gateway', 'dev']}
            # Journal each applied route so a later failure remains reversible.
            STATE.parent.mkdir(parents=True, exist_ok=True)
            STATE.write_text(json.dumps(owned, indent=2))
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps(owned, indent=2))
    print(json.dumps({'managed_routes': len(owned), 'restored': '--restore' in sys.argv}))


if __name__ == '__main__':
    main()
