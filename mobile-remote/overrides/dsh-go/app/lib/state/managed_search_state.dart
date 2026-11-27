import 'dart:async';

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../ui/studio/studio_newapi.dart';
import 'app_info.dart';
import 'connection_state.dart';
import 'engine_settings_state.dart';
import 'relay_management_client.dart';
import 'studio_account_state.dart';
import 'hosts_state.dart';

class ManagedSearchConfig {
  const ManagedSearchConfig({required this.enabled, required this.count, required this.baseURL, this.token});
  final bool enabled;
  final int count;
  final String baseURL;
  final String? token;

  factory ManagedSearchConfig.parse(Map<String, Object?> value) {
    final endpoint = '${Uri.parse(AppInfo.remoteConsole).origin}/api/v1/mobile/web';
    final count = value['count'];
    if (value['enabled'] is! bool || count is! int || count < 1 || count > 50) {
      throw const FormatException('Invalid search configuration');
    }
    if (value['enabled'] == true &&
        (value['baseURL'] != endpoint || value['token'] is! String || (value['token'] as String).isEmpty)) {
      throw const FormatException('Invalid managed search endpoint');
    }
    return ManagedSearchConfig(
      enabled: value['enabled'] == true,
      count: count,
      baseURL: endpoint,
      token: value['token'] as String?,
    );
  }
}

final managedSearchConfigProvider = FutureProvider.autoDispose.family<ManagedSearchConfig, String>((ref, owner) async {
  if (ref.watch(studioAccountProvider.select((v) => v.value?.identity)) != owner) throw StateError('Account changed');
  final stop = Completer<void>();
  final timer = Timer(const Duration(minutes: 10), ref.invalidateSelf);
  ref.onDispose(() {
    timer.cancel();
    if (!stop.isCompleted) stop.complete();
  });
  final data = await relayManagementRequest(ref, owner, '/api/v1/mobile/search-config', abortTrigger: stop.future);
  return ManagedSearchConfig.parse(data);
}, retry: (attempt, _) => attempt < 2 ? Duration(seconds: 5 * (attempt + 1)) : null);

/// Configure only the phone's account-scoped engine, never a connected computer.
final managedSearchSetupProvider = FutureProvider.autoDispose<bool>((ref) async {
  if (!AppInfo.studioLocalRuntime || !studioDirectAccountEnabled) return false;
  final owner = ref.watch(studioAccountProvider.select((v) => v.value?.identity));
  final access = ref.watch(studioWorkspaceAccessProvider);
  final client = ref.watch(localConnectionProvider.select((v) => v.value?.client));
  if (owner == null || access.value != true || client == null) return false;
  final revision = ref.read(studioAccountProvider.notifier).sessionRevision;
  final config = await ref.watch(managedSearchConfigProvider(owner).future);
  if (!ref.mounted) return false;
  bool current() =>
      ref.mounted &&
      ref.read(studioAccountProvider).value?.identity == owner &&
      ref.read(studioAccountProvider.notifier).sessionRevision == revision &&
      identical(ref.read(localConnectionProvider).value?.client, client);
  return installManagedSearch(
    client,
    config,
    current: current,
    onChanged: () => ref.invalidate(engineSettingsProvider),
  );
}, retry: (attempt, error) => attempt == 0 && error is DshTransportException ? const Duration(seconds: 1) : null);

Future<bool> installManagedSearch(
  DshClient client,
  ManagedSearchConfig config, {
  required bool Function() current,
  void Function()? onChanged,
}) async {
  if (!current()) return false;
  final described = await client.describeSettings();
  if (!current()) return false;
  const keyRef = 'DEEP_OPERATION_SEARCH';
  final api = described.namespaces['web-deepseek-api'], web = described.namespaces['web'];
  if (api == null || web == null || !api.writable || !web.writable) throw StateError('Search settings unavailable');
  if (config.enabled) {
    await client.setProviderKey(config.token!, ref: keyRef);
  } else {
    await client.clearProviderKey(ref: keyRef);
  }
  if (!current()) return false;
  final desired = <String, Object>{
    'baseURL': config.baseURL,
    'apiKeyEnv': keyRef,
    'count': config.count,
    'sendOriginalQuestion': false,
  };
  final edits = [
    if (api.value['apiKey'] != null ||
        api.secrets.any((slot) => slot.set && slot.path.length == 1 && slot.path.single == 'apiKey'))
      SettingsOp.unset(const ['apiKey']),
    for (final entry in desired.entries)
      if (api.value[entry.key] != entry.value) SettingsOp.set([entry.key], entry.value),
  ];
  if (edits.isNotEmpty) await client.mutateSettingsView('web-deepseek-api', edits, expectedRevision: api.revision);
  if (!current()) return false;
  final choices = {'searchProvider': 'deepseek-search-api', 'fetchProvider': 'deepseek-fetch-api'};
  final selections = [
    for (final entry in choices.entries)
      if (web.value[entry.key] != entry.value) SettingsOp.set([entry.key], entry.value),
  ];
  if (selections.isNotEmpty) await client.mutateSettingsView('web', selections, expectedRevision: web.revision);
  if (!current()) return false;
  if (edits.isNotEmpty || selections.isNotEmpty) onChanged?.call();
  return config.enabled;
}
