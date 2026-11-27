import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../l10n/l10n.dart';
import '../../newapi/labels.dart';
import '../../state/app_info.dart';
import '../../state/newapi_console_state.dart';
import '../../state/studio_account_state.dart';
import '../settings/settings_widgets.dart';
import '../studio/studio_group_picker.dart';
import 'account_page.dart';
import 'newapi/console_widgets.dart';
import 'newapi/wallet_page.dart';

/// Settings and the conversation drawer share the current account's actions.
class StudioAccountSection extends ConsumerWidget {
  const StudioAccountSection({super.key, this.expandable = false});
  final bool expandable;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (!AppInfo.deepOperationRelay) return const SizedBox.shrink();
    final l = context.l10n;
    final owner = ref.watch(studioAccountProvider).value?.identity;
    final identity = owner == null ? null : ref.watch(newApiIdentityProvider(owner));
    final me = identity?.value;
    final status = owner == null ? const <String, Object?>{} : ref.watch(newApiPublicStatusProvider).value ?? {};
    void open(Widget page) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => page));
    final rows = <Widget>[
      SettingsTile(
        key: const ValueKey('account-management'),
        icon: Icons.account_circle_outlined,
        title: me?.name ?? (owner == null ? l.commonSignIn : l.studioPersonalCenter),
        subtitle: l.studioPersonalCenter,
        onTap: () => open(const AccountPage()),
      ),
      if (identity?.hasError == true && me == null)
        SettingsTile(
          title: consoleError(identity!.error!),
          subtitle: l.commonRetry,
          onTap: () => ref.invalidate(newApiIdentityProvider(owner!)),
        ),
      if (owner != null) ...[
        SettingsTile(
          key: const ValueKey('account-wallet'),
          icon: Icons.account_balance_wallet_outlined,
          title: newApiLabel('wallet'),
          value: Text(newApiQuota(me?.values['quota'], status)),
          onTap: () => open(NewApiWalletPage(owner: owner)),
        ),
        SettingsTile(
          key: const ValueKey('account-subscriptions'),
          icon: Icons.workspace_premium_outlined,
          title: newApiLabel('plans'),
          onTap: () => open(NewApiWalletPage(owner: owner, plans: true)),
        ),
        const StudioModelGroupControl(),
      ],
    ];
    return SettingsSection(
      title: expandable ? null : l.studioAccountServices,
      margin: expandable ? const EdgeInsets.fromLTRB(0, 4, 0, 12) : kSettingsGroupMargin,
      children: expandable
          ? [
              ExpansionTile(
                key: ValueKey('account-panel-$owner'),
                leading: const Icon(Icons.account_circle_outlined),
                title: Text(l.studioAccountServices),
                subtitle: me == null ? null : Text(me.name, maxLines: 1, overflow: TextOverflow.ellipsis),
                shape: const Border(),
                collapsedShape: const Border(),
                children: rows,
              ),
            ]
          : rows,
    );
  }
}
