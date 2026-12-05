import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/ui/chat/chat_screen.dart';
import 'package:dsh_app/ui/chat/empty_state.dart';
import 'package:dsh_app/ui/chat/model_sheet.dart';
import 'package:dsh_app/ui/theme/theme.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'model_sheet_test.dart' show multiCatalog;
import 'support/harness.dart';

void main() {
  testWidgets('model synchronization uses the same Studio home as the ready connection', (tester) async {
    usePhoneView(tester);
    const pack = ThemePack.studio;
    final theme = buildLightTheme(accent: AppAccent.fromThemePack(pack), themePack: pack);
    final ready = ValueNotifier(false);
    addTearDown(ready.dispose);
    await tester.pumpWidget(
      testApp(
        Theme(
          data: theme,
          child: Scaffold(
            body: SingleChildScrollView(
              child: ValueListenableBuilder<bool>(
                valueListenable: ready,
                builder: (_, connected, _) => ChatEmptyState(
                  connected: connected,
                  connecting: !connected,
                  connectionMessage: appL10n.studioSyncModelsProgress,
                  onSuggestion: (_) {},
                ),
              ),
            ),
          ),
        ),
      ),
    );
    final card = find.text(appL10n.studioWritePost);
    expect(card, findsOneWidget);
    expect(find.text(appL10n.studioSyncModelsProgress), findsOneWidget);
    expect(find.text(appL10n.viewSuggestWorkspace), findsNothing);
    final element = tester.element(card);
    final top = tester.getTopLeft(card);
    ready.value = true;
    await tester.pump();
    expect(tester.element(card), same(element));
    expect(tester.getTopLeft(card), top);
    expect(find.text(appL10n.studioSyncModelsProgress), findsNothing);
  });

  testWidgets('creative suggestions append to the current draft and model search spans channels', (tester) async {
    usePhoneView(tester);
    final harness = ChatHarness(newChatCatalogs: true, catalog: multiCatalog);
    const pack = ThemePack.studio;
    final theme = buildLightTheme(accent: AppAccent.fromThemePack(pack), themePack: pack);
    await tester.pumpWidget(
      testApp(
        Theme(data: theme, child: const ChatScreen()),
        overrides: harness.overrides,
      ),
    );
    await pumpFrames(tester, 10);
    final composer = find.byType(TextField).first;
    await tester.enterText(composer, '已有草稿');
    await tester.tap(find.text(appL10n.studioFindTopic));
    await pumpFrames(tester, 4);
    expect(tester.widget<TextField>(composer).controller!.text, '已有草稿\n${appL10n.studioTopicPrompt}');
    await tester.tap(find.byType(ComposerModelPill));
    await pumpFrames(tester, 8);
    final search = find.widgetWithText(TextField, appL10n.engineProviderSearchModels);
    await tester.enterText(search, 'kimi');
    await tester.pumpAndSettle();
    expect(find.text('Kimi-K2'), findsOneWidget);
    expect(find.text('GLM-4.6'), findsNothing);
  });

  testWidgets('long studio catalog keeps actions visible and commits only on save', (tester) async {
    usePhoneView(tester);
    final models = [for (var i = 0; i < 75; i++) ModelInfo(provider: 'gateway', id: 'qwen-$i', name: 'Qwen model $i')];
    final initial = ModelSelection(provider: 'gateway', model: models.first.id);
    final catalog = ModelCatalog(
      defaultSelection: initial,
      routableProviders: const ['gateway'],
      groups: [ProviderGroup('gateway', 'Gateway', models)],
      failures: const [],
    );
    final saved = <ModelSelection>[];
    const pack = ThemePack.studio;
    await tester.pumpWidget(
      testApp(
        Theme(
          data: buildLightTheme(accent: AppAccent.fromThemePack(pack), themePack: pack),
          child: Builder(
            builder: (context) => Scaffold(
              body: TextButton(
                child: const Text('open'),
                onPressed: () => showModelSheet(context, current: initial, onSelected: saved.add),
              ),
            ),
          ),
        ),
        overrides: ChatHarness(newChatCatalogs: true, catalog: catalog).overrides,
      ),
    );
    Future<void> open() async {
      await tester.tap(find.text('open'));
      await pumpFrames(tester, 8);
    }

    await open();
    expect(find.textContaining(appL10n.engineProviderModels(75)), findsOneWidget);
    final save = find.text(appL10n.commonSave);
    final page = find.ancestor(of: save, matching: find.byType(Scaffold)).first;
    final size = tester.view.physicalSize / tester.view.devicePixelRatio;
    expect(tester.getRect(page), Offset.zero & size);
    final position = tester.getCenter(save);
    expect(save.hitTestable(), findsOneWidget);
    await tester.drag(find.byType(CustomScrollView).last, const Offset(0, -480));
    await tester.pumpAndSettle();
    expect(tester.getCenter(save), position);
    await tester.enterText(find.byType(TextField), 'model 74');
    await tester.pumpAndSettle();
    tester.view.viewInsets = const FakeViewPadding(bottom: 880);
    await tester.pumpAndSettle();
    expect(tester.widget<EditableText>(find.byType(EditableText)).controller.text, 'model 74');
    expect(save.hitTestable(), findsOneWidget);
    expect(tester.getRect(save).bottom, lessThan(size.height - 440));
    tester.view.resetViewInsets();
    await tester.pumpAndSettle();
    await tester.tap(find.text('Qwen model 74'));
    await tester.tap(find.byTooltip(appL10n.commonClose));
    await tester.pumpAndSettle();
    expect(saved, isEmpty);
    await open();
    await tester.tap(find.text('Qwen model 1'));
    await tester.tap(save);
    await tester.pumpAndSettle();
    expect(saved.single.model, 'qwen-1');
    expect(saved.single.provider, 'gateway');
  });
}
