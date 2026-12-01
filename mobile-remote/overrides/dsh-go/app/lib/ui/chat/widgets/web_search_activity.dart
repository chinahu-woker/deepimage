import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../l10n/l10n.dart';
import '../../common/fade_in.dart';
import '../../theme/app_icons.dart';
import '../../theme/theme.dart';

/// The native search tool publishes this display data in its result metadata.
class WebSearchResults {
  const WebSearchResults(this.sources, this.answer);

  final List<WebSearchSource> sources;
  final String? answer;

  static WebSearchResults? fromTool(ToolChatItem item) {
    final meta = item.meta;
    if (item.status != ToolStatus.succeeded || meta is! Map || meta['sources'] is! List) return null;

    final sources = <WebSearchSource>[];
    final seen = <Uri>{};
    for (final entry in meta['sources'] as List) {
      if (entry is! Map || entry['url'] is! String) continue;
      final url = Uri.tryParse(entry['url'] as String);
      if (url == null || !url.isAbsolute || !url.hasAuthority || url.host.isEmpty || url.userInfo.isNotEmpty) continue;
      if (url.scheme != 'http' && url.scheme != 'https') continue;
      if (!seen.add(url.removeFragment())) continue;

      final domain = url.host.replaceFirst(RegExp(r'^www\.'), '');
      final title = entry['title'];
      final snippet = entry['snippet'];
      sources.add(
        WebSearchSource(
          url: url,
          domain: domain.isEmpty ? url.host : domain,
          title: title is String && title.trim().isNotEmpty ? title.trim() : url.host,
          snippet: snippet is String ? snippet.trim() : '',
        ),
      );
    }
    final answer = meta['answer'];
    return WebSearchResults(sources, answer is String && answer.trim().isNotEmpty ? answer.trim() : null);
  }
}

class WebSearchSource {
  const WebSearchSource({required this.url, required this.domain, required this.title, required this.snippet});

  final Uri url;
  final String domain;
  final String title;
  final String snippet;
}

class WebSearchSourceBadges extends StatelessWidget {
  const WebSearchSourceBadges({super.key, required this.sources});

  final List<WebSearchSource> sources;

  @override
  Widget build(BuildContext context) {
    final domains = sources.map((source) => source.domain).toSet().take(3);
    return ExcludeSemantics(
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (final (index, domain) in domains.indexed)
            Align(widthFactor: index == 0 ? 1 : .76, child: _SourceBadge(domain, size: 20)),
        ],
      ),
    );
  }
}

class WebSearchActivity extends StatelessWidget {
  const WebSearchActivity({super.key, required this.results, required this.details});

  final WebSearchResults results;
  final Widget details;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final answer = results.answer;
    return FadeSlideIn(
      duration: AppMotion.quick,
      offset: 0,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        spacing: 6,
        children: [
          if (answer != null || results.sources.isEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
              child: Text(
                answer ?? context.l10n.studioSearchNoSources,
                style: theme.textTheme.bodySmall,
                maxLines: 4,
                overflow: TextOverflow.ellipsis,
              ),
            ),
          for (final source in results.sources) _SourceCard(source: source),
          ExpansionTile(
            tilePadding: const EdgeInsets.symmetric(horizontal: 4),
            dense: true,
            visualDensity: VisualDensity.compact,
            shape: const Border(),
            collapsedShape: const Border(),
            expansionAnimationStyle: AppMotion.reduced(context) ? AnimationStyle.noAnimation : null,
            title: Text(context.l10n.commonDetails, style: theme.textTheme.labelMedium),
            children: [details],
          ),
        ],
      ),
    );
  }
}

class WebSearchLoading extends StatelessWidget {
  const WebSearchLoading({super.key, required this.query});

  final String query;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final fill = colors.onSurface.withValues(alpha: .10);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 6,
      children: [
        if (query.isNotEmpty)
          Text(query, maxLines: 4, overflow: TextOverflow.ellipsis, style: Theme.of(context).textTheme.bodySmall),
        ExcludeSemantics(
          child: Column(
            spacing: 6,
            children: [
              for (final width in [.84, .70])
                Material(
                  color: colors.surfaceContainerLow,
                  shape: _sourceCardShape(colors),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                    child: Row(
                      spacing: 9,
                      children: [
                        SizedBox.square(
                          dimension: 24,
                          child: DecoratedBox(
                            decoration: BoxDecoration(color: fill, shape: BoxShape.circle),
                          ),
                        ),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            spacing: 6,
                            children: [
                              for (final (fraction, height) in [(width, 9.0), (.40, 6.0)])
                                FractionallySizedBox(
                                  widthFactor: fraction,
                                  child: SizedBox(
                                    height: height,
                                    child: DecoratedBox(
                                      decoration: ShapeDecoration(color: fill, shape: const StadiumBorder()),
                                    ),
                                  ),
                                ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }
}

ShapeBorder _sourceCardShape(ColorScheme colors) =>
    Squircle.border(14, side: BorderSide(color: colors.outlineVariant.withValues(alpha: .55)));

class _SourceCard extends StatelessWidget {
  const _SourceCard({required this.source});

  final WebSearchSource source;

  Future<void> _open(BuildContext context) async {
    var opened = false;
    try {
      opened = await launchUrl(source.url, mode: LaunchMode.externalApplication);
    } catch (_) {
      // The platform can reject an otherwise valid URL.
    }
    if (!opened && context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(context.l10n.studioSearchLinkFailed)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = theme.colorScheme;
    return Material(
      color: colors.surfaceContainerLow,
      shape: _sourceCardShape(colors),
      child: InkWell(
        customBorder: Squircle.border(14),
        onTap: () => _open(context),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: 9,
            children: [
              ExcludeSemantics(child: _SourceBadge(source.domain, size: 24)),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: 3,
                  children: [
                    Text(source.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: theme.textTheme.labelLarge),
                    Text(
                      source.domain,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: theme.textTheme.labelSmall?.copyWith(color: colors.onSurfaceVariant),
                    ),
                    if (source.snippet.isNotEmpty)
                      Text(
                        source.snippet,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: theme.textTheme.bodySmall?.copyWith(color: colors.onSurfaceVariant),
                      ),
                  ],
                ),
              ),
              Icon(AppIcons.openExternal, size: 14, color: colors.onSurfaceVariant),
            ],
          ),
        ),
      ),
    );
  }
}

class _SourceBadge extends StatelessWidget {
  const _SourceBadge(this.domain, {required this.size});

  final String domain;
  final double size;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: ShapeDecoration(
        color: colors.secondaryContainer,
        shape: CircleBorder(side: BorderSide(color: colors.surface, width: 1.5)),
      ),
      child: Text(
        String.fromCharCode(domain.runes.first).toUpperCase(),
        style: TextStyle(fontSize: size * .43, fontWeight: FontWeight.w700, color: colors.onSecondaryContainer),
      ),
    );
  }
}
