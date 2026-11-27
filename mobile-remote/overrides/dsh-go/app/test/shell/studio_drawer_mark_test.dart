import 'package:dsh_app/ui/shell/home_shell.dart';
import 'package:dsh_app/ui/shell/studio_drawer_mark.dart';
import 'package:dsh_app/ui/theme/theme.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import '../chat/support/harness.dart';
import 'adaptive/support.dart' show homeOverrides;

void main() {
  for (final reducedNavigation in [false, true]) {
    testWidgets('Studio drawer tap follows navigation motion even without decorative effects ($reducedNavigation)', (
      tester,
    ) async {
      usePhoneView(tester);
      const pack = ThemePack.studio;
      await tester.pumpWidget(
        testApp(
          Builder(
            builder: (context) => MediaQuery(
              data: MediaQuery.of(context).copyWith(disableAnimations: true),
              child: AppMotionScope(
                fluid: false,
                reduceNavigation: reducedNavigation,
                child: Theme(
                  data: buildLightTheme(accent: AppAccent.fromThemePack(pack), themePack: pack),
                  child: const HomeShell(),
                ),
              ),
            ),
          ),
          overrides: homeOverrides(),
        ),
      );
      await pumpFrames(tester, 8);
      final mark = find.byType(StudioDrawerMark);
      final origin = tester.getCenter(mark);
      for (final end in [1.0, 0.0]) {
        await tester.tapAt(origin);
        await tester.pump();
        await tester.pump(const Duration(milliseconds: 70));
        if (reducedNavigation) {
          expect(tester.widget<StudioDrawerMark>(mark).progress, end);
        } else {
          final moving = find.byWidgetPredicate((w) => w is StudioDrawerMark && w.progress > 0 && w.progress < 1);
          expect(moving, findsOneWidget);
          expect((tester.getCenter(moving) - origin).distance, lessThan(1));
        }
        await pumpFrames(tester, 10);
        expect(tester.widget<StudioDrawerMark>(mark).progress, end);
      }
    });
  }

  testWidgets('Studio wordmark stays anchored through a drag, reversal, and dismissal', (tester) async {
    usePhoneView(tester);
    const pack = ThemePack.studio;
    await tester.pumpWidget(
      testApp(
        Theme(
          data: buildLightTheme(accent: AppAccent.fromThemePack(pack), themePack: pack),
          child: const HomeShell(),
        ),
        overrides: homeOverrides(),
      ),
    );
    await pumpFrames(tester, 8);
    expect(find.byKey(const ValueKey('chat-title-pill')), findsNothing);
    expect(find.byKey(const ValueKey('chat-call')).hitTestable(), findsOneWidget);
    expect(find.text('本地 · 工作台'), findsOneWidget);
    final mark = find.byType(StudioDrawerMark);
    final origin = tester.getCenter(mark);
    final gesture = await tester.startGesture(const Offset(10, 210));
    await gesture.moveBy(const Offset(40, 0));
    await tester.pump();
    await gesture.moveBy(const Offset(134, 0));
    await tester.pump();
    final moving = find.byWidgetPredicate((w) => w is StudioDrawerMark && w.progress > 0 && w.progress < 1);
    final forward = tester.widget<StudioDrawerMark>(moving).progress;
    expect((tester.getCenter(moving) - origin).distance, lessThan(1));
    await gesture.moveBy(const Offset(-40, 0));
    await tester.pump();
    expect(tester.widget<StudioDrawerMark>(moving).progress, lessThan(forward));
    expect((tester.getCenter(moving) - origin).distance, lessThan(1));
    await gesture.moveBy(const Offset(225, 0));
    await gesture.up();
    await pumpFrames(tester, 10);
    expect(tester.widget<StudioDrawerMark>(mark).progress, 1);
    expect((tester.getCenter(mark) - origin).distance, lessThan(1));
    await tester.tapAt(origin);
    await pumpFrames(tester, 10);
    expect(tester.widget<StudioDrawerMark>(mark).progress, 0);
    expect(tester.getCenter(mark), origin);
  });
}
