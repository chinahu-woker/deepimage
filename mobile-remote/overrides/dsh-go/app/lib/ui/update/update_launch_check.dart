import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../state/app_info.dart';
import '../../state/notify_state.dart' show launchNoticeShownProvider;
import '../../state/update_state.dart';
import '../../l10n/l10n.dart';
import 'update_sheet.dart';

/// Mounted once in the home shell; draws nothing.
///
/// A few seconds after launch (the engine starts first) it runs the daily
/// automatic check and offers the sheet when there's a version the person
/// hasn't skipped. It also tells the controller when the app comes back to
/// the front, which continues an install waiting on the "install unknown
/// apps" permission.
class UpdateLaunchCheck extends ConsumerStatefulWidget {
  const UpdateLaunchCheck({super.key, this.delay = const Duration(seconds: 6)});

  final Duration delay;

  @override
  ConsumerState<UpdateLaunchCheck> createState() => _UpdateLaunchCheckState();
}

class _UpdateLaunchCheckState extends ConsumerState<UpdateLaunchCheck> {
  Timer? _timer;
  Timer? _foregroundCheck;
  bool _checking = false;
  String? _offered;
  late final AppLifecycleListener _lifecycle;

  @override
  void initState() {
    super.initState();
    _timer = Timer(widget.delay, () => unawaited(_run()));
    if (AppInfo.deepOperationRelay) {
      _foregroundCheck = Timer.periodic(const Duration(minutes: 2), (_) => unawaited(_run()));
    }
    _lifecycle = AppLifecycleListener(
      onResume: () async {
        await ref.read(appUpdateProvider.notifier).onAppResumed();
        if (mounted && AppInfo.deepOperationRelay) await _run();
      },
    );
  }

  @override
  void dispose() {
    _timer?.cancel();
    _foregroundCheck?.cancel();
    _lifecycle.dispose();
    super.dispose();
  }

  Future<void> _run() async {
    if (!mounted || _checking || WidgetsBinding.instance.lifecycleState != AppLifecycleState.resumed) return;
    _checking = true;
    try {
      await _checkAndOffer();
    } finally {
      _checking = false;
    }
  }

  Future<void> _checkAndOffer() async {
    final offer = await ref.read(appUpdateProvider.notifier).autoCheckIfDue();
    if (!offer || !mounted || WidgetsBinding.instance.lifecycleState != AppLifecycleState.resumed) return;
    final version = ref.read(appUpdateProvider).latest?.version.toString();
    if (_offered != null && _offered == version) return;
    // Don't cover a page or sheet the person is in, or interrupt typing (raw
    // view insets: a Scaffold on the way may have consumed the keyboard's).
    // The mark in 设置 → 关于 stays either way.
    if (ModalRoute.of(context)?.isCurrent == false || View.of(context).viewInsets.bottom > 0) return;
    _offered = version;
    ref.read(launchNoticeShownProvider.notifier).set(true);
    await showUpdateSheet(context);
  }

  @override
  Widget build(BuildContext context) {
    final update = ref.watch(appUpdateProvider);
    if (!update.hasUpdate || update.task == UpdateTaskPhase.idle) return const SizedBox.shrink();
    final l10n = context.l10n;
    final label = switch (update.task) {
      UpdateTaskPhase.downloading =>
        update.progress == null
            ? l10n.updateTileDownloading
            : l10n.updateTileDownloadingPercent((update.progress! * 100).floor()),
      UpdateTaskPhase.verifying => l10n.updateTileVerifying,
      UpdateTaskPhase.ready || UpdateTaskPhase.needsPermission => l10n.updateTileReady,
      UpdateTaskPhase.installing => l10n.updateTileInstalling,
      _ => l10n.updateDownloadInterrupted,
    };
    return SafeArea(
      child: Align(
        alignment: Alignment.bottomRight,
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Material(
            elevation: 3,
            borderRadius: BorderRadius.circular(24),
            child: ActionChip(
              avatar: update.busy
                  ? SizedBox.square(
                      dimension: 16,
                      child: CircularProgressIndicator(strokeWidth: 2, value: update.progress),
                    )
                  : const Icon(Icons.system_update, size: 18),
              label: Text(label),
              onPressed: () => unawaited(showUpdateSheet(context)),
            ),
          ),
        ),
      ),
    );
  }
}
