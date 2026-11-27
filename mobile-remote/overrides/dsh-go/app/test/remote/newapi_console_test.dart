import 'dart:convert';

import 'package:crypto/crypto.dart';
import 'package:dsh_app/diagnostics/app_error_log.dart';
import 'package:dsh_app/diagnostics/error_sync.dart';
import 'package:dsh_app/newapi/account.dart';
import 'package:dsh_app/newapi/labels.dart';
import 'package:dsh_app/newapi/resources.dart';
import 'package:dsh_app/notify/announcement_push.dart';
import 'package:dsh_app/state/studio_account_state.dart';
import 'package:dsh_app/ui/account/newapi/console_widgets.dart';
import 'package:dsh_app/ui/account/newapi/resource_page.dart';
import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../chat/support/harness.dart';

String get owner => 'newapi:${studioNewApiOrigin.origin}:91';

class _Account extends StudioAccountController {
  _Account(this.handle);
  final Future<http.Response> Function(http.Request) handle;
  @override
  Future<StudioAccount?> build() async => StudioAccount(owner, 'fixture-refresh');
  @override
  Future<T> withAccount<T>(String target, Future<T> Function(StudioNewApiClient, String) request) async {
    if (state.value?.identity != target) throw StateError('Account changed');
    final client = StudioNewApiClient(MockClient(handle));
    try {
      return await request(client, 'fixture-dashboard');
    } finally {
      client.close();
    }
  }
}

http.Response ok(Object? data) => http.Response(jsonEncode({'success': true, 'data': data}), 200);
void main() {
  setUpAll(loadTestFonts);
  setUp(() => SharedPreferences.setMockInitialValues({}));
  test('identities enforce owner, fine permissions and role baselines', () {
    expect(() => NewApiIdentity('foreign', {'id': 91}), throwsA(isA<RemoteApiException>()));
    final admin = NewApiIdentity(owner, {
      'id': 91,
      'role': 10,
      'display_name': '',
      'username': 'admin',
      'permissions': {
        'admin_permissions': {
          'channel': {'read': true, 'operate': true},
        },
      },
    });
    expect(admin.name, 'admin');
    expect(newApiResource('channels').allowed(admin), true);
    expect(newApiResource('channels').allowed(admin, 'sensitive_write'), false);
    expect(newApiResource('audit').allowed(admin), false);
    expect(newApiResource('channels').allowed(NewApiIdentity(owner, {'id': 91, 'role': 1})), false);
    expect(newApiResource('channels').allowed(NewApiIdentity(owner, {'id': 91, 'role': 100}), 'sensitive_write'), true);
  });
  test('save payloads obey subscription, metadata and sensitive channel contracts', () {
    expect(newApiResource('userSubscriptions:42').payload({'plan_id': 7}, create: true), {'plan_id': 7});
    expect(newApiResource('subscriptions').payload({'title': 'plan'}, create: true), {
      'plan': {'title': 'plan'},
    });
    final model = newApiResource('models').payload({
      'id': 3,
      'model_name': 'fixture',
      'endpoints': '[]',
      'supported_endpoints': ['openai'],
      'has_metadata': true,
    }, create: false);
    expect(model, {'id': 3, 'model_name': 'fixture', 'endpoints': '[]'});
    final user = newApiResource('users').payload({
      'id': 4,
      'username': 'user',
      'admin_permissions': {
        'channel': {'read': true},
      },
      'password': '',
      'quota': 20,
    }, create: false);
    expect(user.containsKey('admin_permissions'), false);
    expect(user.containsKey('password'), false);
    final channel = newApiResource('channels').payload(
      {
        'id': 2,
        'name': 'channel',
        'status': 1,
        'key': 'never-expose',
        'base_url': 'https://upstream.test',
        'models': 'fixture',
      },
      create: false,
      sensitive: false,
    );
    expect(channel, {'id': 2, 'name': 'channel', 'models': 'fixture'});
    expect(newApiResource('logs').searchPath, isNull);
    expect(newApiResource('myLogs').searchKey, 'model_name');
    expect(newApiResource('channels').actions.singleWhere((a) => a.key == 'applyModels').fields.map((f) => f.key), [
      'add_models',
      'remove_models',
      'ignore_models',
    ]);
    final channels = newApiResource('channels');
    expect(channels.actions.singleWhere((a) => a.key == 'multiKeys').fields.first.initial, 'get_key_status');
    expect((channels.payload({'status': 1}, create: true)['channel'] as Map)['status'], 1);
    expect(
      newApiActionBody(
        channels,
        channels.actions.singleWhere((a) => a.key == 'applyModels'),
        {'id': 24},
        {
          'add_models': ['new-model'],
          'remove_models': [],
          'ignore_models': [],
        },
        [],
      ),
      {
        'id': 24,
        'add_models': ['new-model'],
        'remove_models': [],
        'ignore_models': [],
      },
    );
  });
  test('announcement hashes, notification routing and diagnostic uploads exclude arbitrary content', () {
    final status = {
      'announcements_enabled': true,
      'announcements': [
        {'id': 12, 'publishDate': 'today', 'content': '你好，世界！'},
      ],
    };
    final notice = NewApiAnnouncement.fromStatus(status).single;
    expect(notice.id, sha256.convert(utf8.encode('12\ntoday\n你好，世界！')).toString());
    expect(
      announcementTap({
        'extraMap': jsonEncode({
          'type': 'newapi_announcement',
          'originHash': announcementOriginHash(studioNewApiOrigin),
          'id': notice.id,
        }),
      }, studioNewApiOrigin),
      notice.id,
    );
    expect(
      announcementTap({
        'type': 'newapi_announcement',
        'originHash': 'foreign',
        'id': notice.id,
        'url': 'https://evil.test',
      }, studioNewApiOrigin),
      isNull,
    );
    expect(NewApiAnnouncement.fromStatus({...status, 'announcements_enabled': 'false'}), isEmpty);
    final report = appErrorReport(
      AppErrorRecord(
        at: DateTime.now(),
        source: AppErrorSource.flutter,
        id: 'fixture-id',
        message: 'private conversation and sk-secret',
        stack: '#0 call (package:dsh_app/ui/account/foo.dart:12:7)\n/Users/private/account/password.txt',
      ),
    );
    expect(report['stack'], 'package:dsh_app/ui/account/foo.dart:12:7');
    expect(jsonEncode(report), isNot(contains('sk-secret')));
    expect(jsonEncode(report), isNot(contains('/Users/')));
    expect(report.containsKey('message'), false);
  });
  test('management requests keep credentials on the configured origin and support payment envelopes', () async {
    final api = StudioNewApiClient(
      MockClient((r) async {
        expect(r.url.origin, studioNewApiOrigin.origin);
        expect(r.headers['Authorization'], 'Bearer session');
        expect(r.followRedirects, false);
        if (r.url.path == '/api/user/pay') {
          return http.Response(
            jsonEncode({
              'message': 'success',
              'data': {'trade_no': 'test'},
              'url': 'https://payment.test',
            }),
            200,
          );
        }
        expect(r.headers['X-Security-Proof'], 'proof');
        return ok({'accepted': true});
      }),
    );
    addTearDown(api.close);
    expect(await api.management('session', '/api/user/', method: 'PUT', body: {'id': 2}, securityProof: 'proof'), {
      'accepted': true,
    });
    expect(
      (await api.management('session', '/api/user/pay', method: 'POST', body: {'amount': 1}) as Map)['url'],
      'https://payment.test',
    );
    expect(() => api.management('session', 'https://foreign.test/api/user/'), throwsArgumentError);
  });
  testWidgets('save accepted but refresh failed retries reading without repeating mutation', (tester) async {
    usePhoneView(tester);
    int writes = 0, reads = 0;
    await tester.pumpWidget(
      testApp(
        Builder(
          builder: (context) => Scaffold(
            body: TextButton(
              onPressed: () => consoleForm(
                context,
                owner: owner,
                title: 'fixture save',
                fields: const [NewApiField('name', required: true)],
                initial: const {'name': 'kept value'},
                submit: (v) async {
                  writes++;
                  return null;
                },
                afterSave: () async {
                  reads++;
                  if (reads == 1) throw Exception('read failed');
                },
              ),
              child: const Text('open'),
            ),
          ),
        ),
        overrides: [studioAccountProvider.overrideWith(() => _Account((_) async => ok({})))],
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('open'));
    await tester.pumpAndSettle();
    await tester.tap(find.text(newApiLabel('save')));
    await tester.pumpAndSettle();
    expect(writes, 1);
    expect(reads, 1);
    expect(find.text('kept value'), findsOneWidget);
    expect(find.text(newApiLabel('savedRefreshFailed')), findsOneWidget);
    await tester.tap(find.text(newApiLabel('retry')));
    await tester.pumpAndSettle();
    expect(writes, 1);
    expect(reads, 2);
    expect(find.byType(AlertDialog), findsNothing);
  });
  testWidgets('nested secrets are masked on native details pages', (tester) async {
    await tester.pumpWidget(
      testApp(
        const Scaffold(
          body: ConsoleDetails({
            'header_override': 'Authorization: Bearer private',
            'secret_env_variables': {'TOKEN': 'private-secret'},
            'name': 'visible',
          }),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.textContaining('private'), findsNothing);
    expect(find.text('visible'), findsOneWidget);
  });
}
