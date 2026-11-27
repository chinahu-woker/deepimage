import 'dart:io';

import 'package:dsh_client/dsh_client.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:path_provider/path_provider.dart';

import 'artifacts.dart';

enum SocialPlatform { xiaohongshu, douyin, wechat }

/// Only completed generated outputs; never inputs, reasoning or tool logs.
List<SocialAsset> socialChatAssets(Iterable<ChatItem> items, Iterable<Artifact> artifacts) {
  final result = <String, SocialAsset>{};
  for (final item in items.whereType<ToolChatItem>()) {
    if (item.status != ToolStatus.succeeded) continue;
    final media = MediaMeta.fromToolMeta(item.meta);
    if (media == null || media.status != MediaStatus.done) continue;
    for (final file in media.items) {
      final artifact = Artifact(path: file.path, origin: ArtifactOrigin.linked, turn: 0);
      final mime = file.mime ?? (media.kind == MediaKind.video ? 'video/mp4' : artifact.mimeType);
      if (!mime.startsWith('image/') && !mime.startsWith('video/')) continue;
      result[file.path] = SocialAsset(
        id: 'chat:${file.path}',
        path: file.path,
        name: file.name,
        mime: mime,
        artifact: artifact,
      );
    }
  }
  for (final a in artifacts) {
    if (a.kind != ArtifactKind.image && a.kind != ArtifactKind.video) continue;
    result.putIfAbsent(
      a.path,
      () => SocialAsset(id: 'chat:${a.path}', path: a.path, name: a.name, mime: a.mimeType, artifact: a),
    );
  }
  return result.values.toList(growable: false);
}

/// A selected original; chat files stay bound to their captured Host.
class SocialAsset {
  const SocialAsset({required this.id, required this.path, required this.name, required this.mime, this.artifact});

  final String id;
  final String path;
  final String name;
  final String mime;
  final Artifact? artifact;
  bool get isVideo => mime.startsWith('video/');

  static SocialAsset? fromAlbum(XFile file) {
    final mime = file.mimeType ?? mimeTypeOf(file.name);
    if (!mime.startsWith('image/') && !mime.startsWith('video/')) return null;
    return SocialAsset(id: 'album:${file.path}', path: file.path, name: file.name, mime: mime);
  }
}

/// Public share targets reliably accept either pictures or one video.
String? socialSelectionProblem(List<SocialAsset> assets, String text) {
  if (assets.isEmpty && text.trim().isEmpty) return 'empty';
  if (text.length > 100000) return 'text_too_long';
  if (assets.length > 9) return 'too_many';
  if (assets.any((a) => a.isVideo) && assets.length != 1) return 'mixed_media';
  return null;
}

class SocialPublishError implements Exception {
  const SocialPublishError(this.code);
  final String code;
}

class PreparedSocialShare {
  PreparedSocialShare(this.directory, this.assets);
  final Directory directory;
  final List<SocialAsset> assets;
  bool handedOff = false;

  /// The receiving app may read URIs after our Activity resumes or closes.
  Future<void> dispose() async {
    try {
      if (!handedOff && await directory.exists()) await directory.delete(recursive: true);
    } on FileSystemException {
      /* Best effort; stale slots are pruned on the next attempt. */
    }
  }
}

class SocialPublisher {
  SocialPublisher({
    this.channel = const MethodChannel('dsh/share'),
    Future<List<XFile>> Function(int)? pick,
    Future<Directory> Function()? cacheRoot,
  }) : _pick = pick ?? ((limit) => ImagePicker().pickMultipleMedia(limit: limit, requestFullMetadata: false)),
       _cacheRoot = cacheRoot ?? getTemporaryDirectory;

  final MethodChannel channel;
  final Future<List<XFile>> Function(int) _pick;
  final Future<Directory> Function() _cacheRoot;

  Future<List<SocialAsset>> pickAlbum(int limit) async {
    final files = await _pick(limit);
    final assets = [for (final file in files) ?SocialAsset.fromAlbum(file)];
    if (assets.length != files.length) throw const SocialPublishError('unsupported_media');
    return assets;
  }

  /// File copies avoid loading entire videos into the Dart heap. Only this
  /// narrow cache directory is exposed by the outgoing native bridge.
  Future<PreparedSocialShare> prepare(
    List<SocialAsset> assets, {
    required Future<File> Function(SocialAsset) resolve,
    required bool Function() isCurrent,
  }) async {
    final root = Directory('${(await _cacheRoot()).path}/social-publish');
    await root.create(recursive: true);
    final cutoff = DateTime.now().subtract(const Duration(days: 1));
    await for (final entry in root.list(followLinks: false)) {
      if (entry is Directory && entry.path.split('/').last.startsWith('draft-')) {
        try {
          if ((await entry.stat()).modified.isBefore(cutoff)) await entry.delete(recursive: true);
        } on FileSystemException {
          /* An expired slot may already have been removed. */
        }
      }
    }
    final slot = await root.createTemp('draft-');
    final prepared = PreparedSocialShare(slot, []);
    try {
      var bytes = 0;
      for (final asset in assets) {
        if (!isCurrent()) throw const SocialPublishError('source_changed');
        final original = await resolve(asset);
        final length = await original.length();
        bytes += length;
        if (length <= 0) throw const SocialPublishError('missing');
        if (length > 300 * 1024 * 1024 || bytes > 500 * 1024 * 1024) {
          throw const SocialPublishError('too_large');
        }
        final safeName = asset.name.replaceAll(RegExp(r'[^\p{L}\p{N}._-]', unicode: true), '_');
        final file = await original.copy(
          '${slot.path}/${prepared.assets.length}-${safeName.isEmpty ? 'media' : safeName}',
        );
        prepared.assets.add(
          SocialAsset(id: asset.id, path: file.path, name: file.uri.pathSegments.last, mime: asset.mime),
        );
      }
      if (!isCurrent()) throw const SocialPublishError('source_changed');
      return prepared;
    } catch (_) {
      await prepared.dispose();
      rethrow;
    }
  }

  Future<void> open(SocialPlatform platform, String text, PreparedSocialShare prepared) async {
    final opened = await channel.invokeMethod<bool>('socialPublish', {
      'platform': platform.name,
      'text': text,
      'files': [
        for (final a in prepared.assets) {'path': a.path, 'name': a.name, 'mime': a.mime},
      ],
    });
    if (opened != true) throw const SocialPublishError('unavailable');
    prepared.handedOff = true;
  }
}

final socialPublisherProvider = Provider<SocialPublisher>((ref) => SocialPublisher());
