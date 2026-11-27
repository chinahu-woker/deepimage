import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import '../state/hosts_state.dart';
import '../state/studio_account_state.dart';
import '../ui/studio/studio_model.dart';
import '../ui/studio/studio_newapi.dart';
import '../ui/studio/studio_relay_config.dart';
import 'knowledge_store.dart';
import 'sag2.dart';

final knowledgeTreeProvider = FutureProvider.autoDispose.family<KnowledgeTree, String>(
  (ref, scope) => KnowledgeStore(scope).tree(),
);

typedef KnowledgeSelection = ({String scope, int category, String name});

final knowledgeScopeProvider = Provider<String?>((ref) {
  final studio = ref.watch(studioAccountScopeProvider);
  if (studio != null) return studio;
  final user = ref.watch(relayAccountProvider).value?.user;
  return user == null
      ? null
      : jsonEncode([ref.watch(relayServerProvider) ?? defaultRelayServer, user.accountIdentity ?? user.id]);
});

String knowledgeSettingsKey(String scope) => 'knowledge.jev.${knowledgeDigest(utf8.encode(scope))}';
final knowledgeHttpClientProvider = Provider<http.Client Function()>((_) => http.Client.new);

Future<SagSettings?> customKnowledgeSettings(ProviderContainer container, String scope) async {
  final settings = SagSettings.decode(await container.read(secretStoreProvider).read(knowledgeSettingsKey(scope)));
  // In the older settings, a bare Laya host could not receive decision requests.
  if (settings != null &&
      studioDecisionModels.contains(settings.model) &&
      const {'', '/'}.contains(Uri.parse(settings.endpoint).path)) {
    return null;
  }
  return settings;
}

Future<List<KnowledgeHit>> retrieveKnowledge(
  ProviderContainer container,
  KnowledgeSelection selection,
  String question,
  bool Function() current, {
  Future<void>? cancelled,
}) async {
  if (!current()) return [];
  var open = true;
  bool active() => open && current() && container.read(knowledgeScopeProvider) == selection.scope;
  final client = container.read(knowledgeHttpClientProvider)();
  Future<SagScore?> resolveScorer() async {
    final settings = await customKnowledgeSettings(container, selection.scope);
    if (!active()) return null;
    if (settings != null) {
      return (q, hits, evidence) => scoreSagEvidence(client, settings, q, hits, evidence);
    }
    final grant = await _knowledgeModelGrant(container, selection.scope, active);
    if (grant == null || !active()) return null;
    return (q, hits, evidence) => scoreLayaEvidence(client, grant, q, hits, evidence, current: active);
  }

  Future<SagScore?>? scorer;
  try {
    final lookup = Sag2(KnowledgeStore(selection.scope), (q, hits, evidence) async {
      final score = await (scorer ??= resolveScorer());
      if (!active() || score == null) return {};
      return score(q, hits, evidence);
    }).retrieve(selection.category, question, current: active);
    if (cancelled == null) return await lookup;
    return await Future.any([lookup, cancelled.then((_) => const <KnowledgeHit>[])]);
  } finally {
    open = false;
    client.close();
  }
}

Future<StudioModelSettings?> _knowledgeModelGrant(
  ProviderContainer container,
  String scope,
  bool Function() current,
) async {
  if (container.read(knowledgeScopeProvider) != scope) return null;
  if (studioDirectAccountEnabled) {
    var grant = await container.read(studioLoginModelFutureProvider.future);
    if (current() && (grant == null || grant.decisionModels.isEmpty)) {
      await container.read(studioAccountProvider.notifier).syncModels(automatic: true);
      if (current()) grant = await container.read(studioLoginModelFutureProvider.future);
    }
    return grant != null && grant.decisionModels.isNotEmpty ? grant : null;
  }
  // The original mobile chat can use a user-supplied key for the same relay.
  final user = container.read(relayAccountProvider).value?.user;
  if (user == null) return null;
  final account = user.accountIdentity ?? user.id;
  final manual = StudioModelSettings.decode(await container.read(secretStoreProvider).read('studio.model.$account'));
  if (manual == null) return null;
  return StudioModelSettings(key: manual.key, model: manual.model, decisionModels: studioDecisionModels.toList());
}
