import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/state/android_features.dart';
import 'package:dsh_app/ui/chat/widgets/plus_panel.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import '../chat/support/harness.dart';

void main() {
  for (final os in ['android', 'ohos']) {
    testWidgets('composer exposes the publish handoff only on its supported host: $os', (tester) async {
      final harness = ChatHarness(newChatCatalogs: true, session: null);
      PlusChoice? choice;
      await tester.pumpWidget(
        testApp(
          Builder(
            builder: (context) => Scaffold(
              body: TextButton(
                onPressed: () async {
                  choice = await showPlusPanel(context, files: false);
                },
                child: const Text('open'),
              ),
            ),
          ),
          overrides: [...harness.overrides, operatingSystemProvider.overrideWithValue(os)],
        ),
      );
      await tester.tap(find.text('open'));
      await pumpFrames(tester, 12);
      if (os == 'android') {
        expect(find.text(appL10n.socialTitle), findsOneWidget);
        await tester.tap(find.text(appL10n.socialTitle));
        await pumpFrames(tester, 12);
        expect(choice, isA<SocialPublishChoice>());
      } else {
        expect(find.text(appL10n.socialTitle), findsNothing);
      }
      expect(tester.takeException(), isNull);
    });
  }
}
