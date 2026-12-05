import 'dart:async';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/remote/relay/dsh_remote_backend.dart';
import 'package:dsh_app/remote/secret_store.dart';
import 'package:dsh_app/runtime/runtime_state.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/connection_state.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/ui/fx/waves/distortion_wave.dart';
import 'package:dsh_app/ui/onboarding/local_install.dart';
import 'package:dsh_app/ui/remote/deepoperation_login_sheet.dart';
import 'package:dsh_app/ui/remote/deepoperation_pair_page.dart';
import 'package:dsh_app/ui/remote/remote_screen.dart';
import 'package:dsh_app/ui/shell/page_frame.dart';
import 'package:dsh_app/ui/shell/root_gate.dart';
import 'package:dsh_app/ui/theme/app_icons.dart';
import 'package:dsh_remote/dsh_remote.dart' as remote;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../onboarding/local_optional_support.dart' show missingStatus;
import '../shell/golden_harness.dart';
import 'support/fake_relay.dart';

Finder _switchTo(String mode) {
  final label = appL10n.studioSwitchMode(mode);
  return find.byWidgetPredicate((widget) => widget is GlassIconButton && widget.tooltip == label);
}

void main() {
  testWidgets('one New API sign-in with verification enables the first cloud reply', (tester) async {
    SharedPreferences.setMockInitialValues({});
    final api = _CloudApi();
    final account = _CloudAccount(api);
    final backend = DshRemoteRelayBackend(secrets: MemorySecretStore(), account: account);
    addTearDown(backend.close);
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const RootGate(),
        brightness: Brightness.light,
        overrides: [
          relayBackendProvider.overrideWithValue(backend),
          secretStoreProvider.overrideWithValue(MemorySecretStore()),
        ],
      ),
    );
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).at(0), 'fixture-user');
    await tester.enterText(find.byType(TextField).at(1), 'fixture-password');
    expect(tester.widget<FilledButton>(find.widgetWithText(FilledButton, appL10n.commonSignIn)).onPressed, isNull);
    expect(api.cloudAuthorizations, isEmpty);
    await tester.tap(find.byType(Checkbox));
    await tester.pump();
    await tester.tap(find.widgetWithText(FilledButton, appL10n.commonSignIn));
    await tester.pump();
    expect(find.byType(DeepOperationLoginForm), findsOneWidget);
    api.login.complete({'requireVerification': true, 'challengeId': 'fixture-challenge'});
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).at(1), '123456');
    await tester.tap(find.widgetWithText(FilledButton, appL10n.commonSignIn));
    await tester.pumpAndSettle();
    expect(api.cloudAuthorizations, [true, true]);
    expect(account.registrations, 1);
    expect(find.byType(DeepOperationLoginForm), findsNothing);

    await tester.enterText(find.byType(TextField), 'test prompt');
    await tester.tap(find.byTooltip(appL10n.studioSend));
    await tester.pumpAndSettle();
    expect(find.text('test reply'), findsOneWidget);
    expect(api.prompts, ['test prompt']);
  }, skip: !AppInfo.remoteOnly);

  testWidgets('login gates both modes and a signed-in phone can open computer pairing', (tester) async {
    SharedPreferences.setMockInitialValues({});
    final relay = FakeRelayBackend(hosts: []);
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const RootGate(),
        brightness: Brightness.light,
        overrides: [relayBackendProvider.overrideWithValue(relay)],
      ),
    );
    await tester.pumpAndSettle();
    expect(find.byType(DeepOperationLoginForm), findsOneWidget);
    expect(_switchTo(appL10n.deepOperationConnectComputer), findsNothing);

    final container = ProviderScope.containerOf(tester.element(find.byType(RootGate)));
    relay.user = sampleRelayUser;
    container.invalidate(relayAccountProvider);
    await tester.pumpAndSettle();
    expect(find.byType(DeepOperationLoginForm), findsNothing);
    expect(find.byType(NavigationBar), findsNothing);
    expect(find.byType(RemoteScreen), findsNothing);
    final computer = _switchTo(appL10n.deepOperationConnectComputer);
    expect(tester.widget<GlassIconButton>(computer).icon, AppIcons.chat);
    expect(tester.getTopRight(computer).dx, greaterThan(340));
    expect(tester.getTopRight(computer).dy, lessThan(100));
    await tester.enterText(find.byType(TextField), 'saved chat draft');

    await tester.tap(computer);
    await tester.pump();
    final wave = tester.widget<DistortionWave>(find.byType(DistortionWave));
    expect(wave.isRevealed, isTrue);
    expect(wave.source!.right, greaterThan(340));
    expect(wave.style.type, DistortionWaveType.center);
    await tester.pumpAndSettle();
    expect(find.byType(RemoteScreen), findsOneWidget);
    final phone = _switchTo(appL10n.studioChat);
    expect(tester.widget<GlassIconButton>(phone).icon, AppIcons.computer);
    await tester.ensureVisible(find.text(appL10n.deepOperationPairPhone));
    await tester.tap(find.text(appL10n.deepOperationPairPhone));
    await tester.pumpAndSettle();
    expect(find.byType(DeepOperationPairPage), findsOneWidget);
    await tester.tap(find.byType(BackButton));
    await tester.pumpAndSettle();
    expect(find.byType(RemoteScreen), findsOneWidget);

    await tester.tap(find.byTooltip(appL10n.commonBack));
    await tester.pump();
    final returnWave = tester.widget<DistortionWave>(find.byType(DistortionWave));
    expect(returnWave.isRevealed, isFalse);
    expect(returnWave.source!.center.dx, lessThan(60));
    await tester.pumpAndSettle();
    expect(find.byType(RemoteScreen), findsNothing);
    expect(find.text('saved chat draft'), findsOneWidget);

    await tester.tap(computer);
    await tester.pumpAndSettle();
    await tester.tap(phone);
    await tester.pumpAndSettle();
    expect(find.text('saved chat draft'), findsOneWidget);

    await container.read(relayAccountProvider.notifier).logout();
    await tester.pumpAndSettle();
    expect(find.byType(DeepOperationLoginForm), findsOneWidget);
    expect(_switchTo(appL10n.deepOperationConnectComputer), findsNothing);
  }, skip: !AppInfo.remoteOnly);

  for (final expired in [true, false]) {
    testWidgets(
      expired
          ? 'expired grant opens a stable account recovery page'
          : 'network recovery reconnects the selected computer without another tap',
      (tester) async {
        const host = HostRef.relay('mac', name: 'paired');
        SharedPreferences.setMockInitialValues({
          ActiveHostController.prefsKey: host.encode(),
          RemoteAutoConnectController.prefsKey: false,
        });
        final kicks = StreamController<void>.broadcast();
        addTearDown(kicks.close);
        final relay = FakeRelayBackend(user: sampleRelayUser);
        relay.connectErrors.add(
          expired
              ? const HostLinkError(HostLinkErrorKind.notLoggedIn, 'expired')
              : const HostLinkError(HostLinkErrorKind.unreachable, 'offline', retryable: true),
        );
        usePhoneSurface(tester);
        await tester.pumpWidget(
          goldenApp(
            home: const RootGate(home: Scaffold(body: Text('computer chat'))),
            brightness: Brightness.light,
            overrides: [
              secretStoreProvider.overrideWithValue(MemorySecretStore()),
              networkKicksProvider.overrideWithValue(kicks.stream),
              relayBackendProvider.overrideWithValue(relay),
              localRuntimeProvider.overrideWith(
                () => FakeRuntime(const LocalRuntimeState(loaded: true, status: missingStatus)),
              ),
            ],
          ),
        );
        for (var i = 0; i < 5; i++) {
          await tester.pump();
        }
        if (AppInfo.remoteOnly) {
          expect(relay.connected, isEmpty);
          await tester.tap(_switchTo(appL10n.deepOperationConnectComputer));
          for (var i = 0; i < 5; i++) {
            await tester.pump();
          }
        }
        expect(relay.connected, ['mac']);
        if (expired) {
          final container = ProviderScope.containerOf(tester.element(find.byType(RootGate)));
          expect(container.read(hostLinkProvider(host))!.status.phase, HostLinkPhase.failed);
          expect(container.read(hostLinkStatusProvider(host)).value?.phase, HostLinkPhase.failed);
          expect(find.byType(RemoteScreen), findsOneWidget);
          expect(find.text('expired'), findsWidgets);
          kicks.add(null);
          await tester.pump(const Duration(seconds: 5));
          expect(relay.connected, ['mac']);
          expect(find.byType(RemoteScreen), findsOneWidget);
          if (!AppInfo.remoteOnly) {
            await tester.tap(find.text(appL10n.phoneEngineInstallRuntime));
            await tester.pumpAndSettle();
            expect(find.byType(LocalInstallPage), findsOneWidget);
            expect(container.read(activeHostProvider), host);
          }
        } else {
          expect(find.text('computer chat'), findsOneWidget);
          kicks.add(null);
          await tester.pump();
          await tester.pump();
          expect(relay.connected, ['mac', 'mac']);
          expect(find.text('computer chat'), findsOneWidget);
        }
        await tester.pumpWidget(const SizedBox.shrink());
        await tester.pump();
      },
      skip: !AppInfo.deepOperationRelay,
    );
  }
}

class _CloudApi extends remote.RemoteServerApi {
  _CloudApi() : super(defaultRelayServer);

  final login = Completer<Map<String, Object?>>();
  final cloudAuthorizations = <bool>[];
  final prompts = <String>[];

  @override
  Future<Map<String, Object?>> newApiLogin(String username, String password, {bool forCloud = false}) {
    cloudAuthorizations.add(forCloud);
    return login.future;
  }

  @override
  Future<Map<String, Object?>> newApiVerify(String challengeId, String code, {bool forCloud = false}) async {
    expect((challengeId, code), ('fixture-challenge', '123456'));
    cloudAuthorizations.add(forCloud);
    return {'token': 'fixture-account-token', 'account': 'fixture-user'};
  }

  @override
  Future<String> cloudChat(List<Map<String, String>> messages, String accessToken) async {
    expect(accessToken, 'fixture-device-token');
    prompts.add(messages.single['content']!);
    return 'test reply';
  }
}

class _CloudAccount extends remote.RemoteAccount {
  _CloudAccount(this._api) : super(secrets: remote.MemorySecretStore(), serverUrl: defaultRelayServer);

  final _CloudApi _api;
  @override
  remote.RemoteServerApi get api => _api;
  remote.RemoteUser? _user;
  int registrations = 0;

  @override
  Future<remote.RemoteUser?> currentUser() async => _user;

  @override
  Future<List<remote.RemoteHost>> listHosts() async => [];

  @override
  Future<remote.RemoteUser> authorizeAccountToken(String token, String account) async {
    registrations++;
    return _user = remote.RemoteUser(account: account, deviceId: 'fixture-device', serverUrl: serverUrl);
  }

  @override
  Future<String> accessToken({bool forceRefresh = false}) async => 'fixture-device-token';
}
