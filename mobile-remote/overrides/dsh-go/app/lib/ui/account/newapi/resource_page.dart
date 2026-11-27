import 'dart:convert';
import 'dart:typed_data';

import 'package:file_picker/file_picker.dart';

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
import 'security_verification.dart';
import 'permissions_page.dart';
import 'resource_mutation.dart';

bool _managed(NewApiResource spec, Map<String, Object?> row) =>
    spec.key == 'tokens' && row['name'] == 'deepOperation-mobile-model';
bool _canAction(NewApiIdentity identity, NewApiResource spec, NewApiAction action) =>
    identity.role >= action.minimumRole &&
    spec.allowed(identity, action.permission) &&
    (action.resource == null ||
        identity.allows(minimumRole: action.minimumRole, resource: action.resource, action: action.permission));

Map<String, Object?> newApiActionBody(
  NewApiResource spec,
  NewApiAction action,
  Map<String, Object?> row,
  Map<String, Object?> fields,
  List<Object> selected,
) {
  final body = <String, Object?>{...action.body, ...fields};
  if (spec.key == 'requestPlugins') body['instance'] = row;
  if (action.selected) body['ids'] = selected;
  if (action.record && row[spec.idKey] != null) {
    if (spec.key == 'users' && action.key == 'bindSubscription') {
      body['user_id'] = row['id'];
    } else if (spec.key == 'channels' && action.key == 'multiKeys') {
      body['channel_id'] = row['id'];
    } else if (spec.key == 'topups' && action.key == 'completeTopup') {
      body['trade_no'] = row['trade_no'];
    } else {
      body[spec.idKey] = row[spec.idKey];
    }
  }
  return body;
}

Future<void> consoleAction(
  BuildContext context,
  WidgetRef ref,
  String owner,
  NewApiResource spec,
  NewApiAction action, {
  Map<String, Object?> row = const {},
  List<Map<String, Object?>> selected = const [],
  Future<void> Function()? refresh,
}) async {
  final identity = await ref.read(newApiIdentityProvider(owner).future);
  if (!context.mounted || !_canAction(identity, spec, action) || _managed(spec, row)) return;
  if (spec.key == 'users' && const {'userSubscriptions', 'userOAuth'}.contains(action.key)) {
    await Navigator.push(
      context,
      MaterialPageRoute<void>(
        builder: (_) => NewApiResourcePage(owner: owner, resource: '${action.key}:${row['id']}'),
      ),
    );
    return;
  }
  final ids = [
    for (final v in selected)
      if (v[spec.idKey] != null) v[spec.idKey]!,
  ];
  if (action.selected && ids.isEmpty) return;
  Future<Object?> request(Map<String, Object?> fields) => consoleRequest(
    context,
    ref,
    owner,
    action.resolved({...row, ...fields}),
    method: action.method,
    body: action.method == 'GET' ? null : newApiActionBody(spec, action, row, fields, ids),
    query: {
      ...action.query,
      if (action.method == 'GET')
        for (final e in fields.entries)
          if (e.value != null && e.value != '') e.key: '${e.value}',
    },
    timeout: const Duration(seconds: 120),
  );
  if (action.method == 'GET' && action.permission == 'read' && action.fields.isEmpty) {
    await Navigator.push(
      context,
      MaterialPageRoute<void>(
        builder: (_) => ConsoleResultPage(owner: owner, title: newApiLabel(action.key), load: () => request({})),
      ),
    );
    return;
  }
  final result = await consoleForm(
    context,
    owner: owner,
    title: newApiLabel(action.key),
    fields: action.fields,
    initial: row,
    target: action.selected
        ? '${newApiLabel('selected')}: ${selected.map(consoleName).take(10).join('、')} (${selected.length})'
        : action.record
        ? consoleName(row)
        : newApiLabel(spec.key),
    danger: action.danger,
    submit: request,
    afterSave: refresh,
  );
  if (context.mounted && result?.completed == true && result?.data != null) {
    final data = result!.data;
    await Navigator.push(
      context,
      MaterialPageRoute<void>(
        builder: (_) => ConsoleResultPage(
          owner: owner,
          title: newApiLabel(action.key),
          load: () async => data,
          secrets: action.key == 'reveal' || action.key == 'channelKey',
        ),
      ),
    );
  }
}

class NewApiResourcePage extends ConsumerStatefulWidget {
  const NewApiResourcePage({super.key, required this.owner, required this.resource});
  final String owner, resource;
  @override
  ConsumerState<NewApiResourcePage> createState() => _NewApiResourcePageState();
}

class _NewApiResourcePageState extends ConsumerState<NewApiResourcePage> {
  final search = TextEditingController();
  int page = 1;
  String keyword = '', filters = '';
  NewApiRows? retained;
  NewApiQuery? displayed;
  final selected = <Object, Map<String, Object?>>{};
  bool selecting = false;
  NewApiResource get spec => newApiResource(widget.resource);
  NewApiQuery get query =>
      (owner: widget.owner, resource: widget.resource, page: page, keyword: keyword, filters: filters);
  @override
  void dispose() {
    search.dispose();
    super.dispose();
  }

  Future<void> refresh() async {
    final data = await ref.refresh(newApiRowsProvider(query).future);
    if (mounted && data.items.isEmpty && page > 1) {
      setState(() => page--);
      await ref.read(newApiRowsProvider(query).future);
    }
  }

  Future<void> create() async {
    final result = await consoleForm(
      context,
      owner: widget.owner,
      title: '${newApiLabel('add')} · ${newApiLabel(spec.key)}',
      fields: spec.fields,
      submit: (values) => consoleResourceMutation(context, ref, widget.owner, spec, values, method: 'POST'),
      afterSave: () async {
        if (mounted) setState(() => page = 1);
        await refresh();
      },
    );
    if (mounted && result?.data != null) {
      final data = result!.data;
      await Navigator.push(
        context,
        MaterialPageRoute<void>(
          builder: (_) => ConsoleResultPage(
            owner: widget.owner,
            title: newApiLabel('result'),
            load: () async => data,
            secrets: spec.key == 'accessTokens',
          ),
        ),
      );
    }
  }

  Future<void> importPlugin() async {
    try {
      final file = await FilePicker.pickFile(type: FileType.custom, allowedExtensions: ['js', 'mjs', 'cjs']);
      if (!mounted || file == null) return;
      final bytes = BytesBuilder(copy: false);
      await for (final chunk in file.readAsByteStream()) {
        if (bytes.length + chunk.length > 8 * 1024 * 1024) throw const FormatException('Plugin exceeds limit');
        bytes.add(chunk);
      }
      final source = utf8.decode(bytes.takeBytes());
      if (!mounted) return;
      await consoleForm(
        context,
        owner: widget.owner,
        title: newApiLabel('importPlugin'),
        target: file.name,
        fields: spec.fields,
        initial: {'source': source, 'enabled': true},
        submit: (values) => consoleResourceMutation(context, ref, widget.owner, spec, values, method: 'POST'),
        afterSave: refresh,
      );
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(consoleError(e))));
    }
  }

  Future<void> filter() async {
    final result = await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel('filter'),
      fields: [
        if (spec.minimumRole >= 10) const NewApiField('username'),
        if (const {'channels', 'users', 'tokens'}.contains(spec.key)) const NewApiField('group'),
        if (const {'logs', 'myLogs', 'audit', 'myAudit'}.contains(spec.key)) ...[
          const NewApiField('model_name'),
          const NewApiField('token_name'),
          const NewApiField('channel', type: NewApiFieldType.integer),
          const NewApiField('start_timestamp', type: NewApiFieldType.integer),
          const NewApiField('end_timestamp', type: NewApiFieldType.integer),
        ],
        if (spec.key == 'channels') const NewApiField('type', type: NewApiFieldType.integer),
        if (const {'channels', 'users', 'tokens', 'tasks', 'myTasks'}.contains(spec.key)) const NewApiField('status'),
      ],
      initial: filters.isEmpty ? {} : newApiObject(jsonDecode(filters)),
      submit: (values) async => values,
    );
    if (mounted && result?.completed == true) {
      setState(() {
        filters = jsonEncode(newApiObject(result!.data)..removeWhere((k, v) => v == null || v == ''));
        page = 1;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (!consoleOwner(ref, widget.owner)) return consoleOwnerChanged(context);
    final auth = ref.watch(newApiIdentityProvider(widget.owner));
    final identity = auth.value;
    if (identity == null) {
      return AppPage.list(
        title: newApiLabel(spec.key),
        children: [
          if (auth.hasError)
            SettingsSection(
              children: [
                SettingsTile(
                  title: consoleError(auth.error!),
                  onTap: () => ref.invalidate(newApiIdentityProvider(widget.owner)),
                ),
              ],
            )
          else
            const DoPageLoading(),
        ],
      );
    }
    if (!spec.allowed(identity)) {
      return AppPage.list(
        title: newApiLabel(spec.key),
        children: [
          SettingsSection(children: [SettingsTile(title: newApiLabel('denied'))]),
        ],
      );
    }
    final target = query;
    final request = ref.watch(newApiRowsProvider(target));
    if (request.value != null && !request.isLoading) {
      if (displayed != target) selected.clear();
      final visibleIds = request.value!.items.map((r) => r[spec.idKey]).toSet();
      selected.removeWhere((id, _) => !visibleIds.contains(id));
      displayed = target;
      retained = request.value;
    }
    final data = retained;
    final active = displayed == target && !request.isLoading && !request.hasError;
    final actions = spec.actions.where((a) => !a.record && _canAction(identity, spec, a)).toList();
    return AppPage.list(
      title: newApiLabel(spec.key),
      actions: [
        if (spec.key == 'taskPlugins' && identity.root)
          IconButton(
            tooltip: newApiLabel('importPlugin'),
            onPressed: importPlugin,
            icon: const Icon(Icons.upload_file_outlined),
          ),
        IconButton(
          tooltip: newApiLabel('refresh'),
          onPressed: request.isLoading ? null : () => ref.invalidate(newApiRowsProvider(target)),
          icon: const Icon(Icons.refresh),
        ),
        if (spec.canCreate && spec.allowed(identity, spec.createPermission))
          IconButton(tooltip: newApiLabel('add'), onPressed: create, icon: const Icon(Icons.add)),
        if (actions.isNotEmpty)
          PopupMenuButton<NewApiAction>(
            tooltip: newApiLabel('action'),
            itemBuilder: (_) => [
              for (final a in actions)
                PopupMenuItem(
                  value: a,
                  enabled: active && (!a.selected || selected.isNotEmpty),
                  child: Text(newApiLabel(a.key)),
                ),
            ],
            onSelected: (a) => consoleAction(
              context,
              ref,
              widget.owner,
              spec,
              a,
              selected: selected.values.toList(),
              refresh: refresh,
            ),
          ),
      ],
      children: [
        SettingsSection(
          children: [
            Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: search,
                      decoration: InputDecoration(
                        labelText: newApiLabel('search'),
                        prefixIcon: const Icon(Icons.search),
                      ),
                      onSubmitted: (_) => setState(() {
                        keyword = search.text.trim();
                        page = 1;
                      }),
                    ),
                  ),
                  IconButton(
                    tooltip: newApiLabel('search'),
                    onPressed: () => setState(() {
                      keyword = search.text.trim();
                      page = 1;
                    }),
                    icon: const Icon(Icons.arrow_forward),
                  ),
                  IconButton(tooltip: newApiLabel('filter'), onPressed: filter, icon: const Icon(Icons.filter_list)),
                ],
              ),
            ),
            if (request.isLoading && data != null) SettingsTile(title: newApiLabel('loading')),
            if (request.hasError)
              SettingsTile(
                title: consoleError(request.error!),
                subtitle: newApiLabel('retry'),
                onTap: () => ref.invalidate(newApiRowsProvider(target)),
              ),
            if (data != null && data.total != null)
              SettingsTile(title: newApiLabel('total'), value: Text('${data.total}')),
            if (actions.any((a) => a.selected))
              SettingsTile(
                title: selecting ? '${newApiLabel('selected')} (${selected.length})' : newApiLabel('select'),
                trailing: selecting
                    ? TextButton(
                        onPressed: active
                            ? () => setState(() {
                                for (final row in data?.items ?? <Map<String, Object?>>[]) {
                                  if (!_managed(spec, row) && row[spec.idKey] != null) selected[row[spec.idKey]!] = row;
                                }
                              })
                            : null,
                        child: Text(newApiLabel('selectAllPage')),
                      )
                    : null,
                onTap: active
                    ? () => setState(() {
                        selecting = !selecting;
                        if (!selecting) selected.clear();
                      })
                    : null,
              ),
          ],
        ),
        if (data == null && !request.hasError) const DoPageLoading(),
        if (data != null)
          SettingsSection(
            children: [
              if (data.items.isEmpty && !request.isLoading)
                SettingsTile(title: newApiLabel(keyword.isEmpty && filters.isEmpty ? 'empty' : 'noMatches')),
              for (final row in data.items)
                SettingsTile(
                  title: spec.key == 'taskPlugins' ? '${row['key'] ?? consoleName(row)}' : consoleName(row),
                  subtitle: _managed(spec, row)
                      ? newApiLabel('managed')
                      : [
                          for (final k in const [
                            'model_name',
                            'username',
                            'group',
                            'status',
                            'task_id',
                            'created_at',
                            'created_time',
                          ])
                            if (row[k] != null) '${newApiLabel(k)}: ${consoleValue(context, k, row[k])}',
                        ].take(3).join(' · '),
                  trailing: selecting && row[spec.idKey] != null
                      ? Checkbox(
                          value: selected.containsKey(row[spec.idKey]),
                          onChanged: !active || _managed(spec, row)
                              ? null
                              : (on) => setState(() {
                                  if (on == true) {
                                    selected[row[spec.idKey]!] = row;
                                  } else {
                                    selected.remove(row[spec.idKey]);
                                  }
                                }),
                        )
                      : null,
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute<void>(
                      builder: (_) => NewApiRecordPage(
                        owner: widget.owner,
                        resource: widget.resource,
                        row: row,
                        onChanged: refresh,
                      ),
                    ),
                  ),
                ),
              if ((displayed?.page ?? 1) > 1 || data.hasNext(displayed?.page ?? 1, 20))
                Padding(
                  padding: const EdgeInsets.all(12),
                  child: Row(
                    children: [
                      TextButton(
                        onPressed: !active || page <= 1 ? null : () => setState(() => page--),
                        child: Text(newApiLabel('previous')),
                      ),
                      Expanded(child: Text('${displayed?.page ?? page}', textAlign: TextAlign.center)),
                      TextButton(
                        onPressed: !active || !data.hasNext(page, 20) ? null : () => setState(() => page++),
                        child: Text(newApiLabel('next')),
                      ),
                    ],
                  ),
                ),
            ],
          ),
      ],
    );
  }
}

class NewApiRecordPage extends ConsumerStatefulWidget {
  const NewApiRecordPage({
    super.key,
    required this.owner,
    required this.resource,
    required this.row,
    required this.onChanged,
  });
  final String owner, resource;
  final Map<String, Object?> row;
  final Future<void> Function() onChanged;
  @override
  ConsumerState<NewApiRecordPage> createState() => _NewApiRecordPageState();
}

class _NewApiRecordPageState extends ConsumerState<NewApiRecordPage> {
  NewApiResource get spec => newApiResource(widget.resource);
  late Map<String, Object?> row = {...widget.row};
  bool loading = false;
  Object? error;
  static const fullDetails = {
    'tokens',
    'users',
    'channels',
    'models',
    'vendors',
    'redemptions',
    'oauthProviders',
    'deployments',
  };
  @override
  void initState() {
    super.initState();
    if (fullDetails.contains(spec.key)) Future.microtask(refresh);
  }

  Future<void> refresh() async {
    if (loading) return;
    setState(() {
      loading = true;
      error = null;
    });
    try {
      if (fullDetails.contains(spec.key)) {
        final value = await ref
            .read(studioAccountProvider.notifier)
            .withAccount(widget.owner, (api, token) => api.management(token, spec.target(row)));
        if (mounted) row = {...row, ...newApiObject(value)};
      }
    } catch (e) {
      if (mounted) error = e;
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  Future<void> edit() async {
    await consoleForm(
      context,
      owner: widget.owner,
      title: '${newApiLabel('edit')} · ${consoleName(row)}',
      fields: spec.fields
          .where(
            (f) =>
                spec.key != 'channels' ||
                !newApiChannelSensitiveFields.contains(f.key) ||
                spec.allowed(ref.read(newApiIdentityProvider(widget.owner)).requireValue, 'sensitive_write'),
          )
          .toList(),
      initial: row,
      editing: true,
      submit: (changes) => consoleResourceMutation(
        context,
        ref,
        widget.owner,
        spec,
        {...row, ...changes},
        method: spec.updateMethod,
        baseline: row,
        sensitive:
            spec.key != 'channels' ||
            spec.allowed(ref.read(newApiIdentityProvider(widget.owner)).requireValue, 'sensitive_write'),
      ),
      afterSave: () async {
        await widget.onChanged();
        await refresh();
      },
    );
  }

  Future<void> delete() async {
    final result = await consoleForm(
      context,
      owner: widget.owner,
      title: newApiLabel('delete'),
      target: consoleName(row),
      danger: true,
      submit: (_) => consoleResourceMutation(context, ref, widget.owner, spec, row, method: 'DELETE', baseline: row),
      afterSave: widget.onChanged,
    );
    if (mounted && result?.completed == true) Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    if (!consoleOwner(ref, widget.owner)) return consoleOwnerChanged(context);
    final identity = ref.watch(newApiIdentityProvider(widget.owner)).value;
    if (identity == null) return AppPage.list(title: newApiLabel(spec.key), children: const [DoPageLoading()]);
    if (!spec.allowed(identity)) {
      return AppPage.list(
        title: newApiLabel(spec.key),
        children: [
          SettingsSection(children: [SettingsTile(title: newApiLabel('denied'))]),
        ],
      );
    }
    final managed = _managed(spec, row);
    return AppPage.list(
      title: consoleName(row),
      actions: [
        IconButton(
          tooltip: newApiLabel('refresh'),
          onPressed: loading ? null : refresh,
          icon: const Icon(Icons.refresh),
        ),
      ],
      children: [
        if (error != null)
          SettingsSection(
            children: [SettingsTile(title: consoleError(error!), onTap: refresh)],
          ),
        if (managed) SettingsSection(children: [SettingsTile(title: newApiLabel('managedHint'))]),
        if (!managed)
          SettingsSection(
            children: [
              if (spec.key == 'users' && identity.root && row['role'] == 10)
                SettingsTile(
                  title: newApiLabel('permissions'),
                  icon: Icons.admin_panel_settings_outlined,
                  onTap: () => Navigator.push(
                    context,
                    MaterialPageRoute<void>(
                      builder: (_) => NewApiPermissionsPage(owner: widget.owner, userId: row['id'] as int),
                    ),
                  ),
                ),
              if (spec.canEdit && spec.allowed(identity, spec.writePermission))
                SettingsTile(icon: Icons.edit_outlined, title: newApiLabel('edit'), onTap: loading ? null : edit),
              if (spec.canDelete && spec.allowed(identity, spec.deletePermission))
                SettingsTile(
                  icon: Icons.delete_outline,
                  title: newApiLabel('delete'),
                  danger: true,
                  onTap: loading ? null : delete,
                ),
              for (final action in spec.actions)
                if (action.record && _canAction(identity, spec, action))
                  SettingsTile(
                    title: newApiLabel(action.key),
                    danger: action.danger,
                    onTap: loading
                        ? null
                        : () => consoleAction(
                            context,
                            ref,
                            widget.owner,
                            spec,
                            action,
                            row: row,
                            refresh: () async {
                              await widget.onChanged();
                              await refresh();
                            },
                          ),
                  ),
            ],
          ),
        SettingsSection(title: newApiLabel('details'), children: [ConsoleDetails(row)]),
      ],
    );
  }
}
