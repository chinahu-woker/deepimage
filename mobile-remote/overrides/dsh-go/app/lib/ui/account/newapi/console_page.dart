import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../newapi/labels.dart';
import '../../../newapi/resources.dart';
import '../../../notify/announcement_push.dart';
import '../../../state/newapi_console_state.dart';
import '../../../state/notify_state.dart';
import '../../../state/studio_account_state.dart';
import '../../common/do_page_loading.dart';
import '../../settings/settings_widgets.dart';
import '../../shell/page_frame.dart';
import '../../studio/studio_newapi.dart';
import '../../studio/studio_group_picker.dart';
import 'announcements_page.dart';
import 'console_widgets.dart';
import 'personal_page.dart';
import 'resource_page.dart';
import 'security_verification.dart';
import 'system_page.dart';
import 'wallet_page.dart';

class NewApiConsolePage extends ConsumerWidget {
  const NewApiConsolePage({super.key, required this.owner});
  final String owner;
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (!consoleOwner(ref, owner)) return consoleOwnerChanged(context);
    final result = ref.watch(newApiIdentityProvider(owner));
    final me = result.value;
    final status = ref.watch(newApiPublicStatusProvider).value ?? {};
    final push = ref.watch(announcementPushProvider);
    void page(Widget child) => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => child));
    Widget resource(String key) => SettingsTile(
      title: newApiLabel(key),
      icon: switch (key) {
        'tokens' || 'accessTokens' => Icons.key_outlined,
        'users' => Icons.people_outline,
        'channels' => Icons.route_outlined,
        'models' => Icons.view_in_ar_outlined,
        'logs' || 'myLogs' => Icons.receipt_long_outlined,
        _ => Icons.chevron_right,
      },
      onTap: () => page(NewApiResourcePage(owner: owner, resource: key)),
    );
    return AppPage.list(
      title: newApiLabel('console'),
      actions: [
        IconButton(
          tooltip: newApiLabel('refresh'),
          icon: const Icon(Icons.refresh),
          onPressed: () => ref.invalidate(newApiIdentityProvider(owner)),
        ),
      ],
      children: [
        if (result.isLoading && me == null) const DoPageLoading(),
        if (result.hasError)
          SettingsSection(
            children: [
              SettingsTile(
                title: consoleError(result.error!),
                subtitle: newApiLabel('retry'),
                onTap: () => ref.invalidate(newApiIdentityProvider(owner)),
              ),
            ],
          ),
        if (me != null) ...[
          SettingsSection(
            children: [
              SettingsTile(
                title: me.name,
                subtitle:
                    '${studioNewApiOrigin.host} · ${newApiLabel(me.root
                        ? 'root'
                        : me.admin
                        ? 'admin'
                        : 'user')}',
                icon: Icons.account_circle_outlined,
                onTap: () => page(NewApiPersonalPage(owner: owner)),
              ),
              SettingsTile(
                title: newApiLabel('balance'),
                value: Text(newApiQuota(me.values['quota'], status)),
                onTap: () => page(NewApiWalletPage(owner: owner)),
              ),
              SettingsTile(title: newApiLabel('used_quota'), value: Text(newApiQuota(me.values['used_quota'], status))),
              SettingsTile(title: newApiLabel('request_count'), value: Text('${me.values['request_count'] ?? '—'}')),
            ],
          ),
          SettingsSection(
            title: newApiLabel('personal'),
            children: [
              SettingsTile(
                title: newApiLabel('profile'),
                icon: Icons.person_outline,
                onTap: () => page(NewApiPersonalPage(owner: owner)),
              ),
              SettingsTile(
                title: newApiLabel('security'),
                icon: Icons.security_outlined,
                onTap: () => page(NewApiPersonalPage(owner: owner, security: true)),
              ),
              SettingsTile(
                title: newApiLabel('wallet'),
                icon: Icons.account_balance_wallet_outlined,
                onTap: () => page(NewApiWalletPage(owner: owner)),
              ),
              SettingsTile(
                title: newApiLabel('plans'),
                icon: Icons.card_membership_outlined,
                onTap: () => page(NewApiWalletPage(owner: owner, plans: true)),
              ),
              const StudioModelGroupControl(),
              for (final key in const ['tokens', 'myLogs', 'myAudit', 'myTasks', 'myMidjourney']) resource(key),
              SettingsTile(
                title: newApiLabel('statistics'),
                icon: Icons.bar_chart_outlined,
                onTap: () => page(_Statistics(owner: owner, admin: me.admin)),
              ),
            ],
          ),
          SettingsSection(
            title: newApiLabel('announcements'),
            children: [
              SettingsTile(
                title: newApiLabel('announcements'),
                icon: Icons.campaign_outlined,
                onTap: () => page(const NewApiAnnouncementsPage()),
              ),
              SwitchListTile.adaptive(
                title: Text(newApiLabel('noticePush')),
                subtitle: Text(newApiLabel(push.status)),
                value: push.enabled,
                onChanged: !push.loaded
                    ? null
                    : (enabled) async {
                        if (enabled) await ref.read(notifyChannelProvider).requestPermission();
                        await ref.read(announcementPushProvider.notifier).setEnabled(enabled);
                      },
              ),
              if (!ref.watch(notifyPrefsProvider).enabled) SettingsTile(title: newApiLabel('pushMasterOff')),
            ],
          ),
          if (me.admin)
            SettingsSection(
              title: newApiLabel('administration'),
              children: [
                for (final spec in newApiResources)
                  if (spec.minimumRole >= 10 && spec.minimumRole < 100 && spec.allowed(me)) resource(spec.key),
              ],
            ),
          if (me.root)
            SettingsSection(
              title: newApiLabel('system'),
              children: [
                SettingsTile(
                  title: newApiLabel('settings'),
                  icon: Icons.settings_outlined,
                  onTap: () => page(NewApiSystemPage(owner: owner)),
                ),
                SettingsTile(
                  title: newApiLabel('announcements'),
                  icon: Icons.edit_notifications_outlined,
                  onTap: () => page(NewApiAnnouncementEditor(owner: owner)),
                ),
                for (final spec in newApiResources)
                  if (spec.minimumRole >= 100 && spec.allowed(me)) resource(spec.key),
              ],
            ),
          SettingsSection(
            children: [
              SettingsTile(
                title: newApiLabel('signOut'),
                danger: true,
                icon: Icons.logout,
                onTap: () async {
                  final result = await consoleForm(
                    context,
                    owner: owner,
                    title: newApiLabel('signOut'),
                    target: me.name,
                    submit: (_) async => true,
                  );
                  if (result?.completed == true) await ref.read(studioAccountProvider.notifier).signOut();
                },
              ),
            ],
          ),
        ],
      ],
    );
  }
}

class _Statistics extends ConsumerWidget {
  const _Statistics({required this.owner, required this.admin});
  final String owner;
  final bool admin;
  @override
  Widget build(BuildContext context, WidgetRef ref) => !consoleOwner(ref, owner)
      ? consoleOwnerChanged(context)
      : AppPage.list(
          title: newApiLabel('statistics'),
          children: [
            SettingsSection(
              children: [
                for (final item in [
                  (newApiLabel('statistics'), '/api/data/self'),
                  (newApiLabel('modelFlow'), '/api/data/flow/self'),
                  (newApiLabel('usageSummary'), '/api/log/self/stat'),
                  if (admin) (newApiLabel('globalStatistics'), '/api/data/'),
                  if (admin) (newApiLabel('globalFlow'), '/api/data/flow'),
                  if (admin) (newApiLabel('userStatistics'), '/api/data/users'),
                ])
                  SettingsTile(
                    title: item.$1,
                    onTap: () => Navigator.push(
                      context,
                      MaterialPageRoute<void>(
                        builder: (_) => ConsoleResultPage(
                          owner: owner,
                          title: item.$1,
                          load: () => consoleRequest(
                            context,
                            ref,
                            owner,
                            item.$2,
                            query: {
                              'start_timestamp':
                                  '${DateTime.now().subtract(const Duration(days: 7)).millisecondsSinceEpoch ~/ 1000}',
                              'end_timestamp': '${DateTime.now().millisecondsSinceEpoch ~/ 1000}',
                              'type': '0',
                            },
                          ),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ],
        );
}
