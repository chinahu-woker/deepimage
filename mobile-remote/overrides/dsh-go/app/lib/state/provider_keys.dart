import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../secrets/secure_storage.dart';
import 'app_info.dart';
import 'hosts_state.dart';
import 'studio_workspace_identity.dart';
import 'provider_backend.dart';

/// The API keys of custom providers created on the **local** engine, kept in
/// the Android Keystore-backed secure storage under `provider_key_<id>`.
///
/// The engine's own credential store (`$DSH_HOME/.credentials.yaml`) is what
/// serves requests; this copy only exists so a key that went missing there
/// (a reset runtime, a restored profile) can be put back on the next connect
/// ([healProviderKeys]), the way the DeepSeek key is re-pushed. Keys typed
/// while a remote host is active go to that host only and are never kept here:
/// its credential store is as durable as ours, and a copy here could end up
/// pushed to the wrong engine.
abstract class ProviderKeyVault {
  static const prefix = 'provider_key_';

  /// Every stored key by provider id.
  Future<Map<String, String>> readAll();

  Future<void> write(String id, String key);

  Future<void> delete(String id);
}

class SecureProviderKeyVault implements ProviderKeyVault {
  const SecureProviderKeyVault([this._injected, this.namespace]);

  final FlutterSecureStorage? _injected;
  final String? namespace;
  String get _prefix => namespace == null ? ProviderKeyVault.prefix : 'account_provider_key/$namespace/';
  AppSecureStorage get _storage => AppSecureStorage(_injected);

  @override
  Future<Map<String, String>> readAll() async {
    final all = await _storage.readAll();
    return {
      for (final entry in all.entries)
        if (entry.key.startsWith(_prefix) && entry.value.isNotEmpty) entry.key.substring(_prefix.length): entry.value,
    };
  }

  @override
  Future<void> write(String id, String key) => _storage.write(key: '$_prefix$id', value: key);

  @override
  Future<void> delete(String id) => _storage.delete(key: '$_prefix$id');
}

class _AccountProviderKeyVault implements ProviderKeyVault {
  _AccountProviderKeyVault(this.raw, this.queue, this.current, this.mayMigrate, this.marker);
  final SecureProviderKeyVault raw;
  final StudioWorkspaceQueue queue;
  final bool Function() current;
  final Future<bool> Function() mayMigrate;
  final String marker;
  Future<void> _migrate() async {
    if (!current()) throw StateError('Account changed');
    const storage = AppSecureStorage();
    if (await storage.read(key: marker) == '1') return;
    if (await mayMigrate()) {
      final old = await const SecureProviderKeyVault().readAll();
      final existing = await raw.readAll();
      for (final entry in old.entries) {
        if (!current()) throw StateError('Account changed');
        if (!existing.containsKey(entry.key)) await raw.write(entry.key, entry.value);
      }
    }
    if (!current()) throw StateError('Account changed');
    await storage.write(key: marker, value: '1');
  }

  @override
  Future<Map<String, String>> readAll() async {
    var result = <String, String>{};
    await queue.run(() async {
      await _migrate();
      result = await raw.readAll();
    });
    return result;
  }

  @override
  Future<void> write(String id, String key) => queue.run(() async {
    await _migrate();
    await raw.write(id, key);
  });
  @override
  Future<void> delete(String id) => queue.run(() async {
    await _migrate();
    await raw.delete(id);
  });
}

class _NoAccountVault implements ProviderKeyVault {
  @override
  Future<Map<String, String>> readAll() async => {};
  @override
  Future<void> write(String id, String key) async => throw StateError('Sign in first');
  @override
  Future<void> delete(String id) async => throw StateError('Sign in first');
}

final providerKeyVaultProvider = Provider<ProviderKeyVault>((ref) {
  if (!AppInfo.studioLocalRuntime) return const SecureProviderKeyVault();
  final scope = ref.watch(studioAccountScopeProvider);
  if (scope == null) return _NoAccountVault();
  final namespace = studioWorkspaceDigest(scope);
  return _AccountProviderKeyVault(
    SecureProviderKeyVault(null, namespace),
    ref.read(studioWorkspaceQueueProvider),
    () => ref.mounted && ref.read(studioAccountScopeProvider) == scope,
    () => ownsLegacyStudioWorkspace(ref.read(secretStoreProvider), scope),
    'provider-key-migration/$namespace',
  );
});

/// Puts saved custom-provider keys back into a freshly connected **local**
/// engine, but only where they are missing: a key that is present (maybe
/// replaced in the web Models page since) is left alone, and keys of providers
/// the engine no longer declares are not pushed anywhere.
///
/// Returns the credential references that were written.
Future<List<String>> healProviderKeys(ProviderBackend backend, ProviderKeyVault vault) async {
  final keys = await vault.readAll();
  if (keys.isEmpty) return const [];
  final settings = await backend.read();
  if (settings == null) return const [];
  final wanted = <String, String>{};
  for (final MapEntry(key: id, value: key) in keys.entries) {
    final ref = settings.byRoute(id)?.apiKeyEnv;
    if (ref != null && ref.isNotEmpty) wanted[ref] = key;
  }
  if (wanted.isEmpty) return const [];
  final status = await backend.credentials(wanted.keys.toList());
  final written = <String>[];
  for (final MapEntry(key: ref, value: key) in wanted.entries) {
    final s = status[ref];
    if (s != null && (s.configured || !s.writable)) continue;
    await backend.storeKey(ref, key);
    written.add(ref);
  }
  return written;
}
