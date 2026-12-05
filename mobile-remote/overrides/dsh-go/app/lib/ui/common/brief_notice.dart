import 'dart:async';

import 'package:flutter/material.dart';

/// Lifetime for a short confirmation. Longer messages can use up to [kBriefNoticeMaxDuration].
const kBriefNoticeDuration = Duration(milliseconds: 1000);

/// The ceiling for [briefNoticeDuration].
const kBriefNoticeMaxDuration = Duration(milliseconds: 2000);

/// [kBriefNoticeDuration] for [text], stretched by its length: a Chinese
/// character counts double a Latin letter.
Duration briefNoticeDuration(String text) {
  var units = 0;
  for (final rune in text.runes) {
    units += rune >= 0x2E80 ? 2 : 1;
  }
  final ms = (700 + units * 30).clamp(kBriefNoticeDuration.inMilliseconds, kBriefNoticeMaxDuration.inMilliseconds);
  return Duration(milliseconds: ms);
}

final _activeNotice = Expando<Object>();

extension BriefNotice on ScaffoldMessengerState {
  /// Shows [text] as a brief confirmation, taking the place of whatever is
  /// up: tapping 复制 twice doesn't queue two.
  void showBriefNotice(String text) {
    showTopNotice(text, duration: briefNoticeDuration(text), tapToDismiss: true);
  }

  ScaffoldFeatureController<MaterialBanner, MaterialBannerClosedReason> showTopNotice(
    String text, {
    Duration? duration = const Duration(seconds: 4),
    bool tapToDismiss = false,
    String? actionLabel,
    String? closeLabel,
    VoidCallback? onAction,
  }) {
    final messenger = this;
    final identity = Object();
    _activeNotice[messenger] = identity;
    messenger.clearSnackBars();
    messenger.removeCurrentSnackBar();
    messenger.clearMaterialBanners();
    messenger.removeCurrentMaterialBanner();
    var current = true;
    late final ScaffoldFeatureController<MaterialBanner, MaterialBannerClosedReason> notice;
    bool active() => current && messenger.mounted && identical(_activeNotice[messenger], identity);
    void close() {
      if (!active()) return;
      current = false;
      notice.close();
    }

    notice = messenger.showMaterialBanner(
      MaterialBanner(
        content: _TimedNotice(
          key: ObjectKey(identity),
          text: text,
          duration: duration,
          onTimeout: close,
          tapToDismiss: tapToDismiss,
        ),
        actions: [
          if (onAction != null && actionLabel != null)
            TextButton(
              onPressed: () {
                if (active()) {
                  close();
                  onAction();
                }
              },
              child: Text(actionLabel),
            )
          else if (closeLabel != null)
            TextButton(onPressed: close, child: Text(closeLabel))
          else
            IconButton(
              onPressed: close,
              tooltip: MaterialLocalizations.of(context).closeButtonTooltip,
              icon: const Icon(Icons.close),
            ),
        ],
      ),
    );
    unawaited(notice.closed.then((_) => current = false));
    return notice;
  }

  /// [text] with 撤销 for exactly [window], put up at once in place of
  /// anything shown or queued, so the notice and the undo window end
  /// together.
  ScaffoldFeatureController<MaterialBanner, MaterialBannerClosedReason> showUndoNotice(
    String text, {
    required String undoLabel,
    required VoidCallback onUndo,
    required Duration window,
  }) {
    return showTopNotice(text, actionLabel: undoLabel, onAction: onUndo, duration: window);
  }
}

/// [BriefNotice.showBriefNotice] on [context]'s messenger, if there is one.
void showBriefNotice(BuildContext context, String text) => ScaffoldMessenger.maybeOf(context)?.showBriefNotice(text);

class _TimedNotice extends StatefulWidget {
  const _TimedNotice({
    super.key,
    required this.text,
    required this.duration,
    required this.onTimeout,
    required this.tapToDismiss,
  });
  final String text;
  final Duration? duration;
  final VoidCallback onTimeout;
  final bool tapToDismiss;
  @override
  State<_TimedNotice> createState() => _TimedNoticeState();
}

class _TimedNoticeState extends State<_TimedNotice> {
  Timer? timer;
  @override
  void initState() {
    super.initState();
    if (widget.duration case final duration?) timer = Timer(duration, widget.onTimeout);
  }

  @override
  void dispose() {
    timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.tapToDismiss
      ? GestureDetector(behavior: HitTestBehavior.opaque, onTap: widget.onTimeout, child: Text(widget.text))
      : Text(widget.text);
}
