// Permanent deletion is separate from archive and never has an undo window.
import '../../common/brief_notice.dart';

import 'package:dsh_client/dsh_client.dart' show SessionSummary;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../l10n/l10n.dart';
import '../../../state/drawer_view_state.dart';
import '../../../state/session_deletion_state.dart';
import '../../../state/sessions_state.dart';
import '../../common/app_dialog.dart';
import '../../theme/app_icons.dart';
import '../sessions_drawer.dart' show sessionTitle;

/// A disabled destructive control always explains why it cannot be used.
///
/// Three distinct situations, three different answers: still finding out
/// ("checking" / "temporarily unavailable"), the Host's own refusal, and a
/// deletion that is fine to offer. "Not answered yet" is never reported as
/// "this host does not support it".
String? sessionDeletionDisabledReason(
  BuildContext context, {
  required AsyncValue<SessionDeletionSupport> available,
  required bool busy,
  required Iterable<SessionSummary> sessions,
  required Iterable<String> ids,
}) {
  final l10n = context.l10n;
  if (busy) return l10n.shellDeletingChats;
  if (available.hasError) return l10n.shellDeleteUnavailable;
  if (available.isLoading) return l10n.shellDeleteChecking;
  // Exhaustive on purpose: a new capability state must decide its copy here,
  // and "not asked yet" can never quietly borrow the Host's refusal.
  final String? capability = switch (available.value) {
    null || SessionDeletionSupport.unknown =>
      // No live connection or no ready mux generation: nothing was asked, so
      // say "try again once connected", not "unsupported".
      l10n.shellDeleteUnavailable,
    SessionDeletionSupport.supported => null,
    SessionDeletionSupport.unsupported => l10n.shellDeleteUnsupported,
  };
  if (capability != null) return capability;
  final rows = {for (final row in sessions) row.sessionId: row};
  if (ids.any((id) => rows[id] == null)) return l10n.shellDeleteInventoryChanged;
  if (ids.any((id) => rows[id]!.running)) return l10n.shellDeleteRunning;
  return null;
}

class SessionDeleteTile extends ConsumerWidget {
  const SessionDeleteTile({
    super.key,
    required this.ids,
    required this.onTap,
    required this.owner,
    this.archived = false,
  });

  final List<String> ids;
  final VoidCallback onTap;
  final SessionDeletionOwner? owner;

  /// Validate against the live archive instead of the drawer's visible rows.
  final bool archived;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final scope = ref.watch(drawerScopeProvider);
    final reason = sessionDeletionDisabledReason(
      context,
      available: ref.watch(sessionDeletionAvailableProvider),
      busy: ref.watch(sessionDeletionBusyProvider),
      sessions: archived
          ? ref.read(sessionsProvider.notifier).archivedSessions
          : scope?.sessions ?? const <SessionSummary>[],
      ids: ids,
    );
    final current = owner?.isCurrent(ref) == true;
    final enabled = current && reason == null && scope?.readOnly == false;
    final color = Theme.of(context).colorScheme.error;
    return ListTile(
      key: const ValueKey('session-delete-action'),
      enabled: enabled,
      leading: Icon(AppIcons.delete, color: enabled ? color : null),
      title: Text(context.l10n.shellDeletePermanently, style: TextStyle(color: enabled ? color : null)),
      subtitle: Text(!current ? context.l10n.shellDeleteOwnerChanged : reason ?? context.l10n.shellDeleteNoUndo),
      onTap: enabled ? onTap : null,
    );
  }
}

Future<void> deleteSelectionFlow(BuildContext context, WidgetRef ref) async {
  final chosen = ref.read(drawerSelectionProvider);
  if (chosen == null || chosen.isEmpty) return;
  final owner = captureSessionDeletionOwner(ref);
  if (owner == null) return;
  try {
    await deleteSessionsFlow(context, ref, chosen.toList(), owner: owner, selection: chosen);
  } finally {
    owner.close();
  }
}

/// [owner] must predate every sheet in the intent (including a row's action
/// sheet). Its irrevocable lease prevents A -> B -> A from reviving consent.
Future<void> deleteSessionsFlow(
  BuildContext context,
  WidgetRef ref,
  List<String> ids, {
  required SessionDeletionOwner owner,
  Set<String>? selection,
  bool archived = false,
}) async {
  if (ids.isEmpty || !owner.isCurrent(ref)) return;
  final scope = ref.read(drawerScopeProvider);
  if (scope == null || scope.readOnly) return;
  final rows = archived ? ref.read(sessionsProvider.notifier).archivedSessions : scope.sessions;
  final reason = sessionDeletionDisabledReason(
    context,
    available: ref.read(sessionDeletionAvailableProvider),
    busy: ref.read(sessionDeletionBusyProvider),
    sessions: rows,
    ids: ids,
  );
  if (reason != null) return;
  final titles = {for (final row in rows) row.sessionId: sessionTitle(row)};
  ModalRoute<Object?>? confirmationRoute;
  var submitting = false;
  SessionDeletionResult? failed;
  final result = await showAppDialog<SessionDeletionResult>(
    context: context,
    onRouteChanged: (route, _) => confirmationRoute = route,
    builder: (dialog) => StatefulBuilder(
      builder: (_, update) => Consumer(
        builder: (context, ref, _) {
          if (failed case final outcome?) {
            return AlertDialog(
              key: const ValueKey('session-delete-failures'),
              title: Text(context.l10n.shellDeletePartial(outcome.deleted.length, outcome.failures.length)),
              content: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    for (final entry in outcome.failures.entries)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: Text(
                          '${titles[entry.key] ?? entry.key}\n${entry.key}\n${sessionDeletionFailureText(context, entry.value)} (${entry.value})',
                        ),
                      ),
                  ],
                ),
              ),
              actions: [TextButton(onPressed: () => Navigator.pop(dialog), child: Text(context.l10n.commonDone))],
            );
          }

          // Rebuild on capability/connection changes; confirmation itself still
          // checks the lease synchronously immediately before it returns consent.
          final available = ref.watch(sessionDeletionAvailableProvider);
          final busy = ref.watch(sessionDeletionBusyProvider);
          final scope = ref.watch(drawerScopeProvider);
          final reason = sessionDeletionDisabledReason(
            context,
            available: available,
            busy: busy,
            sessions: archived
                ? ref.read(sessionsProvider.notifier).archivedSessions
                : scope?.sessions ?? const <SessionSummary>[],
            ids: ids,
          );
          final current = owner.isCurrent(ref);
          return PopScope(
            canPop: !submitting,
            child: AlertDialog(
              key: const ValueKey('session-delete-confirmation'),
              title: Text(
                ids.length == 1
                    ? context.l10n.shellDeleteChatConfirmation(titles[ids.single] ?? ids.single)
                    : context.l10n.shellDeleteChatsConfirmation(ids.length),
              ),
              content: SingleChildScrollView(
                child: Text(
                  current
                      ? [context.l10n.shellDeleteWarning, if (!submitting) ?reason].join('\n\n')
                      : context.l10n.shellDeleteOwnerChanged,
                ),
              ),
              actions: [
                TextButton(
                  onPressed: submitting
                      ? null
                      : () {
                          if (confirmationRoute?.isCurrent == true) Navigator.pop(dialog);
                        },
                  child: Text(context.l10n.commonCancel),
                ),
                FilledButton(
                  key: const ValueKey('session-delete-confirm'),
                  style: FilledButton.styleFrom(backgroundColor: Theme.of(context).colorScheme.error),
                  onPressed: !submitting && current && reason == null && scope?.readOnly == false
                      ? () async {
                          final route = confirmationRoute;
                          if (submitting || route == null || !route.isCurrent || !owner.isCurrent(ref)) return;
                          if (selection != null && !identical(ref.read(drawerSelectionProvider), selection)) {
                            Navigator.pop(dialog);
                            return;
                          }
                          final navigator = Navigator.of(dialog);
                          update(() => submitting = true);
                          SessionDeletionResult outcome;
                          try {
                            outcome = await ref.read(sessionDeletionProvider.notifier).delete(ids, owner: owner);
                          } catch (_) {
                            outcome = SessionDeletionResult(failures: {for (final id in ids) id: 'failed'});
                          }
                          if (!navigator.mounted || !route.isActive) return;
                          if (route.isCurrent &&
                              !outcome.retired &&
                              outcome.failures.isNotEmpty &&
                              owner.isCurrent(ref) &&
                              (selection == null || identical(ref.read(drawerSelectionProvider), selection))) {
                            if (selection != null) {
                              ref.read(drawerSelectionProvider.notifier).setAll(outcome.failures.keys);
                            }
                            update(() => failed = outcome);
                            return;
                          }
                          if (route.isCurrent) {
                            navigator.pop(outcome);
                          } else {
                            navigator.removeRoute(route, outcome);
                          }
                        }
                      : null,
                  child: submitting
                      ? Text(context.l10n.shellDeletingChats, key: const ValueKey('session-delete-progress'))
                      : Text(context.l10n.shellDeletePermanently),
                ),
              ],
            ),
          );
        },
      ),
    ),
  );
  await confirmationRoute?.completed;
  if (!context.mounted || result == null || result.retired || !owner.isCurrent(ref)) return;
  final deleted = result.deleted;
  if (result.failures.isNotEmpty) return;
  if (selection != null) {
    if (!identical(ref.read(drawerSelectionProvider), selection)) return;
    ref.read(drawerSelectionProvider.notifier).end();
  }
  ScaffoldMessenger.maybeOf(context)
      ?.showTopNotice(context.l10n.shellChatsDeleted(deleted.length), closeLabel: context.l10n.commonClose);
}

String sessionDeletionFailureText(BuildContext context, String code) => switch (code) {
  'session-active' => context.l10n.shellDeleteRunning,
  'session-related' => context.l10n.shellDeleteRelated,
  'writer-held' => context.l10n.shellDeleteWriterHeld,
  'not-found' => context.l10n.shellDeleteNotFound,
  'unavailable' => context.l10n.shellDeleteUnavailable,
  'connection-lost' => context.l10n.shellDeleteConnectionLost,
  'busy' => context.l10n.shellDeletingChats,
  'archive-pending' => context.l10n.shellDeleteArchivePending,
  'inventory-changed' => context.l10n.shellDeleteInventoryChanged,
  'protocol-error' => context.l10n.shellDeleteProtocolError,
  'not-attempted' => context.l10n.shellDeleteNotAttempted,
  _ => context.l10n.shellDeleteFailed,
};
