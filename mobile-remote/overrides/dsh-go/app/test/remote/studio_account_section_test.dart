import 'package:dsh_app/newapi/account.dart';
import 'package:dsh_app/state/newapi_console_state.dart';
import 'package:dsh_app/state/studio_account_state.dart';
import 'package:dsh_app/ui/account/newapi/wallet_page.dart';
import 'package:dsh_app/ui/account/newapi/personal_page.dart';
import 'package:dsh_app/ui/account/studio_account_section.dart';
import 'package:dsh_app/ui/studio/studio_newapi.dart';
import 'package:dsh_app/ui/studio/studio_relay_config.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../shell/golden_harness.dart';

String owner(int id) => 'newapi:${studioNewApiOrigin.origin}:$id';

class Account extends StudioAccountController {
  @override
  Future<StudioAccount?> build() async => StudioAccount(owner(7), 'fixture-refresh');
  void change(int id) => state = AsyncData(StudioAccount(owner(id), 'fixture-refresh'));
}

void main() {
  testWidgets('right panel expands current account actions and hides old identity after account switch', (
    tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    final account = Account();
    await tester.pumpWidget(
      goldenApp(
        home: const Scaffold(
          body: Align(
            alignment: Alignment.topRight,
            child: SizedBox(width: 260, child: SingleChildScrollView(child: StudioAccountSection(expandable: true))),
          ),
        ),
        brightness: Brightness.light,
        overrides: [
          studioAccountProvider.overrideWith(() => account),
          studioLoginModelProvider.overrideWithValue(const AsyncData(null)),
          newApiPublicStatusProvider.overrideWith((_) async => {'quota_per_unit': 500000, 'quota_display_type': 'USD'}),
          for (final id in [7, 8])
            newApiIdentityProvider(owner(id)).overrideWith(
              (_) async => NewApiIdentity(owner(id), {'id': id, 'username': 'Account$id', 'quota': id * 500000}),
            ),
        ],
      ),
    );
    await tester.pumpAndSettle();
    expect(find.byKey(const ValueKey('account-wallet')).hitTestable(), findsNothing);
    await tester.tap(find.byType(ExpansionTile));
    await tester.pumpAndSettle();
    expect(find.byKey(const ValueKey('account-wallet')).hitTestable(), findsOneWidget);
    expect(find.byKey(const ValueKey('account-subscriptions')).hitTestable(), findsOneWidget);
    expect(find.text(r'$7.00'), findsOneWidget);
    account.change(8);
    await tester.pumpAndSettle();
    expect(find.text('Account7'), findsNothing);
    expect(find.text(r'$7.00'), findsNothing);
    expect(find.byKey(const ValueKey('account-wallet')).hitTestable(), findsNothing);
    await tester.tap(find.byType(ExpansionTile));
    await tester.pumpAndSettle();
    expect(find.text(r'$8.00'), findsOneWidget);
    expect(tester.takeException(), isNull);
  }, skip: !studioDirectAccountEnabled);

  testWidgets('settings recharge entry opens the current owner wallet with server payment methods', (tester) async {
    SharedPreferences.setMockInitialValues({});
    usePhoneSurface(tester);
    await tester.pumpWidget(
      goldenApp(
        home: const Scaffold(body: SingleChildScrollView(child: StudioAccountSection())),
        brightness: Brightness.light,
        overrides: [
          studioAccountProvider.overrideWith(Account.new),
          studioLoginModelProvider.overrideWithValue(const AsyncData(null)),
          newApiPublicStatusProvider.overrideWith((_) async => {'quota_per_unit': 500000, 'quota_display_type': 'USD'}),
          newApiIdentityProvider(owner(7))
              .overrideWith((_) async => NewApiIdentity(owner(7), {'id': 7, 'username': 'Account7', 'quota': 500000})),
          newApiInfoProvider((owner(7), '/api/user/topup/info')).overrideWith(
            (_) async => {
              'enable_online_topup': true,
              'pay_methods': [
                {'type': 'alipay', 'name': '支付宝'},
                {'type': 'wxpay', 'name': '微信'},
              ],
            },
          ),
        ],
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const ValueKey('account-wallet')));
    await tester.pumpAndSettle();
    expect(tester.widget<NewApiWalletPage>(find.byType(NewApiWalletPage)).owner, owner(7));
    expect(find.textContaining('支付宝'), findsOneWidget);
    expect(find.textContaining('微信'), findsOneWidget);
    expect(tester.takeException(), isNull);
  }, skip: !studioDirectAccountEnabled);
}
