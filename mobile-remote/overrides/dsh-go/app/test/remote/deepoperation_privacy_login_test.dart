import 'dart:convert';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/state/hosts_state.dart';
import 'package:dsh_app/ui/remote/deepoperation_login_sheet.dart';
import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../shell/golden_harness.dart';

void main() {
  testWidgets('a policy link failure keeps consent unchecked and explains the error', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const Scaffold(body: SingleChildScrollView(child: DeepOperationLoginForm())),
        brightness: Brightness.light,
        overrides: [urlOpenerProvider.overrideWithValue((_) async => false)],
      ),
    );
    await tester.pumpAndSettle();
    expect(
      tester.getTopLeft(find.text(appL10n.studioPrivacyAgree)).dy,
      greaterThan(tester.getBottomLeft(find.widgetWithText(FilledButton, appL10n.commonSignIn)).dy),
    );
    await tester.tap(find.text(appL10n.studioPrivacyPolicy));
    await tester.pump();
    expect(find.text(appL10n.studioPrivacyOpenFailed), findsOneWidget);
    expect(tester.widget<Checkbox>(find.byType(Checkbox)).value, isFalse);
    expect(tester.widget<FilledButton>(find.widgetWithText(FilledButton, appL10n.commonSignIn)).onPressed, isNull);
  });

  testWidgets('privacy consent gates password and verification submissions', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    final requests = <String>[];
    Uri? opened;
    final client = StudioNewApiClient(MockClient((request) async {
      requests.add(request.url.path);
      return http.Response(
        jsonEncode({
          'success': true,
          'data': {
            'require_verification': true,
            'flow_token': 'fixture-challenge',
            'methods': [
              {'method': '2fa', 'available': true},
            ],
          },
        }),
        200,
      );
    }));
    addTearDown(client.close);
    await tester.pumpWidget(
      goldenApp(
        home: const Scaffold(body: SingleChildScrollView(child: DeepOperationLoginForm())),
        brightness: Brightness.light,
        overrides: [
          studioNewApiClientProvider.overrideWithValue(() => client),
          urlOpenerProvider.overrideWithValue((uri) async {
            opened = uri;
            return true;
          }),
        ],
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text(appL10n.studioPrivacyPolicy));
    await tester.pump();
    expect(opened, Uri.parse('https://deepoperation.aikna.cn/privacy'));
    expect(tester.widget<Checkbox>(find.byType(Checkbox)).value, isFalse);
    expect(tester.widget<FilledButton>(find.widgetWithText(FilledButton, appL10n.commonSignIn)).onPressed, isNull);
    await tester.enterText(find.byType(TextField).at(0), 'fixture-user');
    await tester.enterText(find.byType(TextField).at(1), 'fixture-password');
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await tester.pump();
    expect(find.text(appL10n.studioPrivacyRequired), findsOneWidget);
    expect(requests, isEmpty);

    await tester.tap(find.byType(Checkbox));
    await tester.pump();
    expect(find.text(appL10n.studioPrivacyRequired), findsNothing);
    await tester.tap(find.widgetWithText(FilledButton, appL10n.commonSignIn));
    await tester.pumpAndSettle();
    expect(requests, ['/api/user/login']);
    expect(find.text(appL10n.studioVerifyTitle), findsOneWidget);

    await tester.tap(find.byType(Checkbox));
    await tester.pump();
    await tester.enterText(find.byType(TextField).at(1), '123456');
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await tester.pump();
    expect(find.text(appL10n.studioPrivacyRequired), findsOneWidget);
    expect(requests, ['/api/user/login']);
  }, skip: !studioDirectAccountEnabled);
}
