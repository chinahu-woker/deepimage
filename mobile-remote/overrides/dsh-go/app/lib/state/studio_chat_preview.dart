import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart' show Digest, sha256;
import 'package:cryptography/cryptography.dart';
import 'package:cryptography/dart.dart';
import 'package:dsh_client/dsh_client.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:path_provider/path_provider.dart';

import '../remote/secret_store.dart';
import '../ui/chat/secret_mask.dart';
import 'app_notes.dart';

typedef StudioChatPreviewKey = ({String account, String session});

/// One bounded, read-only view of the last local conversation. All control,
/// attachments, tool events and history paging come from the live session.
class StudioChatPreview {
  const StudioChatPreview({this.title, required this.items});
  final String? title;
  final List<ChatItem> items;
}

final studioChatPreviewStoreProvider = Provider<StudioChatPreviewStore>(
  (ref) => StudioChatPreviewStore(ref.watch(secretStoreProvider)),
);

final studioChatPreviewProvider = FutureProvider.autoDispose.family<StudioChatPreview?, StudioChatPreviewKey>(
  (ref, key) => ref.watch(studioChatPreviewStoreProvider).read(key),
  retry: (_, _) => null,
);

class StudioChatPreviewStore {
  StudioChatPreviewStore(this._secrets, {Future<Directory> Function()? directory})
    : _directory = directory ?? getApplicationCacheDirectory;

  static const _keyName = 'studio.chat-preview.v1.key';
  static const _limit = 96 * 1024;
  static const _overhead = 28; // 12-byte nonce, 16-byte authentication tag.
  final SecretStore _secrets;
  final Future<Directory> Function() _directory;
  final _aes = DartAesGcm.with256bits();
  SecretKey? _secret;
  Future<void> _writes = Future.value();
  Digest? _lastWritten;

  Future<SecretKey?> _key({bool create = false}) async {
    if (_secret != null) return _secret;
    final saved = await _secrets.read(_keyName);
    if (saved != null) return _secret = SecretKey(base64Decode(saved));
    if (!create) return null;
    final key = await _aes.newSecretKey();
    await _secrets.write(_keyName, base64Encode(await key.extractBytes()));
    return _secret = key;
  }

  Future<File> _file() async => File('${(await _directory()).path}/studio-last-chat.v1.enc');

  static List<int> _scope(StudioChatPreviewKey key) => utf8.encode(jsonEncode([key.account, key.session]));

  Future<StudioChatPreview?> read(StudioChatPreviewKey key) async {
    try {
      final file = await _file();
      final size = await file.length();
      if (size <= _overhead || size > _limit + _overhead) return null;
      final secret = await _key();
      if (secret == null) return null;
      final bytes = await _aes.decrypt(
        SecretBox.fromConcatenation(await file.readAsBytes(), nonceLength: 12, macLength: 16),
        secretKey: secret,
        aad: _scope(key),
      );
      final data = jsonDecode(utf8.decode(bytes)) as Map<String, dynamic>;
      final items = (data['rows'] as List)
          .map((raw) {
            final row = raw as Map<String, dynamic>;
            final seq = row['seq'] as int;
            final text = row['text'] as String;
            if (row['user'] == true) {
              return UserChatItem(
                seq: seq,
                text: text,
                time: DateTime.fromMillisecondsSinceEpoch(row['time'] as int),
                images: const [],
                files: const [],
              );
            }
            return AssistantChatItem(id: 'a$seq', seq: seq, rowKey: row['key'] as String?, text: text, reasoning: '');
          })
          .toList(growable: false);
      return StudioChatPreview(title: data['title'] as String?, items: items);
    } catch (_) {
      // Missing, purged, mismatched or unreadable cache: the live session can open.
      return null;
    }
  }

  Future<void> save(StudioChatPreviewKey key, String? title, List<ChatItem> items, {required bool Function() current}) {
    _writes = _writes
        .then((_) async {
          if (!current()) return;
          final rows = <Map<String, Object?>>[];
          for (final item in items.reversed) {
            final row = switch (item) {
              UserChatItem(:final seq, :final time, :final text) when text.trim().isNotEmpty => {
                'seq': seq,
                'time': time.millisecondsSinceEpoch,
                'text': _text(withoutAppNotes(text)),
                'user': true,
              },
              AssistantChatItem(:final seq?, :final text, :final rowKey, streaming: false)
                  when text.trim().isNotEmpty =>
                {'seq': seq, 'text': _text(text), 'key': rowKey},
              _ => null,
            };
            if (row != null) rows.add(row);
            if (rows.length == 16) break;
          }
          List<int> encode() => utf8.encode(
            jsonEncode({
              'title': title == null ? null : _text(title, max: 200),
              'rows': rows.reversed.toList(growable: false),
            }),
          );
          var bytes = encode();
          while (bytes.length > _limit) {
            rows.removeLast();
            bytes = encode();
          }
          final digest = sha256.convert([..._scope(key), 0, ...bytes]);
          if (digest == _lastWritten) return;
          final file = await _file();
          final secret = await _key(create: true);
          if (!current()) return;
          final box = await _aes.encrypt(bytes, secretKey: secret!, aad: _scope(key));
          if (!current()) return;
          final tmp = File('${file.path}.tmp');
          await tmp.writeAsBytes(box.concatenation(), flush: true);
          if (!current()) {
            await tmp.delete();
            return;
          }
          await tmp.rename(file.path);
          _lastWritten = digest;
        })
        .catchError((Object _) {
          // Caching is optional; an I/O failure must leave the live chat usable.
        });
    return _writes;
  }

  Future<void> forget(StudioChatPreviewKey key) {
    _writes = _writes
        .then((_) async {
          if (await read(key) == null) return;
          await (await _file()).delete();
          _lastWritten = null;
        })
        .catchError((Object _) {});
    return _writes;
  }

  static String _text(String value, {int max = 6000}) {
    final masked = maskSecrets(value);
    if (masked.length <= max) return masked;
    return '${String.fromCharCodes(masked.runes.take(max ~/ 2))}…';
  }
}
