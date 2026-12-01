import 'dart:async';

import 'package:dsh_app/launch/studio_first_open.dart';
import 'package:dsh_app/state/studio_account_state.dart';
import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:dsh_app/ui/studio/studio_page.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/state/chat_state.dart';
import 'package:dsh_app/ui/chat/chat_screen.dart';
import 'package:dsh_app/ui/chat/widgets/inline_activity_status.dart';
import 'package:dsh_app/ui/common/do_motion.dart';
import 'package:dsh_app/ui/common/do_page_loading.dart';
import 'package:dsh_app/ui/remote/deepoperation_login_sheet.dart';
import 'package:dsh_app/ui/remote/login_entrance.dart';
import 'package:dsh_app/ui/theme/theme.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../chat/support/harness.dart';
import '../chat/support/sample_chat.dart';

class _RestoringAccount extends StudioAccountController {
  _RestoringAccount(this.restore);
  final Future<StudioAccount?> restore;
  @override
  Future<StudioAccount?> build() => restore;
}

void main() {
  testWidgets('login slogans cycle without moving the fields and pause with the keyboard', (tester) async {
    usePhoneView(tester);
    tester.view.physicalSize = const Size(640, 1180);
    await tester.pumpWidget(testApp(const DeepOperationLoginPage()));
    double opacity(String text) =>
        tester.widgetList<Opacity>(find.ancestor(of: find.text(text), matching: find.byType(Opacity))).first.opacity;
    const lines = ['与其想，不如Do.', '想要 Do. 得到', '点子趁热，Do.', '从「想发」到「已发」。', '今天上新，今天上镜。'];
    final firstField = find.byType(TextField).first;
    final fieldAtRest = tester.getTopLeft(firstField);
    expect(opacity(lines.first), 1);
    for (final next in [...lines.skip(1), lines.first]) {
      await tester.pump(const Duration(seconds: 4));
      await tester.pump(AppMotion.slow);
      expect(opacity(next), 1);
      expect(tester.getTopLeft(firstField), fieldAtRest);
    }

    final password = find.byType(TextField).last;
    await tester.showKeyboard(password);
    tester.view.viewInsets = const FakeViewPadding(bottom: 460);
    await tester.pump();
    await tester.ensureVisible(password);
    await tester.pumpAndSettle();
    final before = [for (final line in lines) opacity(line)];
    await tester.pump(const Duration(seconds: 5));
    expect([for (final line in lines) opacity(line)], before);
    expect(password.hitTestable(), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('the page loader respects contrast and reduced motion, and exposes actual progress', (tester) async {
    usePhoneView(tester);
    await tester.pumpWidget(
      testApp(
        Builder(
          builder: (context) => MediaQuery(
            data: MediaQuery.of(context).copyWith(highContrast: true, disableAnimations: true),
            child: const Scaffold(body: DoPageLoading(label: '正在读取视频', progress: .42)),
          ),
        ),
      ),
    );
    final loader = find.byType(DoPageLoading);
    expect(find.descendant(of: loader, matching: find.byType(BackdropFilter)), findsNothing);
    final fade = tester.widget<FadeTransition>(find.descendant(of: loader, matching: find.byType(FadeTransition)));
    expect(fade.opacity.value, 1);
    await tester.pump(const Duration(seconds: 5));
    expect(fade.opacity.value, 1);
    expect(find.text('正在读取视频 · 42%'), findsOneWidget);
    expect(tester.getSemantics(loader).value, '42%');
  });

  testWidgets('restoring the account releases the global loader; reduced motion skips the entrance', (tester) async {
    SharedPreferences.setMockInitialValues({});
    StudioFirstOpen.prepare();
    final restore = Completer<StudioAccount?>();
    usePhoneView(tester);
    await tester.pumpWidget(
      testApp(
        Builder(
          builder: (context) =>
              MediaQuery(data: MediaQuery.of(context).copyWith(disableAnimations: true), child: const StudioPage()),
        ),
        overrides: [studioAccountProvider.overrideWith(() => _RestoringAccount(restore.future))],
      ),
    );
    expect(find.byType(DoPageLoading), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 500));
    restore.complete(null);
    await tester.pump();
    await tester.pump();
    expect(find.byType(DoPageLoading), findsNothing);
    expect(tester.widget<LoginMarkEntrance>(find.byType(LoginMarkEntrance)).clock.value, 1);
    expect(find.byType(TextField).first.hitTestable(), findsOneWidget);
  }, skip: !studioDirectAccountEnabled);

  testWidgets('slow restoration holds the written logo and hands the same clock to login', (tester) async {
    StudioFirstOpen.prepare();
    usePhoneView(tester);
    final restore = Completer<StudioAccount?>();
    await tester.pumpWidget(
      testApp(
        const StudioPage(),
        overrides: [studioAccountProvider.overrideWith(() => _RestoringAccount(restore.future))],
      ),
    );
    final mark = find.byType(LoginMarkEntrance);
    final clock = tester.widget<LoginMarkEntrance>(mark).clock;
    await tester.pump(const Duration(seconds: 2));
    final holding = clock.value;
    expect(holding, inExclusiveRange(0, 1));
    await tester.pump(const Duration(seconds: 9));
    expect(clock.value, holding);
    expect(find.byType(TextField), findsNothing);
    restore.complete(null);
    await tester.pump();
    await tester.pump();
    expect(tester.widget<LoginMarkEntrance>(mark).clock, same(clock));
    expect(clock.value, holding);
    await tester.pump(const Duration(seconds: 2));
    expect(clock.value, 1);
    expect(find.byType(TextField).first.hitTestable(), findsOneWidget);
  }, skip: !studioDirectAccountEnabled);

  testWidgets('fast restoration continues mid-stroke; later login is immediate', (tester) async {
    StudioFirstOpen.prepare();
    usePhoneView(tester);
    Widget stage(Widget? page) => testApp(StudioStartup(page: page, revealLogin: page is DeepOperationLoginPage));
    await tester.pumpWidget(stage(null));
    await tester.pump(const Duration(milliseconds: 160));
    final mark = find.byType(LoginMarkEntrance);
    final clock = tester.widget<LoginMarkEntrance>(mark).clock;
    final midStroke = clock.value;
    expect(midStroke, inExclusiveRange(0, .3));
    await tester.pumpWidget(stage(const DeepOperationLoginPage()));
    expect(tester.widget<LoginMarkEntrance>(mark).clock, same(clock));
    expect(clock.value, midStroke);
    await tester.pump(const Duration(seconds: 3));
    expect(clock.value, 1);
    await tester.pumpWidget(stage(const Text('Workspace')));
    expect(find.byType(DeepOperationLoginPage), findsNothing);
    await tester.pumpWidget(stage(const DeepOperationLoginPage()));
    expect(tester.widget<LoginMarkEntrance>(mark).clock.value, 1);
    await tester.pumpWidget(testApp(const SizedBox.shrink()));
    await tester.pumpWidget(stage(const DeepOperationLoginPage()));
    expect(tester.widget<LoginMarkEntrance>(mark).clock.value, 1);
  });

  testWidgets('startup handwriting never reveals a second loading mark underneath', (tester) async {
    StudioFirstOpen.prepare();
    usePhoneView(tester);
    await tester.pumpWidget(testApp(const StudioStartup(page: null, revealLogin: false)));
    await tester.pump(const Duration(milliseconds: 150));
    await tester.pumpWidget(testApp(const StudioStartup(page: DoFullScreenLoading(), revealLogin: false)));
    await tester.pump(const Duration(milliseconds: 250));
    expect(find.byType(LoginMarkEntrance), findsOneWidget);
    expect(find.byType(DoPageLoading), findsNothing);
    await tester.pump(const Duration(seconds: 2));
    await tester.pump();
    expect(find.byType(LoginMarkEntrance), findsNothing);
    expect(find.byType(DoFullScreenLoading), findsOneWidget);
    expect(find.byType(DoPageLoading), findsOneWidget);
    expect(tester.getSize(find.byType(DoFullScreenLoading)), const Size(390, 844));
    expect(tester.takeException(), isNull);
  });

  testWidgets('the full-screen loading gate preserves its page and hides nested loading feedback', (tester) async {
    usePhoneView(tester);
    final waiting = ValueNotifier(true);
    addTearDown(waiting.dispose);
    final field = TextEditingController(text: '保留草稿');
    addTearDown(field.dispose);
    final pageKey = GlobalKey();
    final page = Scaffold(
      key: pageKey,
      body: Column(
        children: [
          TextField(controller: field),
          const DoPageLoading(label: '内层读取'),
        ],
      ),
    );
    await tester.pumpWidget(
      testApp(
        ValueListenableBuilder<bool>(
          valueListenable: waiting,
          child: page,
          builder: (_, busy, child) => DoLoadingGate(loading: busy, label: '正在准备', child: child!),
        ),
      ),
    );
    final element = pageKey.currentContext;
    expect(find.byType(DoFullScreenLoading), findsOneWidget);
    expect(find.byType(TextField).hitTestable(), findsNothing);
    final inner = find.ancestor(of: find.text('内层读取'), matching: find.byType(Opacity));
    expect(tester.widgetList<Opacity>(inner).any((widget) => widget.opacity == 0), isTrue);
    waiting.value = false;
    await tester.pump();
    expect(find.byType(DoFullScreenLoading), findsNothing);
    expect(pageKey.currentContext, same(element));
    expect(field.text, '保留草稿');
    expect(find.byType(TextField).hitTestable(), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('an already restored account reaches its destination without a login frame', (tester) async {
    StudioFirstOpen.prepare();
    await tester.pumpWidget(testApp(const StudioStartup(page: null, revealLogin: false)));
    await tester.pump(const Duration(milliseconds: 120));
    await tester.pumpWidget(testApp(const StudioStartup(page: Text('Workspace'), revealLogin: false)));
    expect(find.byType(DeepOperationLoginPage), findsNothing);
    expect(find.byType(LoginMarkEntrance), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 320));
    expect(tester.widget<LoginMarkEntrance>(find.byType(LoginMarkEntrance)).clock.value, greaterThan(.12));
    await tester.pump(const Duration(seconds: 1));
    await tester.pump();
    expect(find.text('Workspace'), findsOneWidget);
    expect(find.byType(LoginMarkEntrance), findsNothing);
  });

  testWidgets('a new send animates once and the real run state retires the waiting mark', (tester) async {
    usePhoneView(tester);
    final history = [user(1, '周末上新，准备发一篇图文。'), assistant(2, '可以。你想先介绍哪款新品？')];
    ChatState turn(List<ChatItem> items, {bool running = false, bool stopping = false, String? error}) =>
        ChatState(items: items, title: '周末上新', loading: false, running: running, stopping: stopping, error: error);
    final harness = ChatHarness(session: 's1', states: {'s1': turn(history)});
    const pack = ThemePack.studio;
    final theme = buildLightTheme(accent: AppAccent.fromThemePack(pack), themePack: pack);
    await tester.pumpWidget(
      testApp(
        Theme(data: theme, child: const ChatScreen()),
        overrides: harness.overrides,
      ),
    );
    final waiting = find.byType(AppInfo.studioLocalRuntime ? InlineActivityStatus : DoLoadingMark);
    await pumpFrames(tester, 8);
    expect(waiting, findsNothing);
    final send = [...history, user(3, '写一句海盐卷的上新文案。')];
    final controller = harness.controllers['s1']!;
    controller.emit(turn(send, running: true));
    await tester.pump();
    expect(waiting, findsOneWidget);
    expect(tester.widget<DoSentEntrance>(find.byType(DoSentEntrance).last).animate, isTrue);
    await tester.pump(const Duration(milliseconds: 200));
    controller.emit(
      turn([
        ...send,
        const AssistantChatItem(id: 'live', text: '今天，橱窗里多了一盘海盐卷。', reasoning: '', streaming: true),
      ], running: true),
    );
    await tester.pump();
    expect(waiting, findsNothing);
    controller.emit(turn(send, running: true, stopping: true));
    await tester.pump();
    expect(waiting, findsNothing);
    controller.emit(turn(send, error: 'offline'));
    await tester.pump();
    expect(waiting, findsNothing);
  }, skip: !AppInfo.remoteOnly);
}
