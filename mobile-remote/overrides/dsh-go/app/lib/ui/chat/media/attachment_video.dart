import 'dart:convert';
import 'dart:io';

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:path_provider/path_provider.dart';
import 'package:video_player/video_player.dart';

import '../../../l10n/l10n.dart';
import '../../../state/connection_state.dart';
import '../../../state/sessions_state.dart';
import '../render/markdown_image.dart' show MarkdownImageScope;

/// Files are authorized by the PC against a committed session event. Neither
/// remote filesystem paths nor external media URLs are accepted here.
class AttachmentVideos extends ConsumerWidget {
  const AttachmentVideos({super.key, required this.item});
  final ToolChatItem item;
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final sessionId = MarkdownImageScope.maybeOf(context)?.sessionId ?? ref.watch(currentSessionProvider);
    final client = ref.watch(activeConnectionProvider.select((c) => c.value?.client));
    final seq = item.resultSeq;
    if (sessionId == null || client == null || seq == null) return const SizedBox.shrink();
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      for (final part in item.resultParts.whereType<FilePart>())
        if (part.attachment.isVideo)
          TextButton.icon(
            icon: const Icon(Icons.play_circle_outline),
            label: Text(context.l10n.deepOperationVideo),
            onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => _AttachmentVideoPage(client: client, sessionId: sessionId, seq: seq, attachment: part.attachment))),
          ),
    ]);
  }
}

class _AttachmentVideoPage extends StatefulWidget {
  const _AttachmentVideoPage({required this.client, required this.sessionId, required this.seq, required this.attachment});
  final DshClient client;
  final String sessionId;
  final int seq;
  final FileAttachment attachment;
  @override
  State<_AttachmentVideoPage> createState() => _AttachmentVideoPageState();
}

class _AttachmentVideoPageState extends State<_AttachmentVideoPage> {
  VideoPlayerController? _player;
  Directory? _temporary;
  bool _failed = false;
  double? _progress;
  int _epoch = 0;

  @override
  void initState() { super.initState(); _load(); }
  @override
  void dispose() {
    _epoch++;
    _player?.dispose();
    // An in-flight download owns its cleanup until its finally block.
    if (_player != null) _temporary?.delete(recursive: true);
    super.dispose();
  }

  Future<void> _load() async {
    final epoch = ++_epoch;
    setState(() { _failed = false; _progress = null; });
    Directory? directory;
    VideoPlayerController? player;
    try {
      final capability = await widget.client.rpc.call('deepOperationMedia/capabilities', {});
      if (capability is! Map || capability['version'] != 1 || capability['attachmentRead'] != true) throw StateError('Unsupported media capability.');
      directory = await (await getTemporaryDirectory()).createTemp('deepoperation-video-');
      final file = File('${directory.path}/video.mp4');
      final sink = file.openWrite();
      try {
        var offset = 0;
        int? total;
        while (true) {
          if (!mounted || epoch != _epoch) throw StateError('Cancelled.');
          final value = await widget.client.rpc.call('deepOperationMedia/read', {'request': {'sessionId': widget.sessionId, 'seq': widget.seq, 'attachmentId': widget.attachment.attachmentId, 'offset': offset}});
          if (value is! Map || value['offset'] != offset || value['total'] is! int || value['data'] is! String || value['total'] < 1 || value['total'] > 256 * 1024 * 1024) throw StateError('Invalid media chunk.');
          total ??= value['total'] as int;
          final bytes = base64Decode(value['data'] as String);
          if (value['total'] != total || bytes.isEmpty || bytes.length > 512 * 1024 || offset + bytes.length > total) throw StateError('Invalid media chunk.');
          sink.add(bytes);
          offset += bytes.length;
          if (mounted && epoch == _epoch) setState(() => _progress = offset / total!);
          if (value['eof'] == true) { if (offset != total) throw StateError('Incomplete media.'); break; }
        }
      } finally { await sink.close(); }
      player = VideoPlayerController.file(file);
      await player.initialize();
      if (!mounted || epoch != _epoch) return;
      _temporary = directory;
      setState(() => _player = player);
      await player.play();
      directory = null; player = null;
    } catch (_) { if (mounted && epoch == _epoch) setState(() => _failed = true); }
    finally { await player?.dispose(); await directory?.delete(recursive: true); }
  }

  @override
  Widget build(BuildContext context) {
    final player = _player;
    return Scaffold(
    appBar: AppBar(title: Text(context.l10n.deepOperationVideo)),
    body: SafeArea(child: Center(child: player != null
      ? Column(mainAxisSize: MainAxisSize.min, children: [
          AspectRatio(aspectRatio: player.value.aspectRatio, child: VideoPlayer(player)),
          VideoProgressIndicator(player, allowScrubbing: true),
          ValueListenableBuilder<VideoPlayerValue>(valueListenable: player, builder: (_, value, _) => IconButton(onPressed: () => value.isPlaying ? player.pause() : player.play(), icon: Icon(value.isPlaying ? Icons.pause : Icons.play_arrow))),
        ])
      : Padding(padding: const EdgeInsets.all(24), child: _failed
        ? Column(mainAxisSize: MainAxisSize.min, children: [Text(context.l10n.deepOperationMediaFailed), TextButton(onPressed: _load, child: Text(context.l10n.commonRetry))])
        : Column(mainAxisSize: MainAxisSize.min, children: [CircularProgressIndicator(value: _progress), const SizedBox(height: 16), Text(context.l10n.deepOperationMediaLoading)])),
    )),
  );
  }
}
