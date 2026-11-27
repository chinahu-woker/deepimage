import 'package:dsh_app/diagnostics/error_sync.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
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
