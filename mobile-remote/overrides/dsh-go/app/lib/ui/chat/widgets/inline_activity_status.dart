// SPDX-FileCopyrightText: 2026 CikeSeven
// SPDX-License-Identifier: MIT
// See THIRD_PARTY_NOTICES.md.

import 'dart:async';

import 'package:flutter/material.dart';

import '../../common/do_motion.dart';
import '../../theme/theme.dart';
import 'stream_row.dart';

/// Compact status content for the phone transcript. The enclosing row owns
/// the interaction and exposes its expanded state to accessibility services.
class InlineActivityStatus extends StatelessWidget {
  const InlineActivityStatus({
    super.key,
    required this.icon,
    required this.label,
    this.active = false,
    this.detail,
    this.trailing,
    this.ink,
  });

  final Widget icon;
  final String label;
  final bool active;
  final String? detail;
  final Widget? trailing;
  final Color? ink;

  static const _leadWidth = 40.0;

  @override
  Widget build(BuildContext context) {
    final accent = ink ?? Theme.of(context).colorScheme.primary;
    final summary = detail;
    return Row(
      children: [
        SizedBox(
          width: _leadWidth,
          height: StreamRow.lead,
          child: AnimatedSwitcher(
            duration: AppMotion.of(context, AppMotion.quick),
            layoutBuilder: (current, previous) => Stack(
              alignment: AlignmentDirectional.centerStart,
              children: [...previous, ?current],
            ),
            child: Container(
              key: ValueKey(active),
              width: active ? _leadWidth : StreamRow.lead,
              height: StreamRow.lead,
              alignment: Alignment.center,
              decoration: ShapeDecoration(
                color: accent.withValues(alpha: .12),
                shape: Squircle.border(8),
              ),
              child: active
                  ? const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 4),
                      child: ExcludeSemantics(
                        child: FittedBox(
                          fit: BoxFit.scaleDown,
                          child: DoLoadingMark(),
                        ),
                      ),
                    )
                  : IconTheme.merge(
                      data: IconThemeData(size: 15, color: accent),
                      child: icon,
                    ),
            ),
          ),
        ),
        const SizedBox(width: StreamRow.gap),
        if (summary != null && summary.isNotEmpty) ...[
          Flexible(flex: 3, child: ThinkingLabel(label, active: active)),
          const StreamDot(),
          Expanded(
            flex: 2,
            child: Text(
              summary,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: StreamRow.detail(context),
            ),
          ),
        ] else
          Expanded(child: ThinkingLabel(label, active: active)),
        if (trailing case final end?) ...[const SizedBox(width: 6), end],
      ],
    );
  }
}

/// 思考行的标签。思考中一道亮度慢慢扫过文字:只在标签的灰和正文的深之间走,
/// 不换颜色、不位移。
///
/// 节奏照 OpenAI 公开的 Codex 说明(和它的桌面端一致):开始思考 [lead] 后第一次,
/// 每次扫 [sweep],每 [period] 一次。其余时间控制器是停的,标签不重绘,也不挂
/// [ShaderMask]。屏幕上同一时刻只扫一条:后开始思考的那条接过去。系统关了动画
/// 就是静止的字。
///
/// 一起动的还有转圈的图形和滚动的实时窗口。三样同时抢眼就廉价了:窗口是信息,
/// 不能动它;这道扫光是这一行的主角;图形退一步,转得很慢(见 [ThinkGlyph])。
class ThinkingLabel extends StatefulWidget {
  const ThinkingLabel(this.text, {super.key, this.active = false});

  final String text;
  final bool active;

  static const lead = Duration(milliseconds: 600);
  static const sweep = Duration(seconds: 1);
  static const period = Duration(seconds: 4);

  @override
  State<ThinkingLabel> createState() => _ThinkingLabelState();
}

class _ThinkingLabelState extends State<ThinkingLabel>
    with SingleTickerProviderStateMixin {
  /// 现在归谁扫。
  static _ThinkingLabelState? _owner;

  AnimationController? _sweep;
  Timer? _timer;

  void _sync() {
    final run = widget.active && !AppMotion.reduced(context);
    if (run == (_timer != null)) return;
    if (run) {
      _sweep ??= AnimationController(
        vsync: this,
        duration: ThinkingLabel.sweep,
      );
      _timer = Timer(ThinkingLabel.lead, () {
        _timer = Timer.periodic(ThinkingLabel.period, (_) => _play());
        // 在计时器里接手,不在 build 里:停别人的控制器会标脏别人的子树。
        _owner?._sweep?.reset();
        _owner = this;
        _play();
      });
    } else {
      _timer?.cancel();
      _timer = null;
      _sweep?.reset();
      _release();
    }
  }

  void _play() {
    // 接手的那条结束了,轮到还在思考的这条。
    _owner ??= this;
    if (identical(_owner, this)) _sweep!.forward(from: 0);
  }

  void _release() {
    if (identical(_owner, this)) _owner = null;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(ThinkingLabel oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.active != widget.active) _sync();
  }

  @override
  void dispose() {
    _timer?.cancel();
    _sweep?.dispose();
    _release();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final style = StreamRow.label(context);
    final label = Text(
      widget.text,
      style: style,
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
    );
    final sweep = _sweep;
    if (sweep == null || _timer == null) return label;
    final muted =
        style?.color ?? Theme.of(context).colorScheme.onSurfaceVariant;
    final bright = Theme.of(context).colorScheme.onSurface;
    return RepaintBoundary(
      child: AnimatedBuilder(
        animation: sweep,
        child: label,
        builder: (context, child) {
          if (!sweep.isAnimating) return child!;
          return ShaderMask(
            blendMode: BlendMode.srcIn,
            // 亮带和标签一样宽,从标签左外走到右外:两头都是静止时的颜色,起止不跳。
            shaderCallback: (rect) =>
                LinearGradient(colors: [muted, bright, muted]).createShader(
                  Rect.fromLTWH(
                    (2 * sweep.value - 1) * rect.width,
                    0,
                    rect.width,
                    rect.height,
                  ),
                ),
            child: child,
          );
        },
      ),
    );
  }
}

/// 展开的全文:整块正文都是收起的落点,等价于再点一次头部。
///
/// 包法有讲究:正文自带文本选择([MarkdownBody] 的 `selectable`),而选择区
/// 自己装了一个 tap 手势,并且比外层包装更先摸到指针 —— 直接把手势包在选择
/// 区外面,单击会被选择区吃掉。所以这里让正文**不带**选择区,由本层把
/// [SelectionArea] 套在收起手势的外面:收起的单击更靠里,先赢;正文里的
/// 链接、代码复制按钮在更里层,仍然各自优先;长按选词、横向滑动交给选择区
/// 和滚动自己判定。
