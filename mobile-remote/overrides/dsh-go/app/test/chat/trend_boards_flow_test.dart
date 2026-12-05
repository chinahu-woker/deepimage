import 'dart:async';
import 'dart:convert';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/state/chat_state.dart';
import 'package:dsh_app/state/connection_state.dart';
import 'package:dsh_app/state/draft_store.dart';
import 'package:dsh_app/state/managed_search_state.dart';
import 'package:dsh_app/state/sessions_state.dart';
import 'package:dsh_app/state/studio_account_state.dart';
import 'package:dsh_app/state/trend_boards_state.dart';
import 'package:dsh_app/state/trend_detail_state.dart';
import 'package:dsh_app/state/workspaces_state.dart';
import 'package:dsh_app/ui/chat/composer.dart';
import 'package:dsh_app/ui/shell/home_shell.dart';
import 'package:dsh_app/ui/shell/sessions_drawer.dart';
import 'package:dsh_app/ui/studio/studio_model.dart';
import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:dsh_app/ui/trends/trend_boards_page.dart';
import 'package:dsh_app/ui/common/do_motion.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'support/harness.dart';
import 'support/sample_chat.dart';

class _SignedInAccount extends StudioAccountController {
  @override
  Future<StudioAccount> build() async =>
      const StudioAccount('fixture-account', 'fixture-refresh');

  @override
  Future<String> accessToken() async => 'fixture-access';
}

class _OfflineWorkspaces extends WorkspacesController {
  @override
  WorkspacesState build() => const WorkspacesState();
}

class _TrendSessions extends FakeSessions {
  int attempts = 0;

  @override
  Future<String> createForConnection(
    HostConnection connection, {
    required bool Function() isCurrent,
    bool autoApprove = true,
  }) async {
    if (++attempts == 1) throw StateError('fixture session creation failure');
    expect(isCurrent(), isTrue);
    return create(autoApprove: autoApprove);
  }
}

class _TrendChatHarness extends ChatHarness {
  _TrendChatHarness() : super(session: 'existing-chat');

  final _trendSessions = _TrendSessions();

  @override
  _TrendSessions get sessions => _trendSessions;
}

const _owner = 'fixture-account';
const _sourceTitle = '周末城市漫步';
const _sourceUrl = 'https://example.com/city-walk';
const _referenceTitle = '滨河步道周末开放';
const _excerpt = '连接旧码头与新的观景台。';
const _draft = '抖音选题和口播脚本';
const _evidenceQuery = (owner: _owner, title: _sourceTitle);
const _longTitle = '这座城市新开了一条沿河步道，周末可以从旧码头一直走到新的观景台';
const _payload = {
  'sources': [
    {
      'id': 'local',
      'label': '城市榜',
      'status': 'ready',
      'fetchedAt': '2026-11-28T12:00:00+08:00',
      'items': [
        {'title': _sourceTitle, 'heat': '1.2万', 'url': _sourceUrl},
        {'title': _longTitle, 'heat': '8千'},
        {'title': '周末集市'},
        {'title': '沿河骑行'},
      ],
    },
    {'id': 'industry', 'label': '行业榜', 'status': 'error', 'items': []},
  ],
};

void main() {
  test(
    'trend transport uses the signed-in session and parses Chinese source data',
    () async {
      final container = ProviderContainer.test(
        overrides: [
          studioAccountProvider.overrideWith(_SignedInAccount.new),
          studioModelClientProvider.overrideWithValue(
            () => MockClient.streaming((request, _) async {
              expect(request.url.path, '/api/v1/workbench/trends');
              expect(request.url.scheme, 'https');
              expect(request.headers['authorization'], 'Bearer fixture-access');
              expect(request.followRedirects, isFalse);
              return http.StreamedResponse(
                Stream.value(utf8.encode(jsonEncode(_payload))),
                200,
              );
            }),
          ),
        ],
      );
      await container.read(studioAccountProvider.future);
      final provider = trendBoardsProvider(_owner);
      final subscription = container.listen(provider, (_, _) {});
      final boards = await container.read(provider.future);
      expect(boards.first.items.first.title, _sourceTitle);
      expect(boards.first.items.first.url.toString(), _sourceUrl);
      expect(boards.last.status, TrendBoardStatus.error);
      subscription.close();
    },
  );

  test('first board is usable while the next UTF-8 NDJSON record is pending', () async {
    final stream = StreamController<List<int>>();
    final container = ProviderContainer.test(overrides: [
      studioAccountProvider.overrideWith(_SignedInAccount.new),
      studioModelClientProvider.overrideWithValue(() => MockClient.streaming((request, _) async {
        expect(request.headers['Accept'], 'application/x-ndjson');
        return http.StreamedResponse(stream.stream, 200, headers: {'content-type': 'application/x-ndjson'});
      })),
    ]);
    await container.read(studioAccountProvider.future);
    final provider = trendBoardsProvider(_owner);
    final complete = Completer<List<TrendBoard>>();
    container.listen(provider, (_, next) {
      if (next.value?.length == 2 && !complete.isCompleted) complete.complete(next.requireValue);
    });
    final rows = _payload['sources']!;
    final first = container.read(provider.future);
    final bytes = utf8.encode('${jsonEncode({'source': rows.first})}\n');
    final split = bytes.indexWhere((b) => b >= 128) + 1;
    stream.add(bytes.sublist(0, split));
    stream.add(bytes.sublist(split));
    expect((await first).single.items.first.title, _sourceTitle);
    stream.add(utf8.encode('${jsonEncode({'source': rows.last})}\n{"done":true}\n'));
    expect((await complete.future).map((b) => b.id), ['local', 'industry']);
    await stream.close();
  });

  testWidgets('cards in one response enter in rank order, including the last row', (tester) async {
    usePhoneView(tester);
    final replies = StreamController<List<TrendBoard>>();
    addTearDown(replies.close);
    final board = TrendBoard(
      id: 'first', label: '首榜', status: TrendBoardStatus.ready,
      items: [for (var i = 1; i <= 12; i++) TrendItem(title: '热点第$i')],
    );
    final other = TrendBoard(
      id: 'second', label: '次榜', status: TrendBoardStatus.ready,
      items: [for (var i = 1; i <= 4; i++) TrendItem(title: '新榜第$i')],
    );
    await tester.pumpWidget(testApp(
      TrendBoardsPage(onGenerate: (_, _, _) async => false),
      overrides: [
        studioAccountProvider.overrideWith(_SignedInAccount.new),
        trendBoardsProvider(_owner).overrideWith((_) => replies.stream),
      ],
    ));
    await pumpFrames(tester);
    double opacity(String title) => tester.widget<Opacity>(
      find.ancestor(of: find.text(title), matching: find.byType(Opacity)).first,
    ).opacity;
    replies.add([board]);
    await tester.pump();
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 55));
    expect(opacity('热点第1'), inExclusiveRange(0, 1));
    expect(opacity('热点第2'), 0);
    expect(find.text('热点第2').hitTestable(), findsNothing);

    // A second source arriving must not restart the first board.
    replies.add([board, other]);
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 95));
    expect(opacity('热点第1'), greaterThan(opacity('热点第2')));
    expect(opacity('热点第2'), greaterThan(0));
    expect(opacity('热点第3'), 0);
    await tester.pump(const Duration(milliseconds: 800));
    expect(opacity('热点第11'), greaterThan(0));
    expect(opacity('热点第12'), 0);
    await tester.pumpAndSettle();
    expect(opacity('热点第12'), 1);

    await tester.tap(find.text('次榜'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 55));
    expect(opacity('新榜第1'), greaterThan(0));
    expect(opacity('新榜第2'), 0);
    expect(find.text('热点第1'), findsNothing);

    tester.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
    await tester.pump();
    expect(opacity('新榜第4'), 1);
    await tester.pumpWidget(const SizedBox());
    expect(tester.takeException(), isNull);
  });

  test('trend evidence sends the title with a scoped search grant and verifies source links', () async {
    final container = ProviderContainer.test(
      overrides: [
        studioAccountProvider.overrideWith(_SignedInAccount.new),
        managedSearchConfigProvider(_owner).overrideWith(
          (ref) async => const ManagedSearchConfig(
            enabled: true,
            count: 3,
            baseURL: 'https://example.com/api/v1/mobile/web',
            token: 'fixture-search',
          ),
        ),
        studioModelClientProvider.overrideWithValue(
          () => MockClient.streaming((request, body) async {
            expect(request.url.path, '/api/v1/mobile/web/search');
            expect(request.headers['authorization'], 'Bearer fixture-search');
            expect(request.followRedirects, isFalse);
            expect(jsonDecode(utf8.decode(await body.toBytes())), {
              'query': _sourceTitle,
              'count': 3,
              'need_content': false,
            });
            const data = {
              'results': [
                {
                  'title': _referenceTitle,
                  'url': _sourceUrl,
                  'snippet': '摘要',
                  'summary': _excerpt,
                },
                {'title': '重复链接', 'url': '$_sourceUrl#anchor', 'snippet': '重复'},
                {
                  'title': '坏链接',
                  'url': 'https://user:secret@example.com/city',
                  'snippet': '坏链接',
                },
              ],
            };
            return http.StreamedResponse(
              Stream.value(utf8.encode(jsonEncode(data))),
              200,
            );
          }),
        ),
      ],
    );
    await container.read(studioAccountProvider.future);
    final provider = trendEvidenceProvider(_evidenceQuery);
    final subscription = container.listen(provider, (_, _) {});
    final evidence = await container.read(provider.future);
    expect(evidence.single.title, _referenceTitle);
    expect(evidence.single.excerpt, _excerpt);
    subscription.close();
  });

  testWidgets(
    'generate in a dedicated conversation with the platform and evidence, preserving drafts',
    (tester) async {
      usePhoneView(tester);
      SharedPreferences.setMockInitialValues({});
      final harness = _TrendChatHarness();
      final boardsReady = Completer<void>();
      final refreshReady = Completer<void>();
      var boardRequests = 0;

      await tester.pumpWidget(
        testApp(
          const HomeShell(),
          overrides: [
            ...harness.overrides,
            workspacesProvider.overrideWith(_OfflineWorkspaces.new),
            studioAccountProvider.overrideWith(_SignedInAccount.new),
            trendBoardsProvider(_owner).overrideWith((_) async* {
              await (boardRequests++ == 0 ? boardsReady : refreshReady).future;
              yield _payload['sources']!.map(TrendBoard.parse).toList();
            }),
            trendEvidenceProvider(_evidenceQuery).overrideWith(
              (_) async => [
                TrendReference(
                  title: _referenceTitle,
                  url: Uri.parse(_sourceUrl),
                  excerpt: _excerpt,
                ),
              ],
            ),
          ],
        ),
      );
      await pumpFrames(tester, 10);
      final l10n = appL10n;
      final shell = ProviderScope.containerOf(
        tester.element(find.byType(HomeShell)),
      );
      final newChatKey = shell.read(currentChatDraftKeyProvider)(null);
      shell.read(draftStoreProvider.notifier).save(newChatKey, '新对话草稿', const []);
      final composer = find.byType(TextField).first;
      await tester.enterText(composer, '已有草稿');
      await tester.tap(find.byKey(const ValueKey('chat-trends')));
      await pumpFrames(tester);
      expect(find.byType(TrendBoardsPage), findsOneWidget);
      final loadingMark = find.descendant(of: find.byType(TrendBoardsPage), matching: find.byType(DoLoadingMark));
      expect(loadingMark, findsOneWidget);
      expect(find.text(_sourceTitle), findsNothing);
      boardsReady.complete();
      await pumpFrames(tester);
      expect(loadingMark, findsNothing);
      expect(find.text(_sourceTitle), findsOneWidget);
      expect(
        tester.getTopLeft(find.text(_longTitle)).dx,
        greaterThan(tester.getTopLeft(find.text(_sourceTitle)).dx),
      );
      expect(
        tester.getTopLeft(find.text('周末集市')).dy,
        lessThan(tester.getTopLeft(find.text('沿河骑行')).dy),
      );

      await tester.tap(find.byTooltip(l10n.studioTrendsRefresh));
      await pumpFrames(tester);
      expect(find.text(_sourceTitle), findsOneWidget);
      expect(loadingMark, findsNothing);
      refreshReady.complete();
      await pumpFrames(tester);

      await tester.tap(find.text('行业榜'));
      await pumpFrames(tester, 2);
      expect(find.text(l10n.studioTrendsUnavailable), findsOneWidget);
      await tester.tap(find.byTooltip(l10n.studioTrendsBackToChat));
      await pumpFrames(tester);
      expect(shell.read(currentSessionProvider), 'existing-chat');
      expect(tester.widget<TextField>(composer).controller!.text, '已有草稿');

      await tester.tap(find.byKey(const ValueKey('chat-menu')));
      await pumpFrames(tester);
      final drawer = find.byType(SessionsDrawer);
      expect(
        find
            .descendant(of: drawer, matching: find.byType(NewChatButton))
            .hitTestable(),
        findsOneWidget,
      );
      await tester.tap(
        find
            .descendant(
              of: drawer,
              matching: find.text(l10n.studioTrendsBrowse),
            )
            .hitTestable(),
      );
      await pumpFrames(tester);
      expect(find.byType(TrendBoardsPage), findsOneWidget);
      await tester.tap(find.text(_sourceTitle));
      await pumpFrames(tester);
      expect(find.text(l10n.studioTrendsOpenSource), findsOneWidget);
      expect(find.text(_excerpt), findsOneWidget);
      expect(find.text(_referenceTitle), findsOneWidget);
      await tester.ensureVisible(find.text(l10n.studioTrendsDouyin));
      await pumpFrames(tester);
      await tester.tap(find.text(l10n.studioTrendsDouyin));
      await tester.ensureVisible(find.text(l10n.studioTrendsGenerate));
      await tester.tap(find.text(l10n.studioTrendsGenerate));
      await pumpFrames(tester, 12);
      expect(find.text(l10n.chatCreateFailed), findsOneWidget);
      expect(find.text(_referenceTitle), findsOneWidget);
      expect(shell.read(currentSessionProvider), 'existing-chat');

      await tester.tap(find.text(l10n.studioTrendsGenerate));
      await pumpFrames(tester, 12);
      expect(harness.sessions.attempts, 2);
      expect(harness.sessions.creates, 1);
      expect(find.byType(TrendBoardsPage), findsNothing);
      expect(shell.read(currentSessionProvider), 'new-session');
      final createdChat = harness.controllers['new-session']!;
      final prompt = createdChat.sent.single;
      expect(prompt, contains('抖音'));
      expect(prompt, contains(_sourceTitle));
      expect(prompt, contains(_excerpt));
      expect(prompt, isNot(contains('新对话草稿')));
      expect(prompt, isNot(contains('已有草稿')));
      expect(harness.controllers['existing-chat']!.sent, isEmpty);
      expect(shell.read(draftStoreProvider).drafts[newChatKey]?.text, '新对话草稿');

      createdChat.emit(ChatState(items: [user(1, prompt), assistant(2, _draft)], loading: false));
      await pumpFrames(tester);
      expect(find.textContaining(_draft, findRichText: true), findsWidgets);
      await tester.enterText(composer, '把口播改成 30 秒');
      tester.widget<Composer>(find.byType(Composer)).onSend();
      await pumpFrames(tester);
      expect(createdChat.sent.last, '把口播改成 30 秒');
      expect(createdChat.sent, hasLength(2));
      shell.read(currentSessionProvider.notifier).select('existing-chat');
      await pumpFrames(tester);
      expect(tester.widget<TextField>(composer).controller!.text, '已有草稿');
      expect(tester.takeException(), isNull);
    },
    skip: !studioDirectAccountEnabled,
  );
}
