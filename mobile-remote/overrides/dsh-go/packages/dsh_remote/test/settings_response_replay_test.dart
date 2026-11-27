import 'package:dsh_remote/dsh_remote.dart';
import 'package:test/test.dart';

import 'support/fake_remote.dart';

const fastMux = MuxOptions(readyTimeout: Duration(seconds: 3), retryCaps: [Duration(milliseconds: 30)]);

void main() {
  late FakeRemoteServer server;
  late FakeRemoteHost host;
  late RemoteAccount account;

  setUp(() async {
    server = await FakeRemoteServer.start();
    host = await FakeRemoteHost.start(server);
    host.directResponseLimit = 4 * 1024 * 1024;
    account = RemoteAccount(secrets: MemorySecretStore(), serverUrl: server.url);
  });

  tearDown(() async {
    expect(server.protocolErrors, isEmpty);
    await account.close();
    await host.close();
    await server.close();
  });

  Future<DshClient> connect() async {
    await account.loginWithPassword(FakeRemoteServer.account, FakeRemoteServer.password);
    final target = (await account.listHosts()).single;
    return account.connectHost(target, muxOptions: fastMux);
  }

  test('mobile settings mutations are refused without changing the computer', () async {
    final client = await connect();
    var calls = 0;
    host.handlers['settings/mutate'] = (_) {
      calls++;
      return {'ok': true, 'value': {}};
    };
    for (final value in ['small', 'x' * (3 * 1024 * 1024)]) {
      await expectLater(
        client.mutateSettings('fixture', [
          SettingsOp.set(['payload'], value),
        ]),
        throwsA(isA<DshRemoteException>()),
      );
    }
    expect(calls, 0);
    expect(host.rpcMethods.where((m) => m.startsWith('harness.remote.transfer.')), isEmpty);
  });

  for (final endpoint in ['settings/update', 'settings/replace']) {
    test('$endpoint is refused before dispatch or transfer', () async {
      final client = await connect();
      var calls = 0;
      host.handlers[endpoint] = (_) {
        calls++;
        return {'ok': true, 'value': {}};
      };
      for (final payload in ['small', 'x' * (3 * 1024 * 1024)]) {
        await expectLater(
          client.rpc.call(endpoint, {
            'ns': 'fixture',
            if (endpoint == 'settings/update') 'patch': {'mode': payload} else 'section': {'mode': payload},
            'expectedRevision': 0,
          }),
          throwsA(isA<DshRemoteException>()),
        );
      }
      expect(calls, 0);
      expect(host.rpcMethods.where((m) => m.startsWith('harness.remote.transfer.')), isEmpty);
    });
  }
}
