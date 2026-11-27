import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:passkeys/authenticator.dart';
import 'package:passkeys/types.dart';

import '../../../newapi/account.dart';
import '../../../newapi/labels.dart';
import '../../../newapi/resources.dart';
import '../../../state/newapi_console_state.dart';
import '../../../state/studio_account_state.dart';
import '../../common/do_page_loading.dart';
import '../../settings/settings_widgets.dart';
import '../../shell/page_frame.dart';
import 'console_widgets.dart';
import 'resource_page.dart';
import 'security_verification.dart';
import 'email_page.dart';

final newApiInfoProvider = FutureProvider.autoDispose.family<Object?, (String, String)>((ref, args) {
  final (owner, path) = args;
  if (ref.watch(studioAccountProvider).value?.identity != owner) throw StateError('Account changed');
  return ref.read(studioAccountProvider.notifier).withAccount(owner, (api, token) => api.management(token, path));
}, retry: (_, _) => null);

class NewApiPersonalPage extends ConsumerWidget {
  const NewApiPersonalPage({super.key, required this.owner, this.security = false});
  final String owner;
  final bool security;
  Future<void> refresh(WidgetRef ref) async {
    final _ = await ref.refresh(newApiIdentityProvider(owner).future);
    ref.invalidate(studioAccountProfileProvider(owner));
  }

  Future<void> edit(BuildContext context, WidgetRef ref, NewApiIdentity me, {bool password = false}) async {
    await consoleForm(
      context,
      owner: owner,
      title: newApiLabel(password ? 'changePassword' : 'profile'),
      initial: me.values,
      fields: password
          ? [
              if (me.values['has_password'] == true)
                const NewApiField('original_password', type: NewApiFieldType.secret, required: true),
              const NewApiField('password', type: NewApiFieldType.secret, required: true),
            ]
          : const [NewApiField('username', required: true), NewApiField('display_name')],
      submit: (values) => consoleRequest(
        context,
        ref,
        owner,
        '/api/user/self',
        method: 'PUT',
        body: {'username': me.values['username'], 'display_name': me.values['display_name'], ...values},
        operation: password
            ? (
                scope: me.values['has_password'] == true ? 'account.password.change' : 'account.password.set',
                context: <String, Object?>{},
              )
            : null,
      ),
      afterSave: () => refresh(ref),
    );
  }

  Future<void> changeSecurity(
    BuildContext context,
    WidgetRef ref,
    String key,
    String path, {
    String method = 'POST',
  }) async {
    final result = await consoleForm(
      context,
      owner: owner,
      title: newApiLabel(key),
      danger: method == 'DELETE' || key == 'disable2fa',
      submit: (_) => consoleRequest(context, ref, owner, path, method: method, body: method == 'POST' ? {} : null),
      afterSave: () async {
        ref.invalidate(newApiInfoProvider((owner, '/api/user/2fa/status')));
        ref.invalidate(newApiInfoProvider((owner, '/api/user/passkey')));
        await refresh(ref);
      },
    );
    if (context.mounted && key == 'backupCodes' && result?.data != null) {
      final data = result!.data;
      await Navigator.push(
        context,
        MaterialPageRoute<void>(
          builder: (_) =>
              ConsoleResultPage(owner: owner, title: newApiLabel(key), load: () async => data, secrets: true),
        ),
      );
    }
  }

  Future<void> setup2fa(BuildContext context, WidgetRef ref) async {
    final result = await consoleForm(
      context,
      owner: owner,
      title: newApiLabel('setup2fa'),
      submit: (_) => consoleRequest(context, ref, owner, '/api/user/2fa/setup', method: 'POST', body: {}),
    );
    if (!context.mounted || result?.completed != true) return;
    final setup = newApiObject(result!.data);
    await Navigator.push(
      context,
      MaterialPageRoute<void>(
        builder: (_) => _TwoFaEnrollment(owner: owner, setup: setup),
      ),
    );
    ref.invalidate(newApiInfoProvider((owner, '/api/user/2fa/status')));
  }

  Future<void> passkey(BuildContext context, WidgetRef ref) async {
    await consoleForm(
      context,
      owner: owner,
      title: newApiLabel('addPasskey'),
      submit: (_) async {
        final begin = newApiObject(
          await consoleRequest(context, ref, owner, '/api/user/passkey/register/begin', method: 'POST', body: {}),
        );
        final options = newApiObject(newApiObject(begin['options'])['publicKey'] ?? begin['options']);
        final response = await PasskeyAuthenticator(debugMode: false)
            .register(RegisterRequestType.fromJson(Map<String, dynamic>.from(options)));
        if (!context.mounted) throw StateError('Account changed');
        return consoleRequest(
          context,
          ref,
          owner,
          '/api/user/passkey/register/finish',
          method: 'POST',
          body: {'flow_token': begin['flow_token'], 'credential': response.toJson()},
        );
      },
      afterSave: () async {
        ref.invalidate(newApiInfoProvider((owner, '/api/user/passkey')));
        await refresh(ref);
      },
    );
  }

  Future<void> notificationSettings(BuildContext context, WidgetRef ref, NewApiIdentity me) async {
    Object? raw = me.values['setting'];
    if (raw is String) {
      try {
        raw = jsonDecode(raw);
      } on FormatException {
        raw = {};
      }
    }
    await consoleForm(
      context,
      owner: owner,
      title: newApiLabel('notificationSettings'),
      initial: newApiObject(raw),
      fields: const [
        NewApiField(
          'notify_type',
          initial: 'email',
          choices: {'email': 'email', 'webhook': 'webhook', 'bark': 'Bark', 'gotify': 'Gotify'},
        ),
        NewApiField('quota_warning_enabled', type: NewApiFieldType.toggle, initial: true),
        NewApiField('quota_warning_threshold', type: NewApiFieldType.decimal, initial: 100, minimum: 0),
        NewApiField('notification_email'),
        NewApiField('webhook_url'),
        NewApiField('webhook_secret', type: NewApiFieldType.secret),
        NewApiField('bark_url'),
        NewApiField('gotify_url'),
        NewApiField('gotify_token', type: NewApiFieldType.secret),
        NewApiField('gotify_priority', type: NewApiFieldType.integer, initial: 5),
        NewApiField('upstream_model_update_notify_enabled', type: NewApiFieldType.toggle, initial: false),
        NewApiField('channel_notify_enabled', type: NewApiFieldType.toggle, initial: false),
        NewApiField('record_ip_log', type: NewApiFieldType.toggle, initial: false),
        NewApiField('accept_unset_model_ratio_model', type: NewApiFieldType.toggle, initial: false),
      ],
      submit: (v) =>
          consoleRequest(context, ref, owner, '/api/user/setting', method: 'PUT', body: {...newApiObject(raw), ...v}),
      afterSave: () => refresh(ref),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (!consoleOwner(ref, owner)) return consoleOwnerChanged(context);
    final result = ref.watch(newApiIdentityProvider(owner));
    final me = result.value;
    void page(Widget child) => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => child));
    if (me == null) {
      return AppPage.list(
        title: newApiLabel(security ? 'security' : 'profile'),
        children: [
          if (result.hasError)
            SettingsSection(
              children: [
                SettingsTile(
                  title: consoleError(result.error!),
                  onTap: () => ref.invalidate(newApiIdentityProvider(owner)),
                ),
              ],
            )
          else
            const DoPageLoading(),
        ],
      );
    }
    final two = security ? ref.watch(newApiInfoProvider((owner, '/api/user/2fa/status'))) : null;
    final pass = security ? ref.watch(newApiInfoProvider((owner, '/api/user/passkey'))) : null;
    return AppPage.list(
      title: newApiLabel(security ? 'security' : 'profile'),
      children: [
        if (!security)
          SettingsSection(
            children: [
              SettingsTile(
                title: me.name,
                subtitle: '${me.values['username']} · ${me.values['email'] ?? ''}',
                onTap: () => edit(context, ref, me),
              ),
              SettingsTile(title:newApiLabel('bindEmail'),icon:Icons.email_outlined,onTap:()=>page(NewApiEmailPage(owner:owner))),
              SettingsTile(
                title: newApiLabel('notificationSettings'),
                onTap: () => notificationSettings(context, ref, me),
              ),
              SettingsTile(
                title: newApiLabel('oauthBindings'),
                onTap: () => page(NewApiResourcePage(owner: owner, resource: 'oauthBindings')),
              ),
              SettingsTile(
                title: newApiLabel('checkin'),
                onTap: () async {
                  await consoleForm(
                    context,
                    owner: owner,
                    title: newApiLabel('checkin'),
                    submit: (_) => consoleRequest(context, ref, owner, '/api/user/checkin', method: 'POST', body: {}),
                    afterSave: () => refresh(ref),
                  );
                },
              ),
              SettingsTile(
                title: newApiLabel('affCode'),
                onTap: () => page(
                  ConsoleResultPage(
                    owner: owner,
                    title: newApiLabel('affCode'),
                    load: () => consoleRequest(context, ref, owner, '/api/user/aff'),
                  ),
                ),
              ),
              SettingsTile(
                title: newApiLabel('affTransfer'),
                onTap: () => consoleForm(
                  context,
                  owner: owner,
                  title: newApiLabel('affTransfer'),
                  fields: const [NewApiField('quota', type: NewApiFieldType.integer, required: true, minimum: 1)],
                  submit: (v) => consoleRequest(context, ref, owner, '/api/user/aff_transfer', method: 'POST', body: v),
                  afterSave: () => refresh(ref),
                ),
              ),
            ],
          ),
        if (security) ...[
          SettingsSection(
            children: [
              SettingsTile(
                title: newApiLabel('changePassword'),
                icon: Icons.lock_outline,
                onTap: () => edit(context, ref, me, password: true),
              ),
              SettingsTile(
                title: newApiLabel('sessions'),
                icon: Icons.devices_outlined,
                onTap: () => page(NewApiResourcePage(owner: owner, resource: 'sessions')),
              ),
              SettingsTile(
                title: newApiLabel('accessTokens'),
                icon: Icons.admin_panel_settings_outlined,
                onTap: () => page(NewApiResourcePage(owner: owner, resource: 'accessTokens')),
              ),
              SettingsTile(
                title: newApiLabel('oauthBindings'),
                onTap: () => page(NewApiResourcePage(owner: owner, resource: 'oauthBindings')),
              ),
            ],
          ),
          SettingsSection(
            title: newApiLabel('twoFactor'),
            children: [
              if (two?.isLoading == true) const DoPageLoading(),
              if (two?.hasError == true)
                SettingsTile(
                  title: consoleError(two!.error!),
                  onTap: () => ref.invalidate(newApiInfoProvider((owner, '/api/user/2fa/status'))),
                ),
              if (two?.hasValue == true) ...[
                SettingsTile(
                  title: newApiLabel(newApiObject(two!.value)['enabled'] == true ? 'enabledState' : 'disabled'),
                ),
                if (newApiObject(two.value)['enabled'] != true)
                  SettingsTile(title: newApiLabel('setup2fa'), onTap: () => setup2fa(context, ref))
                else ...[
                  SettingsTile(
                    title: newApiLabel('backupCodes'),
                    onTap: () => changeSecurity(context, ref, 'backupCodes', '/api/user/2fa/backup_codes'),
                  ),
                  SettingsTile(
                    title: newApiLabel('disable2fa'),
                    danger: true,
                    onTap: () => changeSecurity(context, ref, 'disable2fa', '/api/user/2fa/disable'),
                  ),
                ],
              ],
            ],
          ),
          SettingsSection(
            title: newApiLabel('passkey'),
            children: [
              if (pass?.isLoading == true) const DoPageLoading(),
              if (pass?.hasError == true)
                SettingsTile(
                  title: consoleError(pass!.error!),
                  onTap: () => ref.invalidate(newApiInfoProvider((owner, '/api/user/passkey'))),
                ),
              if (pass?.hasValue == true) ...[
                ConsoleDetails(pass!.value),
                SettingsTile(title: newApiLabel('addPasskey'), onTap: () => passkey(context, ref)),
                if (newApiObject(pass.value)['enabled'] == true)
                  SettingsTile(
                    title: newApiLabel('deletePasskey'),
                    danger: true,
                    onTap: () => changeSecurity(context, ref, 'deletePasskey', '/api/user/passkey', method: 'DELETE'),
                  ),
              ],
            ],
          ),
          if (!me.root)
            SettingsSection(
              children: [
                SettingsTile(
                  title: newApiLabel('deleteAccount'),
                  danger: true,
                  onTap: () async {
                    final result = await consoleForm(
                      context,
                      owner: owner,
                      title: newApiLabel('deleteAccount'),
                      danger: true,
                      target: me.name,
                      submit: (_) => consoleRequest(context, ref, owner, '/api/user/self', method: 'DELETE'),
                    );
                    if (result?.completed == true) {
                      await ref.read(studioAccountProvider.notifier).signOut();
                    }
                  },
                ),
              ],
            ),
        ],
      ],
    );
  }
}

class _TwoFaEnrollment extends ConsumerWidget {
  const _TwoFaEnrollment({required this.owner, required this.setup});
  final String owner;
  final Map<String, Object?> setup;
  @override
  Widget build(BuildContext context, WidgetRef ref) => !consoleOwner(ref, owner)
      ? consoleOwnerChanged(context)
      : AppPage.list(
          title: newApiLabel('setup2fa'),
          children: [
            SettingsSection(
              children: [
                Padding(padding: const EdgeInsets.all(16), child: Text(newApiLabel('twoFaInstructions'))),
                ConsoleDetails({
                  for (final e in setup.entries)
                    if (e.key != 'flow_token') e.key: e.value,
                }, secrets: true),
                SettingsTile(
                  title: newApiLabel('confirm'),
                  onTap: () async {
                    final result = await consoleForm(
                      context,
                      owner: owner,
                      title: newApiLabel('setup2fa'),
                      fields: const [NewApiField('code', required: true)],
                      submit: (v) => consoleRequest(
                        context,
                        ref,
                        owner,
                        '/api/user/2fa/enable',
                        method: 'POST',
                        body: {...v, 'flow_token': setup['flow_token']},
                      ),
                    );
                    if (context.mounted && result?.completed == true) {
                      ref.invalidate(newApiInfoProvider((owner, '/api/user/2fa/status')));
                      Navigator.pop(context);
                    }
                  },
                ),
              ],
            ),
          ],
        );
}
