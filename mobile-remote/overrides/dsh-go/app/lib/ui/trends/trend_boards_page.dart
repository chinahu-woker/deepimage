import 'package:dsh_remote/dsh_remote.dart' show RemoteApiException;
import 'package:flutter/material.dart';
import 'package:flutter/semantics.dart' show OrdinalSortKey;
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../l10n/l10n.dart';
import '../../state/studio_account_state.dart';
import '../../state/trend_boards_state.dart';
import '../common/empty_view.dart';
import '../common/fade_in.dart';
import '../shell/page_frame.dart';
import '../theme/app_icons.dart';
import '../theme/theme.dart';
import 'trend_detail_page.dart';

class TrendBoardsPage extends ConsumerStatefulWidget {
  const TrendBoardsPage({super.key, required this.onGenerate});

  final TrendDraftLauncher onGenerate;

  @override
  ConsumerState<TrendBoardsPage> createState() => _TrendBoardsPageState();
}

class _TrendBoardsPageState extends ConsumerState<TrendBoardsPage> {
  String? _selectedSource;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final account = ref.watch(studioAccountProvider);
    final owner = account.value?.identity;
    final provider = owner == null ? null : trendBoardsProvider(owner);
    final result = provider == null ? null : ref.watch(provider);
    final error = result?.error;
    final rateLimited = error is RemoteApiException && error.status == 429;
    final sources = result?.value ?? const [];
    final selected =
        sources.where((source) => source.id == _selectedSource).firstOrNull ??
        sources
            .where(
              (source) =>
                  source.status == TrendBoardStatus.ready &&
                  source.items.isNotEmpty,
            )
            .firstOrNull ??
        sources.firstOrNull;
    final loading = result?.isLoading ?? account.isLoading;
    void refresh() {
      if (provider != null) ref.invalidate(provider);
    }

    return AppPage.list(
      title: l10n.studioTrendsBrowse,
      leading: const SizedBox(width: 44),
      actions: [
        if (provider != null)
          GlassIconButton(
            icon: AppIcons.refresh,
            tooltip: l10n.studioTrendsRefresh,
            onPressed: loading ? null : refresh,
          ),
        GlassIconButton(
          icon: AppIcons.chat,
          tooltip: l10n.studioTrendsBackToChat,
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
      children: [
        if (sources.isEmpty)
          if (loading)
            const _BoardLoading()
          else
            EmptyView(
              icon: AppIcons.chart,
              title: owner == null
                  ? l10n.studioTrendsSignIn
                  : rateLimited
                  ? l10n.chatErrRateLimit
                  : result?.hasError == true
                  ? l10n.studioTrendsUnavailable
                  : l10n.studioTrendsNotConfigured,
              actionLabel: owner == null ? null : l10n.commonRetry,
              onAction: owner == null ? null : refresh,
            ),
        if (selected != null) ...[
          if (sources.length > 1)
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.fromLTRB(24, 0, 24, 8),
              child: Row(
                spacing: 8,
                children: [
                  for (final source in sources)
                    ChoiceChip(
                      showCheckmark: false,
                      label: Text(source.label),
                      selected: source.id == selected.id,
                      onSelected: (_) =>
                          setState(() => _selectedSource = source.id),
                    ),
                ],
              ),
            ),
          if (loading) const LinearProgressIndicator(minHeight: 2),
          if (result?.hasError == true)
            _BoardCaption(l10n.studioTrendsRefreshFailed),
          _BoardCaption(
            [
              if (sources.length == 1) selected.label,
              if (selected.fetchedAt case final time?)
                l10n.studioTrendsUpdated(_formatTime(context, time)),
            ].join(l10n.shellSemanticsSeparator),
          ),
          if (selected.items.isEmpty ||
              selected.status != TrendBoardStatus.ready)
            EmptyView(
              icon: AppIcons.chart,
              title: switch (selected.status) {
                TrendBoardStatus.stale => l10n.studioTrendsStale,
                TrendBoardStatus.error => l10n.studioTrendsUnavailable,
                TrendBoardStatus.ready => l10n.studioTrendsEmpty,
              },
              actionLabel: l10n.commonRetry,
              onAction: loading ? null : refresh,
            )
          else
            FadeSlideIn(
              duration: AppMotion.quick,
              offset: 0,
              child: _TrendGrid(
                children: [
                  for (final (index, item) in selected.items.indexed)
                    _TrendCard(
                      item: item,
                      rank: index + 1,
                      onTap: () => _openItem(selected, item, owner!),
                    ),
                ],
              ),
            ),
        ],
      ],
    );
  }

  void _openItem(TrendBoard board, TrendItem item, String owner) {
    Navigator.of(context).push<void>(
      MaterialPageRoute(
        builder: (_) => TrendDetailPage(
          board: board,
          item: item,
          owner: owner,
          onGenerate: widget.onGenerate,
        ),
      ),
    );
  }
}

class _BoardCaption extends StatelessWidget {
  const _BoardCaption(this.label);

  final String label;

  @override
  Widget build(BuildContext context) => label.isEmpty
      ? const SizedBox.shrink()
      : Padding(
          padding: const EdgeInsets.fromLTRB(24, 8, 24, 8),
          child: Text(
            label,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
            ),
          ),
        );
}

class _TrendGrid extends StatelessWidget {
  const _TrendGrid({required this.children});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(20, 4, 20, 0),
    child: LayoutBuilder(
      builder: (context, constraints) {
        final minWidth = MediaQuery.textScalerOf(context).scale(128);
        final columns = ((constraints.maxWidth + 10) / (minWidth + 10))
            .floor()
            .clamp(1, 3);
        return Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 10,
          children: [
            for (var column = 0; column < columns; column++)
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  spacing: 10,
                  children: [
                    for (
                      var index = column;
                      index < children.length;
                      index += columns
                    )
                      children[index],
                  ],
                ),
              ),
          ],
        );
      },
    ),
  );
}

class _TrendCard extends StatelessWidget {
  const _TrendCard({
    required this.item,
    required this.rank,
    required this.onTap,
  });

  final TrendItem item;
  final int rank;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = theme.colorScheme;
    final featured = rank <= 3;
    final heat = item.heat;
    return Semantics(
      sortKey: OrdinalSortKey(rank.toDouble()),
      child: _TrendCardFrame(
        featured: featured,
        onTap: onTap,
        rank: Text(
          MaterialLocalizations.of(context).formatDecimal(rank),
          style: theme.textTheme.titleSmall?.copyWith(
            color: featured
                ? colors.onPrimaryContainer
                : colors.onSurfaceVariant,
          ),
        ),
        action: const Icon(AppIcons.openLink, size: 15),
        title: Text(
          item.title,
          maxLines: 5,
          overflow: TextOverflow.ellipsis,
          style: theme.textTheme.titleSmall?.copyWith(
            color: featured ? colors.onPrimaryContainer : colors.onSurface,
          ),
        ),
        heat: heat == null
            ? null
            : Text(
                heat,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: theme.textTheme.labelSmall?.copyWith(
                  color: featured
                      ? colors.onPrimaryContainer
                      : colors.onSurfaceVariant,
                ),
              ),
      ),
    );
  }
}

class _TrendCardFrame extends StatelessWidget {
  const _TrendCardFrame({
    required this.rank,
    required this.action,
    required this.title,
    this.heat,
    this.featured = false,
    this.onTap,
  });

  final Widget rank;
  final Widget action;
  final Widget title;
  final Widget? heat;
  final bool featured;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final body = Padding(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: 8,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [rank, action],
          ),
          title,
          ?heat,
        ],
      ),
    );
    return Material(
      color: featured ? colors.primaryContainer : colors.surfaceContainerLow,
      shape: Squircle.border(
        18,
        side: BorderSide(color: colors.outlineVariant),
      ),
      clipBehavior: Clip.antiAlias,
      child: onTap == null ? body : InkWell(onTap: onTap, child: body),
    );
  }
}

class _BoardLoading extends StatelessWidget {
  const _BoardLoading();

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final fill = theme.colorScheme.onSurface.withValues(alpha: .10);
    final textScale = MediaQuery.textScalerOf(context);
    final titleLine = textScale.scale(18);
    Widget bar(double height, {double? width}) => Container(
      width: width,
      height: textScale.scale(height),
      decoration: ShapeDecoration(color: fill, shape: const StadiumBorder()),
    );
    return Semantics(
      key: const ValueKey('trend-board-skeleton'),
      label: context.l10n.studioTrendsLoading,
      liveRegion: true,
      child: ExcludeSemantics(
        child: _TrendGrid(
          children: [
            for (final widths in const [
              [.90, .62],
              [.96, .87, .49],
              [.85, .54],
              [.92, .71],
            ])
              _TrendCardFrame(
                rank: bar(16, width: 16),
                action: bar(12, width: 12),
                title: Column(
                  children: [
                    for (final width in widths)
                      SizedBox(
                        height: titleLine,
                        child: Align(
                          alignment: AlignmentDirectional.centerStart,
                          child: FractionallySizedBox(
                            widthFactor: width,
                            child: bar(10),
                          ),
                        ),
                      ),
                  ],
                ),
                heat: bar(8, width: 36),
              ),
          ],
        ),
      ),
    );
  }
}

String _formatTime(BuildContext context, DateTime date) {
  final local = date.toLocal();
  final labels = MaterialLocalizations.of(context);
  final time = labels.formatTimeOfDay(
    TimeOfDay.fromDateTime(local),
    alwaysUse24HourFormat: MediaQuery.alwaysUse24HourFormatOf(context),
  );
  return '${labels.formatShortDate(local)} $time';
}
