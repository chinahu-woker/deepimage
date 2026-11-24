// The settings hub's overview card on a phone without the on-device runtime
// that works through a remote host: nothing here to sign in to, so the card
// shows the host instead of 「登录 DeepSeek 账号 / 或填写 API Key」.
//
//   flutter test --update-goldens test/settings/settings_overview_remote_test.dart

import 'package:dsh_app/remote/secret_store.dart';
import 'package:dsh_app/runtime/runtime_bridge.dart';
import 'package:dsh_app/runtime/runtime_state.dart';
import 'package:dsh_app/state/account_state.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/connection_state.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/state/settings_state.dart';
import 'package:dsh_app/ui/remote/remote_screen.dart';
import 'package:dsh_app/ui/remote/host_switcher.dart';
import 'package:dsh_app/ui/remote/host_key_dialog.dart';
import 'package:dsh_app/ui/settings/interface_page.dart';
import 'package:dsh_app/ui/settings/index/spots.dart';
import 'package:dsh_app/ui/web/local_web_screen.dart';
import 'package:dsh_app/ui/onboarding/local_install.dart';
import 'package:dsh_app/state/quick_panel_state.dart';
import 'package:dsh_app/ui/shell/drawer/drawer_destination.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:dsh_app/ui/engine/engine_screen.dart';
import 'package:dsh_app/ui/settings/settings_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

import '../account/support.dart' show FixedAccount;
import '../phone/support.dart' show FixedActiveHost, FixedHosts;
import '../shell/golden_harness.dart';

const _bundled = 'r5-dsh0.2.1-rc.2-node24.22.1-ubuntu24.04.5-b3f6c96ee2f2';
const _missing = RuntimeStatus(phase: RuntimePhase.notInstalled, bundledVersion: _bundled, abi: 'arm64-v8a');
const _lab = HostRef.ssh('lab');

List<Override> _overrides({
  RuntimeStatus runtime = _missing,
  HostRef host = _lab,
  HostLinkPhase link = HostLinkPhase.connected,
  AppSettings settings = const AppSettings(loaded: true),
}) => [
  localRuntimeProvider.overrideWith(() => FakeRuntime(LocalRuntimeState(loaded: true, status: runtime))),
  settingsProvider.overrideWith(() => FakeSettings(settings)),
  accountProvider.overrideWith(() => FixedAccount(const AccountState(phase: AccountPhase.signedOut))),
  activeHostProvider.overrideWith(() => FixedActiveHost(host)),
  hostsProvider.overrideWith(FixedHosts.new),
  hostLinkStatusProvider.overrideWith((ref, host) => Stream.value(HostLinkStatus(link))),
  // The whole hub opens the host's connection: no network, no keystore.
  networkKicksProvider.overrideWithValue(const Stream.empty()),
  secretStoreProvider.overrideWithValue(MemorySecretStore()),
];

Future<void> _pump(WidgetTester tester, List<Override> overrides) async {
  usePhoneSurface(tester);
  await tester.pumpWidget(
    goldenApp(
      home: const Scaffold(body: SettingsOverview()),
      brightness: Brightness.light,
      overrides: overrides,
    ),
  );
  await tester.pump();
  await tester.pump(const Duration(milliseconds: 100));
}

void main() {
  if (AppInfo.remoteOnly) {
    testWidgets('remote build does not present missing bundled runtime as a broken local engine', (tester) async {
      await _pump(
        tester,
        _overrides(
          runtime: const RuntimeStatus(phase: RuntimePhase.error, error: 'manifest: runtime/manifest.json'),
        ),
      );
      expect(find.text('实验室服务器'), findsOneWidget);
      expect(find.text('远程主机 · 已连接'), findsOneWidget);
      expect(find.textContaining('本机引擎'), findsNothing);
      expect(find.textContaining('出错'), findsNothing);
      await tester.tap(find.text('实验室服务器'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.byType(RemoteScreen), findsOneWidget);
      expect(find.text('切回本机'), findsNothing);
    });

    testWidgets('old engine links explain remote mode and offer computer connection', (tester) async {
      usePhoneSurface(tester);
      await tester.pumpWidget(
        goldenApp(home: const EngineScreen(), brightness: Brightness.light, overrides: _overrides()),
      );
      await tester.pump();
      expect(find.text('电脑远程模式'), findsWidgets);
      expect(find.textContaining('不包含手机本地引擎'), findsOneWidget);
      expect(find.text('连接电脑'), findsOneWidget);
      expect(find.textContaining('重置运行环境'), findsNothing);
      await tester.tap(find.text('连接电脑'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.byType(RemoteScreen), findsOneWidget);
    });
    testWidgets('host chooser lists computers and refuses switching to the absent phone engine', (tester) async {
      usePhoneSurface(tester);
      late WidgetRef ref;
      await tester.pumpWidget(
        goldenApp(
          home: Consumer(
            builder: (context, r, _) {
              ref = r;
              return Scaffold(body: HostSheet(onManage: () {}));
            },
          ),
          brightness: Brightness.light,
          overrides: _overrides(),
        ),
      );
      await tester.pump();
      expect(find.byKey(const ValueKey('host-row-local-local')), findsNothing);
      expect(find.text('实验室服务器'), findsOneWidget);
      expect(await activateHost(tester.element(find.byType(HostSheet)), ref, HostRef.local), isFalse);
      expect(ref.read(activeHostProvider), _lab);
    });

    testWidgets('remote interface has no web mode or web-launch controls', (tester) async {
      usePhoneSurface(tester);
      await tester.pumpWidget(
        goldenApp(home: const InterfacePage(), brightness: Brightness.light, overrides: _overrides()),
      );
      await tester.pump();
      expect(find.byKey(const ValueKey('ui-mode-web')), findsNothing);
      expect(find.byKey(const ValueKey('ui-mode-native')), findsNothing);
      expect(SettingsIndex.spots, isNot(contains(Spots.openWeb)));
      expect(SettingsIndex.spots, isNot(contains(Spots.uiMode)));
    });

    testWidgets('old local web and installer routes offer a computer connection without starting runtime', (
      tester,
    ) async {
      usePhoneSurface(tester);
      for (final page in <Widget>[const LocalWebScreen(), const LocalInstallPage(useWhenDone: true)]) {
        await tester.pumpWidget(goldenApp(home: page, brightness: Brightness.light, overrides: _overrides()));
        await tester.pump();
        expect(find.text('电脑远程模式'), findsWidgets);
        expect(find.text('连接电脑'), findsOneWidget);
        expect(find.textContaining('启动失败'), findsNothing);
      }
    });

    test('saved quick panel shortcuts cannot reopen local engine or DSH web', () async {
      SharedPreferences.setMockInitialValues({
        QuickPanelController.itemsKey: ['web', 'engine', 'remote', 'settings'],
      });
      final c = ProviderContainer();
      addTearDown(c.dispose);
      c.read(quickPanelProvider);
      for (var i = 0; i < 10; i++) {
        await Future<void>.delayed(Duration.zero);
      }
      expect(c.read(quickPanelProvider).items, [DrawerDestination.remote, DrawerDestination.settings]);
      expect(QuickPanelPrefs.defaultItems, contains(DrawerDestination.remote));
      expect(QuickPanelPrefs.destinations, isNot(contains(DrawerDestination.web)));
      expect(QuickPanelPrefs.destinations, isNot(contains(DrawerDestination.engine)));
    });
    return;
  }

  testWidgets('no runtime, remote host: the card is the host', (tester) async {
    await _pump(tester, _overrides());
    expect(find.text('实验室服务器'), findsOneWidget);
    expect(find.text('远程主机 · 已连接'), findsOneWidget);
    expect(find.text('登录 DeepSeek 账号'), findsNothing);
    expect(find.text('或填写 API Key'), findsNothing);
    expect(find.bySemanticsLabel('远程主机：实验室服务器，已连接'), findsOneWidget);
    // The engine line stays: it is where the runtime gets installed.
    expect(find.text('本机引擎 · 未安装'), findsOneWidget);

    await tester.tap(find.text('实验室服务器'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 600));
    expect(find.byType(RemoteScreen), findsOneWidget);
  });

  testWidgets('no runtime, remote host, API Key saved: still the host', (tester) async {
    await _pump(tester, _overrides(settings: const AppSettings(loaded: true, apiKey: 'sk-0123456789abcdef')));
    expect(find.text('实验室服务器'), findsOneWidget);
    expect(find.text('DeepSeek API Key'), findsNothing);
  });

  testWidgets('a link that failed reads as such', (tester) async {
    await _pump(tester, _overrides(link: HostLinkPhase.failed));
    expect(find.text('远程主机 · 连接失败'), findsOneWidget);
  });

  testWidgets('no runtime, still on 本机: sign-in as before', (tester) async {
    await _pump(tester, _overrides(host: HostRef.local));
    expect(find.text('登录 DeepSeek 账号'), findsOneWidget);
    expect(find.text('实验室服务器'), findsNothing);
  });

  testWidgets('runtime installed, remote host: sign-in as before', (tester) async {
    await _pump(tester, _overrides(runtime: runningStatus));
    expect(find.text('登录 DeepSeek 账号'), findsOneWidget);
    expect(find.text('实验室服务器'), findsNothing);
  });

  goldenBoth('settings_remote_only', () => const SettingsScreen(), overrides: _overrides);
}
