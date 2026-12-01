import 'dart:convert';

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../l10n/l10n.dart';
import '../../state/app_info.dart';
import '../../state/settings_state.dart';
import '../../state/connection_state.dart';
import '../../state/engine_settings_state.dart';
import '../../state/hosts_state.dart';
import '../../state/model_defaults_state.dart';
import '../../state/models_state.dart';
import '../../state/media_catalog.dart' show mediaNamespacesOf, mediaCatalogMetaOf;
import '../../state/providers_state.dart';
import '../../state/studio_account_state.dart';
import 'studio_newapi.dart';
import 'studio_model.dart';

export 'studio_model.dart' show studioLoginModelKey, studioRelayRoute, isStudioRelayEndpoint;

final _relayBase = normalizeBaseUrl(studioModelUrl, ProviderApi.openaiCompletions);
final _secureRelay = AppInfo.allowsServiceTransport(Uri.parse(_relayBase));

extension StudioModelCopy on L10n {
  String get studioModelRecoveryLabel => studioDirectAccountEnabled ? commonRetry : studioAuthorizeModel;
  String get studioModelRecoveryHint =>
      studioDirectAccountEnabled ? studioSyncModelsFailed : studioModelAuthorizationNeeded;
  String? get studioModelSyncingHint => studioDirectAccountEnabled ? studioSyncModelsProgress : null;
}

// A different account gets a different async state immediately. A single
// FutureProvider would retain the previous account's value while reloading.
final studioAccountModelProvider = FutureProvider.autoDispose.family<StudioModelSettings?, String>((ref, scope) async {
  final (origin, account) = studioAccountParts(scope);
  if (!studioDirectAccountEnabled && origin != defaultRelayServer) return null;
  if (studioDirectAccountEnabled) ref.watch(studioModelSyncProvider.select((sync) => sync.revision));
  final store = ref.watch(secretStoreProvider);
  final grant = StudioModelSettings.decode(await store.read(studioLoginModelKey(account)));
  if (grant != null || studioDirectAccountEnabled) return grant;
  return StudioModelSettings.decode(await store.read('studio.model.$account'));
});

final studioLoginModelProvider = Provider<AsyncValue<StudioModelSettings?>>((ref) {
  final scope = ref.watch(studioAccountScopeProvider);
  return scope == null ? const AsyncData(null) : ref.watch(studioAccountModelProvider(scope));
});

final studioLoginModelFutureProvider = FutureProvider<StudioModelSettings?>((ref) {
  final scope = ref.watch(studioAccountScopeProvider);
  final result = ref.watch(studioLoginModelProvider);
  if (result.hasError && !result.hasValue) return Future.error(result.error!, result.stackTrace);
  if (!result.isLoading || result.hasValue) return Future.value(result.value);
  return scope == null ? Future.value(null) : ref.watch(studioAccountModelProvider(scope).future);
});

final studioModelServerFaultProvider = Provider<bool>(
  (ref) =>
      studioDirectAccountEnabled &&
      ref.watch(studioModelSyncProvider.select((sync) => sync.phase == StudioModelSyncPhase.serverUnavailable)),
);

final studioEngineModelSetupProvider = FutureProvider.autoDispose<bool>(
  (ref) async {
    final access = ref.watch(studioWorkspaceAccessProvider);
    final scope = ref.watch(studioAccountScopeProvider);
    final client = ref.watch(localConnectionProvider.select((connection) => connection.value?.client));
    // Descriptions, prices and media metadata can refresh without changing
    // engine configuration. Do not rewrite its key or adapters for those.
    final input = ref.watch(
      studioLoginModelProvider.select((authorization) {
        final grant = authorization.value;
        return grant == null ? null : (grant.key, grant.model, jsonEncode(grant.availableModels));
      }),
    );
    final grant = ref.read(studioLoginModelProvider).value;
    if (access.isLoading ||
        access.hasError ||
        access.value != true ||
        scope == null ||
        client == null ||
        grant == null ||
        input == null) {
      return false;
    }
    try {
      return await installStudioRelayModel(
        ref,
        client,
        grant,
        current: () {
          if (!ref.mounted) return false;
          final latest = ref.read(studioLoginModelProvider).value;
          return ref.read(studioAccountScopeProvider) == scope &&
              identical(ref.read(localConnectionProvider).value?.client, client) &&
              latest != null &&
              (latest.key, latest.model, jsonEncode(latest.availableModels)) == input;
        },
      );
    } catch (error) {
      if (kDebugMode) {
        final code = switch (error) {
          DshRemoteException(:final code) when RegExp(r'^[a-zA-Z0-9/_-]{1,80}$').hasMatch(code) => code,
          DshHttpException(:final statusCode) => 'HTTP $statusCode',
          _ => error.runtimeType,
        };
        debugPrint('Studio model engine setup failed ($code).');
      }
      rethrow;
    }
  },
  retry: (attempt, error) {
    if (attempt >= 2) return null;
    if (error is DshTransportException || error is DshRemoteException && error.code == 'settings/conflict') {
      return Duration(seconds: attempt == 0 ? 1 : 3);
    }
    return null;
  },
);

/// Media setup has its own lifecycle: an unavailable tool must never disable chat.
final studioEngineMediaSetupProvider = FutureProvider.autoDispose<bool>(
  (ref) async {
    if (!_secureRelay || ref.watch(studioEngineModelSetupProvider).value != true) return false;
    final scope = ref.watch(studioAccountScopeProvider);
    final client = ref.watch(localConnectionProvider.select((connection) => connection.value?.client));
    final input = ref.watch(
      studioLoginModelProvider.select((value) {
        final grant = value.value;
        return grant == null ? null : (grant.key, _mediaIds(grant));
      }),
    );
    final grant = ref.read(studioLoginModelProvider).value;
    ref.watch(
      engineSettingsProvider.select(
        (data) => data.value == null ? '' : mediaNamespacesOf(data.value!.namespaces).join(','),
      ),
    );
    if (scope == null || client == null || grant == null || input == null) return false;
    bool current() =>
        ref.mounted &&
        ref.read(studioAccountScopeProvider) == scope &&
        identical(ref.read(localConnectionProvider).value?.client, client) &&
        ref.read(studioLoginModelProvider).value?.key == input.$1 &&
        _mediaIds(ref.read(studioLoginModelProvider).value!) == input.$2;
    final settings = await client.providerSettings();
    if (!current()) return false;
    final keyRef = settings?.profiles.where((profile) => profile.route == studioRelayRoute).firstOrNull?.apiKeyEnv;
    if (keyRef == null) return false;
    final described = await client.describeSettings();
    if (!current()) return false;
    final installed = await _installRelayMedia(client, grant, keyRef, described.namespaces, current);
    if (installed && current()) ref.invalidate(engineSettingsProvider);
    return installed && current();
  },
  retry: (attempt, error) => attempt == 0 && error is DshTransportException ? const Duration(milliseconds: 500) : null,
);

/// Local model availability comes from the engine's provider and credential
/// records, even when some unrelated provider already has a visible model.
final studioRelayReadyProvider = Provider<bool?>((ref) {
  if (!_secureRelay) return false;
  ref.watch(studioEngineMediaSetupProvider);
  final authorization = ref.watch(studioLoginModelProvider);
  final grant = authorization.value;
  if (authorization.isLoading && grant == null) return null;
  if (authorization.hasError) return false;
  if (grant == null) {
    if (studioDirectAccountEnabled &&
        ref.watch(studioModelSyncProvider.select((sync) => sync.phase)) != StudioModelSyncPhase.failed) {
      return null;
    }
    return false;
  }
  final setup = studioDirectAccountEnabled ? ref.watch(studioEngineModelSetupProvider) : null;
  if (setup != null && ref.watch(studioModelSyncProvider.select((sync) => sync.revision)) > 0) {
    // A grant reload retains the previous account- and engine-scoped value.
    // Only a change to the setup inputs should make a working engine wait.
    if (setup.isLoading || setup.retrying) return null;
    if (setup.value != true || setup.hasError) return false;
  }
  final data = ref.watch(customProvidersProvider);
  final snapshot = data.value;
  final configured =
      snapshot != null &&
      snapshot.local &&
      snapshot.providers.any(
        (provider) =>
            provider.id == studioRelayRoute &&
            provider.baseUrl == _relayBase &&
            grant.availableModels.every((id) => provider.models.any((model) => model.id == id)) &&
            snapshot.keyStored(provider),
      );
  if (studioDirectAccountEnabled && snapshot == null) {
    // The engine's live catalog can confirm an existing model even if the
    // separate settings or credential read failed during startup.
    final catalog = ref.watch(currentModelCatalogProvider);
    final allowed = grant.availableModels;
    if (catalog?.models.any((model) => model.provider == studioRelayRoute && allowed.contains(model.id)) == true) {
      return true;
    }
  }
  if (!configured && (data.isLoading || setup?.isLoading == true || setup?.retrying == true)) return null;
  if (configured && studioDirectAccountEnabled) {
    final catalog = ref.watch(modelCatalogProvider);
    if (catalog.isLoading && (catalog.value?.models.isEmpty ?? true)) return null;
  }
  return configured;
});

/// The login grant is installed only on a captured phone engine connection.
Future<bool> installStudioRelayModel(
  Ref ref,
  DshClient client,
  StudioModelSettings grant, {
  required bool Function() current,
}) async {
  if (!_secureRelay) return false;
  final config = await client.providerSettings();
  if (config == null || !config.writable || !current()) return false;
  final existing = config.profiles.where((profile) => profile.route == studioRelayRoute).firstOrNull;
  // Older builds saved the service origin without /v1. Repair only that exact
  // App-owned route on the configured origin; other endpoints remain untouched.
  final target = Uri.parse(_relayBase);
  final legacyRoot =
      existing != null && target.path == '/v1' && existing.baseUrl?.replaceFirst(RegExp(r'/+$'), '') == target.origin;
  if (existing != null && existing.baseUrl != _relayBase && !legacyRoot) return false;
  final keyRef = existing?.apiKeyEnv ?? deriveProviderKeyRef(studioRelayRoute);
  final models = grant.availableModels;
  final changed =
      existing?.apiKeyEnv == null ||
      existing!.models.length != models.length ||
      !models.every((id) => existing.models.any((model) => model.id == id));
  if (legacyRoot && !changed) {
    await client.updateProvider(studioRelayRoute, baseUrl: _relayBase, expectedRevision: config.revision);
  } else if (changed) {
    await client.saveProvider(
      ProviderProfile(
        route: studioRelayRoute,
        displayName: Uri.parse(_relayBase).host,
        api: ProviderApi.openaiCompletions.wire,
        baseUrl: _relayBase,
        apiKeyEnv: keyRef,
        models: [
          for (final id in models) ProviderModelSpec(id: id, name: id, input: const ['text']),
        ],
      ),
      expectedRevision: config.revision,
    );
  }
  if (!current()) return false;
  await client.setProviderKey(grant.key, ref: keyRef);
  if (!current()) return false;
  final described = await client.describeSettings();
  final settings = described.namespaces[defaultModelSettingsNs];
  final preferred = defaultModelSelection(EngineSettings(namespaces: described.namespaces));
  if (settings != null &&
      settings.writable &&
      current() &&
      !(preferred?.provider == 'deepseek-official' && ref.read(settingsProvider).hasApiKey) &&
      (preferred?.provider != studioRelayRoute || !models.contains(preferred?.model))) {
    await client.mutateSettingsView(
      defaultModelSettingsNs,
      defaultModelOps(ModelSelection(provider: studioRelayRoute, model: grant.model)),
      expectedRevision: settings.revision,
    );
  }
  if (!current()) return false;
  ref
    ..invalidate(customProvidersProvider)
    ..invalidate(engineSettingsProvider)
    ..invalidate(modelCatalogProvider);
  return true;
}

String _mediaIds(StudioModelSettings grant) => jsonEncode({
  for (final row in grant.catalog.entries)
    if (row.value.kind == StudioModelKind.image || row.value.kind == StudioModelKind.video)
      row.key: row.value.kind.name,
});

/// Reuse the same account credential. Only host-supported AND account-authorized
/// media models are enabled; custom services and their defaults remain untouched.
Future<bool> _installRelayMedia(
  DshClient client,
  StudioModelSettings grant,
  String keyRef,
  Map<String, SettingsNamespaceView> namespaces,
  bool Function() current,
) async {
  var synchronized = false;
  for (final ns in mediaNamespacesOf(namespaces)) {
    // Only the App-owned bundle accepts account service synchronization.
    if (ns != 'deepoperation-media') continue;
    final view = namespaces[ns]!;
    if (!view.writable || !current()) continue;
    final raw = mediaCatalogMetaOf(view);
    if (raw is! Map || raw['models'] is! List) continue;
    final services = [if (view.value['services'] is List) ...view.value['services'] as List];
    final next = [
      for (final row in services)
        if (row is! Map ||
            !const {
              'deepoperation_image',
              'deepoperation_video',
              'deepoperation_gpt_image',
              'deepoperation_image_b64',
            }.contains(row['id']))
          row,
    ];
    for (final (profile, format) in const [
      ('openai-gpt-image', ''),
      ('openai-compatible', ''),
      ('openai-compatible', 'b64_json'),
      ('openai-video', ''),
    ]) {
      final ids = <String>[];
      for (final row in raw['models'] as List) {
        if (row is! Map || row['id'] is! String) continue;
        final id = row['id'] as String;
        final allowed = grant.catalog[id]?.kind;
        if (allowed != (profile == 'openai-video' ? StudioModelKind.video : StudioModelKind.image)) continue;
        final profiles = row['profiles'] is List ? row['profiles'] as List : [row['profile']];
        final formats = row['responseFormats'];
        final wanted = formats is List && !formats.contains('') ? 'b64_json' : '';
        if (wanted != format || formats is List && !formats.contains(format)) continue;
        if (profiles.contains(profile)) ids.add(id);
      }
      if (ids.isEmpty) continue;
      next.add({
        'id': profile == 'openai-video'
            ? 'deepoperation_video'
            : profile == 'openai-gpt-image'
            ? 'deepoperation_gpt_image'
            : format == 'b64_json'
            ? 'deepoperation_image_b64'
            : 'deepoperation_image',
        'label': 'deepOperation',
        'enabled': true,
        'provider': 'deepOperation',
        'billing': 'account-quota',
        'baseUrl': _relayBase,
        'profile': profile,
        'responseFormat': format,
        'models': ids.join(','),
        'keyRef': keyRef,
      });
    }
    if (!current() || next.length > 8) continue;
    if (jsonEncode(services) != jsonEncode(next)) {
      await client.mutateSettingsView(ns, [
        SettingsOp.set(const ['services'], next),
      ], expectedRevision: view.revision);
    }
    synchronized = true;
  }
  return synchronized;
}
