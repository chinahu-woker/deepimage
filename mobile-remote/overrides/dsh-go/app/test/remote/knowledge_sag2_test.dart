import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:dsh_app/knowledge/knowledge_ingest.dart';
import 'package:dsh_app/knowledge/knowledge_state.dart';
import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/remote/secret_store.dart';
import 'package:dsh_app/ui/studio/studio_model.dart';
import 'package:dsh_app/ui/studio/studio_phone_chat.dart';
import 'package:flutter/material.dart';
// ignore: depend_on_referenced_packages
import 'package:path_provider_platform_interface/path_provider_platform_interface.dart';

import '../shell/golden_harness.dart';

import 'package:dsh_app/knowledge/knowledge_store.dart';
import 'package:dsh_app/knowledge/sag2.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sqlite3/sqlite3.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

class _TestPaths extends PathProviderPlatform {
  _TestPaths(this.folder);
  final String folder;
  @override
  Future<String?> getApplicationSupportPath() async => folder;
}

void main() {
  testWidgets(
    'phone chat submits only the selected category and opens the model citation',
    (tester) async {
      const scope = 'fixture-storage';
      final temp = Directory.systemTemp.createTempSync('knowledge-chat-test-');
      final previous = PathProviderPlatform.instance;
      PathProviderPlatform.instance = _TestPaths(temp.path);
      addTearDown(() {
        PathProviderPlatform.instance = previous;
        temp.deleteSync(recursive: true);
      });
      final secrets = MemorySecretStore();
      await secrets.write(
        'studio.model.fixture-account',
        const StudioModelSettings(
          key: 'test-model-key',
          model: 'test',
        ).encode(),
      );
      await secrets.write(
        knowledgeSettingsKey(scope),
        const SagSettings(
          'https://fixture.invalid/decisions',
          'Zev-1',
          'test',
        ).encode(),
      );
      final store = KnowledgeStore(scope);
      const marker = 'delivery occurs on Friday';
      final work = await store.createCategory('项目分类');
      final private = await store.createCategory('私人分类');
      await store.add(work, [
        await knowledgeFile(
          '交付说明.txt',
          utf8.encode(marker),
          kind: 'phone-file',
        ),
      ], current: () => true);
      await store.add(private, [
        await knowledgeFile(
          '私人.txt',
          utf8.encode('delivery occurs on Saturday'),
          kind: 'phone-file',
        ),
      ], current: () => true);
      final hit = (await tester.runAsync(
        () => store.lexical(work, ['delivery']),
      ))!.single;
      usePhoneSurface(tester);
      var requests = 0;
      var rateLimited = false;
      Future<void> finishLookup(int count) async {
        for (var i = 0; i < 50 && requests < count; i++) {
          await tester.runAsync(
            () => Future<void>.delayed(const Duration(milliseconds: 10)),
          );
          await tester.pump();
        }
        await tester.pumpAndSettle();
      }

      await tester.pumpWidget(
        goldenApp(
          home: const Scaffold(
            body: StudioPhoneChat(accountId: 'fixture-account'),
          ),
          brightness: Brightness.light,
          overrides: [
            secretStoreProvider.overrideWithValue(secrets),
            knowledgeScopeProvider.overrideWithValue(scope),
            knowledgeHttpClientProvider.overrideWithValue(
              () => MockClient((request) async {
                expect(request.body, contains(marker));
                expect(request.body, isNot(contains('Saturday')));
                if (rateLimited) return http.Response('', 429);
                final ids = (jsonDecode(request.body)['questions'] as Map).keys;
                return http.Response(
                  jsonEncode({
                    'answers': {
                      for (final id in ids) id: {'type': 'noul', 'noul': .99},
                    },
                  }),
                  200,
                  headers: {'content-type': 'application/json; charset=utf-8'},
                );
              }),
            ),
            studioModelClientProvider.overrideWithValue(
              () => MockClient((request) async {
                requests++;
                expect(request.body, contains(marker));
                expect(request.body, isNot(contains('Saturday')));
                return http.Response(
                  jsonEncode({
                    'choices': [
                      {
                        'message': {
                          'content':
                              '[查看来源](deepoperation-knowledge://source/${hit.id})',
                        },
                      },
                    ],
                  }),
                  200,
                  headers: {'content-type': 'application/json; charset=utf-8'},
                );
              }),
            ),
          ],
        ),
      );
      final open = find.byWidgetPredicate(
        (widget) =>
            widget is ActionChip &&
            widget.label is Text &&
            const [
              '引用知识库',
              'Use knowledge base',
            ].contains((widget.label as Text).data),
      );
      await tester.tap(open);
      await tester.pumpAndSettle();
      await tester.tap(find.text('项目分类'));
      await tester.pumpAndSettle();
      await tester.enterText(find.byType(TextField), 'When is delivery?');
      await tester.tap(find.byTooltip(appL10n.studioSend));
      await tester.pumpAndSettle();
      await finishLookup(1);
      expect(requests, 1);
      await tester.tap(find.text('查看来源', findRichText: true));
      await tester.pumpAndSettle();
      expect(find.text(marker), findsOneWidget);
      expect(find.text('交付说明.txt'), findsWidgets);
      await tester.binding.handlePopRoute();
      await tester.pumpAndSettle();
      rateLimited = true;
      await tester.tap(open);
      await tester.pumpAndSettle();
      await tester.tap(find.text('项目分类'));
      await tester.pumpAndSettle();
      await tester.enterText(find.byType(TextField), 'When is delivery?');
      await tester.tap(find.byTooltip(appL10n.studioSend));
      await tester.pumpAndSettle();
      await finishLookup(2);
      expect(requests, 2);
    },
  );

  test('SAG2 follows source evidence within the selected category and keeps citations', () async {
    final root = await Directory.systemTemp.createTemp('knowledge-test-');
    addTearDown(() => root.delete(recursive: true));
    final store = KnowledgeStore('owner', root: () async => root);
    final work = await store.createCategory('工作');
    final private = await store.createCategory('个人');
    final file = await knowledgeFile(
      '排期.txt',
      utf8.encode('Rover 的交付日改成周五。'),
      kind: 'phone-file',
    );
    const chat = KnowledgeInput(
      key: 'sync-1',
      title: '项目群',
      kind: 'wechat-message',
      origin: '项目群 · 张三 · 2026-11-25',
      sections: [(text: '物流项目代号是 Rover。', location: '2026-11-25')],
    );
    expect(await store.add(work, [file, chat], current: () => true), 2);
    expect(await store.add(work, [file, chat], current: () => true), 0);
    await store.add(private, [
      await knowledgeFile(
        '私人.txt',
        utf8.encode('物流项目 Rover 的时间是周六。'),
        kind: 'wechat-file',
      ),
    ], current: () => true);

    final rounds = <List<String>>[];
    final hits = await Sag2(store, (question, candidates, evidence) async {
      rounds.add(candidates.map((hit) => hit.title).toList());
      return {for (final hit in candidates) hit.id: .95};
    }).retrieve(work, '物流项目代号', current: () => true);
    expect(rounds.first, ['项目群']);
    expect(rounds.skip(1).expand((items) => items), contains('排期.txt'));
    expect(hits.map((hit) => hit.title), unorderedEquals(['项目群', '排期.txt']));
    final schedule = hits.singleWhere((hit) => hit.title == '排期.txt');
    expect(await store.citation(schedule.id), schedule);
    expect(
      await store.original(schedule.document),
      utf8.encode('Rover 的交付日改成周五。'),
    );
    expect(
      knowledgeContext('什么时候交付？', hits),
      contains('deepoperation-knowledge://source/${schedule.id}'),
    );
    final fresh = await KnowledgeStore(
      'other',
      root: () async => root,
    ).categories();
    expect(fresh.single.wechat, isTrue);
    expect(fresh.single.count, 0);
    await store.deleteDocument(work, schedule.document);
    expect(await store.lexical(work, ['周五']), isEmpty);
    expect(await store.citation(schedule.id), isNull);
  });

  test('failed or late scoring keeps local sources and a cancelled send releases none', () async {
    final root = await Directory.systemTemp.createTemp('knowledge-budget-');
    addTearDown(() => root.delete(recursive: true));
    final store = KnowledgeStore('owner', root: () async => root);
    final selected = await store.createCategory('Selected');
    final other = await store.createCategory('Other');
    for (final folder in [selected, other]) {
      await store.add(folder, [
        await knowledgeFile(
          'Schedule.txt',
          utf8.encode('Rover delivery is Friday.'),
          kind: 'phone-file',
        ),
      ], current: () => true);
    }
    final expected = (await store.lexical(selected, ['rover'])).single;
    final unavailable = Sag2(
      store,
      (_, _, _) async => throw http.ClientException('offline'),
    );
    expect(await unavailable.retrieve(selected, 'Rover', current: () => true), [
      expected,
    ]);
    final stalled = Completer<Map<int, double>>();
    final slow = Sag2(store, (_, _, _) => stalled.future);
    expect(
      await slow.retrieve(
        selected,
        'Rover',
        current: () => true,
        scoringBudget: const Duration(milliseconds: 10),
      ),
      [expected],
    );
    final started = Completer<void>();
    var active = true;
    final cancelled = Sag2(store, (_, _, _) {
      started.complete();
      return stalled.future;
    }).retrieve(selected, 'Rover', current: () => active);
    await started.future;
    active = false;
    stalled.complete({expected.id: 1});
    expect(await cancelled, isEmpty);
    var calls = 0;
    final low = Sag2(store, (_, hits, _) async {
      calls++;
      return {for (final hit in hits) hit.id: .1};
    });
    expect(await low.retrieve(selected, 'Rover', current: () => true), [
      expected,
    ]);
    expect(
      await low.retrieve(selected, 'Zircon', current: () => true),
      isEmpty,
    );
    expect(
      await low.retrieve(
        selected,
        'When is the blue vehicle available?',
        current: () => true,
      ),
      isEmpty,
    );
    expect(calls, 2);
  });

  test('folder import preserves subfolders, siblings and the default WeChat destination', () async {
    final root = await Directory.systemTemp.createTemp('knowledge-tree-test-');
    addTearDown(() => root.delete(recursive: true));
    final store = KnowledgeStore('folder-owner', root: () async => root);
    final wechat = await store.wechatCategory();
    final other = await store.createCategory('Other');
    await store.createCategory('2026', parent: other);
    final note = await knowledgeFile(
      'note.txt',
      utf8.encode('retained milestone'),
      kind: 'phone-file',
    );
    final folder = (
      name: 'Projects',
      folders: const <List<String>>[
        ['2026'],
        ['2026', 'Empty'],
      ],
      files: [
        (path: ['2026'], file: note),
      ],
    );
    final imported = await store.importFolder(
      null,
      folder,
      current: () => true,
    );
    final repeated = await store.importFolder(
      null,
      folder,
      current: () => true,
    );
    expect(imported.count, 1);
    expect(repeated, (category: imported.category, count: 0));
    final tree = await store.tree();
    final nested = tree.folders.singleWhere(
      (row) => row.parent == imported.category,
    );
    expect(nested.name, '2026');
    expect(
      tree.folders.singleWhere((row) => row.parent == nested.id).name,
      'Empty',
    );
    expect(tree.files.single.category, nested.id);
    expect(
      (await store.lexical(imported.category, ['milestone'])).single.title,
      'note.txt',
    );
    expect(await store.lexical(other, ['milestone']), isEmpty);
    expect(tree.folders.singleWhere((row) => row.wechat).id, wechat);
    expect(await store.wechatCategory(), wechat);
  });

  test('flat schema upgrades without changing existing files, citations or WeChat category ID', () async {
    final root = await Directory.systemTemp.createTemp(
      'knowledge-migration-test-',
    );
    addTearDown(() => root.delete(recursive: true));
    const account = 'previous-schema';
    final digest = knowledgeDigest(utf8.encode(account));
    final db = sqlite3.open('${root.path}/knowledge-$digest.sqlite');
    db.execute('''
      CREATE TABLE category (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE COLLATE NOCASE);
      CREATE TABLE document (
        id INTEGER PRIMARY KEY AUTOINCREMENT, category INTEGER NOT NULL REFERENCES category(id) ON DELETE CASCADE,
        source_key TEXT NOT NULL, title TEXT NOT NULL, kind TEXT NOT NULL, origin TEXT NOT NULL, original BLOB,
        UNIQUE(category, source_key)
      );
      CREATE TABLE passage (
        id INTEGER PRIMARY KEY AUTOINCREMENT, document INTEGER NOT NULL REFERENCES document(id) ON DELETE CASCADE,
        location TEXT NOT NULL, text TEXT NOT NULL
      );
      INSERT INTO category(id, name) VALUES (11, '微信聊天记录'), (15, 'Projects');
      INSERT INTO document(id, category, source_key, title, kind, origin) VALUES (20, 15, 'fixture', 'Old file', 'phone-file', 'Old file');
      INSERT INTO passage(id, document, location, text) VALUES (30, 20, 'original', 'Existing passage');
    ''');
    db.close();
    final store = KnowledgeStore(account, root: () async => root);
    expect(await store.wechatCategory(), 11);
    final tree = await store.tree();
    expect(tree.folders.map((row) => row.id), unorderedEquals([11, 15]));
    expect(tree.files.single.id, 20);
    expect((await store.citation(30))?.text, 'Existing passage');
    final child = await store.createCategory('Nested', parent: 15);
    expect(
      (await store.categories()).singleWhere((row) => row.id == child).parent,
      15,
    );
  });

  test(
    'JEV sends matching noul candidates and validates probabilities',
    () async {
      const source = (
        id: 7,
        document: 3,
        title: '排期.txt',
        origin: '排期',
        location: '',
        text: '周五交付',
      );
      final client = MockClient((request) async {
        final body = jsonDecode(request.body) as Map;
        expect(body['model'], 'Zev-1');
        expect(
          jsonDecode(body['state'] as String)['original_question'],
          '什么时候交付？',
        );
        expect(
          body['questions']['candidate_7']['instructions']['candidate_passage'],
          source.text,
        );
        return http.Response(
          jsonEncode({
            'answers': {
              'candidate_7': {'type': 'noul', 'noul': .9},
            },
          }),
          200,
        );
      });
      addTearDown(client.close);
      expect(
        await scoreSagEvidence(
          client,
          const SagSettings(
            'https://fixture.invalid/decisions',
            'Zev-1',
            'test',
          ),
          '什么时候交付？',
          [source],
          [],
        ),
        {7: .9},
      );
    },
  );

  test(
    'Laya routes by language and accepts both single-decision response IDs',
    () async {
      const source = (
        id: 7,
        document: 3,
        title: 'Schedule.txt',
        origin: '',
        location: '',
        text: 'Delivery is on Friday.',
      );
      const chinese = (
        id: 8,
        document: 4,
        title: '交付.txt',
        origin: '',
        location: '',
        text: '交付日期是周五。',
      );
      final usedModels = <String>[];
      final client = MockClient((request) async {
        expect(request.url, Uri.parse(studioModelUrl));
        expect(request.headers['Authorization'], 'Bearer fixture');
        expect(request.followRedirects, isFalse);
        final body = jsonDecode(request.body) as Map;
        final messages = body['messages'] as List;
        expect(messages.first['role'], 'system');
        expect(messages.last['role'], 'user');
        final data = jsonDecode(messages.last['content'] as String) as Map;
        expect(data['question'], 'When is delivery?');
        final model = body['model'] as String;
        usedModels.add(model);
        final hit = model == studioLayaEnglish ? source : chinese;
        expect(data['candidate'], hit.text);
        final questions = body['questions'] as Map;
        final id = 'candidate_${hit.id}';
        expect(questions.keys.single, id);
        expect(questions[id]['type'], 'noul');
        expect(questions[id]['instructions'], isA<String>());
        expect(body.containsKey('state'), isFalse);
        expect(body.containsKey('max_tokens'), isFalse);
        return http.Response(
          jsonEncode({
            'choices': [
              {
                'message': {
                  'content': jsonEncode({
                    'answers': {
                      if (model == studioLayaEnglish)
                        id: {'type': 'noul', 'noul': .8},
                      'decision': {'type': 'noul', 'noul': .9},
                    },
                  }),
                },
              },
            ],
          }),
          200,
        );
      });
      addTearDown(client.close);
      expect(
        await scoreLayaEvidence(
          client,
          const StudioModelSettings(
            key: 'fixture',
            model: 'chat',
            decisionModels: [studioLayaEnglish, studioLayaMultilingual],
          ),
          'When is delivery?',
          [source, chinese],
          [],
          current: () => true,
        ),
        {7: .8, 8: .9},
      );
      expect(
        usedModels,
        unorderedEquals([studioLayaEnglish, studioLayaMultilingual]),
      );
    },
  );
}
