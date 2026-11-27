import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:archive/archive.dart';
import 'package:dsh_app/knowledge/knowledge_import_page.dart';
import 'package:dsh_app/knowledge/knowledge_ingest.dart';
import 'package:dsh_app/knowledge/knowledge_page.dart';
import 'package:dsh_app/knowledge/knowledge_share.dart';
import 'package:dsh_app/knowledge/knowledge_state.dart';
import 'package:dsh_app/knowledge/knowledge_store.dart';
import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/links/app_links.dart';
import 'package:dsh_app/links/launcher_entries.dart';
import 'package:dsh_app/links/share_intake.dart';
import 'package:dsh_app/state/android_features.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/state/compose_inbox.dart';
import 'package:dsh_app/ui/shell/system_entry_host.dart';
import 'package:dsh_app/ui/theme/theme.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_riverpod/misc.dart' show Override;

import '../chat/support/harness.dart' show ChatHarness;

import 'package:flutter_test/flutter_test.dart';
// ignore: depend_on_referenced_packages
import 'package:path_provider_platform_interface/path_provider_platform_interface.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _Paths extends PathProviderPlatform {
  _Paths(this.root);
  final String root;
  @override
  Future<String?> getApplicationSupportPath() async => root;
  @override
  Future<String?> getTemporaryPath() async => root;
}

class _Scope extends Notifier<String?> {
  @override
  String? build() => 'fixture';
  void change(String? value) => state = value;
}

final _scope = NotifierProvider<_Scope, String?>(_Scope.new);

class _Account extends RelayAccountController {
  @override
  Future<RelayAccountState> build() async => const RelayAccountState();
}

Widget _app(Widget page, {LinkRouter? router, List<Override> overrides = const []}) => ProviderScope(
  overrides: [
    ...overrides,
    knowledgeScopeProvider.overrideWith((ref) => ref.watch(_scope)),
    relayAccountProvider.overrideWith(_Account.new),
    operatingSystemProvider.overrideWithValue('android'),
    recentShortcutsProvider.overrideWithValue(null),
    if (router != null) linkRouterProvider.overrideWithValue(router),
  ],
  child: MaterialApp(
    theme: buildLightTheme(accent: AppAccent.fromThemePack(ThemePack.studio), themePack: ThemePack.studio),
    locale: AppLocale.zhCN,
    supportedLocales: AppLocale.supported,
    localizationsDelegates: const [L10n.delegate, ...GlobalMaterialLocalizations.delegates],
    home: page,
  ),
);
Future<void> _until(WidgetTester tester, bool Function() done) async {
  for (var i = 0; i < 100 && !done(); i++) {
    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 10)));
    await tester.pump(const Duration(milliseconds: 50));
  }
  await tester.pumpAndSettle();
  expect(done(), isTrue);
}

void main() {
  late Directory root;
  late PathProviderPlatform previous;
  setUp(() {
    root = Directory.systemTemp.createTempSync('knowledge-intake-test-');
    previous = PathProviderPlatform.instance;
    PathProviderPlatform.instance = _Paths(root.path);
    SharedPreferences.setMockInitialValues({});
  });
  tearDown(() {
    PathProviderPlatform.instance = previous;
    root.deleteSync(recursive: true);
  });

  test('incoming bytes survive native cache pruning and serve chat without another disk read', () async {
    final file = File('${root.path}/记录.txt')..writeAsStringSync('客户确认周五交付');
    final draft = await KnowledgeShareDraft.read(
      IncomingShare(
        text: '选中的聊天记录',
        files: [SharedFile(path: file.path, name: '记录.txt')],
      ),
    );
    file.deleteSync();
    expect((await draft.items.last.input()).sections.single.text, '客户确认周五交付');
    final chat = await draft.compose(heldBytes: 0);
    expect(chat.text, contains('客户确认周五交付'));
    expect(chat.problems, isEmpty);
    draft.dispose();
  });

  test('oversized or unreadable items are explicit and never enter the import selection', () async {
    final large = File('${root.path}/large.txt')..writeAsBytesSync(List.filled(knowledgeFileLimit + 1, 65));
    final draft = await KnowledgeShareDraft.read(
      IncomingShare(
        files: [
          SharedFile(path: large.path, name: 'large.txt'),
          SharedFile(path: '${root.path}/missing.txt', name: 'missing.txt'),
        ],
      ),
    );
    expect(draft.items, isEmpty);
    expect(draft.unreadable, ['large.txt', 'missing.txt']);
    expect(
      offersKnowledgeImport(
        const IncomingShare(
          files: [SharedFile(path: '/photo', name: 'photo.jpg')],
        ),
      ),
      isFalse,
    );
  });

  test('readable WeChat record exports preserve messages, authors and time without fetching anything', () async {
    const xml =
        '<recordinfo><datalist><dataitem datatype="1"><sourcename>张三</sourcename><sourcetime>2026-11-25 10:00</sourcetime><datadesc>周五交付 &amp; 验收</datadesc></dataitem></datalist></recordinfo>';
    final record = await knowledgeFile('聊天记录.xml', utf8.encode(xml), kind: 'shared-file');
    expect(record.sections.single, (text: '周五交付 & 验收', location: '张三 · 2026-11-25 10:00'));
    const wrapper = '<msg><appmsg><recorditem><![CDATA[$xml]]></recorditem></appmsg></msg>';
    expect(knowledgeTextSections(wrapper), record.sections);
    expect(knowledgeTextSections('普通聊天文本').single.text, '普通聊天文本');
  });

  testWidgets('nested file tree deletes only the chosen source and refreshes without collapsing folders', (
    tester,
  ) async {
    final store = KnowledgeStore('fixture');
    final project = await store.createCategory('项目');
    final child = await store.createCategory('资料', parent: project);
    final source = await knowledgeFile('排期.txt', utf8.encode('delivery Friday'), kind: 'phone-file');
    await store.add(child, [source], current: () => true);
    final document = (await store.tree()).files.single;
    await tester.pumpWidget(_app(const KnowledgePage()));
    await _until(tester, () => find.text('项目').evaluate().isNotEmpty);
    await tester.tap(find.text('项目'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('资料'));
    await tester.pumpAndSettle();
    expect(find.text('排期.txt'), findsOneWidget);
    await tester.tap(find.byTooltip(appL10n.knowledgeFileActions));
    await tester.pumpAndSettle();
    await tester.tap(find.text(appL10n.knowledgeDelete));
    await tester.pumpAndSettle();
    await tester.tap(find.text('取消'));
    await tester.pumpAndSettle();
    expect(await store.document(document.id), isNotNull);
    await tester.tap(find.byTooltip(appL10n.knowledgeFileActions));
    await tester.pumpAndSettle();
    await tester.tap(find.text(appL10n.knowledgeDelete));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(FilledButton, appL10n.knowledgeDelete));
    await _until(tester, () => find.text('排期.txt').evaluate().isEmpty);
    expect(find.text('资料'), findsOneWidget);
    expect(await store.document(document.id), isNull);
    expect(await store.original(document.id), isNull);
    expect(await tester.runAsync(() => store.lexical(project, ['delivery'])), isEmpty);
    expect(tester.takeException(), isNull);
  });

  testWidgets('import failure keeps choices, then imports only selected files into the chosen nested folder', (
    tester,
  ) async {
    final store = KnowledgeStore('fixture');
    final parent = await store.createCategory('Projects');
    final folder = await store.createCategory('Notes', parent: parent);
    final good = File('${root.path}/delivery.txt')..writeAsStringSync('delivery Monday');
    final bad = File('${root.path}/broken.docx')
      ..writeAsBytesSync(ZipEncoder().encode(Archive()..addFile(ArchiveFile('word/document.xml', 1, [60]))));
    final draft = (await tester.runAsync(
      () => KnowledgeShareDraft.read(
        IncomingShare(
          files: [
            SharedFile(path: good.path, name: 'delivery.txt'),
            SharedFile(path: bad.path, name: 'broken.docx'),
          ],
        ),
      ),
    ))!;
    await tester.pumpWidget(_app(KnowledgeImportPage(scope: 'fixture', draft: draft)));
    await _until(tester, () => find.byType(CheckboxListTile).evaluate().length == 2);
    await tester.tap(find.byType(DropdownButtonFormField<int>));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Projects / Notes').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text(appL10n.knowledgeImportAction));
    await _until(tester, () => find.text(appL10n.knowledgeImportFailed).evaluate().isNotEmpty);
    expect((await store.tree()).files, isEmpty, reason: 'failed batch is not partially saved');
    final badTile = find.ancestor(of: find.text('broken.docx'), matching: find.byType(CheckboxListTile));
    expect(tester.widget<CheckboxListTile>(badTile).value, isTrue);
    await tester.tap(badTile);
    await tester.pump();
    await tester.tap(find.text(appL10n.knowledgeImportAction));
    await _until(tester, () => find.text(appL10n.knowledgeImportSaved).evaluate().isNotEmpty);
    final files = (await store.tree()).files;
    expect(files.single.title, 'delivery.txt');
    expect(files.single.category, folder);
    expect(await store.original(files.single.id), utf8.encode('delivery Monday'));
    expect(tester.takeException(), isNull);
  });

  testWidgets('changing account retires import and its open preview without writing either account', (tester) async {
    final draft = await KnowledgeShareDraft.read(const IncomingShare(text: 'private selected chat'));
    await tester.pumpWidget(_app(KnowledgeImportPage(scope: 'fixture', draft: draft)));
    await _until(tester, () => find.byType(CheckboxListTile).evaluate().isNotEmpty);
    await tester.tap(find.byTooltip(appL10n.knowledgePreview));
    await tester.pumpAndSettle();
    final container = ProviderScope.containerOf(tester.element(find.byType(KnowledgeImportPage)));
    container.read(_scope.notifier).change('other');
    await tester.pumpAndSettle();
    expect(find.text('private selected chat'), findsNothing);
    expect(find.byType(SelectableText), findsNothing);
    expect((await KnowledgeStore('fixture').tree()).files, isEmpty);
    expect((await KnowledgeStore('other').tree()).files, isEmpty);
    expect(tester.takeException(), isNull);
  });

  testWidgets('knowledge preview can send the received text to chat without importing it', (tester) async {
    final router = LinkRouter(const Stream<Uri>.empty());
    addTearDown(router.dispose);
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      const MethodChannel('dsh/share'),
      (call) async => true,
    );
    addTearDown(
      () => tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(const MethodChannel('dsh/share'), null),
    );
    final harness = ChatHarness();
    await tester.pumpWidget(
      _app(
        const Scaffold(body: SystemEntryHost()),
        router: router,
        overrides: harness.overrides,
      ),
    );
    await tester.pumpAndSettle();
    await tester.binding.defaultBinaryMessenger.handlePlatformMessage(
      'dsh/share',
      const StandardMethodCodec().encodeMethodCall(const MethodCall('share', {'text': 'selected WeChat conversation'})),
      (_) {},
    );
    await _until(tester, () => find.text(appL10n.knowledgeUseInChat).evaluate().isNotEmpty);
    await tester.tap(find.text(appL10n.knowledgeUseInChat));
    await tester.pumpAndSettle();
    final container = ProviderScope.containerOf(tester.element(find.byType(SystemEntryHost)));
    expect(container.read(composeInboxProvider).single.text, 'selected WeChat conversation');
    expect((await KnowledgeStore('fixture').tree()).files, isEmpty);
    expect(tester.takeException(), isNull);
  });

  for (final entry in ['share', 'open']) {
    testWidgets('Android $entry opens received WeChat text files directly in knowledge preview', (tester) async {
      final file = File('${root.path}/selected-chat.txt')..writeAsStringSync('selected messages from WeChat');
      final router = LinkRouter(const Stream<Uri>.empty());
      addTearDown(router.dispose);
      tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
        const MethodChannel('dsh/share'),
        (call) async => true,
      );
      addTearDown(
        () => tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(const MethodChannel('dsh/share'), null),
      );
      await tester.pumpWidget(_app(const Scaffold(body: SystemEntryHost()), router: router));
      await tester.pumpAndSettle();
      if (entry == 'open') {
        unawaited(router.open(Uri.file(file.path)));
      } else {
        await tester.binding.defaultBinaryMessenger.handlePlatformMessage(
          'dsh/share',
          const StandardMethodCodec().encodeMethodCall(
            MethodCall('share', {
              'files': [
                {'path': file.path, 'name': 'selected-chat.txt', 'mime': 'text/plain'},
              ],
            }),
          ),
          (_) {},
        );
      }
      await _until(tester, () => find.byType(KnowledgeImportPage).evaluate().isNotEmpty);
      await _until(tester, () => find.text('selected-chat.txt').evaluate().isNotEmpty);
      await tester.tap(find.text(appL10n.knowledgeImportAction));
      await _until(tester, () => find.text(appL10n.knowledgeImportSaved).evaluate().isNotEmpty);
      final tree = await KnowledgeStore('fixture').tree();
      expect(tree.files.single.title, 'selected-chat.txt');
      expect(tree.files.single.category, tree.folders.singleWhere((folder) => folder.wechat).id);
      await tester.tap(find.text(appL10n.knowledgeViewLibrary));
      await _until(tester, () => find.byType(KnowledgePage).evaluate().isNotEmpty);
      await _until(tester, () => find.text('selected-chat.txt').evaluate().isNotEmpty);
      expect(
        file.existsSync(),
        entry == 'open',
        reason: 'opened files may be original paths; only share cache copies are consumed',
      );
      expect(tester.takeException(), isNull);
    });
  }
}
