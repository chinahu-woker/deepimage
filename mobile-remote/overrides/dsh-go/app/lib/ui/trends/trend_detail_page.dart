import '../common/brief_notice.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../l10n/l10n.dart';
import '../../state/studio_account_state.dart';
import '../../state/trend_boards_state.dart';
import '../../state/trend_detail_state.dart';
import '../shell/page_frame.dart';
import '../theme/app_icons.dart';
import '../theme/theme.dart';

typedef TrendDraftLauncher = Future<bool> Function(String owner, String prompt, bool Function() isCurrent);

class TrendDetailPage extends ConsumerStatefulWidget {
  const TrendDetailPage({
    super.key,
    required this.board,
    required this.item,
    required this.owner,
    required this.onGenerate,
  });

  final TrendBoard board;
  final TrendItem item;
  final String owner;
  final TrendDraftLauncher onGenerate;

  @override
  ConsumerState<TrendDetailPage> createState() => _TrendDetailPageState();
}

class _TrendDetailPageState extends ConsumerState<TrendDetailPage> {
  TrendPlatform _platform = TrendPlatform.xiaohongshu;
  bool _openingChat = false;
  bool _openingFailed = false;

  Future<void> _generate(List<TrendReference> references) async {
    if (_openingChat) return;
    final route = ModalRoute.of(context);
    bool current() =>
        mounted && (route?.isCurrent ?? true) && ref.read(studioAccountProvider).value?.identity == widget.owner;
    if (!current()) return;

    final prompt = trendDraftPrompt(
      platform: _platform,
      title: widget.item.title,
      source: widget.board.label,
      references: references,
    );
    setState(() {
      _openingChat = true;
      _openingFailed = false;
    });
    final opened = await widget.onGenerate(widget.owner, prompt, current);
    if (mounted) {
      setState(() {
        _openingChat = false;
        _openingFailed = !opened && ref.read(studioAccountProvider).value?.identity == widget.owner;
      });
    }
  }

  Future<void> _open(Uri link) async {
    final opened = await launchUrl(link, mode: LaunchMode.externalApplication).catchError((_) => false);
    if (!opened && mounted) _notify(context.l10n.studioTrendsLinkFailed);
  }

  void _notify(String message) => ScaffoldMessenger.of(context).showTopNotice(message);

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final signedIn = ref.watch(studioAccountProvider.select((value) => value.value?.identity)) == widget.owner;
    final provider = trendEvidenceProvider((owner: widget.owner, title: widget.item.title));
    final evidence = signedIn ? ref.watch(provider) : const AsyncData(<TrendReference>[]);
    final references = evidence.value ?? const <TrendReference>[];
    final lead = references.where((article) => article.excerpt.isNotEmpty).firstOrNull;
    final meta = [
      widget.board.label,
      ?widget.item.heat,
      if (widget.item.publishedAt case final time?) l10n.studioTrendsPublished(_formatTime(context, time)),
      if (widget.board.fetchedAt case final time?) l10n.studioTrendsUpdated(_formatTime(context, time)),
    ].join(l10n.shellSemanticsSeparator);
    return AppPage.list(
      title: widget.item.title,
      barTitle: l10n.studioTrendsDetail,
      subtitle: Text(meta),
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: 12,
            children: [
              _DetailCard(
                title: l10n.studioTrendsSummary,
                children: [
                  if (evidence.isLoading && lead == null) const LinearProgressIndicator(minHeight: 2),
                  if (lead != null) ...[
                    Text(lead.excerpt, maxLines: 8, overflow: TextOverflow.ellipsis),
                    Align(
                      alignment: AlignmentDirectional.centerStart,
                      child: TextButton.icon(
                        icon: const Icon(AppIcons.openExternal, size: 16),
                        label: Text(lead.url.host),
                        onPressed: () => _open(lead.url),
                      ),
                    ),
                  ] else
                    Text(
                      !signedIn
                          ? l10n.studioTrendsSignIn
                          : evidence.isLoading
                          ? l10n.studioTrendsEvidenceLoading
                          : evidence.hasError
                          ? l10n.studioTrendsEvidenceFailed
                          : l10n.studioTrendsEvidenceEmpty,
                    ),
                  if (evidence.hasError && signedIn)
                    Align(
                      alignment: AlignmentDirectional.centerStart,
                      child: TextButton(onPressed: () => ref.invalidate(provider), child: Text(l10n.commonRetry)),
                    ),
                  if (widget.item.url case final url?)
                    Align(
                      alignment: AlignmentDirectional.centerStart,
                      child: OutlinedButton.icon(
                        icon: const Icon(AppIcons.openExternal, size: 16),
                        label: Text(l10n.studioTrendsOpenSource),
                        onPressed: () => _open(url),
                      ),
                    ),
                ],
              ),
              _DetailCard(
                title: l10n.studioTrendsRelated,
                children: [
                  if (references.isEmpty)
                    Text(evidence.isLoading ? l10n.studioTrendsEvidenceLoading : l10n.studioTrendsRelatedEmpty)
                  else
                    for (final (index, reference) in references.indexed) ...[
                      if (index != 0) const Divider(height: 1),
                      ListTile(
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        title: Text(reference.title, maxLines: 2, overflow: TextOverflow.ellipsis),
                        subtitle: Text(reference.url.host),
                        trailing: const Icon(AppIcons.openExternal, size: 16),
                        onTap: () => _open(reference.url),
                      ),
                    ],
                ],
              ),
              _DetailCard(
                title: l10n.studioTrendsDraft,
                children: [
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final platform in TrendPlatform.values)
                        ChoiceChip(
                          selected: _platform == platform,
                          label: Text(switch (platform) {
                            TrendPlatform.xiaohongshu => l10n.studioTrendsXiaohongshu,
                            TrendPlatform.douyin => l10n.studioTrendsDouyin,
                          }),
                          onSelected: !signedIn || _openingChat
                              ? null
                              : (_) => setState(() {
                                  _platform = platform;
                                  _openingFailed = false;
                                }),
                        ),
                    ],
                  ),
                  FilledButton(
                    onPressed: !signedIn || _openingChat || evidence.isLoading ? null : () => _generate(references),
                    child: Text(_openingChat ? l10n.chatOpening : l10n.studioTrendsGenerate),
                  ),
                  if (signedIn && _openingFailed)
                    Text(l10n.chatCreateFailed, style: TextStyle(color: theme.colorScheme.error)),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _DetailCard extends StatelessWidget {
  const _DetailCard({required this.title, required this.children});

  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Material(
      color: theme.colorScheme.surface,
      shape: Squircle.border(18, side: BorderSide(color: theme.colorScheme.outlineVariant)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          spacing: 10,
          children: [
            Semantics(header: true, child: Text(title, style: theme.textTheme.titleMedium)),
            ...children,
          ],
        ),
      ),
    );
  }
}

String _formatTime(BuildContext context, DateTime value) {
  final time = value.toLocal();
  final l10n = MaterialLocalizations.of(context);
  final clock = l10n.formatTimeOfDay(
    TimeOfDay.fromDateTime(time),
    alwaysUse24HourFormat: MediaQuery.alwaysUse24HourFormatOf(context),
  );
  return '${l10n.formatShortDate(time)} $clock';
}
