import 'dart:convert';

import 'package:crypto/crypto.dart';
import 'package:dsh_app/state/studio_account_state.dart';
import 'package:dsh_app/ui/studio/studio_model.dart';
import 'package:flutter/widgets.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:dsh_app/diagnostics/error_sync.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _Account extends StudioAccountController {
  @override
  Future<StudioAccount> build() async => const StudioAccount('owner', 'fixture');
  @override
  Future<String> accessToken() async => 'fixture-access';
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  test('paused diagnostics keep queued reports until resume and sleep again after delivery', () async {
    final binding = TestWidgetsFlutterBinding.ensureInitialized();
    binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
    addTearDown(() => binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed));
    final key = 'diagnostics.outbox.${sha256.convert(utf8.encode('owner'))}';
    SharedPreferences.setMockInitialValues({
      AppErrorConsent.preferenceKey: true,
      key: jsonEncode([
        {'id': 'pending', 'at': DateTime.now().toIso8601String()},
      ]),
    });
    var requests = 0;
    final c = ProviderContainer(
      overrides: [
        studioAccountProvider.overrideWith(_Account.new),
        studioModelClientProvider.overrideWithValue(
          () => MockClient((req) async {
            requests++;
            expect(req.url.path, '/api/v1/diagnostics/reports');
            return http.Response('{"accepted":true}', 200);
          }),
        ),
      ],
    );
    addTearDown(c.dispose);
    await c.read(appErrorConsentProvider.future);
    await c.read(studioAccountProvider.future);
    final sync = c.read(appErrorSyncProvider);
    await pumpEventQueue();
    expect(sync.pending, hasLength(1));
    expect(sync.timer, isNull);
    expect(requests, 0);
    binding.handleAppLifecycleStateChanged(AppLifecycleState.hidden);
    binding.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
    binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await pumpEventQueue();
    expect(requests, 1);
    expect(sync.pending, isEmpty);
    expect(sync.timer, isNull);
  });
  test('error sync needs explicit consent; off clears all account outboxes and identifier', () async {
    SharedPreferences.setMockInitialValues({'diagnostics.outbox.old': '[{}]', 'diagnostics.install': 'old-id'});
    final c = ProviderContainer();
    addTearDown(c.dispose);
    expect(await c.read(appErrorConsentProvider.future), isFalse);
    final initialPrefs = await SharedPreferences.getInstance();
    expect(initialPrefs.containsKey('diagnostics.outbox.old'), isFalse);
    expect(initialPrefs.containsKey('diagnostics.install'), isFalse);
    final sync = c.read(appErrorSyncProvider);
    expect(sync.timer, isNull);
    await c.read(appErrorConsentProvider.notifier).setEnabled(true);
    expect(c.read(appErrorConsentProvider).value, isTrue);
    await c.read(appErrorConsentProvider.notifier).setEnabled(false);
    expect(c.read(appErrorConsentProvider).value, isFalse);
    final prefs = await SharedPreferences.getInstance();
    expect(prefs.getKeys().where((k) => k.startsWith('diagnostics.outbox.')), isEmpty);
    expect(prefs.containsKey('diagnostics.install'), isFalse);
    final again = ProviderContainer();
    addTearDown(again.dispose);
    expect(await again.read(appErrorConsentProvider.future), isFalse);
  });
}
