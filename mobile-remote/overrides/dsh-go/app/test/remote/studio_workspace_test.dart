import 'dart:async';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/remote/relay/dsh_remote_backend.dart';
import 'package:dsh_app/remote/secret_store.dart';
import 'package:dsh_app/runtime/runtime_state.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/connection_state.dart';
import 'package:dsh_app/state/draft_store.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/state/models_state.dart';
import 'package:dsh_app/state/providers_state.dart';
import 'package:dsh_app/state/read_list_cache.dart';
import 'package:dsh_app/state/sessions_state.dart';
import 'package:dsh_app/state/studio_account_state.dart';
import 'package:dsh_app/ui/chat/model_sheet.dart';
import 'package:dsh_app/ui/common/do_page_loading.dart';
import 'package:dsh_app/ui/remote/deepoperation_login_sheet.dart';
import 'package:dsh_app/ui/remote/remote_screen.dart';
import 'package:dsh_app/ui/shell/home_shell.dart';
import 'package:dsh_app/ui/shell/root_gate.dart';
import 'package:dsh_app/ui/studio/studio_relay_config.dart';
import 'package:dsh_app/ui/studio/studio_model.dart';
import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../shell/golden_harness.dart';
import '../plugins/support/fake_plugin_host.dart';
import 'support/fake_relay.dart';

class _OfflineComputer extends RemoteConnectionController {
  _OfflineComputer(super.host);

  @override
  Future<HostConnection?> build() async => null;
}

Finder _switchTo(String mode) => find.byTooltip(appL10n.studioSwitchMode(mode));

Future<void> _finishSwitch(WidgetTester tester) async {
  for (var i = 0; i < 7; i++) {
    await tester.pump(const Duration(milliseconds: 150));
  }
}

class _ExpiredOnStartup extends FakeRelayBackend {
  _ExpiredOnStartup() : super(user: sampleRelayUser);

  @override
  Future<List<RelayHost>> listHosts({bool refresh = false}) async {
    user = null;
    throw const HostLinkError(HostLinkErrorKind.notLoggedIn, 'session expired');
  }
}

class _DelayedRelayAccount extends RelayAccountController {
  _DelayedRelayAccount(this.result);
  final Future<RelayAccountState> result;

  @override
  Future<RelayAccountState> build() => result;
}

class _DirectAccountFixture extends StudioAccountController {
  @override
  Future<StudioAccount?> build() async => StudioAccount('newapi:${studioNewApiOrigin.origin}:41', 'fixture-cookie');

  @override
  Future<bool> syncModels({bool automatic = false}) async => true;
}

class _WorkspaceCheck extends Notifier<Future<bool>> {
  @override
  Future<bool> build() async => true;
  Completer<bool> recheck() {
    final next = Completer<bool>();
    state = next.future;
    return next;
  }
}

final _workspaceCheckProvider = NotifierProvider<_WorkspaceCheck, Future<bool>>(_WorkspaceCheck.new);

void main() {
  setUp(() {
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger.setMockMethodCallHandler(
      const MethodChannel('dsh/runtime'),
      (call) async {
        if (call.method == 'selectAccountWorkspace') return null;
        return null;
      },
    );
  });
  tearDown(
    () => TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger.setMockMethodCallHandler(
      const MethodChannel('dsh/runtime'),
      null,
    ),
  );

  testWidgets('direct NewAPI login opens the phone chat while Relay is unavailable', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const RootGate(),
        brightness: Brightness.light,
        overrides: [
          secretStoreProvider.overrideWithValue(MemorySecretStore()),
          relayBackendProvider.overrideWithValue(FakeRelayBackend(available: false)),
          studioAccountProvider.overrideWith(_DirectAccountFixture.new),
          localRuntimeProvider.overrideWith(
            () => FakeRuntime(const LocalRuntimeState(loaded: true, status: runningStatus)),
          ),
        ],
      ),
    );
    await _finishSwitch(tester);
    expect(find.byType(HomeShell), findsOneWidget);
    expect(find.byType(DeepOperationLoginPage), findsNothing);
  }, skip: !studioDirectAccountEnabled);

  testWidgets('a pending computer switch can be cancelled and a paired switch keeps the chat shell', (tester) async {
    const computer = HostRef.relay('mac');
    SharedPreferences.setMockInitialValues({ActiveHostController.prefsKey: computer.encode()});
    usePhoneSurface(tester);
    final gate = Completer<RelayAccountState>();
    final store = MemorySecretStore();
    final carrier = FakePluginCarrier();
    carrier.handlers['session/list'] = (_) => {'items': <Object?>[]};
    final client = DshClient.withCarrier(carrier);
    addTearDown(client.close);
    await tester.pumpWidget(
      goldenApp(
        home: const RootGate(),
        brightness: Brightness.light,
        overrides: [
          secretStoreProvider.overrideWithValue(store),
          relayBackendProvider.overrideWithValue(DshRemoteRelayBackend(secrets: store, serverUrl: defaultRelayServer)),
          relayAccountProvider.overrideWith(() => _DelayedRelayAccount(gate.future)),
          activeConnectionProvider.overrideWithValue(AsyncData(HostConnection(client: client, isLocal: true))),
          studioRelayReadyProvider.overrideWithValue(true),
          remoteConnectionProvider.overrideWith2(_OfflineComputer.new),
          studioAccountProvider.overrideWith(_DirectAccountFixture.new),
          localRuntimeProvider.overrideWith(
            () => FakeRuntime(const LocalRuntimeState(loaded: true, status: runningStatus)),
          ),
        ],
      ),
    );
    await _finishSwitch(tester);
    final home = find.byType(HomeShell);
    final shell = tester.state(home);
    final container = ProviderScope.containerOf(tester.element(home));
    await tester.tap(_switchTo(appL10n.deepOperationConnectComputer));
    await tester.pump();
    expect(find.byType(RemoteScreen), findsNothing);
    expect(tester.state(home), same(shell));
    expect(_switchTo(appL10n.deepOperationConnectComputer).hitTestable(), findsOneWidget);
    await tester.tap(find.byTooltip(appL10n.commonCancel));
    final owner = container.read(studioAccountProvider).requireValue!.identity;
    gate.complete(
      RelayAccountState(
        available: true,
        user: RelayUser(id: '41', displayName: 'fixture', accountIdentity: owner),
        hosts: sampleRelayHosts,
      ),
    );
    await _finishSwitch(tester);
    expect(container.read(activeHostProvider), HostRef.local);
    await tester.tap(_switchTo(appL10n.deepOperationConnectComputer));
    await _finishSwitch(tester);
    expect(container.read(activeHostProvider), computer);
    expect(find.byType(RemoteScreen), findsNothing);
    expect(tester.state(home), same(shell));
    await tester.tap(_switchTo(appL10n.studioChat));
    await _finishSwitch(tester);
    expect(container.read(activeHostProvider), HostRef.local);
    expect(tester.state(home), same(shell));
  }, skip: !studioDirectAccountEnabled);

  testWidgets('workspace access reload keeps the existing shell and removes its full-screen stage on completion', (
    tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    final carrier = FakePluginCarrier();
    carrier.handlers['session/list'] = (_) => {'items': <Object?>[]};
    final client = DshClient.withCarrier(carrier);
    addTearDown(client.close);
    await tester.pumpWidget(
      goldenApp(
        home: const RootGate(),
        brightness: Brightness.light,
        overrides: [
          secretStoreProvider.overrideWithValue(MemorySecretStore()),
          studioAccountProvider.overrideWith(_DirectAccountFixture.new),
          studioWorkspaceAccessProvider.overrideWith((ref) => ref.watch(_workspaceCheckProvider)),
          activeConnectionProvider.overrideWithValue(AsyncData(HostConnection(client: client, isLocal: true))),
          studioRelayReadyProvider.overrideWithValue(true),
          localRuntimeProvider.overrideWith(
            () => FakeRuntime(const LocalRuntimeState(loaded: true, status: runningStatus)),
          ),
        ],
      ),
    );
    await _finishSwitch(tester);
    final shell = find.byType(HomeShell);
    final state = tester.state(shell);
    final container = ProviderScope.containerOf(tester.element(shell));
    final check = container.read(_workspaceCheckProvider.notifier).recheck();
    await _finishSwitch(tester);
    expect(find.byType(DoFullScreenLoading), findsOneWidget);
    expect(tester.state(shell), same(state));
    check.complete(true);
    await _finishSwitch(tester);
    expect(find.byType(DoFullScreenLoading), findsNothing);
    expect(tester.state(shell), same(state));
    expect(tester.takeException(), isNull);
  }, skip: !studioDirectAccountEnabled);

  test('Studio Relay refuses cleartext off-device', () {
    expect(DshRemoteRelayBackend.normalizeServer('https://relay.example'), 'https://relay.example');
    expect(() => DshRemoteRelayBackend.normalizeServer('http://192.168.1.5:8080'), throwsA(isA<HostLinkError>()));
    expect(AppInfo.allowsServiceTransport(Uri.parse('http://10.0.0.5/v1')), isFalse);
  }, skip: !AppInfo.studioLocalRuntime);

  testWidgets('a rejected restored session opens the full login page on startup', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const RootGate(),
        brightness: Brightness.light,
        overrides: [relayBackendProvider.overrideWithValue(_ExpiredOnStartup())],
      ),
    );
    await _finishSwitch(tester);
    expect(find.byType(DeepOperationLoginPage), findsOneWidget);
    expect(find.text(appL10n.remoteErrRelaySignInExpired), findsOneWidget);
    expect(find.byType(HomeShell), findsNothing);
  }, skip: !AppInfo.studioLocalRuntime || studioDirectAccountEnabled);

  testWidgets('foreground network failure keeps the session and expiry returns to root login', (tester) async {
    SharedPreferences.setMockInitialValues({});
    final relay = FakeRelayBackend(user: sampleRelayUser);
    final kicks = StreamController<void>.broadcast();
    addTearDown(kicks.close);
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const RootGate(),
        brightness: Brightness.light,
        overrides: [
          secretStoreProvider.overrideWithValue(MemorySecretStore()),
          relayBackendProvider.overrideWithValue(relay),
          networkKicksProvider.overrideWithValue(kicks.stream),
          localRuntimeProvider.overrideWith(
            () => FakeRuntime(const LocalRuntimeState(loaded: true, status: runningStatus)),
          ),
        ],
      ),
    );
    await _finishSwitch(tester);
    final home = find.byType(HomeShell);
    expect(home, findsOneWidget);
    final context = tester.element(home);
    final container = ProviderScope.containerOf(context);
    relay.listError = const HostLinkError(HostLinkErrorKind.unreachable, 'offline', retryable: true);
    kicks.add(null);
    await _finishSwitch(tester);
    expect(container.read(relayAccountProvider).value?.signedIn, isTrue);
    expect(home, findsOneWidget);

    unawaited(Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const Text('test page'))));
    await _finishSwitch(tester);
    relay.user = null;
    relay.listError = const HostLinkError(HostLinkErrorKind.notLoggedIn, 'revoked');
    kicks.add(null);
    await _finishSwitch(tester);
    expect(find.text('test page'), findsNothing);
    expect(find.byType(DeepOperationLoginPage), findsOneWidget);
    expect(find.text(appL10n.remoteErrRelaySignInExpired), findsOneWidget);
    expect(home, findsNothing);
    expect(Navigator.of(tester.element(find.byType(DeepOperationLoginPage))).canPop(), isFalse);
  }, skip: !AppInfo.studioLocalRuntime || studioDirectAccountEnabled);

  testWidgets('the empty phone model picker opens NewAPI authorization', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    const catalog = ModelCatalog(
      defaultSelection: ModelSelection(provider: 'deepseek-official', model: 'deepseek-flash'),
      routableProviders: [],
      groups: [],
      failures: [],
    );
    await tester.pumpWidget(
      goldenApp(
        home: Scaffold(
          body: Center(child: ModelChip(selection: null, onSelected: (_) {})),
        ),
        brightness: Brightness.light,
        overrides: [
          activeConnectionProvider.overrideWithValue(const AsyncData(null)),
          modelCatalogProvider.overrideWith((_) async => catalog),
          modelListViewProvider.overrideWithValue(
            const ReadListView<ModelCatalog>(value: catalog, readOnly: false, status: ReadListStatus.current),
          ),
          studioRelayReadyProvider.overrideWithValue(false),
        ],
      ),
    );
    await _finishSwitch(tester);
    expect(find.text(appL10n.viewModelSelect), findsOneWidget);

    await tester.tap(find.text(appL10n.viewModelSelect));
    await _finishSwitch(tester);
    expect(find.text(appL10n.studioModelAuthorizationNeeded), findsOneWidget);
    expect(find.text(appL10n.viewModelEnterKey), findsNothing);
    expect(find.text(appL10n.viewModelAddProvider), findsNothing);

    await tester.tap(find.text(appL10n.studioAuthorizeModel));
    await _finishSwitch(tester);
    expect(find.byType(DeepOperationLoginPage), findsOneWidget);
    expect(find.byType(DeepOperationLoginForm), findsOneWidget);
    expect(find.text(appL10n.viewModelNone), findsNothing);
  }, skip: !AppInfo.studioLocalRuntime || studioDirectAccountEnabled);

  testWidgets('phone model picker waits for automatic sync and fills without reopening', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    const empty = ModelCatalog(defaultSelection: null, routableProviders: [], groups: [], failures: []);
    var catalog = empty;
    await tester.pumpWidget(
      goldenApp(
        home: Scaffold(
          body: Center(child: ModelChip(selection: null, onSelected: (_) {})),
        ),
        brightness: Brightness.light,
        overrides: [
          activeConnectionProvider.overrideWithValue(const AsyncData(null)),
          secretStoreProvider.overrideWithValue(MemorySecretStore()),
          studioAccountProvider.overrideWith(_DirectAccountFixture.new),
          modelCatalogProvider.overrideWith((_) async => catalog),
          modelListViewProvider.overrideWith(
            (_) => ReadListView(value: catalog, readOnly: false, status: ReadListStatus.current),
          ),
        ],
      ),
    );
    await _finishSwitch(tester);
    final scope = ProviderScope.containerOf(tester.element(find.byType(ModelChip)));
    await tester.runAsync(() => scope.read(studioAccountProvider.future));
    await _finishSwitch(tester);
    await tester.tap(find.text(appL10n.viewModelSelect));
    await _finishSwitch(tester);
    expect(find.text(appL10n.studioSyncModelsProgress), findsOneWidget);
    expect(find.text(appL10n.viewModelNone), findsNothing);
    expect(find.text(appL10n.commonRetry), findsNothing);

    scope.read(studioModelSyncProvider.notifier).fail(serverUnavailable: true);
    await _finishSwitch(tester);
    expect(find.text(appL10n.studioModelServerFault), findsOneWidget);
    expect(find.text(appL10n.studioModelRetrying), findsOneWidget);
    scope.read(studioModelSyncProvider.notifier).start();
    await _finishSwitch(tester);
    expect(find.text(appL10n.studioModelServerFault), findsOneWidget);

    scope.read(studioModelSyncProvider.notifier).fail();
    await _finishSwitch(tester);
    expect(find.text(appL10n.commonRetry), findsOneWidget);

    scope.read(studioModelSyncProvider.notifier).start();
    await _finishSwitch(tester);
    expect(find.text(appL10n.studioSyncModelsProgress), findsOneWidget);
    catalog = const ModelCatalog(
      defaultSelection: null,
      routableProviders: [],
      groups: [
        ProviderGroup('newapi', 'NewAPI', [ModelInfo(provider: 'newapi', id: 'fixture-chat', name: 'Fixture Chat')]),
      ],
      failures: [],
    );
    scope.invalidate(modelListViewProvider);
    await _finishSwitch(tester);
    expect(find.text('Fixture Chat'), findsOneWidget);
    expect(find.text(appL10n.studioSyncModelsProgress), findsNothing);
    scope.read(studioModelSyncProvider.notifier).fail(serverUnavailable: true);
    await _finishSwitch(tester);
    expect(find.text('Fixture Chat'), findsOneWidget);
    expect(find.text(appL10n.studioModelServerRetrying), findsOneWidget);
    scope.read(studioModelSyncProvider.notifier).complete(changed: false);
    await _finishSwitch(tester);
    expect(find.text(appL10n.studioModelServerRetrying), findsNothing);
  }, skip: !studioDirectAccountEnabled);

  test('a live phone model stays available when its settings request times out', () async {
    const route = 'deepoperation-relay';
    const modelId = 'fixture-chat';
    const catalog = ModelCatalog(
      defaultSelection: ModelSelection(provider: route, model: modelId),
      routableProviders: [route],
      groups: [
        ProviderGroup(route, 'Model service', [ModelInfo(provider: route, id: modelId, name: 'Fixture Chat')]),
      ],
      failures: [],
    );
    const offline = DshTransportException('Fixture timed out');
    final container = ProviderContainer(
      overrides: [
        studioLoginModelProvider.overrideWithValue(
          const AsyncData(StudioModelSettings(key: 'fixture', model: modelId)),
        ),
        studioEngineModelSetupProvider.overrideWithValue(AsyncError(offline, StackTrace.empty)),
        customProvidersProvider.overrideWithValue(AsyncError(offline, StackTrace.empty)),
        modelListViewProvider.overrideWithValue(
          const ReadListView(value: catalog, readOnly: false, status: ReadListStatus.current),
        ),
      ],
    );
    addTearDown(container.dispose);
    await container.read(studioLoginModelFutureProvider.future);
    expect(container.read(studioRelayReadyProvider), isTrue);
    container.read(studioModelSyncProvider.notifier).complete(changed: true);
    expect(container.read(studioRelayReadyProvider), isFalse);
  }, skip: !studioDirectAccountEnabled);

  test('phone and computer selections survive a restart independently', () async {
    const computer = HostRef.relay('mac');
    SharedPreferences.setMockInitialValues({ActiveHostController.prefsKey: computer.encode()});
    ProviderContainer start() =>
        ProviderContainer(overrides: [relayBackendProvider.overrideWithValue(FakeRelayBackend(user: sampleRelayUser))]);
    final first = start();
    await first.read(relayAccountProvider.future);
    final hosts = first.read(activeHostProvider.notifier);
    await hosts.ready;
    final sessions = first.read(currentSessionProvider.notifier);
    sessions.select('phone-session');
    hosts.select(computer);
    sessions.select('computer-session');
    await Future<void>.delayed(Duration.zero);
    first.dispose();

    final second = start();
    addTearDown(second.dispose);
    await second.read(relayAccountProvider.future);
    final restoredHosts = second.read(activeHostProvider.notifier);
    await restoredHosts.ready;
    second.read(currentSessionProvider);
    await Future<void>.delayed(Duration.zero);
    expect(second.read(currentSessionProvider), 'phone-session');
    restoredHosts.showStudioComputer(true);
    await Future<void>.delayed(Duration.zero);
    expect(second.read(currentSessionProvider), 'computer-session');
    restoredHosts.showStudioComputer(false);
    expect(second.read(currentSessionProvider), 'phone-session');
  }, skip: !AppInfo.studioLocalRuntime || studioDirectAccountEnabled);

  testWidgets('phone and a paired computer use one chat shell and separate new-chat drafts', (tester) async {
    const computer = HostRef.relay('mac');
    SharedPreferences.setMockInitialValues({ActiveHostController.prefsKey: computer.encode()});
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const RootGate(),
        brightness: Brightness.light,
        animations: true,
        overrides: [
          secretStoreProvider.overrideWithValue(MemorySecretStore()),
          remoteConnectionProvider.overrideWith2(_OfflineComputer.new),
          relayBackendProvider.overrideWithValue(FakeRelayBackend(user: sampleRelayUser)),
          localRuntimeProvider.overrideWith(
            () => FakeRuntime(const LocalRuntimeState(loaded: true, status: runningStatus)),
          ),
        ],
      ),
    );
    await _finishSwitch(tester);
    final home = find.byType(HomeShell);
    final shellState = tester.state(home);
    final container = ProviderScope.containerOf(tester.element(home));
    expect(container.read(activeHostProvider), HostRef.local);
    final composer = find.byType(EditableText).hitTestable();
    await tester.enterText(composer, 'phone draft');

    // Reverse before the first transition settles. The fly-in must keep the
    // toolbar interactive and the editor attached to its device's draft.
    await tester.tap(_switchTo(appL10n.deepOperationConnectComputer));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 48));
    expect(_switchTo(appL10n.studioChat).hitTestable(), findsOneWidget);
    await tester.tap(_switchTo(appL10n.studioChat));
    await _finishSwitch(tester);
    expect(tester.state(home), same(shellState));
    expect(tester.widget<EditableText>(composer).controller.text, 'phone draft');

    await tester.tap(_switchTo(appL10n.deepOperationConnectComputer));
    await _finishSwitch(tester);
    expect(container.read(activeHostProvider), computer);
    expect(find.byType(RemoteScreen), findsNothing);
    expect(tester.state(home), same(shellState));
    expect(
      container
          .read(draftStoreProvider)
          .drafts[chatDraftKey(HostRef.local, null, account: container.read(studioAccountScopeProvider))]
          ?.text,
      'phone draft',
    );
    expect(tester.widget<EditableText>(composer).controller.text, isEmpty);

    await tester.enterText(composer, 'computer draft');
    await tester.tap(_switchTo(appL10n.studioChat));
    await _finishSwitch(tester);
    expect(container.read(activeHostProvider), HostRef.local);
    expect(tester.state(home), same(shellState));
    expect(tester.widget<EditableText>(composer).controller.text, 'phone draft');
    expect(
      container
          .read(draftStoreProvider)
          .drafts[chatDraftKey(computer, null, account: container.read(studioAccountScopeProvider))]
          ?.text,
      'computer draft',
    );
    expect((await SharedPreferences.getInstance()).getString(ActiveHostController.prefsKey), computer.encode());
  }, skip: !AppInfo.studioLocalRuntime || studioDirectAccountEnabled);

  testWidgets('an unpaired computer opens pairing and Back returns to the phone chat', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const RootGate(),
        brightness: Brightness.light,
        overrides: [
          secretStoreProvider.overrideWithValue(MemorySecretStore()),
          relayBackendProvider.overrideWithValue(FakeRelayBackend(user: sampleRelayUser, hosts: const <RelayHost>[])),
          localRuntimeProvider.overrideWith(
            () => FakeRuntime(const LocalRuntimeState(loaded: true, status: runningStatus)),
          ),
        ],
      ),
    );
    await _finishSwitch(tester);
    await tester.tap(_switchTo(appL10n.deepOperationConnectComputer));
    await _finishSwitch(tester);
    expect(find.byType(RemoteScreen), findsOneWidget);
    expect(find.text(appL10n.deepOperationPairPhone), findsOneWidget);
    await tester.tap(find.byTooltip(appL10n.commonBack));
    await _finishSwitch(tester);
    expect(find.byType(RemoteScreen), findsNothing);
    expect(find.byType(HomeShell), findsOneWidget);
  }, skip: !AppInfo.studioLocalRuntime || studioDirectAccountEnabled);
}
