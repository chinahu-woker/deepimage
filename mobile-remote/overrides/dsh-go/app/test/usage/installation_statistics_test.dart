import 'dart:convert';

import 'package:dsh_app/usage/installation_statistics.dart';
import 'package:dsh_app/usage/usage_net.dart';
import 'package:dsh_app/state/app_info.dart';
import 'package:dsh_app/ui/settings/installation_statistics_switch.dart';
import 'package:dsh_app/ui/settings/privacy_page.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../shell/golden_harness.dart';

class _Transport implements CancellableUsageHttp {
  final reports = <Map<String, dynamic>>[];
  @override
  void cancelPending() {}
  @override
  Future<int> post(
    Uri url,
    String json, {
    Duration timeout = const Duration(seconds: 10),
  }) async {
    expect(url.path, '/api/v1/usage/installations');
    reports.add(jsonDecode(json) as Map<String, dynamic>);
    return 200;
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  testWidgets('installation statistics can be disabled from privacy settings', (tester) async {
    SharedPreferences.setMockInitialValues({'relay.installation.consent': true});
    final transport = _Transport();
    usePhoneSurface(tester);
    await tester.pumpWidget(goldenApp(
      home: const PrivacyPage(),
      brightness: Brightness.light,
      overrides: [installationTransport.overrideWithValue(transport)],
    ));
    await tester.pumpAndSettle();
    final tile = find.descendant(of: find.byType(InstallationStatisticsSwitch), matching: find.byType(SwitchListTile));
    expect(tester.widget<SwitchListTile>(tile).value, isTrue);
    await tester.ensureVisible(tile);
    await tester.tap(tile);
    await tester.pumpAndSettle();
    expect(tester.widget<SwitchListTile>(tile).value, isFalse);
    expect((await SharedPreferences.getInstance()).getBool('relay.installation.consent'), isFalse);
  }, skip: !AppInfo.deepOperationRelay);

  test('a paused app defers an opted-in report until it resumes', () async {
    SharedPreferences.setMockInitialValues({'relay.installation.consent': true});
    final transport = _Transport();
    final container = ProviderContainer(overrides: [installationTransport.overrideWithValue(transport)]);
    addTearDown(container.dispose);
    final stats = container.read(installationConsent.notifier)..setForeground(false);
    await container.read(installationConsent.future);
    await stats.report();
    expect(transport.reports, isEmpty);
    stats.setForeground(true);
    await pumpEventQueue();
    expect(transport.reports, hasLength(1));
    stats.setForeground(false);
    stats.setForeground(true);
    await pumpEventQueue();
    expect(transport.reports, hasLength(1));
  });

  test('opted-in installations retain one ID through disable, re-enable and app restarts', () async {
    SharedPreferences.setMockInitialValues({});
    final transport = _Transport();
    ProviderContainer open() => ProviderContainer(
      overrides: [installationTransport.overrideWithValue(transport)],
    );
    var scope = open();
    expect(await scope.read(installationConsent.future), isFalse);
    expect(transport.reports, isEmpty);
    await scope.read(installationConsent.notifier).setEnabled(true);
    await pumpEventQueue();
    final first = transport.reports.single;
    expect(first.keys, unorderedEquals(['id', 'version', 'platform', 'kind']));
    expect(first['kind'], 'app');
    await scope.read(installationConsent.notifier).setEnabled(false);
    scope.dispose();
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('relay.installation.last');
    scope = open();
    addTearDown(scope.dispose);
    expect(await scope.read(installationConsent.future), isFalse);
    await scope.read(installationConsent.notifier).report();
    expect(transport.reports, hasLength(1));
    await scope.read(installationConsent.notifier).setEnabled(true);
    await pumpEventQueue();
    expect(transport.reports, hasLength(2));
    expect(transport.reports.last['id'], first['id']);
  });
}
