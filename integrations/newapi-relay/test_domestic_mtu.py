import contextlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('domestic_mtu', Path(__file__).with_name('domestic-mtu.py'))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class DomesticRoutes(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.state = Path(self.temp.name) / 'state.json'
        self.routes = {}
        self.mutations = []

    def command(self, *args):
        if args[:4] == ('ip', '-j', 'route', 'show'):
            return json.dumps(self.routes.get(args[4], []))
        if args[:4] == ('ip', '-j', 'route', 'get'):
            return json.dumps([{'gateway': '192.0.2.1', 'dev': 'ens18'}])
        self.mutations.append(args)
        if args[:3] == ('ip', 'route', 'add'):
            self.routes[args[3]] = [{'gateway': '192.0.2.1', 'dev': 'ens18', 'metrics': [{'mtu': 1240, 'advmss': 1200}]}]
        elif args[:3] == ('ip', 'route', 'del'):
            del self.routes[args[3]]
        return ''

    def run_script(self, restore=False, address='8.8.8.8'):
        with patch.object(module, 'STATE', self.state), patch.object(module, 'command', self.command), \
             patch.object(module, 'forwarding_mss'), \
             patch.object(module.socket, 'getaddrinfo', return_value=[(None, None, None, None, (address, 443))]), \
             patch.object(module.sys, 'argv', ['script'] + (['--restore'] if restore else [])), \
             contextlib.redirect_stdout(io.StringIO()):
            module.main()

    def test_add_and_reapply_do_not_duplicate_or_change_default_route(self):
        self.run_script()
        self.run_script()
        self.assertEqual(len(self.mutations), 1)
        self.assertEqual(self.mutations[0][3], '8.8.8.8/32')
        self.assertEqual(json.loads(self.state.read_text())['8.8.8.8']['dev'], 'ens18')

    def test_foreign_custom_host_route_is_preserved(self):
        self.routes['8.8.8.8/32'] = [{'gateway': '192.0.2.2', 'metrics': [{'mtu': 1400}]}]
        self.run_script()
        self.assertEqual(self.mutations, [])

    def test_restore_only_removes_unchanged_owned_routes(self):
        self.run_script()
        self.run_script(restore=True)
        self.assertEqual(len(self.mutations), 2)
        self.assertEqual(self.mutations[-1][:3], ('ip', 'route', 'del'))
        self.run_script()
        self.routes['8.8.8.8/32'][0]['metrics'] = {'mtu': 1400}
        self.run_script(restore=True)
        self.assertIn('8.8.8.8/32', self.routes)

    def test_non_public_dns_answer_cannot_create_a_route(self):
        with self.assertRaises(RuntimeError):
            self.run_script(address='127.0.0.1')
        self.assertEqual(self.mutations, [])

    def test_tcp_clamp_only_matches_upstream_tls_handshakes(self):
        rules = module.forwarding_rules({'8.8.8.8'})
        self.assertIn('-d 8.8.8.8/32 --dport 443', rules)
        self.assertIn('-s 8.8.8.8/32 --sport 443', rules)
        self.assertEqual(rules.count('--tcp-flags SYN,RST SYN'), 2)
        self.assertEqual(rules.count('--mss 1201:65535'), 2)
        self.assertNotIn('DROP', rules)
        self.assertNotIn('ACCEPT', rules)
        with self.assertRaises(RuntimeError):
            module.forwarding_rules({'127.0.0.1'})


if __name__ == '__main__':
    unittest.main()
