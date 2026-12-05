import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/ui/chat/widgets/thinking_pill.dart';
import 'package:dsh_app/ui/chat/widgets/tool_row.dart';
import 'package:dsh_app/ui/chat/widgets/web_search_activity.dart';
import 'package:dsh_app/ui/common/do_motion.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'support/harness.dart';

ToolChatItem _search(
  ToolStatus status, {
  Object? meta,
  List<Part> resultParts = const [],
}) => ToolChatItem(
  callId: 'search',
  name: 'web_search',
  arguments: '{"queries":["测试来源"]}',
  status: status,
  meta: meta,
  resultParts: resultParts,
);

void main() {
  testWidgets(
    'phone search switches from live progress to expandable source links',
    (tester) async {
      usePhoneView(tester);
      final item = ValueNotifier(_search(ToolStatus.running));
      addTearDown(item.dispose);
      await tester.pumpWidget(
        testApp(
          Scaffold(
            body: ValueListenableBuilder(
              valueListenable: item,
              builder: (_, value, _) => ToolRow(
                item: value,
                studioProgress: true,
                onRespond: (_, _) async {},
              ),
            ),
          ),
        ),
      );
      expect(find.text(appL10n.studioSearchRunning), findsOneWidget);
      expect(find.text('测试来源'), findsOneWidget);
      final mark = find.byType(DoLoadingMark);
      expect(mark, findsOneWidget);
      final labelStart = tester
          .getTopLeft(find.text(appL10n.studioSearchRunning))
          .dx;
      expect(find.byType(WebSearchLoading), findsNothing);
      await tester.tap(find.text(appL10n.studioSearchRunning));
      await pumpFrames(tester);
      final expanded = find.byType(WebSearchLoading);
      expect(find.descendant(of: expanded, matching: find.text('测试来源')), findsOneWidget);
      expect(find.descendant(of: expanded, matching: find.byType(FractionallySizedBox)), findsNothing);
      expect(mark, findsOneWidget);
      await tester.tap(find.text(appL10n.studioSearchRunning));
      await pumpFrames(tester);
      expect(find.byType(WebSearchLoading), findsNothing);

      item.value = _search(
        ToolStatus.succeeded,
        resultParts: [TextPart('完整检索结果')],
        meta: {
          'answer': '检索摘要',
          'sources': [
            {
              'url': 'https://example.com/original',
              'title': '真实来源',
              'snippet': '链接摘要',
            },
            {'url': 'https://example.com/original#duplicate', 'title': '重复来源'},
            {'url': 'javascript:alert(1)', 'title': '无效来源'},
          ],
        },
      );
      await tester.pumpAndSettle();
      expect(mark, findsNothing);
      expect(find.text(appL10n.studioSearchComplete), findsOneWidget);
      expect(
        tester.getTopLeft(find.text(appL10n.studioSearchComplete)).dx,
        labelStart,
      );
      expect(find.text(appL10n.studioSearchSources(1)), findsOneWidget);
      expect(find.text('真实来源').hitTestable(), findsNothing);
      await tester.tap(find.text(appL10n.studioSearchComplete));
      await tester.pumpAndSettle();
      expect(find.text('真实来源').hitTestable(), findsOneWidget);
      expect(find.text('example.com').hitTestable(), findsOneWidget);
      expect(find.text('链接摘要').hitTestable(), findsOneWidget);
      expect(find.text('检索摘要').hitTestable(), findsOneWidget);
      await tester.tap(find.text(appL10n.commonDetails));
      await tester.pumpAndSettle();
      expect(find.byType(ToolDetail).hitTestable(), findsOneWidget);
      expect(find.text('重复来源'), findsNothing);
      expect(find.text('无效来源'), findsNothing);
    },
  );

  testWidgets(
    'phone thinking shows a compact row and reveals the reasoning on tap',
    (tester) async {
      usePhoneView(tester);
      const reasoning = '第一行\n第二行的思考内容';
      await tester.pumpWidget(
        testApp(
          const Scaffold(
            body: ThinkingPill(
              reasoning: reasoning,
              active: true,
              streaming: true,
              studioProgress: true,
            ),
          ),
        ),
      );
      final toggle = find.text(appL10n.chatThinkingActive);
      expect(toggle, findsOneWidget);
      expect(find.byType(DoLoadingMark), findsOneWidget);
      expect(find.textContaining('第二行的思考内容').hitTestable(), findsNothing);
      await tester.tap(toggle);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 500));
      expect(
        find.textContaining('第二行的思考内容', findRichText: true).hitTestable(),
        findsWidgets,
      );
    },
  );
}
