import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;

import '../../../newapi/account.dart';
import '../../../newapi/labels.dart';
import '../../../state/newapi_console_state.dart';
import '../../common/do_page_loading.dart';
import '../../settings/settings_widgets.dart';
import '../../shell/page_frame.dart';
import 'console_widgets.dart';
import 'personal_page.dart';
import 'security_verification.dart';

class NewApiPermissionsPage extends ConsumerStatefulWidget {
  const NewApiPermissionsPage({super.key, required this.owner, required this.userId});
  final String owner;
  final int userId;
  @override
  ConsumerState<NewApiPermissionsPage> createState() => _NewApiPermissionsPageState();
}

class _NewApiPermissionsPageState extends ConsumerState<NewApiPermissionsPage> {
  Map<String, Object?>? baseline, user;
  final edited = <String, Map<String, bool>>{};
  Future<void> save() async {
    final initial = user!;
    final result = await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel('permissions'),
      target: consoleName(initial),
      danger: true,
      submit: (_) async {
        final current = newApiObject(await consoleRequest(context, ref, widget.owner, '/api/user/${widget.userId}'));
        if (jsonEncode(current['admin_permissions']) != jsonEncode(baseline)) {
          throw const RemoteApiException('NEWAPI_OPERATION_CONFLICT', 'Permissions changed.', status: 409);
        }
        if (!mounted) throw StateError('Account changed');
        return consoleRequest(
          context,
          ref,
          widget.owner,
          '/api/user/',
          method: 'PUT',
          body: {
            for (final k in const ['id', 'username', 'display_name', 'email', 'group', 'quota', 'remark', 'role'])
              if (current.containsKey(k)) k: current[k],
            'admin_permissions': edited,
          },
        );
      },
      afterSave: () async {
        final _ = await ref.refresh(newApiInfoProvider((widget.owner, '/api/user/${widget.userId}')).future);
      },
    );
    if (mounted && result?.completed == true) {
      setState(() {
        baseline = null;
        user = null;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (!consoleOwner(ref, widget.owner)) return consoleOwnerChanged(context);
    final identity = ref.watch(newApiIdentityProvider(widget.owner));
    if (identity.value?.root != true) {
      return AppPage.list(
        title: newApiLabel('permissions'),
        children: [
          if (identity.isLoading)
            const DoPageLoading()
          else
            SettingsSection(children: [SettingsTile(title: newApiLabel('denied'))]),
        ],
      );
    }
    final account = ref.watch(newApiInfoProvider((widget.owner, '/api/user/${widget.userId}')));
    final catalog = ref.watch(newApiInfoProvider((widget.owner, '/api/authz/catalog')));
    if (account.value != null && baseline == null) {
      user = newApiObject(account.value);
      baseline = newApiObject(user!['admin_permissions']);
      edited.clear();
      for (final e in baseline!.entries) {
        edited[e.key] = {for (final a in newApiObject(e.value).entries) a.key: a.value == true};
      }
    }
    final resources = newApiObject(catalog.value)['resources'];
    return AppPage.list(
      title: newApiLabel('permissions'),
      actions: [
        if (user != null)
          IconButton(tooltip: newApiLabel('save'), onPressed: save, icon: const Icon(Icons.save_outlined)),
      ],
      children: [
        if (account.isLoading || catalog.isLoading) const DoPageLoading(),
        if (account.hasError || catalog.hasError)
          SettingsSection(
            children: [
              SettingsTile(
                title: consoleError(account.error ?? catalog.error!),
                onTap: () {
                  ref.invalidate(newApiInfoProvider((widget.owner, '/api/user/${widget.userId}')));
                  ref.invalidate(newApiInfoProvider((widget.owner, '/api/authz/catalog')));
                },
              ),
            ],
          ),
        if (user != null)
          SettingsSection(
            children: [SettingsTile(title: consoleName(user!), subtitle: newApiLabel('permissionsExplanation'))],
          ),
        if (resources is List && user != null)
          for (final resource in resources.whereType<Map>())
            SettingsSection(
              title: newApiLabel('${resource['resource']}'),
              children: [
                if (resource['actions'] is List)
                  for (final action in (resource['actions'] as List).whereType<Map>())
                    SwitchListTile.adaptive(
                      title: Text(newApiLabel('${resource['resource']}.${action['action']}')),
                      subtitle: Text(newApiLabel('${action['description_key'] ?? ''}')),
                      value: edited['${resource['resource']}']?['${action['action']}'] == true,
                      onChanged: (v) => setState(
                        () => edited.putIfAbsent('${resource['resource']}', () => {})['${action['action']}'] = v,
                      ),
                    ),
              ],
            ),
      ],
    );
  }
}
