import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../l10n/l10n.dart';
import '../../state/artifact_files.dart';
import '../../state/artifacts.dart';
import '../../state/attachments.dart';
import '../../state/composer_insert.dart';
import '../../state/generated_media.dart';
import '../../state/read_list_identity.dart';
import '../../state/sessions_state.dart';
import '../chat/media/media_card.dart';
import '../common/empty_view.dart';
import '../common/brief_notice.dart';
import '../theme/app_icons.dart';
import 'generated_media_preview.dart';

Future<void> openGeneratedMediaLibrary(BuildContext context, WidgetRef ref, {bool selecting = false}) async {
  final owner = ref.read(readListIdentityProvider)?.digest;
  final session = ref.read(currentSessionProvider);
  if (owner == null) {
    showBriefNotice(context, context.l10n.mediaLibraryUnavailable);
    return;
  }
  final picked = await Navigator.of(context).push<List<DraftAttachment>>(
    MaterialPageRoute(
      builder: (_) => GeneratedMediaPage(owner: owner, selecting: selecting),
    ),
  );
  if (!context.mounted || picked == null || picked.isEmpty || ref.read(readListIdentityProvider)?.digest != owner) {
    return;
  }
  ref
      .read(composerInsertProvider.notifier)
      .request(ComposerInsert.media(picked, sessionId: session, sourceIdentity: owner));
}

class GeneratedMediaPage extends ConsumerStatefulWidget {
  const GeneratedMediaPage({super.key, required this.owner, this.selecting = false});
  final String owner;
  final bool selecting;
  @override
  ConsumerState<GeneratedMediaPage> createState() => _GeneratedMediaPageState();
}

class _GeneratedMediaPageState extends ConsumerState<GeneratedMediaPage> {
  late bool _selecting = widget.selecting;
  final _selected = <String, GeneratedMedia>{};
  String _query = '';
  int _filter = 0;
  bool _adding = false;
  String? _error;

  bool get _owns => mounted && ref.read(readListIdentityProvider)?.digest == widget.owner;

  void _toggle(GeneratedMedia item) {
    if (_adding) return;
    setState(() {
      _error = null;
      if (_selected.remove(item.id) == null) {
        if (_selected.length == maxAttachments) {
          _error = context.l10n.chatAttachmentLimit(maxAttachments);
        } else {
          _selected[item.id] = item;
        }
      }
    });
  }

  Future<void> _preview(GeneratedMedia entry) async {
    if (!_owns) return;
    await Navigator.of(context).push<void>(
      MaterialPageRoute(
        builder: (_) => GeneratedMediaPreviewPage(owner: widget.owner, entry: entry),
      ),
    );
  }

  Future<void> _insert() async {
    if (_adding || _selected.isEmpty || !_owns) return;
    setState(() {
      _adding = true;
      _error = null;
    });
    final files = ref.read(artifactFilesProvider);
    try {
      final picked = <DraftAttachment>[];
      var total = 0;
      for (final entry in _selected.values.toList()) {
        final artifact = Artifact(path: entry.item.path, origin: ArtifactOrigin.delivered, turn: 0);
        final file = await files.materialize(entry.sessionId, artifact, maxBytes: maxFileBytes);
        if (!_owns) return;
        final limit = entry.item.isVideo ? maxFileBytes : maxImageBytes;
        if (await file.length() > limit) throw const ArtifactError('workspace-file/too-large');
        final bytes = BytesBuilder(copy: false);
        await for (final chunk in file.openRead()) {
          if (!_owns) return;
          if (bytes.length + chunk.length > limit || total + bytes.length + chunk.length > maxMessageBytes) {
            throw const ArtifactError('workspace-file/too-large');
          }
          bytes.add(chunk);
        }
        final attachment = DraftAttachment.sniff(artifact.name, bytes.takeBytes());
        final problem = attachmentBudgetProblem(total, attachment);
        if (problem != null) throw _PickProblem(problem);
        total += attachment.size;
        picked.add(attachment);
      }
      if (mounted && _owns) Navigator.of(context).pop(picked);
    } catch (error) {
      if (_owns) setState(() => _error = error is _PickProblem ? error.message : artifactErrorText(error));
    } finally {
      if (mounted) setState(() => _adding = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final owner = ref.watch(readListIdentityProvider)?.digest;
    final data = ref.watch(generatedMediaProvider);
    final all = data.value ?? const <GeneratedMedia>[];
    final query = _query.trim().toLowerCase();
    final items = all
        .where(
          (entry) =>
              (_filter == 0 || (_filter == 2) == entry.item.isVideo) &&
              (query.isEmpty ||
                  '${entry.meta.prompt ?? ''} ${entry.meta.request.model ?? ''}'.toLowerCase().contains(query)),
        )
        .toList();
    return PopScope(
      canPop: !_adding,
      child: Scaffold(
        appBar: AppBar(
          title: Text(l.mediaLibraryTitle),
          actions: [
            TextButton(
              onPressed: _adding
                  ? null
                  : () => setState(() {
                      _selecting = !_selecting;
                      if (!_selecting) {
                        _selected.clear();
                        _error = null;
                      }
                    }),
              child: Text(_selecting ? l.commonCancel : l.mediaLibrarySelect),
            ),
          ],
        ),
        body: owner != widget.owner
            ? EmptyView(icon: Icons.photo_library_outlined, title: l.mediaLibrarySourceChanged)
            : Column(
                children: [
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
                    child: TextField(
                      onChanged: (value) => setState(() => _query = value),
                      decoration: InputDecoration(hintText: l.mediaLibrarySearch, prefixIcon: const Icon(Icons.search)),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                    child: Row(
                      children: [
                        for (final (i, label) in [
                          l.mediaLibraryAll,
                          l.mediaLibraryImages,
                          l.mediaLibraryVideos,
                        ].indexed)
                          Padding(
                            padding: const EdgeInsets.only(right: 8),
                            child: ChoiceChip(
                              label: Text(label),
                              selected: _filter == i,
                              onSelected: (_) => setState(() => _filter = i),
                            ),
                          ),
                        const Spacer(),
                        IconButton(
                          tooltip: l.commonRetry,
                          onPressed: () => ref.invalidate(generatedMediaProvider),
                          icon: const Icon(Icons.refresh),
                        ),
                      ],
                    ),
                  ),
                  if (_error != null)
                    Padding(
                      padding: const EdgeInsets.all(12),
                      child: Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                    ),
                  Expanded(
                    child: data.isLoading && !data.hasValue
                        ? GridView.builder(
                            padding: const EdgeInsets.fromLTRB(12, 8, 12, 16),
                            itemCount: 6,
                            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                              maxCrossAxisExtent: 240,
                              childAspectRatio: 1,
                              crossAxisSpacing: 8,
                              mainAxisSpacing: 8,
                            ),
                            itemBuilder: (_, _) => DecoratedBox(
                              decoration: BoxDecoration(
                                color: Theme.of(context).colorScheme.surfaceContainerHighest,
                                borderRadius: BorderRadius.circular(28),
                              ),
                            ),
                          )
                        : data.hasError && !data.hasValue
                        ? EmptyView(
                            icon: Icons.photo_library_outlined,
                            title: data.error is GeneratedMediaUnavailable
                                ? l.mediaLibraryUnavailable
                                : l.mediaLibraryLoadFailed,
                            actionLabel: l.commonRetry,
                            onAction: () => ref.invalidate(generatedMediaProvider),
                          )
                        : items.isEmpty
                        ? EmptyView(
                            icon: Icons.photo_library_outlined,
                            title: all.isEmpty ? l.mediaLibraryEmpty : l.mediaLibraryNoMatch,
                            message: all.isEmpty ? l.mediaLibraryEmptyHint : null,
                          )
                        : GridView.builder(
                            padding: const EdgeInsets.fromLTRB(12, 8, 12, 16),
                            itemCount: items.length,
                            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                              maxCrossAxisExtent: 240,
                              childAspectRatio: 1,
                              crossAxisSpacing: 8,
                              mainAxisSpacing: 8,
                            ),
                            itemBuilder: (context, i) {
                              final entry = items[i];
                              final selected = _selected.containsKey(entry.id);
                              final radius = BorderRadius.circular(28);
                              return Stack(
                                key: ValueKey(entry.id),
                                fit: StackFit.expand,
                                children: [
                                  IgnorePointer(
                                    ignoring: _selecting,
                                    child: LayoutBuilder(
                                      builder: (_, box) => MediaCell(
                                        sessionId: entry.sessionId,
                                        meta: entry.meta,
                                        index: entry.index,
                                        radius: radius,
                                        size: box.biggest,
                                        onTap: () => _preview(entry),
                                      ),
                                    ),
                                  ),
                                  if (_selecting)
                                    Positioned.fill(
                                      child: GestureDetector(
                                        behavior: HitTestBehavior.opaque,
                                        onTap: () => _toggle(entry),
                                        child: DecoratedBox(
                                          decoration: BoxDecoration(
                                            borderRadius: radius,
                                            border: selected
                                                ? Border.all(color: Theme.of(context).colorScheme.primary, width: 3)
                                                : null,
                                            color: selected
                                                ? Theme.of(context).colorScheme.primary.withValues(alpha: .12)
                                                : null,
                                          ),
                                        ),
                                      ),
                                    ),
                                  if (_selecting)
                                    Positioned(
                                      top: 12,
                                      right: 12,
                                      child: IgnorePointer(
                                        child: DecoratedBox(
                                          decoration: const BoxDecoration(
                                            color: Colors.black54,
                                            shape: BoxShape.circle,
                                          ),
                                          child: Padding(
                                            padding: const EdgeInsets.all(3),
                                            child: Icon(
                                              selected ? AppIcons.radioOn : AppIcons.radioOff,
                                              color: selected ? Theme.of(context).colorScheme.primary : Colors.white,
                                              size: 24,
                                            ),
                                          ),
                                        ),
                                      ),
                                    ),
                                ],
                              );
                            },
                          ),
                  ),
                  if (_selecting)
                    SafeArea(
                      top: false,
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: SizedBox(
                          width: double.infinity,
                          child: FilledButton.icon(
                            onPressed: _selected.isEmpty || _adding ? null : _insert,
                            icon: const Icon(Icons.add_photo_alternate_outlined),
                            label: Text(
                              _adding ? l.mediaLibraryAdding : '${l.mediaLibraryInsert} (${_selected.length})',
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
      ),
    );
  }
}

class _PickProblem implements Exception {
  const _PickProblem(this.message);
  final String message;
}
