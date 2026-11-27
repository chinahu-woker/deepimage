import 'dart:async';
import 'dart:convert';

import 'package:dsh_app/remote/secret_store.dart';
import 'package:dsh_app/runtime/runtime_bridge.dart';
import 'package:dsh_app/runtime/runtime_state.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/state/provider_keys.dart';
import 'package:dsh_app/state/settings_state.dart';
import 'package:dsh_app/state/studio_workspace_identity.dart';
import 'package:dsh_app/ui/studio/studio_model.dart';
import 'package:dsh_app/ui/studio/studio_relay_config.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _Scope extends Notifier<String?> {
  @override
  String? build() => jsonEncode(['https://fixture.test', 'A']);
  void account(String? id) => state = id == null ? null : jsonEncode(['https://fixture.test', id]);
}

final _scope = NotifierProvider<_Scope, String?>(_Scope.new);

class _Runtime extends LocalRuntimeController {
  @override
  LocalRuntimeState build() => const LocalRuntimeState(
    loaded: true,
    status: RuntimeStatus(phase: RuntimePhase.installed, installedVersion: 'fixture'),
  );
}

class _Bridge extends RuntimeBridge {
  final calls = <String>[];
  Completer<void>? hold;
  @override
  Future<void> selectAccountWorkspace(String target, {String? legacy}) async {
    calls.add(target);
    await hold?.future;
  }
}

Future<void> flush() async {
  for (var i = 0; i < 15; i++) {
    await Future<void>.delayed(Duration.zero);
  }
}

class _SlowGrantStore extends MemorySecretStore {
  final hold = Completer<String?>();
  @override
  Future<String?> read(String key) {
    if (key == studioLoginModelKey('B')) return hold.future;
    return super.read(key);
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUp(() {
    SharedPreferences.setMockInitialValues({});
    FlutterSecureStorage.setMockInitialValues({});
  });
  test('a newer login waits for the native account switch and cannot publish an obsolete result', () async {
    final bridge = _Bridge()..hold = Completer<void>();
    final store = MemorySecretStore();
    final container = ProviderContainer(
      overrides: [
        studioAccountScopeProvider.overrideWith((ref) => ref.watch(_scope)),
        secretStoreProvider.overrideWithValue(store),
        runtimeBridgeProvider.overrideWithValue(bridge),
        localRuntimeProvider.overrideWith(_Runtime.new),
      ],
    );
    addTearDown(container.dispose);
    final changes = <bool>[];
    container.listen(studioWorkspaceAccessProvider, (_, next) {
      if (next.hasValue) changes.add(next.requireValue);
    }, fireImmediately: true);
    await flush();
    expect(bridge.calls, [
      studioWorkspaceDigest(jsonEncode(['https://fixture.test', 'A'])),
    ]);
    container.read(_scope.notifier).account('B');
    await flush();
    expect(bridge.calls.length, 1);
    expect(changes, isEmpty);
    bridge.hold!.complete();
    await flush();
    expect(await container.read(studioWorkspaceAccessProvider.future), isTrue);
    expect(bridge.calls.last, studioWorkspaceDigest(jsonEncode(['https://fixture.test', 'B'])));
    expect(changes, [true]);
    expect(await store.read('studio.local.workspace-owner'), jsonEncode(['https://fixture.test', 'A']));
    container.read(_scope.notifier).account('A');
    await flush();
    expect(await container.read(studioWorkspaceAccessProvider.future), isTrue);
    expect(bridge.calls.length, 3);
  }, skip: !AppInfo.studioLocalRuntime);

  test('a pending new account grant never exposes the previous account key', () async {
    final store = _SlowGrantStore();
    store.values[studioLoginModelKey('A')] = const StudioModelSettings(key: 'A-key', model: 'chat').encode();
    final container = ProviderContainer(
      overrides: [
        studioAccountScopeProvider.overrideWith((ref) => ref.watch(_scope)),
        secretStoreProvider.overrideWithValue(store),
      ],
    );
    addTearDown(container.dispose);
    container.listen(studioLoginModelProvider, (previous, next) {});
    expect((await container.read(studioLoginModelFutureProvider.future))?.key, 'A-key');
    container.read(_scope.notifier).account('B');
    await flush();
    expect(container.read(studioLoginModelProvider).value?.key, isNull);
    store.hold.complete(null);
    await container.read(studioLoginModelFutureProvider.future);
  }, skip: !AppInfo.studioLocalRuntime);

  test('account credentials migrate only to their owner and restore after A to B to A', () async {
    FlutterSecureStorage.setMockInitialValues({
      'provider_key_same-route': 'A-provider',
      'deepseek_api_key': 'A-deepseek',
    });
    final container = ProviderContainer(
      overrides: [
        studioAccountScopeProvider.overrideWith((ref) => ref.watch(_scope)),
        secretStoreProvider.overrideWithValue(MemorySecretStore()),
      ],
    );
    addTearDown(container.dispose);
    container.listen(settingsProvider, (previous, next) {});
    final settings = container.read(settingsProvider.notifier);
    await flush();
    await settings.reloadCredentials();
    final vaultA = container.read(providerKeyVaultProvider);
    expect(await vaultA.readAll(), {'same-route': 'A-provider'});
    expect(container.read(settingsProvider).apiKey, 'A-deepseek');
    final theme = container.read(settingsProvider).themeMode;
    container.read(_scope.notifier).account(null);
    await flush();
    expect(container.read(settingsProvider).apiKey, isEmpty);
    container.read(_scope.notifier).account('B');
    await flush();
    expect(await container.read(providerKeyVaultProvider).readAll(), isEmpty);
    expect(container.read(settingsProvider).apiKey, isEmpty);
    await settings.saveProviderKey('same-route', 'B-provider');
    await settings.setApiKey('B-deepseek');
    container.read(_scope.notifier).account('A');
    await flush();
    expect(await container.read(providerKeyVaultProvider).readAll(), {'same-route': 'A-provider'});
    expect(container.read(settingsProvider).apiKey, 'A-deepseek');
    expect(container.read(settingsProvider).themeMode, theme);
    await settings.removeProviderKey('same-route');
    container.read(_scope.notifier).account('B');
    await flush();
    expect(await container.read(providerKeyVaultProvider).readAll(), {'same-route': 'B-provider'});
    expect(container.read(settingsProvider).apiKey, 'B-deepseek');
    await expectLater(vaultA.write('late', 'obsolete'), throwsStateError);
    container.read(_scope.notifier).account('A');
    await flush();
    expect(await container.read(providerKeyVaultProvider).readAll(), isEmpty);
  }, skip: !AppInfo.studioLocalRuntime);
}
