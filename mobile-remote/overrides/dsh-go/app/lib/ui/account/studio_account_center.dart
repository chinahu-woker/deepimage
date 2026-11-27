import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../common/do_page_loading.dart';
import '../../l10n/l10n.dart';
import '../../state/hosts_state.dart';
import '../../state/studio_account_state.dart';
import '../remote/deepoperation_login_sheet.dart';
import '../settings/settings_widgets.dart';
import '../shell/page_frame.dart';
import '../studio/studio_newapi.dart';
import 'account_widgets.dart';
import 'newapi/console_page.dart';

final studioAccountLabelProvider = Provider.autoDispose<String?>((ref) {
  if (!studioDirectAccountEnabled) return ref.watch(relayAccountProvider).value?.user?.displayName;
  final owner = ref.watch(studioAccountProvider.select((s) => s.value?.identity));
  return owner == null
      ? null
      : ref.watch(studioAccountProfileProvider(owner)).value?.name ?? '#${owner.split(':').last}';
});

class StudioAccountCenter extends ConsumerWidget {
  const StudioAccountCenter({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final label = ref.watch(studioAccountLabelProvider);
    final session = studioDirectAccountEnabled ? ref.watch(studioAccountProvider) : null;
    final owner = session?.value?.identity;
    if (owner != null) return NewApiConsolePage(owner: owner);
    final profile = owner == null ? null : ref.watch(studioAccountProfileProvider(owner));
    final user = profile?.value;
    void console(String path) => openAccountLink(context, ref, studioNewApiOrigin.resolve(path).toString());
    return AppPage.list(
      title: l.studioPersonalCenter,
      children: [
        SettingsSection(
          children: [
            SettingsTile(
              icon: Icons.account_circle_outlined,
              title: label ?? l.commonSignIn,
              subtitle: studioNewApiOrigin.host,
              onTap: label == null ? () => showDeepOperationLogin(context) : () => console('/console/personal'),
            ),
          ],
        ),
        if (owner != null)
          SettingsSection(
            title: l.studioUsage,
            children: [
              if (user != null) ...[
                SettingsTile(title: l.studioRemaining, value: Text(user.remaining?.toString() ?? '—')),
                SettingsTile(title: l.studioUsed, value: Text(user.used?.toString() ?? '—')),
                SettingsTile(title: l.studioRequests, value: Text(user.requests?.toString() ?? '—')),
              ],
              SettingsTile(
                icon: Icons.refresh,
                title: profile?.hasError == true ? l.studioReadRetry : l.engineAccountRefresh,
                trailing: profile?.isLoading == true
                    ? const SizedBox.square(dimension: 18, child: CircularProgressIndicator(strokeWidth: 2))
                    : null,
                onTap: profile?.isLoading == true ? null : () => ref.invalidate(studioAccountProfileProvider(owner)),
              ),
            ],
          ),
        if (label != null)
          SettingsSection(
            children: [
              SettingsTile(
                icon: Icons.receipt_long_outlined,
                title: l.engineAccountUsageDetails,
                onTap: owner == null
                    ? () => console('/console/log')
                    : () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => _Usage(owner: owner))),
              ),
              SettingsTile(
                icon: Icons.key,
                title: l.studioManageKeys,
                onTap: owner == null
                    ? () => console('/console/token')
                    : () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => _Keys(owner: owner))),
              ),
            ],
          ),
        if (owner != null)
          SettingsSection(
            children: [
              SettingsTile(
                title: l.commonSignOut,
                danger: true,
                onTap: () async {
                  if (await _confirm(context, l.engineAccountSignOutTitle, l.commonSignOut) &&
                      context.mounted &&
                      ref.read(studioAccountProvider).value?.identity == owner) {
                    await ref.read(studioAccountProvider.notifier).signOut();
                  }
                },
              ),
            ],
          ),
      ],
    );
  }
}

Future<bool> _confirm(BuildContext context, String title, String action) async =>
    await showDialog<bool>(
      context: context,
      builder: (dialog) => AlertDialog(
        title: Text(title),
        actions: [
          TextButton(onPressed: () => Navigator.pop(dialog), child: Text(context.l10n.commonCancel)),
          FilledButton(onPressed: () => Navigator.pop(dialog, true), child: Text(action)),
        ],
      ),
    ) ==
    true;

final _keyPage = FutureProvider.autoDispose.family<StudioKeyPage, (String, int)>((ref, args) async {
  final (owner, page) = args;
  if (ref.watch(studioAccountProvider.select((s) => s.value?.identity)) != owner) throw StateError('Account changed');
  return ref.read(studioAccountProvider.notifier).withAccount(owner, (api, access) => api.keys(access, page));
}, retry: (attempt, error) => null);

class _Keys extends ConsumerStatefulWidget {
  const _Keys({required this.owner});
  final String owner;
  @override
  ConsumerState<_Keys> createState() => _KeysState();
}

class _KeysState extends ConsumerState<_Keys> {
  int page = 1;
  bool busy = false;

  Future<void> action(Future<void> Function() task) async {
    if (busy) return;
    setState(() => busy = true);
    try {
      await task();
    } catch (_) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(context.l10n.studioActionFailed)));
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> add() async {
    final l = context.l10n;
    var name = '';
    var quota = 0;
    final ok = await showDialog<bool>(
      context: context,
      builder: (dialog) => StatefulBuilder(
        builder: (_, update) => AlertDialog(
          title: Text(l.studioCreateKey),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  maxLength: 30,
                  decoration: InputDecoration(labelText: l.commonName),
                  onChanged: (v) => update(() => name = v.trim()),
                ),
                TextField(
                  keyboardType: TextInputType.number,
                  decoration: InputDecoration(labelText: l.studioKeyQuota),
                  onChanged: (v) => update(() => quota = int.tryParse(v) ?? 0),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(dialog), child: Text(l.commonCancel)),
            FilledButton(
              onPressed: name.isEmpty || quota <= 0 ? null : () => Navigator.pop(dialog, true),
              child: Text(l.commonCreate),
            ),
          ],
        ),
      ),
    );
    if (!mounted || ok != true) return;
    await ref
        .read(studioAccountProvider.notifier)
        .withAccount(widget.owner, (api, access) => api.createKey(access, name, quota));
    if (mounted) {
      setState(() => page = 1);
      ref.invalidate(_keyPage((widget.owner, 1)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final owner = widget.owner;
    if (ref.watch(studioAccountProvider.select((s) => s.value?.identity)) != owner) return const StudioAccountCenter();
    final result = ref.watch(_keyPage((owner, page)));
    final data = result.value;
    return AppPage.list(
      title: l.studioManageKeys,
      children: [
        SettingsSection(
          children: [
            SettingsTile(icon: Icons.add, title: l.studioCreateKey, onTap: busy ? null : () => action(add)),
            SettingsTile(
              icon: Icons.open_in_new,
              title: l.studioMoreKeySettings,
              onTap: () => openAccountLink(context, ref, studioNewApiOrigin.resolve('/console/token').toString()),
            ),
          ],
        ),
        SettingsSection(
          children: [
            if (data == null)
              if (result.hasError)
                SettingsTile(title: l.studioReadRetry, onTap: () => ref.invalidate(_keyPage((owner, page))))
              else
                const DoPageLoading(),
            if (data != null && data.keys.isEmpty) SettingsTile(title: l.studioNoKeys),
            for (final key in data?.keys ?? const <StudioKeyInfo>[])
              SettingsTile(
                icon: Icons.key,
                title: key.name,
                subtitle: key.managed ? l.studioAppKey : null,
                trailing: key.managed
                    ? null
                    : PopupMenuButton<String>(
                        enabled: !busy,
                        itemBuilder: (_) => [
                          PopupMenuItem(value: 'copy', child: Text(l.commonCopy)),
                          PopupMenuItem(value: 'delete', child: Text(l.commonDelete)),
                        ],
                        onSelected: (choice) => action(() async {
                          final account = ref.read(studioAccountProvider.notifier);
                          if (choice == 'copy') {
                            final secret = await account.withAccount(
                              owner,
                              (api, access) => api.revealKey(access, key.id),
                            );
                            if (mounted && ref.read(studioAccountProvider).value?.identity == owner) {
                              await Clipboard.setData(ClipboardData(text: secret));
                              if (context.mounted) {
                                ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(l.commonCopied)));
                              }
                            }
                          } else if (await _confirm(context, '${l.commonDelete}「${key.name}」？', l.commonDelete) &&
                              mounted) {
                            await account.withAccount(owner, (api, access) => api.deleteKey(access, key));
                            if (mounted) {
                              if (data?.keys.length == 1 && page > 1) setState(() => page--);
                              ref.invalidate(_keyPage((owner, page)));
                            }
                          }
                        }),
                      ),
              ),
            if (page > 1 || data?.hasNext == true)
              _PageControls(
                page: page,
                next: data?.hasNext == true,
                change: busy ? null : (v) => setState(() => page = v),
              ),
          ],
        ),
      ],
    );
  }
}

final _usagePage = FutureProvider.autoDispose.family<StudioUsagePage, (String, int)>((ref, args) async {
  final (owner, page) = args;
  if (ref.watch(studioAccountProvider.select((s) => s.value?.identity)) != owner) throw StateError('Account changed');
  return ref.read(studioAccountProvider.notifier).withAccount(owner, (api, access) => api.usage(access, page));
}, retry: (attempt, error) => null);

class _Usage extends ConsumerStatefulWidget {
  const _Usage({required this.owner});
  final String owner;
  @override
  ConsumerState<_Usage> createState() => _UsageState();
}

class _UsageState extends ConsumerState<_Usage> {
  int page = 1;
  @override
  Widget build(BuildContext context) {
    final owner = widget.owner;
    final l = context.l10n;
    if (ref.watch(studioAccountProvider.select((s) => s.value?.identity)) != owner) return const StudioAccountCenter();
    final result = ref.watch(_usagePage((owner, page)));
    final data = result.value;
    final format = MaterialLocalizations.of(context);
    String stamp(int seconds) {
      final time = DateTime.fromMillisecondsSinceEpoch(seconds * 1000);
      return '${format.formatCompactDate(time)} · ${format.formatTimeOfDay(TimeOfDay.fromDateTime(time))}';
    }

    return AppPage.list(
      title: l.engineAccountUsageDetails,
      children: [
        SettingsSection(
          title: l.studioUsed,
          children: [
            if (result.isLoading) const DoPageLoading(),
            if (result.hasError)
              SettingsTile(title: l.studioReadRetry, onTap: () => ref.invalidate(_usagePage((owner, page)))),
            if (data != null && data.items.isEmpty) SettingsTile(title: l.studioNoUsage),
            for (final row in data?.items ?? const <StudioUsageEntry>[])
              SettingsTile(title: row.model, subtitle: stamp(row.time), value: Text('${row.units}')),
            if (page > 1 || data?.hasNext == true)
              _PageControls(page: page, next: data?.hasNext == true, change: (v) => setState(() => page = v)),
          ],
        ),
      ],
    );
  }
}

class _PageControls extends StatelessWidget {
  const _PageControls({required this.page, required this.next, required this.change});
  final int page;
  final bool next;
  final ValueChanged<int>? change;
  @override
  Widget build(BuildContext context) => Row(
    mainAxisAlignment: MainAxisAlignment.spaceBetween,
    children: [
      IconButton(
        tooltip: MaterialLocalizations.of(context).previousPageTooltip,
        icon: const Icon(Icons.chevron_left),
        onPressed: change == null || page == 1 ? null : () => change!(page - 1),
      ),
      Text('$page'),
      IconButton(
        tooltip: MaterialLocalizations.of(context).nextPageTooltip,
        icon: const Icon(Icons.chevron_right),
        onPressed: change == null || !next ? null : () => change!(page + 1),
      ),
    ],
  );
}
