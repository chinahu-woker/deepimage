// SPDX-FileCopyrightText: 2026 CikeSeven
// SPDX-License-Identifier: MIT
// See THIRD_PARTY_NOTICES.md.
// Layout after DSH Web's ApprovalPanel (warning hairline, warning strip, title,
// monospace command, right-aligned buttons).

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../l10n/host_text.dart';
import '../../../l10n/l10n.dart';
import '../../common/risk_notice.dart';
import '../../theme/app_icons.dart';
import '../../theme/theme.dart';
import '../tool_view.dart';

typedef ApprovalResponder = Future<void> Function(ApprovalRequest request, ApprovalDecision decision);

typedef ApprovalAllowAll = Future<void> Function(ApprovalRequest request);

/// A pending decision. The command, full reason and grant duration are
/// available before the user commits to either action.
class ApprovalCard extends StatefulWidget {
  const ApprovalCard({
    super.key,
    required this.request,
    required this.onRespond,
    this.onAllowAll,
    this.view,
    this.onRiskRouteChanged,
  });

  final ApprovalRequest request;
  final ApprovalResponder onRespond;

  /// null 时不显示"本对话都允许"。
  final ApprovalAllowAll? onAllowAll;
  final ValueChanged<ModalRoute<Object?>>? onRiskRouteChanged;

  /// 对应的工具调用(有的话用它的命令 / 路径做正文)。
  final ToolView? view;

  @override
  State<ApprovalCard> createState() => _ApprovalCardState();
}

class _ApprovalCardState extends State<ApprovalCard> {
  ApprovalDecision? _busy;
  bool _reasonExpanded = false;

  Future<void> _respond(ApprovalDecision decision) async {
    if (_busy != null) return;
    HapticFeedback.selectionClick();
    setState(() => _busy = decision);
    await widget.onRespond(widget.request, decision);
    // 成功时卡片会随 HostRequestCancelled 消失;失败时恢复可点。
    if (mounted) setState(() => _busy = null);
  }

  Future<void> _allowAll() async {
    final allowAll = widget.onAllowAll;
    if (_busy != null || allowAll == null) return;
    HapticFeedback.selectionClick();
    // The whole conversation stops asking: said once, then trusted.
    if (!await confirmRisk(context, RiskNotices.allowForChat, onRouteChanged: widget.onRiskRouteChanged) || !mounted) {
      return;
    }
    setState(() => _busy = ApprovalDecision.allowOnce);
    await allowAll(widget.request);
    if (mounted) setState(() => _busy = null);
  }

  String get _title {
    final name = widget.view?.name ?? widget.request.toolName;
    return switch (name) {
      'bash' || 'pwsh' => appL10n.chatApproveCommand,
      'write' => appL10n.chatApproveWrite,
      'edit' || 'str_replace_editor' => appL10n.chatApproveEdit,
      'web_fetch' => appL10n.chatApproveWebpage,
      'web_search' => appL10n.chatApproveSearch,
      _ => appL10n.chatApproveTool(name),
    };
  }

  String? _reason(String locale) =>
      localizedHostText(widget.request.displayReason, locale: locale, fallback: widget.request.reason);

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colors = theme.colorScheme;
    final dsh = DshColors.of(context);
    final view = widget.view;
    final code = view?.command ?? (view?.path == null ? null : view!.path);
    final description = view?.arg('description')?.trim();
    final reason = _reason(l10n.localeName);
    const button = Size(0, 44);

    return Material(
      color: colors.surface,
      shape: AppShape.outlined(colors.outlineVariant),
      clipBehavior: Clip.antiAlias,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 8),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              children: [
                DecoratedBox(
                  decoration: BoxDecoration(
                    color: dsh.warning.withValues(alpha: 0.12),
                    borderRadius: AppShape.radiusSm,
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(7),
                    child: Icon(AppIcons.approval, size: 18, color: dsh.warning),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(child: Text(_title, style: theme.textTheme.titleSmall)),
              ],
            ),
            const SizedBox(height: 8),
            if (description != null && description.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Text(description, style: theme.textTheme.bodyMedium?.copyWith(color: colors.onSurfaceVariant)),
              ),
            if (code != null && code.trim().isNotEmpty) ...[
              const SizedBox(height: 8),
              _CommandWell(text: code.trim(), isCommand: view?.command != null),
            ],
            if (reason != null && reason.trim().isNotEmpty)
              LayoutBuilder(
                builder: (context, constraints) {
                  final style = DefaultTextStyle.of(context).style
                      .merge(theme.textTheme.bodyMedium)
                      .copyWith(color: colors.onSurfaceVariant);
                  final preview = TextPainter(
                    text: TextSpan(text: reason, style: style),
                    maxLines: 2,
                    textDirection: Directionality.of(context),
                    textScaler: MediaQuery.textScalerOf(context),
                    locale: Localizations.localeOf(context),
                  )..layout(maxWidth: constraints.maxWidth);
                  final overflows = preview.didExceedMaxLines;
                  preview.dispose();
                  return Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        reason,
                        style: style,
                        maxLines: _reasonExpanded ? null : 2,
                        overflow: _reasonExpanded ? null : TextOverflow.ellipsis,
                      ),
                      if (overflows)
                        TextButton.icon(
                          onPressed: () => setState(() => _reasonExpanded = !_reasonExpanded),
                          style: TextButton.styleFrom(
                            minimumSize: const Size(0, 36),
                            padding: const EdgeInsets.symmetric(horizontal: 4),
                          ),
                          icon: Icon(_reasonExpanded ? Icons.expand_less : Icons.expand_more, size: 16),
                          label: Text(_reasonExpanded ? l10n.commonCollapse : l10n.commonDetails),
                        ),
                    ],
                  );
                },
              ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: _busy == null ? () => _respond(ApprovalDecision.reject) : null,
                    style: OutlinedButton.styleFrom(
                      minimumSize: button,
                      tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      shape: const RoundedRectangleBorder(borderRadius: AppShape.radiusSm),
                      side: BorderSide(color: colors.outlineVariant),
                    ),
                    child: _BusySwap(busy: _busy == ApprovalDecision.reject, child: Text(l10n.chatDecline)),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: FilledButton(
                    onPressed: _busy == null ? () => _respond(ApprovalDecision.allowOnce) : null,
                    style: FilledButton.styleFrom(
                      shape: const RoundedRectangleBorder(borderRadius: AppShape.radiusSm),
                      minimumSize: button,
                      tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                    ),
                    child: _BusySwap(
                      busy: _busy == ApprovalDecision.allowOnce,
                      color: colors.onPrimary,
                      child: Text(l10n.chatAllowOnce),
                    ),
                  ),
                ),
              ],
            ),
            if (widget.onAllowAll != null)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: Center(
                  child: TextButton(
                    onPressed: _busy == null ? _allowAll : null,
                    style: TextButton.styleFrom(
                      foregroundColor: colors.onSurfaceVariant,
                      minimumSize: const Size(0, 40),
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      textStyle: theme.textTheme.labelMedium?.copyWith(fontSize: 13),
                    ),
                    child: Text(l10n.chatAllowForChat),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _CommandWell extends StatelessWidget {
  const _CommandWell({required this.text, required this.isCommand});

  final String text;
  final bool isCommand;

  @override
  Widget build(BuildContext context) {
    final dsh = DshColors.of(context);
    final style = AppType.mono(color: dsh.codeWellFg);
    return DecoratedBox(
      decoration: ShapeDecoration(
        color: dsh.codeWellBg,
        shape: RoundedSuperellipseBorder(
          borderRadius: AppShape.radiusSm,
          side: BorderSide(color: dsh.codeWellBorder, width: 0.5),
        ),
      ),
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxHeight: 148),
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 8),
          child: SizedBox(
            width: double.infinity,
            child: SelectableText.rich(
              TextSpan(
                children: [
                  if (isCommand)
                    TextSpan(
                      text: r'$ ',
                      style: style.copyWith(color: dsh.lineNumberFg),
                    ),
                  TextSpan(text: displayPathIfPath(text, isCommand)),
                ],
              ),
              style: style,
            ),
          ),
        ),
      ),
    );
  }

  static String displayPathIfPath(String text, bool isCommand) => isCommand ? text : displayPath(text);
}

/// 按钮文字与小环交叉淡变(按钮宽度不跟着跳)。
class _BusySwap extends StatelessWidget {
  const _BusySwap({required this.busy, required this.child, this.color});

  final bool busy;
  final Widget child;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    return AnimatedSwitcher(
      duration: AppMotion.of(context, AppMotion.quick),
      child: busy
          ? SizedBox.square(
              key: const ValueKey('busy'),
              dimension: 16,
              child: CircularProgressIndicator(strokeWidth: 2, color: color),
            )
          : KeyedSubtree(key: const ValueKey('idle'), child: child),
    );
  }
}
