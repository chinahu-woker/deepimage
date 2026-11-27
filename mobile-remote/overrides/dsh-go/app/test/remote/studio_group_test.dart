import 'dart:convert';

import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:dsh_app/ui/studio/studio_model.dart';
import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

http.Response ok(Object? data) => http.Response.bytes(
  utf8.encode(jsonEncode({'success': true, 'data': data})),
  200,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

void main() {
  test('group switch uses permitted catalog and preserves quota, expiry and network limits', () async {
    var token = <String, Object?>{
      'id': 3,
      'name': 'deepOperation-mobile-model',
      'status': 1,
      'group': 'default',
      'model_limits_enabled': true,
      'model_limits': 'deepseek-flash',
      'expired_time': 1900000000,
      'remain_quota': 12,
      'unlimited_quota': false,
      'allow_ips': '192.0.2.1',
      'cross_group_retry': false,
      'allow_user_quota_query': false,
    };
    var updates = 0;
    final api = StudioNewApiClient(
      MockClient((r) async {
        expect(
          r.headers['Authorization'],
          r.url.path == '/v1/models' ? 'Bearer sk-fixture-model-key' : 'Bearer fixture',
        );
        switch (r.url.path) {
          case '/api/user/self/groups':
            return ok({
              'default': {'ratio': 1, 'desc': '标准'},
              'Ultra': {'ratio': 2, 'desc': '高级'},
            });
          case '/api/user/self':
            return ok({'id': 91, 'group': 'default'});
          case '/api/pricing':
            return ok([
              {
                'model_name': 'deepseek-flash',
                'supported_endpoint_types': ['openai'],
              },
              {
                'model_name': 'premium-chat',
                'supported_endpoint_types': ['openai'],
              },
              {
                'model_name': 'premium-image',
                'supported_endpoint_types': ['image-generation'],
              },
            ]);
          case '/api/user/models':
            return ok(
              r.url.queryParameters['group'] == 'Ultra' ? ['premium-chat', 'premium-image'] : ['deepseek-flash'],
            );
          case '/api/token/search':
            return ok({
              'items': [token],
              'total': 1,
            });
          case '/api/token/':
            expect(r.method, 'PUT');
            updates++;
            final body = jsonDecode(r.body) as Map<String, Object?>;
            expect(body['group'], 'Ultra');
            expect(body['allow_ips'], '192.0.2.1');
            expect(body['expired_time'], 1900000000);
            expect(body['remain_quota'], 12);
            expect(body['unlimited_quota'], false);
            expect(body['cross_group_retry'], false);
            expect(body['model_limits'], 'premium-chat,premium-image');
            token = {...token, ...body};
            return ok(token);
          case '/api/token/3/key':
            return ok({'key': 'fixture-model-key'});
          case '/v1/models':
            return ok([]);
        }
        throw StateError('Unexpected route ${r.url.path}');
      }),
    );
    addTearDown(api.close);
    final grant = await api.authorizeModel('fixture', current: () => true, selectedGroup: 'Ultra');
    expect(updates, 1);
    expect(grant.group, 'Ultra');
    expect(grant.models, ['premium-chat']);
    expect(grant.catalog.keys, contains('premium-image'));
    expect(grant.catalog.keys, isNot(contains('deepseek-flash')));
    expect(StudioModelSettings.decode(grant.encode())!.group, 'Ultra');
  });

  test('unavailable groups are rejected before reading or changing any token', () async {
    var requests = 0;
    final api = StudioNewApiClient(
      MockClient((r) async {
        requests++;
        expect(r.url.path, '/api/user/self/groups');
        return ok({
          'default': {'ratio': 1, 'desc': ''},
        });
      }),
    );
    addTearDown(api.close);
    await expectLater(
      api.authorizeModel('fixture', current: () => true, selectedGroup: 'Ultra'),
      throwsA(isA<RemoteApiException>().having((e) => e.code, 'code', 'NEWAPI_GROUP_UNAVAILABLE')),
    );
    expect(requests, 1);
  });

  test('the complete permitted group list includes automatic and custom groups', () async {
    final api = StudioNewApiClient(
      MockClient(
        (r) async => ok({
          'team-A': {'ratio': 0.6, 'desc': '团队'},
          'auto': {'ratio': '自动', 'desc': '自动路由'},
        }),
      ),
    );
    addTearDown(api.close);
    final groups = await api.usableGroups('fixture');
    expect(groups.map((g) => g.id), ['team-A', 'auto']);
    expect(groups.first.ratio, 0.6);
    expect(groups.last.ratio, isNull);
  });
}
