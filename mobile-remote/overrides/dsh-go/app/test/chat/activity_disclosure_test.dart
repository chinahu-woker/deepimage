import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/ui/chat/chat_rows.dart';
import 'package:dsh_app/ui/chat/widgets/approval_card.dart';
import 'package:dsh_app/ui/chat/widgets/turn_process.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'support/harness.dart';
import 'support/sample_chat.dart';

void main() {
  test('mixed activity stops at approvals, failed tools, drafts and replies', () {
    final rows = deriveRows(
      foldActivity: true,
      running: true,
      items: [
        user(1, '开始'),
        assistant(2, '', reasoning: '检查项目'),
        tool('1', 'read', {'path': 'README.md'}),
        assistant(3, '', reasoning: '检查配置'),
        tool('2', 'bash', {}, status: ToolStatus.awaitingApproval, pending: approval),
        tool('3', 'read', {}, status: ToolStatus.failed),
        assistant(4, '这是回复'),
        assistant(5, '', reasoning: '进行中', streaming: true),
      ],
    );
    expect(rows.map((r) => r.runtimeType), [
      UserRow,
      ActivityRunRow,
      ToolCallRow,
      ToolCallRow,
      AssistantRow,
      AssistantRow,
    ]);
    expect((rows[1] as ActivityRunRow).steps.length, 3);
    expect((rows[2] as ToolCallRow).item.pendingApproval, same(approval));
  });

  test('a completed turn with a late approval still offers the decision inline', () {
    final now = DateTime(2026);
    final rows = deriveRows(
      foldActivity: true,
      foldTurns: true,
      items: [
        assistant(2, '', reasoning: 'read'),
        tool('r', 'read', {}),
        tool('x', 'bash', {}, status: ToolStatus.awaitingApproval, pending: approval),
        assistant(4, 'done'),
      ],
      approvals: [approval],
      turns: [
        TurnTrace(
          turn: 1,
          startSeq: 1,
          start: now,
          endSeq: 5,
          end: now,
          endReason: const TurnEndReason('completed'),
          spans: const [],
        ),
      ],
    );
    expect(rows.whereType<ToolCallRow>().single.item.pendingApproval, same(approval));
    expect(rows.whereType<ApprovalRow>(), isEmpty);
  });

  testWidgets('expanding activity or the full permission reason never submits a decision', (tester) async {
    AppLocale.use(AppLocale.zhCN);
    const reason = '此次操作请求 danger-full-access 权限。请确认当前工作目录以及操作的具体参数。操作涉及的权限、命令和作用范围可以在此查看，确认后才会继续。';
    const request = ApprovalRequest(eventId: 'a1', sessionId: 's1', toolName: 'plugin_manager', reason: reason);
    final steps = ActivityRunRow([for (var i = 0; i < 3; i++) AssistantRow(assistant(i, '', reasoning: '步骤 $i'))]);
    final decisions = <ApprovalDecision>[];
    await tester.pumpWidget(
      testApp(
        Scaffold(
          body: Align(
            alignment: Alignment.topCenter,
            child: SizedBox(
              width: 320,
              child: ListView(
                children: [
                  ActivityDisclosure(row: steps, buildRow: (r) => Text((r as AssistantRow).item.reasoning)),
                  ApprovalCard(request: request, onRespond: (_, decision) async => decisions.add(decision)),
                ],
              ),
            ),
          ),
        ),
      ),
    );
    expect(find.text('步骤 0'), findsNothing);
    await tester.tap(find.text(appL10n.deepOperationActivity));
    await tester.pumpAndSettle();
    expect(find.text('步骤 0'), findsOneWidget);
    await tester.tap(find.text(appL10n.deepOperationActivity));
    await tester.pumpAndSettle();
    expect(find.text('步骤 0'), findsNothing);
    await tester.tap(find.text(appL10n.commonDetails));
    await tester.pumpAndSettle();
    expect(tester.widget<Text>(find.text(reason)).maxLines, isNull);
    expect(decisions, isEmpty);
    await tester.tap(find.text(appL10n.chatAllowOnce));
    await tester.pumpAndSettle();
    expect(decisions, [ApprovalDecision.allowOnce]);
  });
}
