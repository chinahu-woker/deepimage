import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/chat_state.dart';
import 'package:dsh_app/state/connection_state.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/state/models_state.dart';
import 'package:dsh_app/state/providers_state.dart';
import 'package:dsh_app/state/read_list_cache.dart';
import 'package:dsh_app/state/studio_account_state.dart';
import 'package:dsh_app/ui/chat/chat_screen.dart';
import 'package:dsh_app/ui/chat/model_sheet.dart';
import 'package:dsh_app/ui/providers/providers_page.dart';
import 'package:dsh_app/ui/studio/studio_relay_config.dart';
import 'package:dsh_app/ui/studio/studio_model.dart';
import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:dsh_app/ui/theme/app_icons.dart';
import 'package:dsh_app/ui/theme/theme.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../shell/golden_harness.dart';
import '../chat/support/harness.dart' as chat;
import '../plugins/support/fake_plugin_host.dart';

class _LocalConnection extends LocalConnectionController {
  _LocalConnection(this.connection);
  final HostConnection connection;
  @override
  Future<HostConnection?> build() async => connection;
}

void main() {
  test('Studio chat endpoint accepts an origin, v1 base, and full endpoint', () {
    for (final input in [
      'https://models.example',
      'https://models.example/',
      'https://models.example/v1',
      'https://models.example/v1/',
      'https://models.example/v1/chat/completions',
    ]) {
      expect(studioChatEndpoint(input), 'https://models.example/v1/chat/completions');
    }
    expect(studioChatEndpoint('https://models.example/custom/v1'), 'https://models.example/custom/v1/chat/completions');
    expect(
      studioChatEndpoint('https://models.example/api/model/chat/completions'),
      'https://models.example/api/model/chat/completions',
    );
  });

  for (final oldPath in ['', '/', '/custom/v1']) {
    test('repair stored Studio origin only: "$oldPath"', () async {
      SharedPreferences.setMockInitialValues({});
      final carrier = FakePluginCarrier();
      final client = DshClient.withCarrier(carrier);
      final target = Uri.parse(normalizeBaseUrl(studioModelUrl, ProviderApi.openaiCompletions));
      final original = '${target.origin}$oldPath';
      final profile = <String, Object?>{
        'baseURL': original,
        'apiKeyEnv': deriveProviderKeyRef(studioRelayRoute),
        'headers': {'X-Custom': 'keep'},
        'models': [
          {'id': 'fixture-chat'},
        ],
      };
      final section = <String, Object?>{
        'ns': piAiSettingsNs,
        'revision': 1,
        'value': {
          'providers': {studioRelayRoute: profile},
        },
      };
      carrier.handlers['settings/describe'] = (_) => {
        'writable': true,
        'namespaces': [section],
      };
      carrier.handlers['settings/mutate'] = (args) {
        for (final raw in args['ops'] as List) {
          final op = raw as Map;
          var parent = section['value'] as Map;
          final path = op['path'] as List;
          for (final key in path.take(path.length - 1)) {
            parent = parent[key] as Map;
          }
          parent[path.last] = op['value'];
        }
        section['revision'] = 2;
        return section;
      };
      carrier.handlers['credentials/set'] = (_) => null;
      final container = ProviderContainer();
      addTearDown(() async {
        container.dispose();
        await client.close();
      });
      final refProvider = FutureProvider<bool>(
        (ref) => installStudioRelayModel(
          ref,
          client,
          const StudioModelSettings(key: 'fixture-key', model: 'fixture-chat'),
          current: () => true,
        ),
      );
      final ready = await container.read(refProvider.future);
      if (oldPath == '/custom/v1') {
        expect(ready, isFalse);
        expect(profile['baseURL'], original);
        expect(carrier.argsOf('settings/mutate'), isEmpty);
        expect(carrier.argsOf('credentials/set'), isEmpty);
      } else {
        expect(ready, isTrue);
        expect(profile['baseURL'], target.toString());
        expect(profile['headers'], {'X-Custom': 'keep'});
        expect(carrier.argsOf('settings/mutate'), hasLength(1));
      }
    });
  }

  testWidgets('a phone send takes over a running turn; explicit steer remains available', (tester) async {
    SharedPreferences.setMockInitialValues({});
    chat.usePhoneView(tester);
    chat.mockClipboard(tester);
    final harness = chat.ChatHarness(
      session: 's1',
      states: {'s1': const ChatState(loading: false, running: true)},
      extra: [studioRelayReadyProvider.overrideWithValue(true)],
    );
    await tester.pumpWidget(chat.testApp(const ChatScreen(), overrides: harness.overrides));
    await chat.pumpFrames(tester);
    await tester.enterText(find.byType(TextField), 'Use the image model');
    await chat.pumpFrames(tester, 2);
    await tester.tap(find.byIcon(AppIcons.send));
    await chat.pumpFrames(tester);
    final controller = harness.controllers['s1']!;
    expect(controller.sent, ['Use the image model']);
    expect(controller.sentModes, [SendMode.interrupt]);
    controller.emit(const ChatState(loading: false, running: true, stopping: true));
    await chat.pumpFrames(tester);
    await tester.enterText(find.byType(TextField), 'Keep working, use blue');
    await chat.pumpFrames(tester, 2);
    final send = find.byWidgetPredicate(
      (w) => w is Semantics && w.properties.label == '发送' && w.properties.button == true,
    );
    expect(tester.widget<Semantics>(send).properties.enabled, isFalse);
    await tester.tap(send);
    await chat.pumpFrames(tester);
    expect(controller.sentModes, [SendMode.interrupt]);
    expect(tester.widget<TextField>(find.byType(TextField)).controller!.text, 'Keep working, use blue');
    controller.emit(const ChatState(loading: false, running: true));
    await chat.pumpFrames(tester);
    await tester.longPress(find.byIcon(AppIcons.send));
    await chat.pumpFrames(tester);
    await tester.tap(find.text('插话'));
    await chat.pumpFrames(tester);
    expect(controller.sentModes, [SendMode.interrupt, SendMode.steer]);
    expect(tester.takeException(), isNull);
  }, skip: !AppInfo.studioLocalRuntime);

  test('metadata-only sync does not rewrite the engine credential or configuration', () async {
    SharedPreferences.setMockInitialValues({});
    final carrier = FakePluginCarrier();
    final client = DshClient.withCarrier(carrier);
    carrier.handlers['settings/describe'] = (_) => {
      'writable': true,
      'namespaces': [
        {
          'ns': piAiSettingsNs,
          'revision': 1,
          'value': {
            'providers': {
              studioRelayRoute: {
                'baseURL': normalizeBaseUrl(studioModelUrl, ProviderApi.openaiCompletions),
                'apiKeyEnv': deriveProviderKeyRef(studioRelayRoute),
                'models': [
                  {'id': 'fixture-chat'},
                ],
              },
            },
          },
        },
      ],
    };
    carrier.handlers['credentials/set'] = (_) => null;
    var grant = const StudioModelSettings(key: 'fixture-key', model: 'fixture-chat');
    final container = ProviderContainer(
      overrides: [
        studioWorkspaceAccessProvider.overrideWith((_) async => true),
        studioAccountScopeProvider.overrideWithValue('fixture-account'),
        localConnectionProvider.overrideWith(() => _LocalConnection(HostConnection(client: client, isLocal: true))),
        studioLoginModelProvider.overrideWith((_) => AsyncData(grant)),
        modelCatalogProvider.overrideWith((_) async => null),
        customProvidersProvider.overrideWith((_) async => null),
      ],
    );
    addTearDown(() async {
      container.dispose();
      await client.close();
    });
    await container.read(studioWorkspaceAccessProvider.future);
    await container.read(localConnectionProvider.future);
    await container.read(studioLoginModelFutureProvider.future);
    final sub = container.listen(studioEngineModelSetupProvider, (_, _) {});
    addTearDown(sub.close);
    expect(await container.read(studioEngineModelSetupProvider.future), isTrue);
    final calls = carrier.calls.length;
    expect(carrier.argsOf('credentials/set'), hasLength(1));
    grant = const StudioModelSettings(
      key: 'fixture-key',
      model: 'fixture-chat',
      catalog: {'fixture-chat': StudioCatalogEntry(StudioModelKind.chat, 'Updated description')},
    );
    container.invalidate(studioLoginModelProvider);
    await container.read(studioLoginModelFutureProvider.future);
    expect(await container.read(studioEngineModelSetupProvider.future), isTrue);
    expect(carrier.calls.length, calls);
    grant = const StudioModelSettings(key: 'rotated-fixture-key', model: 'fixture-chat');
    container.invalidate(studioLoginModelProvider);
    await container.read(studioLoginModelFutureProvider.future);
    expect(await container.read(studioEngineModelSetupProvider.future), isTrue);
    expect(carrier.argsOf('credentials/set'), hasLength(2));
  });

  test('a working model stays ready while its saved grant is being reread', () async {
    const grant = StudioModelSettings(key: 'fixture-key', model: 'fixture-chat');
    Completer<StudioModelSettings?>? reload;
    final saved = FutureProvider<StudioModelSettings?>((_) async => reload == null ? grant : await reload.future);
    const selection = ModelSelection(provider: studioRelayRoute, model: 'fixture-chat');
    const catalog = ModelCatalog(
      defaultSelection: selection,
      routableProviders: [studioRelayRoute],
      groups: [
        ProviderGroup(studioRelayRoute, 'Model service', [
          ModelInfo(provider: studioRelayRoute, id: 'fixture-chat', name: 'Fixture Chat'),
        ]),
      ],
      failures: [],
    );
    final container = ProviderContainer.test(
      overrides: [
        studioLoginModelProvider.overrideWith((ref) => ref.watch(saved)),
        studioEngineModelSetupProvider.overrideWithValue(const AsyncData(true)),
        studioEngineMediaSetupProvider.overrideWithValue(const AsyncData(false)),
        customProvidersProvider.overrideWithValue(const AsyncData(null)),
        modelListViewProvider.overrideWithValue(
          const ReadListView(value: catalog, readOnly: false, status: ReadListStatus.current),
        ),
      ],
    );
    await container.read(saved.future);
    container.read(studioModelSyncProvider.notifier).complete(changed: true);
    expect(container.read(studioRelayReadyProvider), isTrue);
    reload = Completer();
    container.invalidate(saved);
    expect(container.read(studioLoginModelProvider).isLoading, isTrue);
    expect(container.read(studioRelayReadyProvider), isTrue);
    reload.complete(grant);
  }, skip: !studioDirectAccountEnabled);

  test('phone model setup retries a settings revision conflict with a fresh read', () async {
    SharedPreferences.setMockInitialValues({});
    final carrier = FakePluginCarrier();
    final client = DshClient.withCarrier(carrier);
    var revision = 1;
    Map<String, Object?> section() => {
      'ns': piAiSettingsNs,
      'revision': revision,
      'value': {'providers': <String, Object?>{}},
    };
    carrier.handlers['settings/describe'] = (_) => {
      'writable': true,
      'namespaces': [section()],
    };
    carrier.handlers['settings/mutate'] = (args) {
      if (revision == 1) {
        revision++;
        throw const DshRemoteException('settings/conflict', 'Fixture revision changed');
      }
      expect(args['expectedRevision'], revision);
      return section();
    };
    carrier.handlers['credentials/set'] = (_) => null;
    final container = ProviderContainer.test(
      overrides: [
        studioWorkspaceAccessProvider.overrideWith((_) async => true),
        studioAccountScopeProvider.overrideWithValue('fixture-account'),
        localConnectionProvider.overrideWith(() => _LocalConnection(HostConnection(client: client, isLocal: true))),
        studioLoginModelProvider.overrideWithValue(
          const AsyncData(StudioModelSettings(key: 'fixture-key', model: 'fixture-chat')),
        ),
        modelCatalogProvider.overrideWith((_) async => null),
        customProvidersProvider.overrideWith((_) async => null),
      ],
    );
    addTearDown(client.close);
    await container.read(studioWorkspaceAccessProvider.future);
    await container.read(localConnectionProvider.future);
    final subscription = container.listen(studioEngineModelSetupProvider, (_, _) {});
    addTearDown(subscription.close);
    expect(await container.read(studioEngineModelSetupProvider.future), isTrue);
    expect(carrier.argsOf('settings/mutate').map((args) => args['expectedRevision']), [1, 2]);
    expect(carrier.argsOf('credentials/set'), hasLength(1));
  });

  test('media sync only enables authorized models and selects required wire formats', () async {
    SharedPreferences.setMockInitialValues({});
    final carrier = FakePluginCarrier();
    final client = DshClient.withCarrier(carrier);
    final fixture = jsonDecode(File('test/media/fixtures/settings_describe_media_m0.json').readAsStringSync()) as Map;
    final media = (fixture['namespaces'] as List).single as Map;
    media['ns'] = 'deepoperation-media';
    final catalog = jsonDecode(File('assets/engine/media/data/models.json').readAsStringSync());
    for (final node in ((media['schema'] as Map)['refs'] as Map).values) {
      final extra = (node as Map)['meta'] is Map ? (node['meta'] as Map)['extra'] : null;
      if (extra is Map && extra.containsKey('dsh-go/media/catalog')) extra['dsh-go/media/catalog'] = catalog;
    }
    (media['value'] as Map)['services'] = [];
    final settings = {
      'writable': true,
      'namespaces': [
        {
          'ns': piAiSettingsNs,
          'revision': 1,
          'value': {
            'providers': {
              studioRelayRoute: {
                'baseURL': normalizeBaseUrl(studioModelUrl, ProviderApi.openaiCompletions),
                'apiKeyEnv': deriveProviderKeyRef(studioRelayRoute),
                'models': [
                  {'id': 'fixture-chat'},
                ],
              },
            },
          },
        },
        media,
      ],
    };
    carrier.handlers['settings/describe'] = (_) => settings;
    carrier.handlers['credentials/set'] = (_) => null;
    carrier.handlers['settings/mutate'] = (args) => media;
    const grant = StudioModelSettings(
      key: 'fixture-key',
      model: 'fixture-chat',
      catalog: {
        'gpt-image-2.5-flare': StudioCatalogEntry(StudioModelKind.image, ''),
        'gemini-2.5-flash-image': StudioCatalogEntry(StudioModelKind.image, ''),
        'qwen-image-3.0': StudioCatalogEntry(StudioModelKind.image, ''),
        'qwen-image-3.0-pro': StudioCatalogEntry(StudioModelKind.image, ''),
        'wan2.7-image-pro': StudioCatalogEntry(StudioModelKind.image, ''),
        'gpt-image-2.6-flare': StudioCatalogEntry(StudioModelKind.image, ''),
        'wan3.0-video': StudioCatalogEntry(StudioModelKind.video, ''),
        'wan2.7-t2v': StudioCatalogEntry(StudioModelKind.video, ''),
      },
    );
    final container = ProviderContainer(
      overrides: [
        studioWorkspaceAccessProvider.overrideWith((_) async => true),
        studioAccountScopeProvider.overrideWithValue('fixture-account'),
        localConnectionProvider.overrideWith(() => _LocalConnection(HostConnection(client: client, isLocal: true))),
        studioLoginModelProvider.overrideWith((_) => AsyncData(grant)),
        modelCatalogProvider.overrideWith((_) async => null),
        customProvidersProvider.overrideWith((_) async => null),
      ],
    );
    addTearDown(() async {
      container.dispose();
      await client.close();
    });
    await container.read(studioWorkspaceAccessProvider.future);
    await container.read(localConnectionProvider.future);
    await container.read(studioLoginModelFutureProvider.future);
    final chat = container.listen(studioEngineModelSetupProvider, (_, _) {});
    addTearDown(chat.close);
    expect(await container.read(studioEngineModelSetupProvider.future), isTrue);
    final mediaSetup = container.listen(studioEngineMediaSetupProvider, (_, _) {});
    addTearDown(mediaSetup.close);
    expect(await container.read(studioEngineMediaSetupProvider.future), isTrue);
    final ops = carrier.argsOf('settings/mutate').where((args) => args['ns'] == media['ns']).toList();
    expect(ops, isNotEmpty);
    final rows = (((ops.last['ops'] as List).single as Map)['value'] as List).cast<Map>();
    expect(rows.expand((row) => (row['models'] as String).split(',')).toSet(), grant.catalog.keys.toSet());
    expect(rows.singleWhere((row) => row['models'] == 'gemini-2.5-flash-image')['responseFormat'], 'b64_json');
    expect(rows.every((row) => row['keyRef'] == deriveProviderKeyRef(studioRelayRoute)), isTrue);
  });

  test('a host without the built-in media plugin cannot report media setup as ready', () async {
    SharedPreferences.setMockInitialValues({});
    final carrier = FakePluginCarrier();
    final client = DshClient.withCarrier(carrier);
    carrier.handlers['settings/describe'] = (_) => {
      'writable': true,
      'namespaces': [
        {
          'ns': piAiSettingsNs,
          'revision': 1,
          'value': {
            'providers': {
              studioRelayRoute: {
                'baseURL': normalizeBaseUrl(studioModelUrl, ProviderApi.openaiCompletions),
                'apiKeyEnv': deriveProviderKeyRef(studioRelayRoute),
                'models': [
                  {'id': 'fixture-chat'},
                ],
              },
            },
          },
        },
      ],
    };
    final container = ProviderContainer(
      overrides: [
        studioEngineModelSetupProvider.overrideWith((_) async => true),
        studioAccountScopeProvider.overrideWithValue('fixture-account'),
        localConnectionProvider.overrideWith(() => _LocalConnection(HostConnection(client: client, isLocal: true))),
        studioLoginModelProvider.overrideWithValue(
          const AsyncData(
            StudioModelSettings(
              key: 'fixture-key',
              model: 'fixture-chat',
              catalog: {'qwen-image-3.0': StudioCatalogEntry(StudioModelKind.image, '')},
            ),
          ),
        ),
      ],
    );
    addTearDown(() async {
      container.dispose();
      await client.close();
    });
    await container.read(localConnectionProvider.future);
    await container.read(studioEngineModelSetupProvider.future);
    expect(await container.read(studioEngineMediaSetupProvider.future), isFalse);
    expect(carrier.argsOf('settings/mutate'), isEmpty);
  });

  testWidgets('an open model picker retains search and scroll through a missing refresh snapshot', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    ModelCatalog catalog(int count) => ModelCatalog(
      defaultSelection: null,
      routableProviders: const [studioRelayRoute],
      failures: const [],
      groups: [
        ProviderGroup(studioRelayRoute, 'AIKNA', [
          for (var i = 0; i < count; i++) ModelInfo(provider: studioRelayRoute, id: 'fixture-$i', name: 'Fixture $i'),
        ]),
      ],
    );
    final first = catalog(60);
    var view = ReadListView<ModelCatalog>(value: first, readOnly: false, status: ReadListStatus.current);
    var scope = Object();
    const pack = ThemePack.studio;
    await tester.pumpWidget(
      goldenApp(
        home: Theme(
          data: buildLightTheme(accent: AppAccent.fromThemePack(pack), themePack: pack),
          child: Scaffold(
            body: Center(child: ModelChip(selection: null, onSelected: (_) {})),
          ),
        ),
        brightness: Brightness.light,
        overrides: [
          modelSelectionScopeProvider.overrideWith((_) => scope),
          modelCatalogProvider.overrideWith((_) async => first),
          modelListViewProvider.overrideWith((_) => view),
          studioLoginModelProvider.overrideWithValue(const AsyncData(null)),
          studioRelayReadyProvider.overrideWithValue(true),
        ],
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.byType(ModelChip));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'Fixture');
    await tester.pumpAndSettle();
    final list = find.byType(CustomScrollView);
    await tester.drag(list, const Offset(0, -700));
    await tester.pumpAndSettle();
    final controller = tester.widget<CustomScrollView>(list).controller!;
    final offset = controller.offset;
    expect(offset, greaterThan(100));
    final container = ProviderScope.containerOf(tester.element(find.byType(ModelChip)));
    await tester.tap(find.text('管理模型'));
    await tester.pumpAndSettle();
    Navigator.of(tester.element(find.byType(ProvidersPage))).pop();
    await tester.pumpAndSettle();
    expect(tester.widget<CustomScrollView>(list).controller, same(controller));
    expect(controller.offset, closeTo(offset, 0.1));
    expect(tester.testTextInput.isVisible, isFalse);
    view = const ReadListView(value: null, readOnly: true, status: ReadListStatus.updating);
    container.invalidate(modelListViewProvider);
    await tester.pumpAndSettle();
    expect(tester.widget<TextField>(find.byType(TextField)).controller!.text, 'Fixture');
    expect(tester.widget<CustomScrollView>(list).controller, same(controller));
    expect(controller.offset, closeTo(offset, 0.1));
    expect(tester.widget<FilledButton>(find.widgetWithText(FilledButton, '保存')).onPressed, isNull);
    view = ReadListView(value: catalog(61), readOnly: false, status: ReadListStatus.current);
    container.invalidate(modelListViewProvider);
    await tester.pumpAndSettle();
    expect(controller.offset, closeTo(offset, 0.1));
    expect(tester.widget<TextField>(find.byType(TextField)).controller!.text, 'Fixture');
    await tester.enterText(find.byType(TextField), 'Fixture 13');
    await tester.pumpAndSettle();
    await tester.tap(find.byWidgetPredicate((widget) => widget is Text && widget.data == 'Fixture 13'));
    await tester.pumpAndSettle();
    expect(find.text('模型：Fixture 13'), findsOneWidget);
    // A different connection cannot inherit this browsing snapshot.
    view = const ReadListView(value: null, readOnly: true, status: ReadListStatus.updating);
    scope = Object();
    container.invalidate(modelSelectionScopeProvider);
    container.invalidate(modelListViewProvider);
    await tester.pumpAndSettle();
    expect(find.byType(CustomScrollView), findsNothing);
    expect(tester.takeException(), isNull);
  }, skip: !AppInfo.studioLocalRuntime);
}
