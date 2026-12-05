import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/remote/secret_store.dart';
import 'package:dsh_app/runtime/runtime_bridge.dart';
import 'package:dsh_app/runtime/runtime_state.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/composer_insert.dart';
import 'package:dsh_app/state/connection_state.dart';
import 'package:dsh_app/state/chat_state.dart';
import 'package:dsh_app/state/draft_store.dart';
import 'package:dsh_app/ui/common/do_page_loading.dart';
import 'package:dsh_app/state/sessions_state.dart';
import 'package:dsh_app/ui/shell/home_shell.dart';
import 'package:dsh_app/ui/shell/sessions_drawer.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/state/settings_state.dart';
import 'package:dsh_app/state/studio_engine_startup.dart';
import 'package:dsh_app/state/studio_chat_preview.dart';
import 'package:dsh_app/ui/theme/app_icons.dart';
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

  void ready() => state = const LocalRuntimeState(loaded: true, status: RuntimeStatus(phase: RuntimePhase.running));
  void fail() => state = const LocalRuntimeState(loaded: true, status: RuntimeStatus(phase: RuntimePhase.error));
}

class _PendingSessions extends SessionsController {
  final pending = Completer<List<SessionSummary>>();
  @override
  Future<List<SessionSummary>> build() => pending.future;
}

void main() {
  const account = '["https://fixture.test","owner"]';
  UserChatItem message(String text) =>
      UserChatItem(seq: 1, time: DateTime.utc(2026), text: text, images: const [], files: const []);

  test('last conversation preview is encrypted, scoped, and recovered from disk', () async {
    final root = await Directory.systemTemp.createTemp('studio-chat-preview');
    addTearDown(() => root.delete(recursive: true));
    final secrets = MemorySecretStore();
    StudioChatPreviewStore open() => StudioChatPreviewStore(secrets, directory: () async => root);
    const key = (account: account, session: 'conversation');
    await open().save(key, 'Previous conversation', [
      message(
        '<dsh-note>${'hidden instructions ' * 600}</dsh-note>Original question '
        "${'a' * 2920} https://user:${'fixture-secret-abc' * 6}@example.test ${'end ' * 850}",
      ),
      const AssistantChatItem(id: 'a2', seq: 2, text: 'Saved answer', reasoning: 'private tool details'),
      const AssistantChatItem(id: 'draft', text: 'in progress', reasoning: '', streaming: true),
    ], current: () => true);
    final disk = root.listSync().whereType<File>().single;
    expect(utf8.decode(await disk.readAsBytes(), allowMalformed: true), isNot(contains('Saved answer')));
    final restored = await open().read(key);
    expect(restored?.title, 'Previous conversation');
    expect(restored?.items, hasLength(2));
    final question = (restored?.items.first as UserChatItem).text;
    expect(question, startsWith('Original question'));
    expect(question, isNot(contains('fixture-secret')));
    expect((restored?.items.last as AssistantChatItem).text, 'Saved answer');
    expect((restored?.items.last as AssistantChatItem).reasoning, isEmpty);
    expect(await open().read((account: 'different account', session: key.session)), isNull);
    expect(await open().read((account: account, session: 'another conversation')), isNull);
    await open().save(key, 'Obsolete title', [message('Obsolete question')], current: () => false);
    expect((await open().read(key))?.title, 'Previous conversation');
    await open().forget((account: account, session: 'another conversation'));
    expect(await disk.exists(), isTrue);
    await open().forget(key);
    expect(await disk.exists(), isFalse);
  });

  testWidgets('a cold start shows the saved chat while the engine loads, then uses live history', (tester) async {
    usePhoneView(tester);
    final harness = ChatHarness(
      session: 'draft',
      connected: false,
      runtime: _Runtime.new,
      states: {'draft': const ChatState(syncing: true)},
    );
    await tester.pumpWidget(
      testApp(
        const ChatScreen(),
        overrides: [
          ...harness.overrides.skip(1),
          activeConnectionProvider.overrideWith((ref) => ref.watch(_link)),
          studioAccountScopeProvider.overrideWithValue(account),
          studioChatPreviewProvider((
            account: account,
            session: 'draft',
          )).overrideWith((_) => StudioChatPreview(title: 'Previous conversation', items: [message('Saved question')])),
          studioEngineStartupProvider.overrideWith(_Boot.new),
          studioRelayReadyProvider.overrideWith((ref) => ref.watch(_link).value == null ? null : true),
        ],
      ),
    );
    await pumpFrames(tester);
    final screen = find.byType(ChatScreen);
    final state = tester.state(screen);
    expect(find.byType(DoFullScreenLoading), findsNothing);
    expect(find.byType(Composer).hitTestable(), findsOneWidget);
    expect(tester.widget<Composer>(find.byType(Composer)).placeholder, isNull);
    expect(find.text(appL10n.studioStartupComposeHint), findsNothing);
    expect(find.byKey(const ValueKey('chat-history-loading')), findsNothing);
    expect(find.text('Saved question'), findsOneWidget);
    expect(find.text('Previous conversation'), findsOneWidget);
    final container = ProviderScope.containerOf(tester.element(screen));
    container.read(_link.notifier).ready();
    (container.read(localRuntimeProvider.notifier) as _Runtime).ready();
    (container.read(studioEngineStartupProvider.notifier) as _Boot).ready();
    await pumpFrames(tester);
    expect(find.text('Saved question'), findsOneWidget);
    expect(find.text(appL10n.stateChatSyncRetry), findsNothing);
    expect(tester.widget<Composer>(find.byType(Composer)).queueUntilReady, isTrue);
    expect(tester.widget<Composer>(find.byType(Composer)).sessionReady, isFalse);
    harness.controllers['draft']!.emit(
      ChatState(title: 'Previous conversation', loading: false, items: [message('Live question')]),
    );
    await pumpFrames(tester);
    expect(find.byType(DoFullScreenLoading), findsNothing);
    expect(find.text('Saved question'), findsNothing);
    expect(find.text('Live question'), findsOneWidget);
    expect(tester.state(screen), same(state));
    harness.controllers['draft']!.emit(
      ChatState(loading: false, syncing: true, streamLost: true, items: [message('Live question')]),
    );
    await pumpFrames(tester);
    expect(find.text(appL10n.stateChatSyncRetry), findsOneWidget);
    expect(tester.widget<Composer>(find.byType(Composer)).sessionReady, isFalse);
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
      final historyLoader = find.byKey(const ValueKey('chat-history-loading'));
      expect(tester.widget(historyLoader), isA<DoPageLoading>());
      expect(find.descendant(of: historyLoader, matching: find.byType(FractionallySizedBox)), findsNothing);
      final container = ProviderScope.containerOf(tester.element(find.byType(ChatScreen)));
      switch (failure) {
        case 'stopped':
          (container.read(studioEngineStartupProvider.notifier) as _Boot).stopped();
        case 'failed':
          (container.read(studioEngineStartupProvider.notifier) as _Boot).failed();
          (container.read(localRuntimeProvider.notifier) as _Runtime).fail();
        case 'connection':
          container.read(_link.notifier).fail();
        case 'follow ended':
          harness.controllers['draft']!.emit(const ChatState(loading: false, syncing: true, streamLost: true));
      }
      await pumpFrames(tester);
      expect(find.byType(DoFullScreenLoading), findsNothing);
      expect(find.byType(Composer).hitTestable(), findsOneWidget);
      if (failure == 'connection') expect(find.text(appL10n.commonRetry), findsOneWidget);
      if (failure == 'failed') expect(find.text(appL10n.webEngineStartFailed), findsOneWidget);
      expect(tester.takeException(), isNull);
    }, skip: !AppInfo.studioLocalRuntime);
  }

  testWidgets('an open chat hides model sync progress and still reports a server fault', (tester) async {
    usePhoneView(tester);
    final harness = ChatHarness(
      session: 'draft',
      settings: const AppSettings(loaded: true),
      states: {
        'draft': ChatState(
          loading: false,
          items: [UserChatItem(seq: 1, time: DateTime(2026), text: 'Existing message', images: [], files: [])],
        ),
      },
    );
    await tester.pumpWidget(
      testApp(
        const ChatScreen(),
        overrides: [
          ...harness.overrides,
          studioRelayReadyProvider.overrideWith((ref) => ref.watch(_link).value == null ? null : true),
          studioModelServerFaultProvider.overrideWith((ref) => ref.watch(_link).hasError),
        ],
      ),
    );
    await pumpFrames(tester);
    expect(find.text('Existing message'), findsOneWidget);
    expect(find.text(appL10n.studioSyncModelsProgress), findsNothing);
    expect(tester.widget<Composer>(find.byType(Composer)).queueUntilReady, isTrue);

    final container = ProviderScope.containerOf(tester.element(find.byType(ChatScreen)));
    container.read(_link.notifier).fail();
    await pumpFrames(tester);
    expect(find.text(appL10n.studioModelServerRetrying), findsOneWidget);

    container.read(_link.notifier).ready();
    await pumpFrames(tester);
    expect(find.text(appL10n.studioModelServerRetrying), findsNothing);
    expect(tester.widget<Composer>(find.byType(Composer)).connected, isTrue);
  }, skip: !AppInfo.studioLocalRuntime);

  testWidgets('wide HomeShell keeps the sidebar and composer usable while history loads', (tester) async {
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
    expect(find.byType(DoFullScreenLoading), findsNothing);
    expect(find.byType(Composer).hitTestable(), findsOneWidget);
    expect(
      find.descendant(of: find.byType(SessionsDrawer), matching: find.byType(DoPageLoading)).hitTestable(),
      findsOneWidget,
    );
    await tester.pumpWidget(const SizedBox.shrink());
    await tester.pump(const Duration(seconds: 6));
    expect(tester.takeException(), isNull);
  }, skip: !AppInfo.studioLocalRuntime);

  const question = UserQuestionRequest(
    eventId: 'open-question',
    sessionId: 'draft',
    questions: [UserQuestion(id: 'question', question: 'Should I continue?')],
  );
  for (final action in [
    'ready',
    'running',
    'answer',
    'unseen question',
    'cancel',
    'edit',
    'dispose',
    'new conversation',
  ]) {
    testWidgets('startup send: $action keeps ownership and sends at most once', (tester) async {
      usePhoneView(tester);
      final harness = ChatHarness(
        session: 'draft',
        connected: false,
        runtime: _Runtime.new,
        states: {
          'draft': ChatState(syncing: true, questions: action == 'answer' ? const [question] : const []),
        },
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
      final container = ProviderScope.containerOf(tester.element(find.byType(ChatScreen)));
      final switching = action == 'new conversation';
      final shouldSend = action == 'ready' || action == 'running' || action == 'unseen question';
      Composer composer() => tester.widget<Composer>(find.byType(Composer));
      final input = composer().controller;
      input.text = 'send this once';
      await tester.pump();
      expect(composer().queueUntilReady, isTrue);
      expect(find.text(appL10n.shellEngineNotRunning), findsNothing);
      await pumpFrames(tester);
      await tester.tap(find.descendant(of: find.byType(Composer), matching: find.byIcon(AppIcons.send)));
      composer().onSend();
      await pumpFrames(tester);
      expect(composer().busy, isTrue);
      expect(find.text(appL10n.studioStartupSendWaiting), findsNothing);
      final cancelSend = find.descendant(of: find.byType(Composer), matching: find.byIcon(AppIcons.stopGenerating));
      expect(cancelSend, findsOneWidget);
      if (action == 'cancel') {
        await tester.tap(cancelSend);
        await pumpFrames(tester);
        expect(composer().busy, isFalse);
        expect(cancelSend, findsNothing);
      } else if (action == 'edit') {
        input.text = 'edited draft';
        await tester.pump();
      } else if (action == 'dispose') {
        await tester.pumpWidget(const SizedBox());
        await tester.pump();
        expect(harness.controllers['draft']?.sent ?? [], isEmpty);
        expect(tester.takeException(), isNull);
        return;
      } else if (switching) {
        container
            .read(composerInsertProvider.notifier)
            .request(
              ComposerInsert.initialPrompt(
                'new conversation prompt',
                sessionId: 'created',
                draftKey: container.read(currentChatDraftKeyProvider)('created'),
              ),
            );
        await tester.pump();
        expect(container.read(currentSessionProvider), 'created');
        expect(
          container.read(draftStoreProvider).drafts[container.read(currentChatDraftKeyProvider)('draft')]?.text,
          'send this once',
        );
      }
      container.read(_link.notifier).ready();
      (container.read(localRuntimeProvider.notifier) as _Runtime).ready();
      (container.read(studioEngineStartupProvider.notifier) as _Boot).ready();
      await tester.pump();
      expect(harness.controllers['draft']!.sent, isEmpty);
      if (shouldSend) expect(cancelSend, findsOneWidget);
      final controller = harness.controllers['draft']!;
      controller.emit(
        ChatState(
          loading: false,
          running: action == 'running',
          questions: action == 'answer' || action == 'unseen question' ? const [question] : const [],
        ),
      );
      await pumpFrames(tester, 12);
      expect(controller.sent, shouldSend ? ['send this once'] : isEmpty);
      if (action == 'running' || action == 'unseen question') expect(controller.sentModes, [SendMode.queue]);
      expect(
        controller.answers.map((reply) => reply.$2.single.custom),
        action == 'answer' ? ['send this once'] : isEmpty,
      );
      if (switching) expect(harness.controllers['created']!.sent, ['new conversation prompt']);
      expect(
        input.text,
        shouldSend || switching || action == 'answer'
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
