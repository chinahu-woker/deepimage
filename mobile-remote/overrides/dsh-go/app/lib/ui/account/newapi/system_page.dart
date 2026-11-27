import 'dart:convert';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../newapi/account.dart';
import '../../../newapi/labels.dart';
import '../../../newapi/resources.dart';
import '../../../state/newapi_console_state.dart';
import '../../../state/studio_account_state.dart';
import '../../common/do_page_loading.dart';
import '../../settings/settings_widgets.dart';
import '../../shell/page_frame.dart';
import 'console_widgets.dart';

final newApiOptionsProvider = FutureProvider.autoDispose.family<List<Map<String, Object?>>, String>((ref, owner) async {
  if (ref.watch(studioAccountProvider).value?.identity != owner) throw StateError('Account changed');
  final me = await ref.watch(newApiIdentityProvider(owner).future);
  if (!me.root) throw const RemoteApiException('NEWAPI_PERMISSION_DENIED', 'Root required.', status: 403);
  final value = await ref
      .read(studioAccountProvider.notifier)
      .withAccount(owner, (api, token) => api.management(token, '/api/option/'));
  return NewApiRows.parse(value).items;
}, retry: (_, _) => null);

class NewApiSystemPage extends ConsumerStatefulWidget {
  const NewApiSystemPage({super.key, required this.owner});
  final String owner;
  @override
  ConsumerState<NewApiSystemPage> createState() => _NewApiSystemPageState();
}

class _NewApiSystemPageState extends ConsumerState<NewApiSystemPage> {
  String keyword = '';
  Future<void> writeSecret() async {
    await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel('writeSecret'),
      fields: const [
        NewApiField('option_key', required: true),
        NewApiField('value', type: NewApiFieldType.secret, required: true),
      ],
      submit: (values) => ref
          .read(studioAccountProvider.notifier)
          .withAccount(
            widget.owner,
            (api, token) => api.management(
              token,
              '/api/option/',
              method: 'PUT',
              body: {'key': values['option_key'], 'value': values['value']},
            ),
          ),
    );
  }

  Future<void> edit(Map<String, Object?> item) async {
    final key = '${item['key'] ?? item['name'] ?? ''}';
    if (key.isEmpty) return;
    final value = item['value'];
    final secret = RegExp(r'(secret|password|accesskey|privatekey|api.?key|token)', caseSensitive: false).hasMatch(key);
    final raw = '$value';
    final type = secret
        ? NewApiFieldType.secret
        : raw == 'true' || raw == 'false'
        ? NewApiFieldType.toggle
        : raw.trimLeft().startsWith('{') || raw.trimLeft().startsWith('[')
        ? NewApiFieldType.jsonText
        : NewApiFieldType.multiline;
    await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel('configuration'),
      target: newApiLabel(key),
      fields: [NewApiField('value', type: type, required: secret)],
      initial: {'value': type == NewApiFieldType.toggle ? raw == 'true' : value},
      submit: (fields) => ref
          .read(studioAccountProvider.notifier)
          .withAccount(
            widget.owner,
            (api, token) =>
                api.management(token, '/api/option/', method: 'PUT', body: {'key': key, 'value': fields['value']}),
          ),
      afterSave: () async {
        final _ = await ref.refresh(newApiOptionsProvider(widget.owner).future);
        ref.invalidate(newApiPublicStatusProvider);
      },
    );
  }

  void performance() =>
      Navigator.push(context, MaterialPageRoute<void>(builder: (_) => _SystemOperations(owner: widget.owner)));
  @override
  Widget build(BuildContext context) {
    if (!consoleOwner(ref, widget.owner)) return consoleOwnerChanged(context);
    final me = ref.watch(newApiIdentityProvider(widget.owner)).value;
    if (me != null && !me.root) {
      return AppPage.list(
        title: newApiLabel('system'),
        children: [
          SettingsSection(children: [SettingsTile(title: newApiLabel('denied'))]),
        ],
      );
    }
    final result = ref.watch(newApiOptionsProvider(widget.owner));
    final rows = (result.value ?? const <Map<String, Object?>>[])
        .where((r) => '${r['key']} ${newApiLabel('${r['key']}')}'.toLowerCase().contains(keyword.toLowerCase()))
        .toList();
    return AppPage.list(
      title: newApiLabel('settings'),
      actions: [
        IconButton(tooltip: newApiLabel('writeSecret'), onPressed: writeSecret, icon: const Icon(Icons.key_outlined)),
        IconButton(
          tooltip: newApiLabel('refresh'),
          icon: const Icon(Icons.refresh),
          onPressed: () => ref.invalidate(newApiOptionsProvider(widget.owner)),
        ),
      ],
      children: [
        SettingsSection(
          children: [
            SettingsTile(
              title: newApiLabel('announcements'),
              icon: Icons.campaign_outlined,
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute<void>(builder: (_) => NewApiAnnouncementEditor(owner: widget.owner)),
              ),
            ),
            SettingsTile(title: newApiLabel('performance'), icon: Icons.monitor_heart_outlined, onTap: performance),
            Padding(
              padding: const EdgeInsets.all(12),
              child: TextField(
                decoration: InputDecoration(
                  labelText: newApiLabel('optionsSearch'),
                  prefixIcon: const Icon(Icons.search),
                ),
                onChanged: (v) => setState(() => keyword = v),
              ),
            ),
          ],
        ),
        if (result.isLoading && result.value == null) const DoPageLoading(),
        if (result.hasError)
          SettingsSection(
            children: [
              SettingsTile(
                title: consoleError(result.error!),
                onTap: () => ref.invalidate(newApiOptionsProvider(widget.owner)),
              ),
            ],
          ),
        SettingsSection(
          children: [
            for (final row in rows)
              SettingsTile(
                title: newApiLabel('${row['key'] ?? row['name']}'),
                subtitle: _optionSummary(row),
                onTap: () => edit(row),
              ),
            if (rows.isEmpty && !result.isLoading && !result.hasError) SettingsTile(title: newApiLabel('noMatches')),
          ],
        ),
      ],
    );
  }

  String _optionSummary(Map<String, Object?> row) {
    final key = '${row['key']}';
    if (RegExp(r'(secret|password|accesskey|privatekey|api.?key|token)', caseSensitive: false).hasMatch(key)) {
      return '••••••••';
    }
    final value = '${row['value'] ?? ''}';
    return value.length > 120 ? '${value.substring(0, 120)}…' : value;
  }
}

class NewApiAnnouncementEditor extends ConsumerStatefulWidget {
  const NewApiAnnouncementEditor({super.key, required this.owner});
  final String owner;
  @override
  ConsumerState<NewApiAnnouncementEditor> createState() => _NewApiAnnouncementEditorState();
}

class _NewApiAnnouncementEditorState extends ConsumerState<NewApiAnnouncementEditor> {
  Future<void> change({Map<String, Object?>? row, bool remove = false}) async {
    final options = await ref.read(newApiOptionsProvider(widget.owner).future);
    if (!mounted) return;
    final option = options.where((r) => r['key'] == 'console_setting.announcements').firstOrNull;
    Object? raw = option?['value'];
    if (raw is String) {
      try {
        raw = jsonDecode(raw);
      } on FormatException {
        raw = [];
      }
    }
    final items = raw is List ? [for (final r in raw.whereType<Map>()) newApiObject(r)] : <Map<String, Object?>>[];
    await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel(remove ? 'delete' : 'noticeSave'),
      target: row == null ? newApiLabel('announcements') : '${row['content']}',
      danger: remove,
      fields: remove
          ? const []
          : [
              const NewApiField('content', type: NewApiFieldType.multiline, required: true),
              NewApiField('publishDate', required: true, initial: DateTime.now().toIso8601String()),
              const NewApiField(
                'type',
                initial: 'default',
                choices: {
                  'default': 'default',
                  'ongoing': 'ongoing',
                  'success': 'success',
                  'warning': 'warning',
                  'error': 'error',
                },
              ),
            ],
      initial: row ?? {},
      submit: (values) async {
        final latest = await ref
            .read(studioAccountProvider.notifier)
            .withAccount(widget.owner, (api, token) => api.management(token, '/api/option/'));
        final latestRows = NewApiRows.parse(latest).items;
        final current = latestRows.where((r) => r['key'] == 'console_setting.announcements').firstOrNull?['value'];
        final currentEncoded = current is String ? current : jsonEncode(current ?? []);
        final originalEncoded = option?['value'] is String ? option!['value'] : jsonEncode(option?['value'] ?? []);
        if (currentEncoded != originalEncoded) {
          throw const RemoteApiException('NEWAPI_OPERATION_CONFLICT', 'Announcements changed.', status: 409);
        }
        final next = [
          for (final r in items)
            if (r['id'] != row?['id']) r,
        ];
        if (!remove) next.insert(0, {'id': row?['id'] ?? DateTime.now().millisecondsSinceEpoch, ...values});
        return ref
            .read(studioAccountProvider.notifier)
            .withAccount(
              widget.owner,
              (api, token) => api.management(
                token,
                '/api/option/',
                method: 'PUT',
                body: {'key': 'console_setting.announcements', 'value': jsonEncode(next)},
              ),
            );
      },
      afterSave: () async {
        final _ = await ref.refresh(newApiOptionsProvider(widget.owner).future);
        final _ = await ref.refresh(newApiPublicStatusProvider.future);
      },
    );
  }

  Future<void> toggle(bool enabled) async {
    await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel('noticeEnable'),
      fields: [const NewApiField('enabled', type: NewApiFieldType.toggle)],
      initial: {'enabled': enabled},
      submit: (data) => ref
          .read(studioAccountProvider.notifier)
          .withAccount(
            widget.owner,
            (api, token) => api.management(
              token,
              '/api/option/',
              method: 'PUT',
              body: {'key': 'console_setting.announcements_enabled', 'value': data['enabled']},
            ),
          ),
      afterSave: () async {
        final _ = await ref.refresh(newApiOptionsProvider(widget.owner).future);
        ref.invalidate(newApiPublicStatusProvider);
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    if (!consoleOwner(ref, widget.owner)) return consoleOwnerChanged(context);
    final options = ref.watch(newApiOptionsProvider(widget.owner));
    if (options.hasError) {
      return AppPage.list(
        title: newApiLabel('announcements'),
        children: [
          SettingsSection(
            children: [
              SettingsTile(
                title: consoleError(options.error!),
                onTap: () => ref.invalidate(newApiOptionsProvider(widget.owner)),
              ),
            ],
          ),
        ],
      );
    }
    if (options.value == null) {
      return AppPage.list(title: newApiLabel('announcements'), children: const [DoPageLoading()]);
    }
    Object? raw = options.value!.where((r) => r['key'] == 'console_setting.announcements').firstOrNull?['value'];
    if (raw is String) {
      try {
        raw = jsonDecode(raw);
      } on FormatException {
        raw = [];
      }
    }
    final rows = raw is List ? raw.whereType<Map>().map(newApiObject).toList() : <Map<String, Object?>>[];
    final enabled =
        '${options.value!.where((r) => r['key'] == 'console_setting.announcements_enabled').firstOrNull?['value']}' ==
        'true';
    return AppPage.list(
      title: newApiLabel('announcements'),
      actions: [IconButton(tooltip: newApiLabel('add'), icon: const Icon(Icons.add), onPressed: () => change())],
      children: [
        SettingsSection(
          children: [
            SettingsTile(
              title: newApiLabel('noticeEnable'),
              value: Text(newApiLabel(enabled ? 'enabledState' : 'disabled')),
              onTap: () => toggle(enabled),
            ),
          ],
        ),
        for (final row in rows)
          SettingsSection(
            children: [
              SettingsTile(
                title: '${row['content'] ?? ''}',
                subtitle: '${row['publishDate'] ?? ''}',
                onTap: () => change(row: row),
                trailing: IconButton(
                  tooltip: newApiLabel('delete'),
                  icon: const Icon(Icons.delete_outline),
                  onPressed: () => change(row: row, remove: true),
                ),
              ),
            ],
          ),
        if (rows.isEmpty) SettingsSection(children: [SettingsTile(title: newApiLabel('noticeEmpty'))]),
      ],
    );
  }
}

class _SystemOperations extends ConsumerWidget {
  const _SystemOperations({required this.owner});
  final String owner;
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (!consoleOwner(ref, owner)) return consoleOwnerChanged(context);
    final me = ref.watch(newApiIdentityProvider(owner)).value;
    if (me?.root != true) {
      return AppPage.list(
        title: newApiLabel('performance'),
        children: [
          SettingsSection(children: [SettingsTile(title: newApiLabel('denied'))]),
        ],
      );
    }
    return AppPage.list(
      title: newApiLabel('performance'),
      children: [
        SettingsSection(
          children: [
            for (final (label, path) in const [
              ('performance', '/api/performance/stats'),
              ('files', '/api/performance/logs'),
              ('pricing', '/api/option/model_pricing'),
              ('modelPricingIssues', '/api/option/model_pricing/issues'),
              ('requestPolicy', '/api/option/request_policy'),
              ('ratioSync', '/api/ratio_sync/channels'),
            ])
              SettingsTile(
                title: newApiLabel(label),
                onTap: () => Navigator.push(
                  context,
                  MaterialPageRoute<void>(
                    builder: (_) => ConsoleResultPage(
                      owner: owner,
                      title: newApiLabel(label),
                      load: () => ref
                          .read(studioAccountProvider.notifier)
                          .withAccount(owner, (api, token) => api.management(token, path)),
                    ),
                  ),
                ),
              ),
            for (final (label, path, method) in const [
              ('clearCache', '/api/performance/disk_cache', 'DELETE'),
              ('resetStats', '/api/performance/reset_stats', 'POST'),
              ('gc', '/api/performance/gc', 'POST'),
            ])
              SettingsTile(
                title: newApiLabel(label),
                danger: true,
                onTap: () => consoleForm(
                  context,
                  owner: owner,
                  title: newApiLabel(label),
                  danger: true,
                  submit: (_) => ref
                      .read(studioAccountProvider.notifier)
                      .withAccount(
                        owner,
                        (api, token) => api.management(token, path, method: method, body: method == 'POST' ? {} : null),
                      ),
                ),
              ),
          ],
        ),
      ],
    );
  }
}
