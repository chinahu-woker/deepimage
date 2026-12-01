import 'dart:async';
import 'dart:convert';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:dsh_app/remote/secret_store.dart';
import 'package:dsh_app/state/connection_state.dart';
import 'package:dsh_app/state/managed_search_state.dart';
import 'package:dsh_app/state/studio_account_state.dart';
import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:dsh_app/ui/studio/studio_model.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

http.Response _ok(Object? data, {String? cookie}) => http.Response(
  jsonEncode({'success': true, 'data': data}),
  200,
  headers: {if (cookie != null) 'set-cookie': 'new_api_refresh=$cookie; Path=/; HttpOnly; Secure'},
);

http.Response _signedIn(String cookie) => _ok({
  'access_token': 'fixture-access',
  'user': {'id': 91},
}, cookie: cookie);

class _SearchAccount extends StudioAccountController {
  @override
  Future<StudioAccount> build() async => const StudioAccount('fixture-account', 'fixture-cookie');

  @override
  Future<String> accessToken() async => 'fixture-access';
}

void main() {
  test('old and expired audio catalogs refresh while current grants round trip', () {
    const old = StudioModelSettings(key: 'fixture', model: 'chat', voiceCatalogSynced: true);
    expect(old.voiceCatalogFresh, isFalse);
    final stale = StudioModelSettings(
      key: 'fixture',
      model: 'chat',
      voiceCatalogSynced: true,
      voiceCatalogVersion: 2,
      voiceCatalogSyncedAt: DateTime.now().subtract(const Duration(minutes: 16)),
    );
    expect(StudioModelSettings.decode(stale.encode())!.voiceCatalogFresh, isFalse);
  });

  test('relay catalog distinguishes generation outputs from multimodal chat inputs', () {
    for (final (fields, kind) in <(Map<String, Object>, StudioModelKind)>[
      ({'pipeline_tag': 'image-text-to-text'}, StudioModelKind.chat),
      ({'model_type': 'text', 'task': 'automatic-speech-recognition'}, StudioModelKind.asr),
      (
        {
          'output_modalities': ['video'],
        },
        StudioModelKind.video,
      ),
      (
        {
          'input_modalities': ['image', 'text'],
        },
        StudioModelKind.chat,
      ),
      ({'task': 'image-classification'}, StudioModelKind.other),
    ]) {
      expect(
        StudioCatalogEntry.fromRelay('fixture', {
          'supported_endpoint_types': ['openai'],
          ...fields,
        }).kind,
        kind,
      );
    }
  });

  test('usage history requests only consumption logs for the current account', () async {
    final api = StudioNewApiClient(
      MockClient((r) async {
        expect(r.headers['Authorization'], 'Bearer owner');
        expect(r.url.path, '/api/log/self');
        expect(r.url.queryParameters, {'p': '1', 'page_size': '20', 'type': '2'});
        return _ok({
          'total': 23,
          'items': [
            {'model_name': 'fixture-model', 'quota': 124, 'created_at': 1700000000, 'content': 'private content'},
          ],
        });
      }),
    );
    addTearDown(api.close);
    final page = await api.usage('owner', 1);
    expect(page.items.single, (model: 'fixture-model', units: 124, time: 1700000000));
    expect(page.hasNext, isTrue);
  });

  test('personal center reads only the signed-in profile and key metadata', () async {
    final api = StudioNewApiClient(
      MockClient((request) async {
        expect(request.headers['Authorization'], 'Bearer fixture');
        expect(request.url.origin, studioNewApiOrigin.origin);
        if (request.url.path == '/api/user/self') {
          return _ok({
            'id': 91,
            'username': 'merchant',
            'display_name': '',
            'used_quota': 125,
            'quota': 10,
            'request_count': 4,
          });
        }
        expect(request.url.path, '/api/token/');
        expect(request.url.queryParameters, {'p': '2', 'page_size': '20'});
        return _ok({
          'items': [
            {'name': 'shop', 'id': 2, 'key': 'never-render-me'},
            {'name': 'deepOperation-mobile-model', 'id': 3},
          ],
          'total': 41,
        });
      }),
    );
    addTearDown(api.close);
    final owner = 'newapi:${studioNewApiOrigin.origin}:91';
    final profile = await api.profile('fixture', owner);
    expect(profile, (name: 'merchant', remaining: 10, used: 125, requests: 4));
    await expectLater(api.profile('fixture', '${owner}0'), throwsA(isA<RemoteApiException>()));
    final page = await api.keys('fixture', 2);
    expect(page.hasNext, isTrue);
    expect(page.keys, [
      (name: 'shop', id: 2, managed: false),
      (name: 'deepOperation-mobile-model', id: 3, managed: true),
    ]);
    await expectLater(api.deleteKey('fixture', page.keys.last), throwsArgumentError);
  });

  test('personal API keys use scoped, finite creation, explicit reveal and deletion', () async {
    final calls = <String>[];
    final api = StudioNewApiClient(
      MockClient((request) async {
        calls.add('${request.method} ${request.url.path}');
        expect(request.headers['Authorization'], 'Bearer fixture');
        if (request.url.path == '/api/token/') {
          expect(jsonDecode(request.body), {
            'name': 'counter',
            'remain_quota': 100,
            'expired_time': -1,
            'unlimited_quota': false,
          });
        }
        return _ok(request.url.path.endsWith('/key') ? {'key': 'fixture-secret'} : null);
      }),
    );
    addTearDown(api.close);
    await expectLater(api.createKey('fixture', 'counter', 0), throwsArgumentError);
    await api.createKey('fixture', 'counter', 100);
    expect(await api.revealKey('fixture', 7), 'sk-fixture-secret');
    await api.deleteKey('fixture', (id: 7, name: 'counter', managed: false));
    expect(calls, ['POST /api/token/', 'POST /api/token/7/key', 'DELETE /api/token/7']);
  });

  test('direct sign-in and its second factor both stay on the configured NewAPI origin', () async {
    final called = <String>[];
    final api = StudioNewApiClient(
      MockClient((request) async {
        expect(request.url.origin, studioNewApiOrigin.origin);
        expect(request.followRedirects, isFalse);
        expect(request.headers.containsKey('Authorization'), isFalse);
        called.add(request.url.path);
        if (request.url.path == '/api/user/login') {
          expect(jsonDecode(request.body), {'username': 'fixture', 'password': 'test-password'});
          return _ok({
            'require_verification': true,
            'flow_token': 'fixture-challenge',
            'methods': [
              {'method': '2fa', 'available': true},
            ],
          });
        }
        expect(jsonDecode(request.body), {'flow_token': 'fixture-challenge', 'method': '2fa', 'code': '123456'});
        return _signedIn('fixture-cookie');
      }),
    );
    addTearDown(api.close);
    final challenge = await api.login(' fixture ', 'test-password');
    expect(challenge.session, isNull);
    final verified = await api.verify(challenge.challenge!, '123456');
    expect(verified.access, 'fixture-access');
    expect(verified.refresh, 'fixture-cookie');
    expect(called, ['/api/user/login', '/api/user/login/verify']);
  });

  test('sign-in reads the current refresh cookie from merged NewAPI cookie headers', () async {
    final api = StudioNewApiClient(
      MockClient(
        (_) async => http.Response(
          _signedIn('fixture-cookie').body,
          200,
          headers: {
            'set-cookie':
                'new_api_refresh=; Max-Age=0, '
                'new_api_session_hint=1; Expires=Fri, 25 Dec 2026 12:00:00 GMT, '
                'new_api_refresh="fixture-cookie"; Path=/api/user/auth; HttpOnly; Secure; SameSite=Strict',
          },
        ),
      ),
    );
    addTearDown(api.close);
    expect((await api.login('fixture', 'test-password')).session?.refresh, 'fixture-cookie');
  });

  test('an invalid gateway response is distinguishable from a missing session cookie', () async {
    var attempt = 0;
    final api = StudioNewApiClient(
      MockClient(
        (_) async => switch (attempt++) {
          0 => http.Response('<html>Maintenance</html>', 200),
          1 => http.Response('', 502),
          2 => http.Response(jsonEncode({'success': false, 'code': 'AUTH_SESSION_LIMIT'}), 409),
          3 => http.Response(jsonEncode({'success': false, 'code': 'AUTH_REFRESH_RACE'}), 409),
          _ => _ok({
            'access_token': 'fixture-access',
            'user': {'id': 91},
          }),
        },
      ),
    );
    addTearDown(api.close);
    for (final (code, status) in [
      ('NEWAPI_INVALID_RESPONSE', 200),
      ('NEWAPI_UNAVAILABLE', 502),
      ('AUTH_SESSION_LIMIT', 409),
      ('NEWAPI_SIGN_IN_CONFLICT', 409),
      ('NEWAPI_SESSION_COOKIE_MISSING', null),
    ]) {
      await expectLater(
        api.login('fixture', 'test-password'),
        throwsA(
          isA<RemoteApiException>().having((e) => e.code, 'code', code).having((e) => e.status, 'status', status),
        ),
      );
    }
  });

  test('the phone synchronizes allowed models without changing token restrictions', () async {
    Map<String, Object?>? token;
    var creates = 0;
    var searches = 0;
    final groupModelsStarted = Completer<void>();
    final tokenSearchStarted = Completer<void>();
    final pricingResponse = Completer<void>();
    final api = StudioNewApiClient(
      MockClient((request) async {
        expect(request.url.origin, studioNewApiOrigin.origin);
        expect(request.followRedirects, isFalse);
        if (request.url.path == '/v1/models') {
          expect(request.headers['Authorization'], 'Bearer sk-fixture-model-key');
          return http.Response(
            jsonEncode({
              'object': 'list',
              'data': [
                {
                  'id': 'fixture-asr',
                  'supported_endpoint_types': ['audio-transcription'],
                },
              ],
            }),
            200,
          );
        }
        expect(request.headers['Authorization'], 'Bearer fixture-access');
        switch (request.url.path) {
          case '/api/pricing':
            await pricingResponse.future;
            return _ok([
              {
                'model_name': 'fixture-voice',
                'model_type': 'audio',
                'supported_endpoint_types': ['/v1/audio/speech'],
              },
              {
                'model_name': 'fixture-asr',
                'model_type': 'asr',
                'description': 'Fixture audio transcription',
                'supported_endpoint_types': ['openai'],
              },
              {
                'model_name': 'qwen-audio-3.1-realtime-flash',
                'supported_endpoint_types': ['openai', 'openai-realtime'],
              },
              {
                'model_name': 'image-fixture',
                'supported_endpoint_types': ['image-generation'],
              },
              {
                'model_name': 'video-fixture',
                'supported_endpoint_types': ['/v1/videos'],
              },
              {
                'model_name': 'other-chat-fixture',
                'supported_endpoint_types': ['openai'],
              },
              {
                'model_name': 'other-group-fixture',
                'supported_endpoint_types': ['openai'],
              },
              {
                'model_name': studioLayaEnglish,
                'supported_endpoint_types': ['openai'],
              },
            ]);
          case '/api/user/self':
            return _ok({'id': 91, 'group': 'default'});
          case '/api/user/models':
            if (!groupModelsStarted.isCompleted) groupModelsStarted.complete();
            expect(request.url.queryParameters['group'], 'default');
            return _ok([
              'fixture-asr',
              'fixture-voice',
              'qwen-audio-3.1-realtime-flash',
              'image-fixture',
              'video-fixture',
              'other-chat-fixture',
              'deepseek-v4.1-flash-1017',
              studioLayaEnglish,
              studioLayaMultilingual,
              if (token != null) 'deepseek-v4.1-flash',
            ]);
          case '/api/token/search':
            searches++;
            if (!tokenSearchStarted.isCompleted) tokenSearchStarted.complete();
            return _ok({
              'items': [?token],
              'total': token == null ? 0 : 1,
            });
          case '/api/token/':
            final body = jsonDecode(request.body) as Map<String, Object?>;
            expect(body['model_limits_enabled'], isTrue);
            if (request.method == 'PUT') {
              expect(
                body['model_limits'],
                'deepseek-v4.1-flash,deepseek-v4.1-flash-1017,other-chat-fixture,fixture-asr,fixture-voice,qwen-audio-3.1-realtime-flash,image-fixture,video-fixture,laya,laya-multilingual',
              );
              expect(body['remain_quota'], 12);
              expect(body['allow_ips'], '192.0.2.1');
              token = {...token!, ...body};
              return _ok(token);
            } else {
              creates++;
              expect(
                body['model_limits'],
                'deepseek-v4.1-flash-1017,other-chat-fixture,fixture-asr,fixture-voice,qwen-audio-3.1-realtime-flash,image-fixture,video-fixture,laya,laya-multilingual',
              );
              token = {...body, 'id': 3, 'status': 1, 'remain_quota': 12, 'allow_ips': '192.0.2.1'};
            }
            return _ok(null);
          case '/api/token/3/key':
            return _ok({'key': 'fixture-model-key'});
          default:
            fail('Unexpected NewAPI endpoint: ${request.url.path}');
        }
      }),
    );
    addTearDown(api.close);
    final syncing = api.authorizeModel('fixture-access', current: () => true);
    await Future.wait([groupModelsStarted.future, tokenSearchStarted.future]).timeout(const Duration(seconds: 2));
    pricingResponse.complete();
    final first = await syncing;
    final next = await api.authorizeModel('fixture-access', current: () => true);
    expect(first.model, 'deepseek-v4.1-flash-1017');
    expect(first.key, 'sk-fixture-model-key');
    expect(next.availableModels, ['deepseek-v4.1-flash', 'deepseek-v4.1-flash-1017', 'other-chat-fixture']);
    expect(next.decisionModels, [studioLayaEnglish, studioLayaMultilingual]);
    final restored = StudioModelSettings.decode(first.encode())!;
    expect(restored.decisionModels, next.decisionModels);
    expect(restored.voiceCatalogSynced, isTrue);
    expect(restored.voiceCatalogFresh, isTrue);
    expect(restored.realtimeModel, 'qwen-audio-3.1-realtime-flash');
    expect(restored.catalog[restored.realtimeModel]!.hasCallRoute, isTrue);
    expect(restored.synthesisModel, 'fixture-voice');
    expect(restored.transcriptionModel, 'fixture-asr');
    expect(restored.catalog['fixture-asr']!.description, 'Fixture audio transcription');
    expect(restored.catalog['image-fixture']!.kind, StudioModelKind.image);
    expect(restored.catalog.containsKey('other-group-fixture'), isFalse);
    expect(creates, 1);
    expect(searches, 3);
  });

  for (final ownerGroup in ['Ultra', 'default']) {
    test('a managed token keeps its selected Ultra group when the account group is $ownerGroup', () async {
      var token = <String, Object?>{
        'id': 3,
        'name': 'deepOperation-mobile-model',
        'status': 1,
        'group': 'Ultra',
        'model_limits_enabled': true,
        'model_limits': 'deepseek-flash',
        'expired_time': -1,
        'remain_quota': 12,
        'unlimited_quota': false,
        'allow_ips': '192.0.2.1',
      };
      final groups = <String?>[];
      final api = StudioNewApiClient(
        MockClient((request) async {
          switch (request.url.path) {
            case '/api/pricing':
              return _ok([
                {
                  'model_name': 'deepseek-flash',
                  'supported_endpoint_types': ['openai'],
                },
                {
                  'model_name': 'image-fixture',
                  'supported_endpoint_types': ['image-generation'],
                },
                {
                  'model_name': 'outside-group-image',
                  'supported_endpoint_types': ['image-generation'],
                },
              ]);
            case '/api/user/self':
              return _ok({'id': 91, 'group': ownerGroup});
            case '/api/user/models':
              final group = request.url.queryParameters['group'];
              groups.add(group);
              return _ok(['deepseek-flash', if (group == 'Ultra') 'image-fixture']);
            case '/api/token/search':
              return _ok({
                'items': [token],
                'total': 1,
              });
            case '/api/token/':
              expect(request.method, 'PUT');
              final body = jsonDecode(request.body) as Map<String, Object?>;
              expect(body['group'], 'Ultra');
              expect(body['remain_quota'], 12);
              expect(body['unlimited_quota'], isFalse);
              expect(body['allow_ips'], '192.0.2.1');
              expect(body['model_limits'], 'deepseek-flash,image-fixture');
              token = {...token, ...body};
              return _ok(token);
            case '/api/token/3/key':
              return _ok({'key': 'fixture-model-key'});
            case '/v1/models':
              return _ok([]);
            default:
              fail('Unexpected endpoint ${request.url.path}');
          }
        }),
      );
      addTearDown(api.close);
      final grant = await api.authorizeModel('fixture-access', current: () => true);
      expect(grant.availableModels, ['deepseek-flash']);
      expect(grant.catalog.keys, contains('image-fixture'));
      expect(grant.catalog.keys, isNot(contains('outside-group-image')));
      expect(groups, ownerGroup == 'Ultra' ? ['Ultra'] : ['default', 'Ultra']);
    });
  }

  test('a restart reuses a fresh grant and refreshes a stale grant for the saved session', () async {
    final store = MemorySecretStore();
    var renewals = 0;
    StudioNewApiClient fake() => StudioNewApiClient(
      MockClient((request) async {
        expect(request.url.origin, studioNewApiOrigin.origin);
        switch (request.url.path) {
          case '/api/user/login':
            return _signedIn('fixture-cookie');
          case '/api/user/auth/refresh':
            expect(request.headers['Cookie'], 'new_api_refresh=fixture-cookie');
            expect(request.headers['Origin'], studioNewApiOrigin.origin);
            renewals++;
            return _signedIn('rotated-fixture-cookie');
          case '/api/user/self':
            return _ok({'id': 91, 'group': 'default'});
          case '/api/pricing':
            return http.Response('', 404);
          case '/api/user/models':
            return _ok(['deepseek-flash']);
          case '/v1/models':
            return _ok([
              {
                'id': 'deepseek-flash',
                'supported_endpoint_types': ['openai'],
              },
            ]);
          case '/api/token/search':
            return _ok({
              'items': [
                {
                  'id': 3,
                  'name': request.url.queryParameters['keyword'],
                  'status': 1,
                  'model_limits_enabled': true,
                  'model_limits': 'deepseek-flash',
                },
              ],
              'total': 1,
            });
          case '/api/token/3/key':
            return _ok({'key': 'fixture-model-key'});
          default:
            fail('Unexpected endpoint: ${request.url.path}');
        }
      }),
    );
    ProviderContainer start() => ProviderContainer(
      overrides: [secretStoreProvider.overrideWithValue(store), studioNewApiClientProvider.overrideWithValue(fake)],
    );
    final first = start();
    await first.read(studioAccountProvider.future);
    final api = fake();
    final signedIn = (await api.login('fixture', 'test-password')).session!;
    api.close();
    final initial = first.read(studioAccountProvider.notifier);
    await initial.signIn(signedIn);
    expect(await initial.syncModels(), isTrue);
    first.dispose();
    expect(store.values.values.any((value) => value.contains('fixture-access')), isFalse);

    final second = start();
    expect((await second.read(studioAccountProvider.future))?.identity, signedIn.account);
    expect(await second.read(studioAccountProvider.notifier).syncModels(automatic: true), isTrue);
    expect(second.read(studioModelSyncProvider).phase, StudioModelSyncPhase.ready);
    expect(renewals, 0);
    second.dispose();

    final key = studioLoginModelKey(signedIn.account);
    final savedGrant = jsonDecode(store.values[key]!) as Map<String, dynamic>;
    savedGrant['voiceCatalogSyncedAt'] = DateTime.now().subtract(const Duration(minutes: 16)).millisecondsSinceEpoch;
    await store.write(key, jsonEncode(savedGrant));
    final third = start();
    addTearDown(third.dispose);
    expect((await third.read(studioAccountProvider.future))?.identity, signedIn.account);
    expect(await third.read(studioAccountProvider.notifier).syncModels(automatic: true), isTrue);
    expect(renewals, 1);
    expect(store.values.values.any((value) => value.contains('rotated-fixture-cookie')), isTrue);
  }, skip: !studioDirectAccountEnabled);

  test(
    'session refresh observes Retry-After and preserves the saved sign-in',
    () async {
      final store = MemorySecretStore();
      final key = 'studio.newapi.session.${studioNewApiOrigin.origin}';
      final owner = 'newapi:${studioNewApiOrigin.origin}:91';
      await store.write(
        key,
        jsonEncode({'account': owner, 'refresh': 'fixture-cookie'}),
      );
      var requests = 0;
      final container = ProviderContainer(
        overrides: [
          secretStoreProvider.overrideWithValue(store),
          studioNewApiClientProvider.overrideWithValue(
            () => StudioNewApiClient(
              MockClient((request) async {
                expect(request.url.path, '/api/user/auth/refresh');
                requests++;
                return http.Response('', 429, headers: {'retry-after': '120'});
              }),
            ),
          ),
        ],
      );
      addTearDown(container.dispose);
      expect(
        (await container.read(studioAccountProvider.future))?.identity,
        owner,
      );
      final account = container.read(studioAccountProvider.notifier);
      final throttled = isA<RemoteApiException>()
          .having((e) => e.status, 'status', 429)
          .having(
            (e) => e.retryAt!.isAfter(
              DateTime.now().add(const Duration(seconds: 90)),
            ),
            'deadline',
            true,
          );
      await expectLater(account.accessToken(), throwsA(throttled));
      await expectLater(account.accessToken(), throwsA(throttled));
      expect(requests, 1);
      expect(container.read(studioAccountProvider).value?.identity, owner);
      expect(await store.read(key), contains('fixture-cookie'));
      expect(RemoteApiException.retryTime('incorrect date'), isNull);
    },
    skip: !studioDirectAccountEnabled,
  );

  testWidgets('temporary failures back off, pause in the background, and stop on sign out', (tester) async {
    final store = MemorySecretStore();
    var checks = 0;
    var status = 200;
    var pricingUnavailable = true;
    StudioNewApiClient fake() => StudioNewApiClient(
      MockClient((request) async {
        switch (request.url.path) {
          case '/api/user/login':
            return _signedIn('fixture-cookie');
          case '/api/user/auth/logout':
            return _ok(null);
          case '/api/pricing':
            return pricingUnavailable ? http.Response('', 503) : _ok([]);
          case '/api/user/self':
            checks++;
            if (status == 0) throw http.ClientException('fixture connection lost');
            if (status != 200) return http.Response('', status);
            return _ok({'id': 91, 'group': 'default'});
          case '/api/user/models':
            return _ok(['deepseek-flash']);
          case '/v1/models':
            return _ok([
              {
                'id': 'deepseek-flash',
                'supported_endpoint_types': ['openai'],
              },
            ]);
          case '/api/token/search':
            return _ok({
              'items': [
                {
                  'id': 3,
                  'name': request.url.queryParameters['keyword'],
                  'status': 1,
                  'model_limits_enabled': true,
                  'model_limits': 'deepseek-flash',
                },
              ],
              'total': 1,
            });
          case '/api/token/3/key':
            return _ok({'key': 'fixture-model-key'});
          default:
            fail('Unexpected endpoint: ${request.url.path}');
        }
      }),
    );
    final container = ProviderContainer(
      overrides: [secretStoreProvider.overrideWithValue(store), studioNewApiClientProvider.overrideWithValue(fake)],
    );
    addTearDown(container.dispose);
    final login = fake();
    addTearDown(login.close);
    await container.read(studioAccountProvider.future);
    final account = container.read(studioAccountProvider.notifier);
    await account.signIn((await login.login('fixture', 'test-password')).session!);
    expect(await account.syncModels(), isFalse);
    expect(container.read(studioModelSyncProvider).phase, StudioModelSyncPhase.serverUnavailable);

    pricingUnavailable = false;
    status = 0;
    await tester.pump(const Duration(seconds: 1));
    expect(await account.syncModels(automatic: true), isFalse);
    expect(checks, 1);
    await tester.pump(const Duration(seconds: 1));
    expect(checks, 2);
    expect(container.read(studioModelSyncProvider).phase, StudioModelSyncPhase.serverUnavailable);

    account.setForeground(false);
    await tester.pump(const Duration(minutes: 2));
    expect(await account.syncModels(automatic: true), isFalse);
    expect(checks, 2);
    account.setForeground(true);
    expect(await account.syncModels(automatic: true), isFalse);
    status = 200;
    await tester.pump(const Duration(seconds: 4));
    expect(checks, 2);
    await tester.pump(const Duration(seconds: 1));
    expect(checks, 3);
    expect(container.read(studioModelSyncProvider).phase, StudioModelSyncPhase.ready);
    final stored = Map.of(store.values);

    status = 403;
    expect(await account.syncModels(), isFalse);
    expect(container.read(studioModelSyncProvider).phase, StudioModelSyncPhase.failed);
    expect(store.values, stored);
    await tester.pump(const Duration(minutes: 2));
    expect(checks, 4);

    status = 503;
    expect(await account.syncModels(), isFalse);
    await account.signOut();
    await tester.pump(const Duration(minutes: 2));
    expect(checks, 5);
    expect(container.read(studioModelSyncProvider).phase, StudioModelSyncPhase.idle);
  }, skip: !studioDirectAccountEnabled);

  testWidgets('web search settings are reused on quick resume and do not poll offscreen', (tester) async {
    var checks = 0;
    final binding = tester.binding;
    binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    final kicks = StreamController<void>.broadcast();
    final container = ProviderContainer(
      overrides: [
        studioAccountProvider.overrideWith(_SearchAccount.new),
        networkKicksProvider.overrideWithValue(kicks.stream),
        studioModelClientProvider.overrideWithValue(
          () => MockClient.streaming((request, _) async {
            expectSync(request.url.path, '/api/v1/mobile/search-config');
            checks++;
            return http.StreamedResponse(Stream.value(utf8.encode('{"enabled":false,"count":5}')), 200);
          }),
        ),
      ],
    );
    try {
      container.read(studioAccountProvider);
      await tester.pump();
      expect(container.read(studioAccountProvider).value?.identity, 'fixture-account');
      final config = managedSearchConfigProvider('fixture-account');
      final loaded = await tester.runAsync(() async {
        container.listen(config, (_, _) {});
        return container.read(config.future).timeout(const Duration(seconds: 3));
      });
      expect(loaded?.count, 5);
      expect(checks, 1);

      binding.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
      binding.handleAppLifecycleStateChanged(AppLifecycleState.hidden);
      binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
      await tester.pump(const Duration(minutes: 11));
      expect(checks, 1);

      binding.handleAppLifecycleStateChanged(AppLifecycleState.hidden);
      binding.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
      binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
      kicks.add(null);
      await tester.pump();
      expect(checks, 1);
      await tester.pump(const Duration(minutes: 11));
      expect(checks, 2);
    } finally {
      container.dispose();
      unawaited(kicks.close());
    }
  });
}
