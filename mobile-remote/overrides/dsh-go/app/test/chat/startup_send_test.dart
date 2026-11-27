import 'dart:async';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/runtime/runtime_bridge.dart';
import 'package:dsh_app/runtime/runtime_state.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/connection_state.dart';
import 'package:dsh_app/state/chat_state.dart';
import 'package:dsh_app/ui/common/do_page_loading.dart';
import 'package:dsh_app/state/sessions_state.dart';
import 'package:dsh_app/ui/shell/home_shell.dart';
import 'package:dsh_app/ui/shell/sessions_drawer.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/state/studio_engine_startup.dart';
import 'package:dsh_app/ui/chat/chat_screen.dart';
import 'package:dsh_app/ui/chat/composer.dart';
import 'package:dsh_app/ui/studio/studio_relay_config.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

import 'support/harness.dart';

class _Boot extends StudioEngineStartupController {
  @override
  StudioEngineStartup build() => StudioEngineStartup.starting;
  void ready() => state = StudioEngineStartup.ready;
  void stopped() => state = StudioEngineStartup.stopped;
  void failed() => state = StudioEngineStartup.failed;
}

class _Link extends Notifier<AsyncValue<HostConnection?>> {
  @override
  AsyncValue<HostConnection?> build() => const AsyncData(null);
  void ready() => state = AsyncData(fakeConnection);
  void pending() => state = const AsyncData(null);
  void fail() => state = AsyncError(StateError('connection unavailable'), StackTrace.empty);
}

final _link = NotifierProvider<_Link, AsyncValue<HostConnection?>>(_Link.new);

class _Runtime extends LocalRuntimeController {
  @override
  LocalRuntimeState build() =>
      const LocalRuntimeState(loaded: true, status: RuntimeStatus(phase: RuntimePhase.starting));
}

class _PendingSessions extends SessionsController {
  final pending = Completer<List<SessionSummary>>();
  @override
  Future<List<SessionSummary>> build() => pending.future;
}

void main() {
  testWidgets('phone initialization uses one full-screen stage and refresh keeps the opened page', (tester) async {
    usePhoneView(tester);
    final harness = ChatHarness(
      session: 'draft',
      connected: false,
      runtime: _Runtime.new,
      states: {'draft': const ChatState()},
    );
    await tester.pumpWidget(
      testApp(
        const ChatScreen(),
        overrides: [
          ...harness.overrides.skip(1),
          activeConnectionProvider.overrideWith((ref) => ref.watch(_link)),
          studioAccountScopeProvider.overrideWithValue('["https://fixture.test","owner"]'),
          studioEngineStartupProvider.overrideWith(_Boot.new),
          studioRelayReadyProvider.overrideWith((ref) => ref.watch(_link).value == null ? null : true),
        ],
      ),
    );
    await pumpFrames(tester);
    final screen = find.byType(ChatScreen);
    final state = tester.state(screen);
    expect(find.byType(DoFullScreenLoading), findsOneWidget);
    expect(tester.getSize(find.byType(DoFullScreenLoading)), const Size(390, 844));
    expect(find.byType(Composer).hitTestable(), findsNothing);
    final container = ProviderScope.containerOf(tester.element(screen));
    container.read(_link.notifier).ready();
    (container.read(studioEngineStartupProvider.notifier) as _Boot).ready();
    await pumpFrames(tester);
    expect(find.byType(DoFullScreenLoading), findsOneWidget);
    harness.controllers['draft']!.emit(const ChatState(loading: false));
    await pumpFrames(tester);
    expect(find.byType(DoFullScreenLoading), findsNothing);
    expect(tester.state(screen), same(state));
    container.read(_link.notifier).pending();
    await pumpFrames(tester);
    expect(find.byType(DoFullScreenLoading), findsNothing);
    expect(tester.state(screen), same(state));
    expect(tester.takeException(), isNull);
  }, skip: !AppInfo.studioLocalRuntime);

  for (final failure in ['stopped', 'failed', 'connection', 'follow ended']) {
    testWidgets('initial loading yields its recovery UI after $failure', (tester) async {
      usePhoneView(tester);
      final harness = ChatHarness(
        session: 'draft',
        connected: false,
        runtime: _Runtime.new,
        states: {'draft': const ChatState(loading: true, syncing: true)},
      );
      await tester.pumpWidget(
        testApp(
          const ChatScreen(),
          overrides: [
            ...harness.overrides.skip(1),
            activeConnectionProvider.overrideWith((ref) => ref.watch(_link)),
            studioAccountScopeProvider.overrideWithValue('["https://fixture.test","owner"]'),
            studioEngineStartupProvider.overrideWith(_Boot.new),
            studioRelayReadyProvider.overrideWithValue(null),
          ],
        ),
      );
      await pumpFrames(tester);
      expect(find.byType(DoFullScreenLoading), findsOneWidget);
      final container = ProviderScope.containerOf(tester.element(find.byType(ChatScreen)));
      switch (failure) {
        case 'stopped':
          (container.read(studioEngineStartupProvider.notifier) as _Boot).stopped();
        case 'failed':
          (container.read(studioEngineStartupProvider.notifier) as _Boot).failed();
        case 'connection':
          container.read(_link.notifier).fail();
        case 'follow ended':
          harness.controllers['draft']!.emit(const ChatState(loading: false, syncing: true, streamLost: true));
      }
      await pumpFrames(tester);
      expect(find.byType(DoFullScreenLoading), findsNothing);
      expect(find.byType(Composer).hitTestable(), findsOneWidget);
      expect(tester.takeException(), isNull);
    }, skip: !AppInfo.studioLocalRuntime);
  }

  testWidgets('wide HomeShell uses a single screen-sized stage over its loading sidebar', (tester) async {
    usePhoneView(tester);
    tester.view.physicalSize = const Size(3200, 1800);
    final harness = ChatHarness(
      session: 'draft',
      connected: false,
      runtime: _Runtime.new,
      states: {'draft': const ChatState()},
    );
    await tester.pumpWidget(
      testApp(
        const HomeShell(),
        overrides: [
          ...harness.overrides.skip(1).where((override) => override.origin != sessionsProvider),
          activeConnectionProvider.overrideWith((ref) => ref.watch(_link)),
          studioAccountScopeProvider.overrideWithValue('["https://fixture.test","owner"]'),
          studioEngineStartupProvider.overrideWith(_Boot.new),
          studioRelayReadyProvider.overrideWithValue(null),
          sessionsProvider.overrideWith(_PendingSessions.new),
        ],
      ),
    );
    await pumpFrames(tester);
    expect(find.byType(SessionsDrawer), findsOneWidget);
    expect(find.byType(DoFullScreenLoading), findsOneWidget);
    expect(tester.getSize(find.byType(DoFullScreenLoading)), const Size(1600, 900));
    expect(
      find.descendant(of: find.byType(SessionsDrawer), matching: find.byType(DoPageLoading)).hitTestable(),
      findsNothing,
    );
    await tester.pumpWidget(const SizedBox.shrink());
    await tester.pump(const Duration(seconds: 6));
    expect(tester.takeException(), isNull);
  }, skip: !AppInfo.studioLocalRuntime);

  for (final action in ['ready', 'cancel', 'edit', 'dispose']) {
    testWidgets('startup send: $action keeps ownership and sends at most once', (tester) async {
      usePhoneView(tester);
      final harness = ChatHarness(session: 'draft', connected: false, runtime: _Runtime.new);
      await tester.pumpWidget(
        testApp(
          const ChatScreen(),
          overrides: [
            ...harness.overrides.skip(1),
            activeConnectionProvider.overrideWith((ref) => ref.watch(_link)),
            studioAccountScopeProvider.overrideWithValue('["https://fixture.test","owner"]'),
            studioEngineStartupProvider.overrideWith(_Boot.new),
            studioRelayReadyProvider.overrideWith((ref) => ref.watch(_link).value == null ? null : true),
          ],
        ),
      );
      await pumpFrames(tester);
      final container = ProviderScope.containerOf(tester.element(find.byType(ChatScreen)));
      Composer composer() => tester.widget<Composer>(find.byType(Composer));
      final input = composer().controller;
      input.text = 'send this once';
      await tester.pump();
      expect(composer().waitForConnection, isTrue);
      expect(find.text(appL10n.shellEngineNotRunning), findsNothing);
      composer().onSend();
      composer().onSend();
      await tester.pump();
      expect(composer().busy, isTrue);
      expect(find.text(appL10n.studioStartupSendWaiting), findsOneWidget);
      if (action == 'cancel') {
        await tester.tap(find.widgetWithText(TextButton, appL10n.commonCancel));
        await tester.pump();
      } else if (action == 'edit') {
        input.text = 'edited draft';
        await tester.pump();
      } else if (action == 'dispose') {
        await tester.pumpWidget(const SizedBox());
        await tester.pump();
        expect(harness.controllers['draft']?.sent ?? [], isEmpty);
        expect(tester.takeException(), isNull);
        return;
      }
      container.read(_link.notifier).ready();
      (container.read(studioEngineStartupProvider.notifier) as _Boot).ready();
      await pumpFrames(tester, 12);
      expect(harness.controllers['draft']!.sent, action == 'ready' ? ['send this once'] : isEmpty);
      expect(
        input.text,
        action == 'ready'
            ? ''
            : action == 'edit'
            ? 'edited draft'
            : 'send this once',
      );
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    }, skip: !AppInfo.studioLocalRuntime);
  }
}
