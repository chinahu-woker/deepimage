import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../l10n/l10n.dart';
import '../../../newapi/payment.dart';
import '../../../newapi/account.dart';
import '../../../newapi/labels.dart';
import '../../../newapi/resources.dart';
import '../../../state/newapi_console_state.dart';
import '../../../state/studio_account_state.dart';
import '../../common/do_page_loading.dart';
import '../../settings/settings_widgets.dart';
import '../../shell/page_frame.dart';
import 'console_widgets.dart';
import 'personal_page.dart';
import 'resource_page.dart';
import 'security_verification.dart';

String newApiQuota(Object? raw, Map<String, Object?> status) {
  if (raw is! num) return '—';
  final unit = status['quota_per_unit'];
  if (unit is! num || unit <= 0) return '$raw';
  final type = status['quota_display_type'];
  if (type == 'USD') return '\$${(raw / unit).toStringAsFixed(2)}';
  if (type == 'CNY' && status['usd_exchange_rate'] is num) {
    return '¥${(raw / unit * (status['usd_exchange_rate'] as num)).toStringAsFixed(2)}';
  }
  if (type == 'CUSTOM' && status['custom_currency_exchange_rate'] is num) {
    return '${status['custom_currency_symbol'] ?? ''}${(raw / unit * (status['custom_currency_exchange_rate'] as num)).toStringAsFixed(2)}';
  }
  return '$raw';
}

class NewApiWalletPage extends ConsumerWidget {
  const NewApiWalletPage({super.key, required this.owner, this.plans = false});
  final String owner;
  final bool plans;
  Future<void> refresh(WidgetRef ref) async {
    final _ = await ref.refresh(newApiIdentityProvider(owner).future);
    ref.invalidate(studioAccountProfileProvider(owner));
    ref.invalidate(newApiInfoProvider((owner, '/api/subscription/self')));
    ref.invalidate(newApiInfoProvider((owner, '/api/user/topup/info')));
  }

  Future<void> redeem(BuildContext context, WidgetRef ref) async {
    await consoleForm(
      context,
      owner: owner,
      title: newApiLabel('redeem'),
      fields: const [NewApiField('key', type: NewApiFieldType.secret, required: true)],
      submit: (v) => consoleRequest(context, ref, owner, '/api/user/topup', method: 'POST', body: v),
      afterSave: () => refresh(ref),
    );
  }

  Future<void> paymentResult(BuildContext context, Object? result) async {
    final uri = newApiCheckout(result);
    if (!context.mounted) return;
    await Navigator.push(
      context,
      MaterialPageRoute<void>(
        builder: (_) => _PaymentPage(owner: owner, url: uri),
      ),
    );
  }

  Future<void> topup(BuildContext context, WidgetRef ref, Map<String, Object?> method) async {
    final type = '${method['type']}';
    final prefix = switch (type) {
      'stripe' => '/api/user/stripe',
      'waffo' => '/api/user/waffo',
      'waffo_pancake' => '/api/user/waffo-pancake',
      _ => '/api/user',
    };
    final amountResult = await consoleForm(
      context,
      owner: owner,
      title: '${newApiLabel('topup')} · ${method['name'] ?? type}',
      fields: [
        NewApiField(
          'amount',
          type: NewApiFieldType.integer,
          required: true,
          minimum: num.tryParse('${method['min_topup']}') ?? 1,
        ),
      ],
      submit: (v) async => {
        'amount': v['amount'],
        'quote': await consoleRequest(context, ref, owner, '$prefix/amount', method: 'POST', body: v),
      },
    );
    if (!context.mounted || amountResult?.completed != true) return;
    final amount = newApiObject(amountResult!.data);
    final result = await consoleForm(
      context,
      owner: owner,
      title: newApiLabel('confirmPayment'),
      target: '${newApiLabel('amount')}: ${amount['amount']}\n${newApiLabel('paymentQuote')}: ${amount['quote']}',
      submit: (_) => consoleRequest(
        context,
        ref,
        owner,
        '$prefix/pay',
        method: 'POST',
        body: {'amount': amount['amount'], 'payment_method': type},
      ),
    );
    if (context.mounted && result?.completed == true) await paymentResult(context, result?.data);
  }

  Future<void> purchase(
    BuildContext context,
    WidgetRef ref,
    Map<String, Object?> plan,
    Map<String, Object?> info,
  ) async {
    final methods = <Object, String>{if (plan['allow_balance_pay'] == true) 'balance': newApiLabel('balancePay')};
    if (info['enable_stripe_topup'] == true && '${plan['stripe_price_id'] ?? ''}'.isNotEmpty) {
      methods['stripe'] = 'Stripe';
    }
    if (info['enable_creem_topup'] == true && '${plan['creem_product_id'] ?? ''}'.isNotEmpty) {
      methods['creem'] = 'Creem';
    }
    if (info['enable_online_topup'] == true && info['pay_methods'] is List) {
      for (final m in (info['pay_methods'] as List).whereType<Map>()) {
        if (!const {'stripe', 'creem', 'waffo', 'waffo_pancake'}.contains(m['type'])) {
          methods['epay:${m['type']}'] = '${m['name'] ?? m['type']}';
        }
      }
    }
    if (methods.isEmpty) return;
    final result = await consoleForm(
      context,
      owner: owner,
      title: newApiLabel('confirmPayment'),
      target:
          '${plan['title']} · ${plan['price_amount']} ${plan['currency']}\n${newApiLabel('duration_value')}: ${plan['duration_value']} ${newApiLabel('${plan['duration_unit']}')}',
      fields: [NewApiField('payment_method', choices: methods, initial: methods.keys.first)],
      submit: (v) {
        final method = '${v['payment_method']}';
        final route = method.startsWith('epay:') ? 'epay' : method;
        return consoleRequest(
          context,
          ref,
          owner,
          '/api/subscription/$route/pay',
          method: 'POST',
          body: {'plan_id': plan['id'], if (route == 'epay') 'payment_method': method.substring(5)},
        );
      },
      afterSave: () => refresh(ref),
    );
    if (context.mounted && result?.completed == true && result?.data != null) {
      await paymentResult(context, result!.data);
    }
  }

  Future<void> preference(BuildContext context, WidgetRef ref, Map<String, Object?> self) async {
    await consoleForm(
      context,
      owner: owner,
      title: newApiLabel('billingPreference'),
      initial: self,
      fields: const [
        NewApiField(
          'billing_preference',
          initial: 'subscription_first',
          choices: {
            'subscription_first': 'subscriptionFirst',
            'wallet_first': 'walletFirst',
            'subscription_only': 'subscriptionOnly',
            'wallet_only': 'walletOnly',
          },
        ),
      ],
      submit: (v) => consoleRequest(context, ref, owner, '/api/subscription/self/preference', method: 'PUT', body: v),
      afterSave: () => refresh(ref),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (!consoleOwner(ref, owner)) return consoleOwnerChanged(context);
    final infoResult = ref.watch(newApiInfoProvider((owner, '/api/user/topup/info')));
    final info = newApiObject(infoResult.value);
    final me = ref.watch(newApiIdentityProvider(owner));
    final status = ref.watch(newApiPublicStatusProvider).value ?? {};
    final planResult = plans ? ref.watch(newApiInfoProvider((owner, '/api/subscription/plans'))) : null;
    final self = plans ? ref.watch(newApiInfoProvider((owner, '/api/subscription/self'))) : null;
    final methods = info['pay_methods'] is List
        ? [for (final m in (info['pay_methods'] as List).whereType<Map>()) newApiObject(m)]
        : <Map<String, Object?>>[];
    Object? products = info['creem_products'];
    if (products is String) {
      try {
        products = jsonDecode(products);
      } on FormatException {
        products = [];
      }
    }
    return AppPage.list(
      title: newApiLabel(plans ? 'plans' : 'wallet'),
      actions: [
        IconButton(tooltip: newApiLabel('refresh'), onPressed: () => refresh(ref), icon: const Icon(Icons.refresh)),
      ],
      children: [
        SettingsSection(
          children: [
            SettingsTile(title: newApiLabel('balance'), value: Text(newApiQuota(me.value?.values['quota'], status))),
            SettingsTile(
              title: newApiLabel('myTopups'),
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute<void>(
                  builder: (_) => NewApiResourcePage(owner: owner, resource: 'myTopups'),
                ),
              ),
            ),
          ],
        ),
        if (infoResult.isLoading && infoResult.value == null) const DoPageLoading(),
        if (infoResult.hasError)
          SettingsSection(
            children: [
              SettingsTile(
                title: consoleError(infoResult.error!),
                onTap: () => ref.invalidate(newApiInfoProvider((owner, '/api/user/topup/info'))),
              ),
            ],
          ),
        if (!plans) ...[
          SettingsSection(
            children: [
              if (info['enable_redemption'] == true)
                SettingsTile(title: newApiLabel('redeem'), onTap: () => redeem(context, ref)),
              for (final method in methods)
                if (!const {'creem'}.contains(method['type']))
                  SettingsTile(
                    title: '${newApiLabel('topup')} · ${method['name'] ?? method['type']}',
                    onTap: () => topup(context, ref, method),
                  ),
              if (info['enable_creem_topup'] == true && products is List)
                for (final product in products.whereType<Map>())
                  SettingsTile(
                    title: '${product['name'] ?? product['product_id']}',
                    subtitle: '${product['price'] ?? ''} ${product['currency'] ?? ''}',
                    onTap: () async {
                      final result = await consoleForm(
                        context,
                        owner: owner,
                        title: newApiLabel('confirmPayment'),
                        target: '${product['name']} · ${product['price']} ${product['currency']}',
                        submit: (_) => consoleRequest(
                          context,
                          ref,
                          owner,
                          '/api/user/creem/pay',
                          method: 'POST',
                          body: {'product_id': product['product_id']},
                        ),
                      );
                      if (context.mounted && result?.completed == true) await paymentResult(context, result?.data);
                    },
                  ),
            ],
          ),
        ] else ...[
          if (self?.hasValue == true)
            SettingsSection(
              title: newApiLabel('currentSubscriptions'),
              children: [
                SettingsTile(
                  title: newApiLabel('billingPreference'),
                  subtitle: newApiLabel('${newApiObject(self!.value)['billing_preference']}'),
                  onTap: () => preference(context, ref, newApiObject(self.value)),
                ),
                ConsoleDetails(newApiObject(self.value)['all_subscriptions']),
              ],
            ),
          if (planResult?.isLoading == true) const DoPageLoading(),
          if (planResult?.hasError == true)
            SettingsSection(
              children: [
                SettingsTile(
                  title: consoleError(planResult!.error!),
                  onTap: () => ref.invalidate(newApiInfoProvider((owner, '/api/subscription/plans'))),
                ),
              ],
            ),
          if (planResult?.value is List)
            for (final row in (planResult!.value as List).whereType<Map>())
              Builder(
                builder: (context) {
                  final plan = newApiObject(row['plan'] ?? row);
                  return SettingsSection(
                    title: '${plan['title']}',
                    children: [
                      ConsoleDetails(plan),
                      SettingsTile(title: newApiLabel('purchase'), onTap: () => purchase(context, ref, plan, info)),
                    ],
                  );
                },
              ),
        ],
      ],
    );
  }
}

class _PaymentPage extends ConsumerStatefulWidget {
  const _PaymentPage({required this.owner, this.url});
  final String owner;
  final Uri? url;
  @override
  ConsumerState<_PaymentPage> createState() => _PaymentPageState();
}

class _PaymentPageState extends ConsumerState<_PaymentPage> with WidgetsBindingObserver {
  bool _opening = false, _opened = false, _refreshing = false;
  late final int _revision = ref.read(studioAccountProvider.notifier).sessionRevision;
  bool get _current =>
      mounted &&
      ref.read(studioAccountProvider).value?.identity == widget.owner &&
      ref.read(studioAccountProvider.notifier).sessionRevision == _revision;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_current && widget.url != null) unawaited(_open());
    });
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && _opened && _current) unawaited(_refresh());
  }

  Future<void> _open() async {
    if (!_current || _opening || widget.url == null) return;
    setState(() => _opening = true);
    try {
      final opened = await launchUrl(widget.url!, mode: LaunchMode.externalApplication);
      if (!mounted || !_current) return;
      _opened = opened;
      if (!opened) throw StateError('Payment launch unavailable');
    } catch (_) {
      if (mounted && _current) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(context.l10n.studioPaymentLaunchFailed)));
      }
    } finally {
      if (mounted) setState(() => _opening = false);
    }
  }

  Future<void> _refresh() async {
    if (!_current || _refreshing) return;
    setState(() => _refreshing = true);
    try {
      final _ = await ref.refresh(newApiIdentityProvider(widget.owner).future);
      if (!mounted || !_current) return;
      ref.invalidate(studioAccountProfileProvider(widget.owner));
      ref.invalidate(newApiInfoProvider((widget.owner, '/api/subscription/self')));
      ref.invalidate(newApiInfoProvider((widget.owner, '/api/user/topup/info')));
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(context.l10n.studioPaymentRefreshed)));
    } catch (e) {
      if (mounted && _current) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(consoleError(e))));
    } finally {
      if (mounted) setState(() => _refreshing = false);
    }
  }

  @override
  Widget build(BuildContext context) => !consoleOwner(ref, widget.owner)
      ? consoleOwnerChanged(context)
      : AppPage.list(
          title: newApiLabel('payment'),
          children: [
            SettingsSection(
              children: [
                SettingsTile(title: newApiLabel('paymentPending'), subtitle: newApiLabel('paymentInstructions')),
                if (widget.url != null)
                  SettingsTile(
                    title: newApiLabel('openPayment'),
                    icon: Icons.open_in_new,
                    onTap: _opening ? null : _open,
                  )
                else
                  SettingsTile(title: newApiLabel('paymentLinkMissing')),
                SettingsTile(
                  title: newApiLabel('checkPayment'),
                  trailing: _refreshing
                      ? const SizedBox.square(dimension: 18, child: CircularProgressIndicator(strokeWidth: 2))
                      : null,
                  onTap: _refreshing ? null : _refresh,
                ),
              ],
            ),
          ],
        );
}
