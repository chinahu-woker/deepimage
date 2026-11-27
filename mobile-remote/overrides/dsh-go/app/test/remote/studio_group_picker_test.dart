import 'dart:async';

import 'package:dsh_app/l10n/l10n.dart';
import 'package:dsh_app/state/studio_account_state.dart';
import 'package:dsh_app/ui/studio/studio_group_picker.dart';
import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:dsh_app/ui/studio/studio_relay_config.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../shell/golden_harness.dart';

class _Account extends StudioAccountController {
  final calls = <String>[];
  final result = Completer<bool>();
  @override
  Future<StudioAccount?> build() async => const StudioAccount('fixture-owner', 'fixture-cookie');
  @override
  Future<bool> selectGroup(String group) {
    calls.add(group);
    return result.future;
  }
}

void main() {
  testWidgets('permitted groups stay open on failure and reject duplicate selection', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    final account = _Account();
    await tester.pumpWidget(
      goldenApp(
        home: const Scaffold(body: StudioModelGroupControl()),
        brightness: Brightness.light,
        overrides: [
          studioAccountProvider.overrideWith(() => account),
          studioLoginModelProvider.overrideWithValue(const AsyncData(null)),
          studioModelGroupsProvider('fixture-owner').overrideWith(
            (_) async => const [StudioModelGroup('default'), StudioModelGroup('team', description: 'Team')],
          ),
        ],
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text(appL10n.studioGroupTitle));
    await tester.pumpAndSettle();
    expect(find.text('default'), findsOneWidget);
    expect(find.text('team'), findsOneWidget);
    await tester.tap(find.text('team'));
    await tester.pump();
    await tester.tap(find.text('default'));
    expect(account.calls, ['team']);
    account.result.complete(false);
    await tester.pumpAndSettle();
    expect(find.text(appL10n.studioGroupChangeFailed), findsOneWidget);
    expect(find.text('team'), findsOneWidget);
    expect(tester.takeException(), isNull);
  }, skip: !studioDirectAccountEnabled);
}
