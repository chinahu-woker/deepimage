import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../l10n/l10n.dart';
import '../../state/studio_account_state.dart';
import '../common/app_sheet.dart';
import '../common/do_page_loading.dart';
import '../common/sheet_title_bar.dart';
import '../settings/settings_widgets.dart';
import 'studio_newapi.dart';
import 'studio_relay_config.dart';

final studioModelGroupsProvider = FutureProvider.autoDispose.family<List<StudioModelGroup>, String>((ref, owner) {
  if (ref.watch(studioAccountProvider.select((value) => value.value?.identity)) != owner) {
    throw StateError('Account changed');
  }
  return ref.read(studioAccountProvider.notifier).withAccount(owner, (api, access) => api.usableGroups(access));
}, retry: (_, _) => null);

class StudioModelGroupControl extends ConsumerWidget {
  const StudioModelGroupControl({super.key, this.compact = false});
  final bool compact;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final owner = ref.watch(studioAccountProvider).value?.identity;
    if (!studioDirectAccountEnabled || owner == null) return const SizedBox.shrink();
    final l = context.l10n;
    final selected = ref.watch(studioLoginModelProvider).value?.group;
    final label = selected == 'auto' ? l.studioGroupAutomatic : selected ?? l.studioGroupChoose;
    void choose() => unawaited(
      showAppSheet<void>(
        context,
        glass: false,
        isScrollControlled: true,
        builder: (_) => _StudioGroupSheet(owner: owner),
      ),
    );
    if (compact) {
      return TextButton.icon(
        onPressed: choose,
        icon: const Icon(Icons.swap_horiz, size: 17),
        label: Text(l.studioGroupValue(label)),
      );
    }
    return SettingsTile(icon: Icons.swap_horiz, title: l.studioGroupTitle, value: Text(label), onTap: choose);
  }
}

class _StudioGroupSheet extends ConsumerStatefulWidget {
  const _StudioGroupSheet({required this.owner});
  final String owner;
  @override
  ConsumerState<_StudioGroupSheet> createState() => _StudioGroupSheetState();
}

class _StudioGroupSheetState extends ConsumerState<_StudioGroupSheet> {
  String? changing;
  bool failed = false;
  late final int revision = ref.read(studioAccountProvider.notifier).sessionRevision;
  bool get current =>
      revision == ref.read(studioAccountProvider.notifier).sessionRevision &&
      ref.read(studioAccountProvider).value?.identity == widget.owner;

  Future<void> choose(String group) async {
    if (changing != null || !current) return;
    setState(() {
      changing = group;
      failed = false;
    });
    var ok = false;
    try {
      ok = await ref.read(studioAccountProvider.notifier).selectGroup(group);
    } catch (_) {
      /* Keep the current choice available to retry. */
    }
    if (!mounted || !current) return;
    if (ok) {
      Navigator.of(context).pop();
      return;
    }
    setState(() {
      changing = null;
      failed = true;
    });
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final active =
        ref.watch(studioAccountProvider).value?.identity == widget.owner &&
        revision == ref.read(studioAccountProvider.notifier).sessionRevision;
    final groups = active ? ref.watch(studioModelGroupsProvider(widget.owner)) : null;
    final selected = active ? ref.watch(studioLoginModelProvider).value?.group : null;
    return SafeArea(
      top: false,
      child: SizedBox(
        height: MediaQuery.sizeOf(context).height * 0.62,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SheetTitleBar(l.studioGroupTitle),
            Padding(padding: const EdgeInsets.symmetric(horizontal: 24), child: Text(l.studioGroupHint)),
            if (failed) Padding(padding: const EdgeInsets.all(16), child: Text(l.studioGroupChangeFailed)),
            Expanded(
              child: !active
                  ? Center(child: Text(l.commonSignIn))
                  : groups!.isLoading && groups.value == null
                  ? const DoPageLoading()
                  : groups.hasError && groups.value == null
                  ? Center(
                      child: TextButton(
                        onPressed: () => ref.invalidate(studioModelGroupsProvider(widget.owner)),
                        child: Text(l.commonRetry),
                      ),
                    )
                  : groups.value?.isEmpty ?? true
                  ? Center(child: Text(l.studioGroupEmpty))
                  : ListView(
                      children: [
                        for (final group in groups.value!)
                          Semantics(
                            selected: group.id == selected,
                            child: ListTile(
                              title: Text(group.id == 'auto' ? l.studioGroupAutomatic : group.id),
                              subtitle: Text(
                                [
                                  if (group.description.isNotEmpty) group.description,
                                  if (group.ratio != null) l.studioGroupRate('${group.ratio}'),
                                ].join('\n'),
                              ),
                              leading: Icon(
                                group.id == selected ? Icons.radio_button_checked : Icons.radio_button_unchecked,
                              ),
                              trailing: changing == group.id
                                  ? const SizedBox.square(
                                      dimension: 18,
                                      child: CircularProgressIndicator(strokeWidth: 2),
                                    )
                                  : null,
                              onTap: changing != null ? null : () => unawaited(choose(group.id)),
                            ),
                          ),
                      ],
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
