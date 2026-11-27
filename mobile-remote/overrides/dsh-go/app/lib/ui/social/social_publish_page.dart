import 'dart:async';
import 'dart:io';

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:video_player/video_player.dart';

import '../../l10n/l10n.dart';
import '../../state/artifact_files.dart';
import '../../state/artifacts.dart';
import '../../state/chat_state.dart';
import '../../state/connection_state.dart';
import '../../state/hosts_state.dart';
import '../../state/social_publish.dart';
import '../../state/studio_account_state.dart';
import '../common/app_sheet.dart';
import '../common/sheet_title_bar.dart';
import '../shell/page_frame.dart';
import '../theme/app_icons.dart';
import '../theme/theme.dart';

class SocialChatSource {
  const SocialChatSource({
    required this.sessionId,
    required this.files,
    required this.host,
    required this.owner,
    required this.assets,
    required this.captions,
  });
  final String sessionId;
  final ArtifactFiles files;
  final HostRef host;
  final String? owner;
  final List<SocialAsset> assets;
  final List<String> captions;
}

/// Capture the conversation before navigation; replay shares don't enter here.
Future<void> openSocialPublisher(BuildContext context, {String? sessionId, String? caption}) {
  final container = ProviderScope.containerOf(context, listen: false);
  SocialChatSource? source;
  if (sessionId != null) {
    final chat = container.read(chatProvider(sessionId));
    source = SocialChatSource(
      sessionId: sessionId,
      files: container.read(artifactFilesProvider),
      host: container.read(activeHostProvider),
      owner: container.read(studioAccountProvider).value?.identity,
      assets: socialChatAssets(chat.items, [
        for (final turn in container.read(sessionArtifactsProvider(sessionId))) ...turn.files,
      ]),
      captions: chat.items
          .whereType<AssistantChatItem>()
          .where((a) => !a.streaming && a.text.trim().isNotEmpty)
          .map((a) => a.text)
          .toList()
          .reversed
          .toList(),
    );
  }
  return Navigator.of(context).push<void>(
    MaterialPageRoute(
      builder: (_) => SocialPublishPage(source: source, initialCaption: caption ?? ''),
    ),
  );
}

class SocialPublishPage extends ConsumerStatefulWidget {
  const SocialPublishPage({super.key, this.source, this.initialCaption = ''});
  final SocialChatSource? source;
  final String initialCaption;

  @override
  ConsumerState<SocialPublishPage> createState() => _SocialPublishPageState();
}

class _SocialPublishPageState extends ConsumerState<SocialPublishPage> {
  late final _caption = TextEditingController(text: widget.initialCaption);
  final _selected = <SocialAsset>[];
  final _thumbnails = <String, Future<ImageProvider?>>{};
  bool _busy = false;
  bool _retired = false;
  String? _status;
  bool _failed = false;

  @override
  void initState() {
    super.initState();
    if (widget.source != null) {
      ref.listenManual(activeHostProvider, (a, b) {
        if (a != b) _retired = true;
      });
      ref.listenManual(studioAccountProvider.select((a) => a.value?.identity), (a, b) {
        if (a != b) _retired = true;
      });
      ref.listenManual(activeConnectionProvider, (a, b) {
        if (!identical(widget.source!.files.connection?.client, b.value?.client)) _retired = true;
      });
    }
  }

  @override
  void dispose() {
    _caption.dispose();
    super.dispose();
  }

  bool get _sourceCurrent {
    final source = widget.source;
    return source != null &&
        !_retired &&
        source.host == ref.read(activeHostProvider) &&
        source.owner == ref.read(studioAccountProvider).value?.identity &&
        identical(source.files.connection?.client, ref.read(activeConnectionProvider).value?.client);
  }

  void _assertSource(SocialAsset asset) {
    if (asset.artifact != null && !_sourceCurrent) throw const SocialPublishError('source_changed');
  }

  Future<File> _resolve(SocialAsset asset) async {
    _assertSource(asset);
    final file = asset.artifact == null
        ? File(asset.path)
        : await widget.source!.files.materialize(widget.source!.sessionId, asset.artifact!);
    if (!mounted) throw const SocialPublishError('cancelled');
    _assertSource(asset);
    return file;
  }

  String _error(Object error) {
    final l = context.l10n;
    final code = switch (error) {
      SocialPublishError(:final code) || PlatformException(:final code) => code,
      _ => '',
    };
    return switch (code) {
      'empty' => l.socialEmpty,
      'too_many' => l.socialLimit,
      'mixed_media' => l.socialMixed,
      'too_large' => l.socialTooLarge,
      'text_too_long' => l.socialTextTooLong,
      'not_installed' => l.socialNotInstalled,
      'unsupported_target' => l.socialTargetUnsupported,
      'unsupported_media' => l.socialMediaUnsupported,
      'source_changed' => l.socialSourceChanged,
      _ => error is ArtifactError ? artifactErrorText(error) : l.socialFailed,
    };
  }

  void _message(String text, {bool failed = false}) {
    if (mounted) {
      setState(() {
        _status = text;
        _failed = failed;
      });
    }
  }

  Future<void> _album() async {
    if (_busy) return;
    final room = 9 - _selected.length;
    if (room <= 0) {
      _message(context.l10n.socialLimit, failed: true);
      return;
    }
    setState(() => _busy = true);
    try {
      final assets = await ref.read(socialPublisherProvider).pickAlbum(room);
      if (!mounted) return;
      if (_selected.length + assets.length > 9) throw const SocialPublishError('too_many');
      setState(() {
        for (final asset in assets) {
          if (!_selected.any((a) => a.id == asset.id)) _selected.add(asset);
        }
        _status = null;
      });
    } catch (e) {
      if (mounted) _message(_error(e), failed: true);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _chatMedia() async {
    if (!_sourceCurrent) {
      _message(context.l10n.socialSourceChanged, failed: true);
      return;
    }
    final chosen = _selected.where((a) => a.artifact != null).map((a) => a.id).toSet();
    final result = await showAppSheet<Set<String>>(
      context,
      isScrollControlled: true,
      heightFactor: .8,
      builder: (sheet) => StatefulBuilder(
        builder: (sheet, update) => Column(
          children: [
            SheetTitleBar(context.l10n.socialChatMedia),
            Expanded(
              child: ListView(
                children: [
                  for (final a in widget.source!.assets)
                    CheckboxListTile(
                      value: chosen.contains(a.id),
                      secondary: SizedBox(width: 48, height: 48, child: _thumbnail(a)),
                      title: Text(a.name, maxLines: 2, overflow: TextOverflow.ellipsis),
                      onChanged: (_) => update(() {
                        chosen.contains(a.id) ? chosen.remove(a.id) : chosen.add(a.id);
                      }),
                    ),
                ],
              ),
            ),
            SafeArea(
              top: false,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: FilledButton(
                  onPressed: () => Navigator.pop(sheet, chosen),
                  child: Text(context.l10n.commonDone),
                ),
              ),
            ),
          ],
        ),
      ),
    );
    if (!mounted || result == null) return;
    if (!_sourceCurrent) {
      _message(context.l10n.socialSourceChanged, failed: true);
      return;
    }
    final assets = [
      ..._selected.where((a) => a.artifact == null),
      ...widget.source!.assets.where((a) => result.contains(a.id)),
    ];
    if (assets.length > 9) {
      _message(context.l10n.socialLimit, failed: true);
      return;
    }
    setState(() {
      _selected
        ..clear()
        ..addAll(assets);
      _status = null;
    });
  }

  Future<void> _chatText() async {
    if (!_sourceCurrent) {
      _message(context.l10n.socialSourceChanged, failed: true);
      return;
    }
    final text = await showAppSheet<String>(
      context,
      isScrollControlled: true,
      heightFactor: .8,
      builder: (sheet) => Column(
        children: [
          SheetTitleBar(context.l10n.socialChatText),
          Expanded(
            child: ListView.separated(
              itemCount: widget.source!.captions.length,
              separatorBuilder: (_, _) => const Divider(height: 1),
              itemBuilder: (_, i) => ListTile(
                title: Text(widget.source!.captions[i], maxLines: 4, overflow: TextOverflow.ellipsis),
                onTap: () => Navigator.pop(sheet, widget.source!.captions[i]),
              ),
            ),
          ),
        ],
      ),
    );
    if (!mounted || text == null) return;
    if (!_sourceCurrent) {
      _message(context.l10n.socialSourceChanged, failed: true);
      return;
    }
    setState(() {
      _caption.text = text;
      _status = null;
    });
  }

  Future<void> _run({SocialPlatform? platform, bool save = false}) async {
    if (_busy) return;
    final assets = List<SocialAsset>.of(_selected);
    final text = _caption.text.trim();
    final problem = save ? (assets.isEmpty ? 'empty' : null) : socialSelectionProblem(assets, text);
    if (problem != null) {
      _message(_error(SocialPublishError(problem)), failed: true);
      return;
    }
    final publisher = ref.read(socialPublisherProvider);
    final storage = ref.read(filesChannelProvider);
    setState(() {
      _busy = true;
      _status = null;
    });
    PreparedSocialShare? prepared;
    try {
      prepared = await publisher.prepare(
        assets,
        resolve: _resolve,
        isCurrent: () => mounted && (assets.every((a) => a.artifact == null) || _sourceCurrent),
      );
      if (!mounted) return;
      if (save) {
        for (final asset in prepared.assets) {
          await storage.saveToDownloads(asset.path, name: asset.name, mime: asset.mime);
          if (!mounted) return;
        }
        _message(context.l10n.socialSaved);
      } else {
        if (text.isNotEmpty) await Clipboard.setData(ClipboardData(text: text));
        if (!mounted) return;
        if (assets.any((a) => a.artifact != null) && !_sourceCurrent) throw const SocialPublishError('source_changed');
        await publisher.open(platform!, text, prepared);
        if (mounted) _message(context.l10n.socialHandedOff);
      }
    } catch (e) {
      if (mounted) _message(_error(e), failed: true);
    } finally {
      await prepared?.dispose();
      if (mounted) setState(() => _busy = false);
    }
  }

  Widget _thumbnail(SocialAsset a) {
    if (a.isVideo) return const Center(child: Icon(AppIcons.video, size: 32));
    if (a.artifact == null) {
      return Image.file(
        File(a.path),
        fit: BoxFit.cover,
        cacheWidth: 400,
        errorBuilder: (_, _, _) => const Icon(AppIcons.shareImage),
      );
    }
    final future = _thumbnails.putIfAbsent(
      a.id,
      () => widget.source!.files.thumbnail(
        widget.source!.sessionId,
        a.path,
        turn: a.artifact!.snapshotImage ? a.artifact!.turn : null,
      ),
    );
    return FutureBuilder<ImageProvider?>(
      future: future,
      builder: (_, snap) => snap.data == null
          ? const Center(child: Icon(AppIcons.shareImage))
          : Image(image: snap.data!, fit: BoxFit.cover, errorBuilder: (_, _, _) => const Icon(AppIcons.shareImage)),
    );
  }

  Future<void> _preview(SocialAsset a) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      final file = await _resolve(a);
      if (!mounted) return;
      await showDialog<void>(
        context: context,
        builder: (dialog) => Dialog(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Align(
                alignment: Alignment.centerRight,
                child: IconButton(
                  tooltip: context.l10n.commonClose,
                  onPressed: () => Navigator.pop(dialog),
                  icon: const Icon(AppIcons.close),
                ),
              ),
              Flexible(
                child: a.isVideo
                    ? _LocalVideo(file: file)
                    : InteractiveViewer(child: Image.file(file, fit: BoxFit.contain)),
              ),
            ],
          ),
        ),
      );
    } catch (e) {
      if (mounted) _message(_error(e), failed: true);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final source = widget.source;
    return AppPage.list(
      title: l.socialTitle,
      titleIcon: AppIcons.share,
      subtitle: Text(l.socialSubtitle),
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Card(
                margin: EdgeInsets.zero,
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(l.socialMedia, style: Theme.of(context).textTheme.titleMedium),
                      const SizedBox(height: 12),
                      if (_selected.isEmpty)
                        Padding(padding: const EdgeInsets.symmetric(vertical: 20), child: Text(l.socialNoMedia))
                      else
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            for (var i = 0; i < _selected.length; i++)
                              SizedBox(
                                width: 94,
                                child: Column(
                                  children: [
                                    SizedBox(
                                      height: 94,
                                      child: Stack(
                                        fit: StackFit.expand,
                                        children: [
                                          ClipRRect(
                                            borderRadius: BorderRadius.circular(AppShape.md),
                                            child: InkWell(
                                              onTap: _busy ? null : () => _preview(_selected[i]),
                                              child: _thumbnail(_selected[i]),
                                            ),
                                          ),
                                          Align(
                                            alignment: Alignment.topRight,
                                            child: IconButton.filledTonal(
                                              tooltip: l.commonDelete,
                                              visualDensity: VisualDensity.compact,
                                              iconSize: 16,
                                              onPressed: _busy
                                                  ? null
                                                  : () => setState(() {
                                                      _selected.removeAt(i);
                                                      _status = null;
                                                    }),
                                              icon: const Icon(AppIcons.close),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.center,
                                      children: [
                                        Text('${i + 1}', style: Theme.of(context).textTheme.labelSmall),
                                        IconButton(
                                          tooltip: l.socialMoveEarlier,
                                          visualDensity: VisualDensity.compact,
                                          onPressed: _busy || i == 0
                                              ? null
                                              : () => setState(() {
                                                  final a = _selected.removeAt(i);
                                                  _selected.insert(i - 1, a);
                                                }),
                                          icon: const Icon(Icons.chevron_left, size: 18),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                          ],
                        ),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          OutlinedButton.icon(
                            key: const ValueKey('social-album'),
                            onPressed: _busy ? null : _album,
                            icon: const Icon(AppIcons.gallery),
                            label: Text(l.socialAlbum),
                          ),
                          if (source != null && source.assets.isNotEmpty)
                            OutlinedButton.icon(
                              key: const ValueKey('social-chat-media'),
                              onPressed: _busy ? null : _chatMedia,
                              icon: const Icon(AppIcons.shareImage),
                              label: Text(l.socialChatMedia),
                            ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(l.socialMediaHint, style: Theme.of(context).textTheme.bodySmall),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Card(
                margin: EdgeInsets.zero,
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    children: [
                      TextField(
                        key: const ValueKey('social-caption'),
                        controller: _caption,
                        enabled: !_busy,
                        minLines: 4,
                        maxLines: 8,
                        decoration: InputDecoration(labelText: l.socialCaption, hintText: l.socialCaptionHint),
                        onChanged: (_) => setState(() => _status = null),
                      ),
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 8,
                        children: [
                          if (source != null && source.captions.isNotEmpty)
                            TextButton.icon(
                              onPressed: _busy ? null : _chatText,
                              icon: const Icon(AppIcons.shareText),
                              label: Text(l.socialChatText),
                            ),
                          TextButton.icon(
                            onPressed: _busy || _caption.text.trim().isEmpty
                                ? null
                                : () async {
                                    await Clipboard.setData(ClipboardData(text: _caption.text));
                                    if (mounted) _message(this.context.l10n.socialCopied);
                                  },
                            icon: const Icon(AppIcons.copy),
                            label: Text(l.socialCopy),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Text(l.socialChoosePlatform, style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              Card(
                margin: EdgeInsets.zero,
                child: Column(
                  children: [
                    for (final p in SocialPlatform.values)
                      ListTile(
                        key: ValueKey('social-target-${p.name}'),
                        enabled: !_busy,
                        leading: const Icon(AppIcons.share),
                        title: Text(switch (p) {
                          SocialPlatform.xiaohongshu => l.socialXhs,
                          SocialPlatform.douyin => l.socialDouyin,
                          SocialPlatform.wechat => l.socialWechat,
                        }),
                        subtitle: p == SocialPlatform.wechat ? Text(l.socialWechatHint) : null,
                        trailing: const Icon(Icons.chevron_right),
                        onTap: () => _run(platform: p),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 8),
              Text(l.socialHandoffHint, style: Theme.of(context).textTheme.bodySmall),
              if (_busy) const Padding(padding: EdgeInsets.symmetric(vertical: 12), child: LinearProgressIndicator()),
              if (_status != null)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  child: Semantics(
                    liveRegion: true,
                    child: Text(
                      _status!,
                      key: const ValueKey('social-status'),
                      style: TextStyle(color: _failed ? DshColors.of(context).danger : null),
                    ),
                  ),
                ),
              TextButton.icon(
                onPressed: _busy || _selected.isEmpty ? null : () => _run(save: true),
                icon: const Icon(AppIcons.save),
                label: Text(l.socialSave),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _LocalVideo extends StatefulWidget {
  const _LocalVideo({required this.file});
  final File file;
  @override
  State<_LocalVideo> createState() => _LocalVideoState();
}

class _LocalVideoState extends State<_LocalVideo> {
  late final _video = VideoPlayerController.file(widget.file);
  Object? _error;
  @override
  void initState() {
    super.initState();
    _video.initialize().then(
      (_) {
        if (mounted) setState(() {});
      },
      onError: (Object e) {
        if (mounted) setState(() => _error = e);
      },
    );
  }

  @override
  void dispose() {
    unawaited(_video.dispose());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_error != null) {
      return Padding(padding: const EdgeInsets.all(24), child: Text(context.l10n.socialPreviewFailed));
    }
    if (!_video.value.isInitialized) {
      return const Padding(padding: EdgeInsets.all(24), child: CircularProgressIndicator());
    }
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        AspectRatio(aspectRatio: _video.value.aspectRatio, child: VideoPlayer(_video)),
        VideoProgressIndicator(_video, allowScrubbing: true),
        ValueListenableBuilder(
          valueListenable: _video,
          builder: (_, value, _) => IconButton(
            tooltip: value.isPlaying ? context.l10n.socialPause : context.l10n.socialPlay,
            onPressed: () => value.isPlaying ? _video.pause() : _video.play(),
            icon: Icon(value.isPlaying ? Icons.pause : Icons.play_arrow),
          ),
        ),
      ],
    );
  }
}
