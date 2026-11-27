import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../l10n/l10n.dart';
import '../../media/gallery.dart';
import '../../media/video.dart';
import '../../state/artifact_files.dart';
import '../../state/generated_media.dart';
import '../../state/read_list_identity.dart';
import '../chat/media/media_card.dart';
import '../chat/media/media_preview_theme.dart';
import '../chat/media/media_viewer.dart';
import '../chat/media/media_video_viewer.dart';
import '../chat/render/markdown_image.dart';
import '../chat/widgets/message_actions.dart' show copyMessage;
import '../common/empty_view.dart';
import '../theme/app_icons.dart';

/// A library item's picture / player followed by its full original description.
class GeneratedMediaPreviewPage extends ConsumerWidget {
  const GeneratedMediaPreviewPage({super.key, required this.owner, required this.entry});
  final String owner;
  final GeneratedMedia entry;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (ref.watch(readListIdentityProvider)?.digest != owner) {
      return _sourceChanged(context);
    }
    final details = GeneratedMediaDescription(entry: entry);
    if (entry.item.isVideo) {
      return MediaVideoViewerPage(
        sessionId: entry.sessionId,
        item: entry.item,
        files: ref.read(artifactFilesProvider),
        video: ref.read(mediaVideoChannelProvider),
        gallery: ref.read(mediaChannelProvider),
        details: details,
      );
    }
    return Theme(
      data: mediaPreviewTheme(context),
      child: Scaffold(
        backgroundColor: Colors.black,
        appBar: AppBar(
          backgroundColor: Colors.black,
          foregroundColor: Colors.white,
          leading: const BackButton(color: Colors.white),
          title: Text(context.l10n.mediaKindImage),
        ),
        body: SafeArea(
          top: false,
          child: LayoutBuilder(
            builder: (context, box) => SingleChildScrollView(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  SizedBox(
                    height: (box.maxWidth / (entry.item.aspect ?? 1)).clamp(
                      180.0,
                      (box.maxHeight * .65).clamp(180.0, 560.0),
                    ),
                    child: LayoutBuilder(
                      builder: (_, frame) => MediaCell(
                        sessionId: entry.sessionId,
                        meta: entry.meta,
                        index: entry.index,
                        radius: BorderRadius.zero,
                        size: frame.biggest,
                        fit: BoxFit.cover,
                        onTap: () => _openImage(context, ref),
                      ),
                    ),
                  ),
                  details,
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _openImage(BuildContext context, WidgetRef ref) {
    final reader = ref.read(workspaceImageReaderProvider);
    return Navigator.of(context).push<void>(
      MaterialPageRoute(
        builder: (_) => Consumer(
          builder: (context, ref, _) => ref.watch(readListIdentityProvider)?.digest != owner
              ? _sourceChanged(context)
              : MediaViewerPage(sessionId: entry.sessionId, meta: entry.meta, initial: entry.index, reader: reader),
        ),
      ),
    );
  }
}

Widget _sourceChanged(BuildContext context) => Scaffold(
  appBar: AppBar(),
  body: EmptyView(icon: AppIcons.gallery, title: context.l10n.mediaLibrarySourceChanged),
);

class GeneratedMediaDescription extends StatelessWidget {
  const GeneratedMediaDescription({super.key, required this.entry});
  final GeneratedMedia entry;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final theme = Theme.of(context);
    final prompt = entry.meta.promptToCopy;
    final model = entry.meta.request.model;
    final item = entry.item;
    return ColoredBox(
      color: theme.colorScheme.surfaceContainerLow,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(24, 28, 24, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              l.mediaAiGenerated,
              style: theme.textTheme.labelMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
            ),
            const SizedBox(height: 12),
            SelectableText(prompt ?? item.name, style: theme.textTheme.headlineSmall),
            const SizedBox(height: 20),
            Wrap(
              spacing: 16,
              runSpacing: 8,
              children: [
                if (model != null) Text('${l.mediaDetailModel} · $model', style: theme.textTheme.bodySmall),
                if (item.width != null && item.height != null)
                  Text('${item.width} × ${item.height}', style: theme.textTheme.bodySmall),
                Text(
                  MaterialLocalizations.of(context).formatMediumDate(entry.createdAt.toLocal()),
                  style: theme.textTheme.bodySmall,
                ),
              ],
            ),
            if (prompt != null) ...[
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                child: FilledButton.icon(
                  onPressed: () => copyMessage(context, prompt),
                  icon: const Icon(AppIcons.copy),
                  label: Text(l.mediaCopyPrompt),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
