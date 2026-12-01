// The whole-turn fold (DSH Web's foldCompletedTurns, dsh-TUI's settled groups)
// for the native chat list.

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/scheduler.dart';

import '../../../l10n/l10n.dart';
import '../../theme/app_icons.dart';
import '../../theme/theme.dart';
import '../chat_rows.dart';
import '../tool_view.dart';
import 'inline_activity_status.dart';
import 'stream_row.dart';

/// 一轮结束后收起的过程:一行安静的摘要,点开在下面按原样列出思考、
/// 工具调用和中间消息,左边一道细线表示"属于这一轮"([StreamThread])。
///
/// ```
/// ✓ 已完成 · 7 次工具调用 · 1 条消息  ⌄
/// │ ⚛ 思考 · 先看 pubspec…
/// │ ▣ 读取 · lib/main.dart
/// ```
///
/// 用时不写在这里:回答下面的回合脚注已经有了。
///
/// 打开会话时已有的行在列表里是"往上长"的(见 ChatList 的两段 sliver),
/// 直接展开会把摘要行顶上去。这里自己驱动展开动画,每一帧在布局之前把
/// 滚动位置补回长出来的高度:摘要行不动,内容向下展开。上面的内容不够
/// 一屏时滚到顶就停(不留空白),摘要行只上移到顶上内容允许的位置。
class TurnProcess extends StatelessWidget {
  const TurnProcess({
    super.key,
    required this.row,
    required this.buildRow,
    required this.gapBefore,
    this.settle = false,
    this.studio = false,
  });

  final TurnProcessRow row;

  /// 这一轮刚在眼前结束:先按展开的样子出现,再收成摘要。
  final bool settle;
  final bool studio;

  /// 展开后每一行怎么画(就是列表自己的行)。
  final Widget Function(ChatRow row) buildRow;

  /// 行与行之间的间距(列表的规则)。
  final double Function(ChatRow row, ChatRow? previous) gapBefore;

  @override
  Widget build(BuildContext context) {
    final rows = row.rows;
    final failures = studio ? _failedTools(rows) : 0;
    final summary = turnProcessLabel(row);
    final label = failures == 0 ? summary : context.l10n.chatToolFailures(summary, failures);
    final dsh = DshColors.of(context);

    Widget header(bool open, VoidCallback toggle) => Semantics(
      button: true,
      expanded: open,
      label: label,
      excludeSemantics: true,
      onTap: toggle,
      child: StreamRowFrame(
        onTap: toggle,
        child: studio
            ? InlineActivityStatus(
                icon: Icon(failures > 0 ? AppIcons.failed : AppIcons.completed),
                label: label,
                ink: failures > 0 ? dsh.danger : null,
                trailing: StreamChevron(open: open),
              )
            : Row(
                children: [
                  StreamLead(child: Icon(AppIcons.completed, size: 18, color: DshColors.of(context).textTertiary)),
                  const SizedBox(width: StreamRow.gap),
                  Expanded(
                    child: Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: StreamRow.label(context)),
                  ),
                  const SizedBox(width: 4),
                  StreamChevron(open: open),
                ],
              ),
      ),
    );

    Widget body() => Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        for (var i = 0; i < rows.length; i++)
          Padding(
            key: ValueKey(rows[i].key),
            padding: EdgeInsets.only(top: i == 0 ? 0 : gapBefore(rows[i], rows[i - 1])),
            child: buildRow(rows[i]),
          ),
      ],
    );
    return _ProcessFold(header: header, body: body, settle: settle);
  }
}

/// 摘要:`已完成 · 12 次工具调用 · 2 条消息`;只有几段思考时 `已完成 · 3 段思考`。
String turnProcessLabel(TurnProcessRow row) {
  late final thoughts = row.rows.whereType<AssistantRow>().where((r) => r.item.reasoning.trim().isNotEmpty).length;
  return [
    appL10n.commonCompleted,
    if (row.toolCalls > 0) appL10n.chatTurnToolCalls(row.toolCalls),
    if (row.messages > 0) appL10n.chatTurnMessages(row.messages),
    if (row.toolCalls == 0 && row.messages == 0 && thoughts > 0) appL10n.chatTurnThoughts(thoughts),
  ].join(' · ');
}

/// Expands below its header, including in the reverse-growing history sliver.
class _ProcessFold extends StatefulWidget {
  const _ProcessFold({
    required this.header,
    required this.body,
    this.settle = false,
    this.rememberOpen = false,
    this.threaded = true,
  });

  final Widget Function(bool open, VoidCallback toggle) header;
  final Widget Function() body;
  final bool settle;
  final bool rememberOpen;
  final bool threaded;

  @override
  State<_ProcessFold> createState() => _ProcessFoldState();
}

class _ProcessFoldState extends State<_ProcessFold> with SingleTickerProviderStateMixin {
  late final AnimationController _reveal = AnimationController(vsync: this, duration: AppMotion.collapse)
    ..addListener(_holdHeader)
    ..addStatusListener((status) {
      // 收完了:把内容从树上拿掉。
      if (status == AnimationStatus.dismissed && mounted) setState(() {});
    });
  late final CurvedAnimation _factor = CurvedAnimation(parent: _reveal, curve: AppMotion.collapseCurve);
  late final Animation<double> _summaryFactor = ReverseAnimation(_factor);

  // 展开时先让出空间再淡入,收起时先淡出再收高度(同 ExpandReveal)。
  late final CurvedAnimation _fade = CurvedAnimation(
    parent: _reveal,
    curve: const Interval(0.3, 1, curve: Curves.easeOut),
  );
  final _body = GlobalKey();

  /// 已经补进滚动位置的高度(内容在动画途中还可能变高,按高度记账)。
  double _held = 0;
  bool _restored = false;

  /// Automatic completion follows ChatList's content boundary, without the
  /// title compensation used when the person manually expands the process.
  late bool _settling = widget.settle;

  bool get _open => _reveal.status == AnimationStatus.forward || _reveal.status == AnimationStatus.completed;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _reveal.duration = AppMotion.of(context, _settling ? AppMotion.standard : AppMotion.collapse);
    if (widget.rememberOpen && !_restored) {
      _restored = true;
      if (PageStorage.maybeOf(context)?.readState(context) == true) {
        _reveal.removeListener(_holdHeader);
        _reveal.value = 1;
        _reveal.addListener(_holdHeader);
        SchedulerBinding.instance.addPostFrameCallback((_) {
          if (!mounted) return;
          final box = _body.currentContext?.findRenderObject() as RenderBox?;
          if (box != null && box.hasSize) _held = _factor.value * box.size.height;
        });
      }
    }
    if (!_settling || !_reveal.isDismissed) return;
    if (_reveal.duration == Duration.zero) {
      _settling = false;
      return;
    }
    // Match the reply action row's reveal: the old process shrinks while
    // its summary and the actions grow by the same progress. Start in this
    // frame, too; a post-frame start would leave the actions one frame ahead.
    _factor.reverseCurve = AppMotion.std.flipped;
    _reveal.value = 1;
    _reveal.reverse().whenCompleteOrCancel(() {
      if (!mounted) return;
      _settling = false;
      _factor.reverseCurve = null;
      _reveal.duration = AppMotion.of(context, AppMotion.collapse);
    });
  }

  @override
  void dispose() {
    _fade.dispose();
    _factor.dispose();
    _reveal.dispose();
    super.dispose();
  }

  void _toggle() {
    if (_open) {
      _reveal.reverse();
    } else {
      _reveal.forward();
    }
    if (widget.rememberOpen) PageStorage.maybeOf(context)?.writeState(context, _open);
    setState(() {});
  }

  /// 动画的每一帧(布局之前):在往上长的那段里,把长出来的高度从滚动
  /// 位置里扣掉。内容高度要等第一次布局后才知道,那之前先记着,帧后再补。
  void _holdHeader() {
    if (!mounted || _settling) return;
    final box = _body.currentContext?.findRenderObject() as RenderBox?;
    if (box == null || !box.hasSize) {
      if (_factor.value > 0) {
        SchedulerBinding.instance.addPostFrameCallback((_) => _holdHeader());
      }
      return;
    }
    final shown = _factor.value * box.size.height;
    final delta = shown - _held;
    if (delta.abs() < 0.01) return;
    _held = shown;
    final sliver = context.findAncestorRenderObjectOfType<RenderSliver>();
    if (sliver == null || sliver.constraints.growthDirection != GrowthDirection.reverse) {
      return;
    }
    final position = Scrollable.maybeOf(context)?.position;
    if (position == null || !position.hasPixels) return;
    position.jumpTo(position.pixels - delta);
  }

  @override
  Widget build(BuildContext context) {
    final header = widget.header(_open, _toggle);
    final body = widget.body;
    if (_settling) {
      // Keep the running rows' width and spacing until they disappear. Adding
      // the expanded thread's indent/padding would change their height at t=0.
      // The emerging summary becomes interactive when this brief handoff ends.
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          SizeTransition(
            sizeFactor: _summaryFactor,
            alignment: AlignmentDirectional.topCenter,
            child: FadeTransition(
              opacity: _summaryFactor,
              child: IgnorePointer(child: header),
            ),
          ),
          SizeTransition(
            sizeFactor: _factor,
            alignment: AlignmentDirectional.topCenter,
            child: FadeTransition(
              opacity: _fade,
              child: KeyedSubtree(key: _body, child: body()),
            ),
          ),
        ],
      );
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        header,
        if (_reveal.status != AnimationStatus.dismissed)
          SizeTransition(
            sizeFactor: _factor,
            alignment: AlignmentDirectional.topCenter,
            child: FadeTransition(
              opacity: _fade,
              child: Padding(
                key: _body,
                padding: const EdgeInsets.only(top: 4, bottom: 4),
                child: widget.threaded ? StreamThread(child: body()) : body(),
              ),
            ),
          ),
      ],
    );
  }
}

/// One disclosure for interleaved thinking and tool results during a turn.
class ActivityDisclosure extends StatelessWidget {
  const ActivityDisclosure({super.key, required this.row, required this.buildRow, this.studio = false});
  final ActivityRunRow row;
  final Widget Function(ChatRow) buildRow;
  final bool studio;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colors = theme.colorScheme;
    final shape = RoundedRectangleBorder(borderRadius: AppShape.radiusSm);
    final active = studio
        ? row.steps.reversed.map((step) => _activeStepLabel(step, l10n)).whereType<String>().firstOrNull
        : null;
    final failures = studio && active == null ? _failedTools(row.steps) : 0;
    final steps = l10n.chatTurnSteps(row.steps.length);
    Widget body() => Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [for (final step in row.steps) KeyedSubtree(key: ValueKey(step.key), child: buildRow(step))],
    );

    Widget header(bool open, VoidCallback toggle) => Semantics(
      button: true,
      expanded: open,
      child: StreamRowFrame(
        onTap: toggle,
        child: InlineActivityStatus(
          icon: Icon(failures > 0 ? AppIcons.failed : AppIcons.tool),
          label: l10n.deepOperationActivity,
          active: active != null,
          detail: active,
          ink: failures > 0 ? DshColors.of(context).danger : null,
          trailing: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: 8,
            children: [
              ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 104),
                child: Text(
                  failures == 0 ? steps : l10n.chatToolFailures(steps, failures),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: StreamRow.detail(context),
                ),
              ),
              StreamChevron(open: open),
            ],
          ),
        ),
      ),
    );

    return Material(
      color: colors.surfaceContainerLow,
      shape: shape,
      clipBehavior: Clip.antiAlias,
      child: studio
          ? Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
              child: _ProcessFold(header: header, body: body, rememberOpen: true, threaded: false),
            )
          : ExpansionTile(
              shape: shape,
              collapsedShape: shape,
              expansionAnimationStyle: AppMotion.reduced(context) ? AnimationStyle.noAnimation : null,
              tilePadding: const EdgeInsets.symmetric(horizontal: 12),
              minTileHeight: 44,
              leading: Icon(Icons.format_list_bulleted_rounded, size: 20, color: colors.onSurfaceVariant),
              title: Wrap(
                spacing: 8,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  Text(l10n.deepOperationActivity, style: theme.textTheme.labelLarge),
                  Text(steps, style: theme.textTheme.labelMedium?.copyWith(color: colors.onSurfaceVariant)),
                ],
              ),
              childrenPadding: const EdgeInsets.fromLTRB(12, 0, 12, 8),
              children: [Builder(builder: (_) => body())],
            ),
    );
  }
}

String? _activeStepLabel(ChatRow step, L10n l10n) => switch (step) {
  AssistantRow(:final item) when item.streaming => l10n.chatThinkingActive,
  ToolCallRow(:final item)
      when item.status == ToolStatus.running ||
          item.status == ToolStatus.streaming ||
          item.status == ToolStatus.awaitingApproval =>
    item.name == 'web_search' ? l10n.studioSearchRunning : ToolView.of(item).verb,
  _ => null,
};

int _failedTools(List<ChatRow> rows) =>
    rows.whereType<ToolCallRow>().where((row) => ToolView.of(row.item).isFailure).length;
