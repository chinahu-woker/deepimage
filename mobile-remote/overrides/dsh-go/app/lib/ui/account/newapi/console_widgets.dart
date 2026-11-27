import 'dart:convert';

import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../newapi/labels.dart';
import '../../../newapi/resources.dart';
import '../../../state/studio_account_state.dart';
import '../../common/app_dialog.dart';
import '../../common/do_page_loading.dart';
import '../../settings/settings_widgets.dart';
import '../../shell/page_frame.dart';

String consoleError(Object error) => newApiLabel(switch (error) {
  RemoteApiException(code: 'NEWAPI_PERMISSION_DENIED') => 'denied',
  RemoteApiException(code: 'NEWAPI_FEATURE_UNAVAILABLE') => 'unavailable',
  RemoteApiException(code: 'NEWAPI_OPERATION_CONFLICT') => 'conflict',
  RemoteApiException(code: 'NEWAPI_AUTH_FAILED') => 'signIn',
  RemoteApiException(code: 'CONNECTION_FAILED') => 'network',
  StateError() => 'changed',
  _ => 'failed',
});

bool consoleOwner(WidgetRef ref, String owner) => ref.watch(studioAccountProvider).value?.identity == owner;
Widget consoleOwnerChanged(BuildContext context) => AppPage.list(
  title: newApiLabel('console'),
  children: [
    SettingsSection(
      children: [SettingsTile(title: newApiLabel('changed'), onTap: () => Navigator.of(context).maybePop())],
    ),
  ],
);

String consoleName(Map<String, Object?> row) =>
    [
      row['name'],
      row['title'],
      row['username'],
      row['model_name'],
      row['task_id'],
      row['trade_no'],
      row['node_name'],
      row['id'],
    ].where((v) => v != null && '$v'.trim().isNotEmpty).map((v) => '$v').firstOrNull ??
    '—';

bool consoleSecretKey(String key) =>
    _secretKeys.contains(key.toLowerCase()) ||
    RegExp(
      r'(password|secret|token|api_key|authorization|cookie|private.?key|access.?key|backup_codes|header_override|param_override|registry_config)',
      caseSensitive: false,
    ).hasMatch(key);

const _secretKeys = {
  'key',
  'password',
  'secret',
  'client_secret',
  'access_token',
  'refresh_token',
  'token',
  'secret_key',
  'api_key',
};
String consoleValue(BuildContext context, String key, Object? value, {bool secrets = false}) {
  if (!secrets && consoleSecretKey(key) && value != null && value != '') return '••••••••';
  if (value == null || value == '') return '—';
  if (value is bool) return newApiLabel(value ? 'enabledState' : 'disabled');
  if (value is num &&
      (key.endsWith('_time') || key.endsWith('_at') || key.endsWith('_timestamp')) &&
      value > 1000000000) {
    final date = DateTime.fromMillisecondsSinceEpoch(value.toInt() * (value > 100000000000 ? 1 : 1000)).toLocal();
    final l = MaterialLocalizations.of(context);
    return '${l.formatCompactDate(date)} ${l.formatTimeOfDay(TimeOfDay.fromDateTime(date))}';
  }
  return value is Map || value is List ? const JsonEncoder.withIndent('  ').convert(value) : '$value';
}

class ConsoleDetails extends StatelessWidget {
  const ConsoleDetails(this.value, {super.key, this.secrets = false});
  final Object? value;
  final bool secrets;
  @override
  Widget build(BuildContext context) {
    if (value is List) {
      return Column(
        children: [
          for (final row in value as List) SettingsSection(children: [ConsoleDetails(row, secrets: secrets)]),
        ],
      );
    }
    if (value is! Map) {
      return Padding(
        padding: const EdgeInsets.all(16),
        child: SelectableText(consoleValue(context, '', value, secrets: secrets)),
      );
    }
    return Column(
      children: [
        for (final e in (value as Map).entries)
          if ((e.value is Map || e.value is List) && (secrets || !consoleSecretKey('${e.key}')))
            ExpansionTile(
              title: Text(newApiLabel('${e.key}')),
              children: [ConsoleDetails(e.value, secrets: secrets)],
            )
          else
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(flex: 2, child: Text(newApiLabel('${e.key}'), style: Theme.of(context).textTheme.bodySmall)),
                  const SizedBox(width: 12),
                  Expanded(
                    flex: 3,
                    child: SelectableText(consoleValue(context, '${e.key}', e.value, secrets: secrets)),
                  ),
                ],
              ),
            ),
      ],
    );
  }
}

class ConsoleResultPage extends ConsumerWidget {
  const ConsoleResultPage({
    super.key,
    required this.owner,
    required this.title,
    required this.load,
    this.secrets = false,
  });
  final String owner, title;
  final Future<Object?> Function() load;
  final bool secrets;
  @override
  Widget build(BuildContext context, WidgetRef ref) => consoleOwner(ref, owner)
      ? _ConsoleResult(title: title, load: load, secrets: secrets)
      : consoleOwnerChanged(context);
}

class _ConsoleResult extends StatefulWidget {
  const _ConsoleResult({required this.title, required this.load, required this.secrets});
  final String title;
  final Future<Object?> Function() load;
  final bool secrets;
  @override
  State<_ConsoleResult> createState() => _ConsoleResultState();
}

class _ConsoleResultState extends State<_ConsoleResult> {
  late Future<Object?> future = widget.load();
  @override
  Widget build(BuildContext context) => AppPage.list(
    title: widget.title,
    children: [
      FutureBuilder<Object?>(
        future: future,
        builder: (_, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) return const DoPageLoading();
          if (snapshot.hasError) {
            return SettingsSection(
              children: [
                SettingsTile(
                  title: consoleError(snapshot.error!),
                  subtitle: newApiLabel('retry'),
                  onTap: () => setState(() => future = widget.load()),
                ),
              ],
            );
          }
          return SettingsSection(
            children: [
              ConsoleDetails(snapshot.data, secrets: widget.secrets),
              if (widget.secrets)
                TextButton.icon(
                  icon: const Icon(Icons.copy),
                  label: Text(newApiLabel('copyValue')),
                  onPressed: () => Clipboard.setData(
                    ClipboardData(text: snapshot.data is String ? snapshot.data as String : jsonEncode(snapshot.data)),
                  ),
                ),
            ],
          );
        },
      ),
    ],
  );
}

/// The confirmation stays visible until the request and its visible refresh finish.
Future<({bool completed, Object? data})?> consoleForm(
  BuildContext context, {
  required String owner,
  required String title,
  required Future<Object?> Function(Map<String, Object?>) submit,
  List<NewApiField> fields = const [],
  Map<String, Object?> initial = const {},
  String? target,
  bool danger = false,
  bool editing = false,
  Future<void> Function()? afterSave,
}) => showAppDialog<({bool completed, Object? data})>(
  context: context,
  barrierDismissible: false,
  builder: (_) => _ConsoleFormDialog(
    owner: owner,
    title: title,
    fields: fields,
    initial: initial,
    submit: submit,
    target: target,
    danger: danger,
    editing: editing,
    afterSave: afterSave,
  ),
);

class _ConsoleFormDialog extends ConsumerStatefulWidget {
  const _ConsoleFormDialog({
    required this.owner,
    required this.title,
    required this.fields,
    required this.initial,
    required this.submit,
    required this.danger,
    required this.editing,
    this.target,
    this.afterSave,
  });
  final String owner, title;
  final List<NewApiField> fields;
  final Map<String, Object?> initial;
  final Future<Object?> Function(Map<String, Object?>) submit;
  final Future<void> Function()? afterSave;
  final String? target;
  final bool danger, editing;
  @override
  ConsumerState<_ConsoleFormDialog> createState() => _ConsoleFormDialogState();
}

class _ConsoleFormDialogState extends ConsumerState<_ConsoleFormDialog> {
  final form = GlobalKey<FormState>();
  late final values = <String, Object?>{
    for (final f in widget.fields)
      f.key: widget.initial[f.key] ?? f.initial ?? (f.choices.isNotEmpty ? f.choices.keys.first : null),
  };
  late final controllers = <String, TextEditingController>{
    for (final f in widget.fields)
      if (f.type != NewApiFieldType.toggle) f.key: TextEditingController(text: _text(f, values[f.key])),
  };
  bool busy = false, committed = false;
  Object? committedResult;
  String? error;
  static String _text(NewApiField field, Object? value) {
    if (value == null || field.type == NewApiFieldType.secret) return '';
    if (field.type == NewApiFieldType.json || field.type == NewApiFieldType.jsonText) {
      return value is String ? value : const JsonEncoder.withIndent('  ').convert(value);
    }
    return '$value';
  }

  @override
  void dispose() {
    for (final c in controllers.values) {
      c.dispose();
    }
    super.dispose();
  }

  String? validate(NewApiField f, String? raw) {
    final text = (raw ?? '').trim();
    if (f.required && text.isEmpty && !(widget.editing && f.type == NewApiFieldType.secret)) {
      return newApiLabel('required');
    }
    if (text.isEmpty) return null;
    if (f.type == NewApiFieldType.integer || f.type == NewApiFieldType.decimal) {
      final n = f.type == NewApiFieldType.integer ? int.tryParse(text) : num.tryParse(text);
      if (n == null || !n.isFinite) return newApiLabel('invalidNumber');
      if (f.minimum != null && n < f.minimum!) return newApiLabel('invalidMinimum');
    }
    if (f.type == NewApiFieldType.json || f.type == NewApiFieldType.jsonText) {
      try {
        jsonDecode(text);
      } on FormatException {
        return newApiLabel('invalidJson');
      }
    }
    return null;
  }

  Future<void> save() async {
    if (busy || form.currentState?.validate() != true) return;
    for (final f in widget.fields) {
      if (f.key == 'target_timestamp' && (int.tryParse(controllers[f.key]?.text ?? '') ?? 0) <= 0) {
        setState(() => error = newApiLabel('required'));
        return;
      }
    }
    if (ref.read(studioAccountProvider).value?.identity != widget.owner) {
      setState(() => error = newApiLabel('changed'));
      return;
    }
    final data = <String, Object?>{};
    for (final f in widget.fields) {
      if (f.createOnly && widget.editing) continue;
      if (f.type == NewApiFieldType.toggle || f.choices.isNotEmpty) {
        data[f.key] = values[f.key];
        continue;
      }
      final raw = controllers[f.key]!.text;
      final text = raw.trim();
      if (f.type == NewApiFieldType.secret && text.isEmpty) continue;
      data[f.key] = switch (f.type) {
        NewApiFieldType.integer => text.isEmpty ? null : int.parse(text),
        NewApiFieldType.decimal => text.isEmpty ? null : num.parse(text),
        NewApiFieldType.json => text.isEmpty ? null : jsonDecode(text),
        NewApiFieldType.jsonText => text.isEmpty ? '' : jsonEncode(jsonDecode(text)),
        NewApiFieldType.secret => raw,
        _ => raw,
      };
    }
    setState(() {
      busy = true;
      error = null;
    });
    try {
      if (!committed) {
        committedResult = await widget.submit(data);
        committed = true;
      }
      final result = committedResult;
      if (!mounted || ref.read(studioAccountProvider).value?.identity != widget.owner) return;
      await widget.afterSave?.call();
      if (mounted && ref.read(studioAccountProvider).value?.identity == widget.owner) {
        Navigator.pop(context, (completed: true, data: result));
      }
    } catch (e) {
      if (mounted) setState(() => error = consoleError(e));
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Widget field(NewApiField f) {
    final label = newApiLabel(f.label ?? f.key);
    if (f.type == NewApiFieldType.toggle) {
      return SwitchListTile(
        contentPadding: EdgeInsets.zero,
        title: Text(label),
        value: values[f.key] == true,
        onChanged: busy || committed ? null : (v) => setState(() => values[f.key] = v),
      );
    }
    if (f.choices.isNotEmpty) {
      final current = values[f.key] ?? f.choices.keys.first;
      final choices = {...f.choices, if (!f.choices.containsKey(current)) current: '$current'};
      return DropdownButtonFormField<Object>(
        initialValue: current,
        isExpanded: true,
        decoration: InputDecoration(labelText: label),
        items: [
          for (final e in choices.entries)
            DropdownMenuItem(
              value: e.key,
              child: Text(newApiLabel(e.value), overflow: TextOverflow.ellipsis),
            ),
        ],
        onChanged: busy || committed ? null : (v) => setState(() => values[f.key] = v),
      );
    }
    if (const {'expired_time', 'expires_at', 'target_timestamp', 'start_timestamp', 'end_timestamp'}.contains(f.key)) {
      final stamp = int.tryParse(controllers[f.key]!.text) ?? 0;
      return ListTile(
        contentPadding: EdgeInsets.zero,
        title: Text(label),
        subtitle: Text(stamp <= 0 ? newApiLabel('never') : consoleValue(context, 'created_time', stamp)),
        trailing: IconButton(
          tooltip: newApiLabel('never'),
          icon: const Icon(Icons.all_inclusive),
          onPressed: busy || committed ? null : () => setState(() => controllers[f.key]!.text = '${f.initial ?? 0}'),
        ),
        onTap: busy || committed
            ? null
            : () async {
                final day = await showDatePicker(
                  context: context,
                  firstDate: DateTime(2020),
                  lastDate: DateTime(2100),
                  initialDate: stamp > 0 ? DateTime.fromMillisecondsSinceEpoch(stamp * 1000) : DateTime.now(),
                );
                if (!mounted || day == null) return;
                final time = await showTimePicker(context: context, initialTime: TimeOfDay.now());
                if (!mounted || time == null) return;
                setState(
                  () => controllers[f.key]!.text =
                      '${DateTime(day.year, day.month, day.day, time.hour, time.minute).millisecondsSinceEpoch ~/ 1000}',
                );
              },
      );
    }
    final many = const {NewApiFieldType.multiline, NewApiFieldType.json, NewApiFieldType.jsonText}.contains(f.type);
    return TextFormField(
      controller: controllers[f.key],
      enabled: !busy && !committed,
      obscureText: f.type == NewApiFieldType.secret,
      autocorrect: f.type != NewApiFieldType.secret,
      enableSuggestions: f.type != NewApiFieldType.secret,
      minLines: many ? 3 : 1,
      maxLines: many ? 8 : 1,
      keyboardType: const {NewApiFieldType.integer, NewApiFieldType.decimal}.contains(f.type)
          ? const TextInputType.numberWithOptions(decimal: true, signed: true)
          : many
          ? TextInputType.multiline
          : TextInputType.text,
      decoration: InputDecoration(labelText: label),
      validator: (v) => validate(f, v),
    );
  }

  @override
  Widget build(BuildContext context) {
    final same = consoleOwner(ref, widget.owner);
    return PopScope(
      canPop: !busy,
      child: AlertDialog(
        title: Text(widget.title),
        content: SizedBox(
          width: 520,
          child: SingleChildScrollView(
            child: Form(
              key: form,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (widget.target != null)
                    Padding(padding: const EdgeInsets.only(bottom: 12), child: Text(widget.target!)),
                  if (widget.danger)
                    Padding(padding: const EdgeInsets.only(bottom: 12), child: Text(newApiLabel('confirmTarget'))),
                  if (same)
                    for (final f in widget.fields)
                      if (!f.createOnly || !widget.editing)
                        Padding(padding: const EdgeInsets.only(bottom: 14), child: field(f)),
                  if (!same) Text(newApiLabel('changed')),
                  if (committed && error != null) Text(newApiLabel('savedRefreshFailed')),
                  if (error != null) Text(error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                  if (busy) Padding(padding: const EdgeInsets.only(top: 12), child: Text(newApiLabel('processing'))),
                ],
              ),
            ),
          ),
        ),
        actions: [
          TextButton(onPressed: busy ? null : () => Navigator.pop(context), child: Text(newApiLabel('cancel'))),
          FilledButton(
            onPressed: busy || !same ? null : save,
            style: widget.danger ? FilledButton.styleFrom(backgroundColor: Theme.of(context).colorScheme.error) : null,
            child: Text(
              newApiLabel(
                committed
                    ? 'retry'
                    : widget.fields.isEmpty
                    ? 'confirm'
                    : 'save',
              ),
            ),
          ),
        ],
      ),
    );
  }
}
