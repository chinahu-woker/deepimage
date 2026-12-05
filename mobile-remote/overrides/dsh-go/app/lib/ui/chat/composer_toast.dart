// A confirmation for something just put into the composer, floating clear of
// it instead of covering it.

import 'package:flutter/material.dart';

import '../common/brief_notice.dart';

/// Room between the toast and the top of the composer (keyboard up).
const composerToastGap = 8.0;

/// How long a toast with an action stays: the SnackBar default, long enough
/// to reach the action. It still goes on its own (`persist: false`).
const composerToastActionDuration = Duration(seconds: 4);

/// Shows a toast above the composer, with an optional action; see
/// [showComposerToast].
typedef ComposerToast = void Function(String message, {String? actionLabel, VoidCallback? onAction});

/// Displays feedback above the conversation. Keyboard and composer size do not affect its position.
void showComposerToast(
  BuildContext context,
  String message, {
  required double composerHeight,
  double safeMinimum = 8,
  double gap = composerToastGap,
  String? actionLabel,
  VoidCallback? onAction,
}) {
  final messenger = ScaffoldMessenger.maybeOf(context);
  if (actionLabel == null || onAction == null) {
    messenger?.showBriefNotice(message);
  } else {
    messenger?.showTopNotice(message, actionLabel: actionLabel, onAction: onAction);
  }
}
