import 'dart:async';
import 'dart:convert';

import 'package:dsh_app/companion/companion_light.dart';
import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/remote/secret_store.dart';
import 'package:dsh_app/state/android_features.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/state/phone_state.dart';
import 'package:dsh_app/ui/studio/studio_model.dart';
import 'package:dsh_app/ui/studio/studio_phone_chat.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import '../shell/golden_harness.dart';

const _fixtureSettings = StudioModelSettings(key: 'fixture-model-key', model: 'fixture-model');
const _tool = CompanionAgentTool(name: 'phone_screen', description: 'Read the screen', inputSchema: {'type': 'object'});
const _messages = [
  {'role': 'user', 'content': 'Read the screen'},
];

Map<String, Object?> _call(String id, {String name = 'phone_screen'}) => {
  'id': id,
  'type': 'function',
  'function': {'name': name, 'arguments': '{}'},
};

http.Response _reply(Map<String, Object?> message) => http.Response(
  jsonEncode({
    'choices': [
      {'message': message},
    ],
  }),
  200,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

class _Phone extends PhoneChannel {
  @override
  Future<PhoneStatus> status() async => const PhoneStatus(enabled: true);

  @override
  Stream<PhoneStatus> get statusChanges => const Stream.empty();
}

void main() {
  testWidgets('a saved relay key handles chat and an explicit phone-tool turn', (tester) async {
    final storage = MemorySecretStore();
    final requests = <Map<String, dynamic>>[];
    final phoneMethods = <String>[];
    final messenger = TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;
    const phoneChannel = MethodChannel('dsh/phone');
    messenger.setMockMethodCallHandler(phoneChannel, (call) async {
      phoneMethods.add(call.method);
      switch (call.method) {
        case 'companionPhoneTools':
          return [
            {'name': 'screen', 'description': _tool.description, 'inputSchema': _tool.inputSchema},
            {'name': 'clipboard', 'description': 'Read clipboard', 'inputSchema': _tool.inputSchema},
          ];
        case 'companionPhoneBegin':
          expect(call.arguments['sourceText'], 'Read the screen');
          return {'decision': 'allowed-once'};
        case 'companionPhoneCall':
          expect(call.arguments['name'], 'screen');
          return jsonEncode({
            'result': {
              'content': [
                {'type': 'text', 'text': 'fixture screen'},
              ],
            },
          });
        case 'companionPhoneEnd':
          return null;
        default:
          fail('Unexpected phone call: ${call.method}');
      }
    });
    addTearDown(() => messenger.setMockMethodCallHandler(phoneChannel, null));
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const Scaffold(body: StudioPhoneChat(accountId: 'fixture-account')),
        brightness: Brightness.light,
        overrides: [
          secretStoreProvider.overrideWithValue(storage),
          androidSystemFeaturesProvider.overrideWithValue(true),
          phoneChannelProvider.overrideWithValue(_Phone()),
          studioModelClientProvider.overrideWithValue(
            () => MockClient((request) async {
              expect(request.url, Uri.parse(studioModelUrl));
              expect(request.headers['authorization'], 'Bearer fixture-model-key');
              final payload = jsonDecode(request.body) as Map<String, dynamic>;
              requests.add(payload);
              if (requests.length == 1) return _reply({'content': 'Plain reply'});
              if (requests.length == 2) {
                return _reply({
                  'tool_calls': [_call('screen-1')],
                });
              }
              return _reply({'content': 'Screen read complete'});
            }),
          ),
        ],
      ),
    );
    await tester.tap(find.byTooltip(appL10n.studioModelApi));
    await tester.pumpAndSettle();
    await tester.enterText(find.byWidgetPredicate((w) => w is TextField && w.obscureText), _fixtureSettings.key);
    await tester.tap(find.text(appL10n.commonSave));
    await tester.pumpAndSettle();
    expect(StudioModelSettings.decode(storage.values.values.single)?.key, _fixtureSettings.key);

    await tester.enterText(find.byType(TextField), 'Hello');
    await tester.tap(find.byTooltip(appL10n.studioSend));
    await tester.pumpAndSettle();
    expect(find.text('Plain reply'), findsOneWidget);
    expect(requests.first.containsKey('tools'), isFalse);
    expect(phoneMethods, isEmpty);

    await tester.tap(find.text(appL10n.studioUsePhoneTools));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'Read the screen');
    await tester.tap(find.byTooltip(appL10n.studioSend));
    await tester.pump();
    await tester.pump(const Duration(seconds: 1));
    expect(requests, hasLength(3), reason: 'Phone channel calls: $phoneMethods');
    expect(find.text('Screen read complete'), findsOneWidget);
    expect(jsonEncode(requests[1]['tools']), contains('phone_screen'));
    expect(jsonEncode(requests[1]['tools']), isNot(contains('phone_clipboard')));
    final resultMessage = (requests.last['messages'] as List).last as Map;
    expect(resultMessage['tool_call_id'], 'screen-1');
    expect(resultMessage['content'], contains('fixture screen'));
    expect(phoneMethods, ['companionPhoneTools', 'companionPhoneBegin', 'companionPhoneCall', 'companionPhoneEnd']);
    expect(tester.widget<FilterChip>(find.byType(FilterChip)).selected, isFalse);
  });

  test('a failed phone call stops execution and the model key stays out of its result', () async {
    var calls = 0;
    var requests = 0;
    final client = MockClient((request) async {
      final payload = jsonDecode(request.body) as Map<String, dynamic>;
      if (++requests == 1) {
        return _reply({
          'tool_calls': [_call('first')],
        });
      }
      expect(payload.containsKey('tools'), isFalse);
      expect(request.body, isNot(contains(_fixtureSettings.key)));
      return _reply({
        'tool_calls': [_call('retry-with-new-id')],
      });
    });
    addTearDown(client.close);
    await expectLater(
      studioModelReply(
        client: client,
        settings: _fixtureSettings,
        messages: _messages,
        stop: Completer<void>(),
        tools: [_tool],
        execute: (_) async {
          calls++;
          return const CompanionAgentToolResult(content: 'Unconfirmed: fixture-model-key', isError: true);
        },
      ),
      throwsA(isA<StudioModelException>()),
    );
    expect(calls, 1);
  });

  test('a cancelled turn never executes a late tool response', () async {
    final stop = Completer<void>();
    var calls = 0;
    final client = MockClient((_) async {
      stop.complete();
      return _reply({
        'tool_calls': [_call('late')],
      });
    });
    addTearDown(client.close);
    await expectLater(
      studioModelReply(
        client: client,
        settings: _fixtureSettings,
        messages: _messages,
        stop: stop,
        tools: [_tool],
        execute: (_) async {
          calls++;
          return const CompanionAgentToolResult(content: 'unexpected result');
        },
      ),
      throwsA(anyOf(isA<StudioModelException>(), isA<http.RequestAbortedException>())),
    );
    expect(calls, 0);
  });
}
