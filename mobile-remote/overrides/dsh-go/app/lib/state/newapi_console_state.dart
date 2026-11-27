import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../newapi/account.dart';
import '../newapi/resources.dart';
import '../ui/studio/studio_newapi.dart';

import 'dart:convert';

import 'studio_account_state.dart';

typedef NewApiQuery = ({String owner, String resource, int page, String keyword, String filters});

final newApiIdentityProvider = FutureProvider.autoDispose.family<NewApiIdentity, String>((ref, owner) async {
  final active = ref.watch(studioAccountProvider.select((v) => v.value?.identity));
  if (active != owner) throw StateError('Account changed');
  return ref
      .read(studioAccountProvider.notifier)
      .withAccount(
        owner,
        (api, token) async => NewApiIdentity(owner, newApiObject(await api.management(token, '/api/user/self'))),
      );
}, retry: (_, _) => null);

final newApiRowsProvider = FutureProvider.autoDispose.family<NewApiRows, NewApiQuery>((ref, query) async {
  if (ref.watch(studioAccountProvider.select((v) => v.value?.identity)) != query.owner) {
    throw StateError('Account changed');
  }
  final spec = newApiResource(query.resource);
  final identity = await ref.watch(newApiIdentityProvider(query.owner).future);
  if (!spec.allowed(identity)) throw StateError('Permission denied');
  final path = (query.keyword.isNotEmpty || query.filters.isNotEmpty) && spec.searchPath != null
      ? spec.searchPath!
      : spec.path;
  final value = await ref
      .read(studioAccountProvider.notifier)
      .withAccount(
        query.owner,
        (api, token) => api.management(
          token,
          path,
          query: {
            'p': '${query.page}',
            'page_size': '20',
            ...spec.query,
            if (query.keyword.isNotEmpty) spec.searchKey: query.keyword,
            if (query.filters.isNotEmpty) ...newApiObject(jsonDecode(query.filters)).map((k, v) => MapEntry(k, '$v')),
          },
        ),
      );
  final result = NewApiRows.parse(value, listKey: spec.listKey);
  if (spec.wrapper == null) return result;
  return NewApiRows(
    [for (final row in result.items) row[spec.wrapper] is Map ? newApiObject(row[spec.wrapper]) : row],
    total: result.total,
    extra: result.extra,
  );
}, retry: (_, _) => null);

final newApiPublicStatusProvider = FutureProvider.autoDispose<Map<String, Object?>>((ref) async {
  final api = ref.read(studioNewApiClientProvider)();
  try {
    return newApiObject(await api.publicInformation('/api/status'));
  } finally {
    api.close();
  }
}, retry: (_, _) => null);
