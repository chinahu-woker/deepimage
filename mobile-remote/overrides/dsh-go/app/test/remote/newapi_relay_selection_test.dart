import 'package:dsh_app/remote/secret_store.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  test('selecting a relay with the account screen mounted can proceed to sign-in', () async {
    SharedPreferences.setMockInitialValues({});
    final container = ProviderContainer(overrides: [secretStoreProvider.overrideWithValue(MemorySecretStore())]);
    addTearDown(container.dispose);
    container.listen(relayAccountProvider, (_, _) {});
    final server = container.read(relayServerProvider.notifier);
    const local = 'http://127.0.0.1:1';
    await server.selectNewApiServer(local);
    await server.selectNewApiServer(local);
    expect(container.read(relayBackendProvider).serverLabel, '127.0.0.1');
    await server.useDefault();
    expect(container.read(relayServerProvider), isNull);
  });
}
