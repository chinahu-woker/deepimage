import 'package:dsh_app/state/managed_search_state.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter_test/flutter_test.dart';

import '../engine_settings/support.dart';

FakeSettingsHost host() {
  final h = FakeSettingsHost(describe: {'namespaces': <Object?>[]});
  h.namespaces['web-deepseek-api'] = FakeNamespace(
    ns: 'web-deepseek-api',
    schemaJson: {
      'type': 'object',
      'dict': {
        'apiKey': {
          'type': 'string',
          'meta': {'role': 'secret'},
        },
        'apiKeyEnv': {'type': 'string'},
        'baseURL': {'type': 'string'},
        'count': {'type': 'number'},
        'sendOriginalQuestion': {'type': 'boolean'},
      },
    },
    base: {},
    revision: 7,
  )..secrets['apiKey'] = 'old-literal-key';
  h.namespaces['web'] = FakeNamespace(
    ns: 'web',
    schemaJson: {
      'type': 'object',
      'dict': {
        'searchProvider': {'type': 'string'},
        'fetchProvider': {'type': 'string'},
      },
    },
    base: {'searchProvider': 'deepseek-official', 'fetchProvider': 'http'},
    revision: 7,
  );
  return h;
}

void main() {
  const enabled = ManagedSearchConfig(
    enabled: true,
    count: 5,
    baseURL: 'https://relay.example/api/v1/mobile/web',
    token: 'scoped-token',
  );
  test('engine removes redacted old literal and configures search and fetch using only a scoped credential', () async {
    final h = host();
    final c = DshClient.withCarrier(h);
    addTearDown(c.close);
    expect(await installManagedSearch(c, enabled, current: () => true), true);
    expect(h.credentials['DEEP_OPERATION_SEARCH'], 'scoped-token');
    expect(h.namespaces['web-deepseek-api']!.secrets.containsKey('apiKey'), false);
    expect(h.namespaces['web-deepseek-api']!.value['apiKeyEnv'], 'DEEP_OPERATION_SEARCH');
    expect(h.namespaces['web-deepseek-api']!.value['sendOriginalQuestion'], false);
    expect(h.namespaces['web']!.value, {
      'searchProvider': 'deepseek-search-api',
      'fetchProvider': 'deepseek-fetch-api',
    });
  });
  test('disabled config clears search credential and an account switch stops subsequent settings writes', () async {
    final disabled = host()..credentials['DEEP_OPERATION_SEARCH'] = 'old-scoped-token';
    final c = DshClient.withCarrier(disabled);
    addTearDown(c.close);
    expect(
      await installManagedSearch(
        c,
        const ManagedSearchConfig(enabled: false, count: 10, baseURL: 'https://relay.example/api/v1/mobile/web'),
        current: () => true,
      ),
      false,
    );
    expect(disabled.credentials.containsKey('DEEP_OPERATION_SEARCH'), false);
    final switching = host();
    final sc = DshClient.withCarrier(switching);
    addTearDown(sc.close);
    expect(
      await installManagedSearch(
        sc,
        enabled,
        current: () => !switching.credentials.containsKey('DEEP_OPERATION_SEARCH'),
      ),
      false,
    );
    expect(switching.mutates(), isEmpty);
  });
}
